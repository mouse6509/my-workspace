#!/usr/bin/env python3
"""
Generate a verified US Stock Smart-Money (Whale/Institutional) & Daily Market Brief.
Sources (all official / public, with clickable source URLs):
1. Yahoo Finance (yfinance): US benchmark, sector ETF, and mega-cap volume/flow scan
2. SEC EDGAR (data.sec.gov / sec.gov): Form 4 insider trades & 13F-HR / 13D / 13G institutional filings
3. CFTC COT (cftc.gov): Official Commitments of Traders institutional futures positioning (ES, NQ, GC, SI, CL, BTC)

Archives up to 30 weekday reports in investment-app/data/daily-reports.json
and writes investment-app/public/daily-reports.json for the web UI.
"""

import csv
import email.utils
import io
import json
import math
import os
import re
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

TW_TZ = timezone(timedelta(hours=8))

import yfinance as yf

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "daily-reports.json"
OUT_FILE = BASE_DIR / "public" / "daily-reports.json"

SEC_HEADERS = {
    "User-Agent": os.environ.get(
        "SEC_USER_AGENT",
        "InvestFlowResearchApp/1.0 (contact@investflow-app.example)",
    ),
    "Accept": "application/json, text/xml, */*",
    "Accept-Encoding": "identity",
}
STD_HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) InvestFlow/1.0",
}

BENCHMARKS = [
    ("SPY", "S&P 500 ETF"),
    ("QQQ", "Nasdaq 100 ETF"),
    ("DIA", "道瓊工業 ETF"),
    ("IWM", "羅素 2000 小型股"),
    ("^VIX", "VIX 恐慌指數"),
    ("TLT", "20年期美債 ETF"),
    ("GLD", "黃金現貨 ETF"),
    ("IBIT", "比特幣現貨 ETF"),
]

FLOW_UNIVERSE = [
    ("NVDA", "NVIDIA", "半導體/AI"),
    ("AAPL", "Apple", "大型科技"),
    ("MSFT", "Microsoft", "大型科技"),
    ("AMZN", "Amazon", "大型科技"),
    ("META", "Meta", "大型科技"),
    ("GOOGL", "Alphabet", "大型科技"),
    ("TSLA", "Tesla", "電動車/AI"),
    ("AVGO", "Broadcom", "半導體/AI"),
    ("AMD", "AMD", "半導體/AI"),
    ("TSM", "台積電 ADR", "半導體/AI"),
    ("SMH", "半導體 ETF", "板塊資金"),
    ("XLK", "科技板塊 ETF", "板塊資金"),
    ("XLF", "金融板塊 ETF", "板塊資金"),
    ("XLE", "能源板塊 ETF", "板塊資金"),
    ("XLV", "醫療板塊 ETF", "板塊資金"),
]

SEC_COMPANIES = [
    ("NVDA", "NVIDIA", "0001045810"),
    ("AAPL", "Apple", "0000320193"),
    ("MSFT", "Microsoft", "0000789019"),
    ("AMZN", "Amazon", "0001018724"),
    ("META", "Meta", "0001326801"),
    ("GOOGL", "Alphabet", "0001652044"),
    ("TSLA", "Tesla", "0001318605"),
    ("AVGO", "Broadcom", "0001730168"),
]

SEC_FUNDS = [
    ("Berkshire Hathaway (巴菲特)", "0001067983"),
    ("Bridgewater Associates (橋水)", "0001350694"),
    ("Citadel Advisors", "0001423053"),
    ("ARK Investment (木頭姐)", "0001697748"),
    ("Point72 Asset Management", "0001603466"),
    ("Scion Asset Management (大賣空)", "0001649339"),
]


def safe_float(val):
    if val is None:
        return None
    try:
        f = float(val)
        return None if math.isnan(f) or math.isinf(f) else f
    except Exception:
        return None


def fetch_url_text(url: str, headers: dict, timeout: int = 15) -> str:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="replace")


def fetch_market_and_flow():
    all_syms = list({s for s, _ in BENCHMARKS} | {s for s, _, _ in FLOW_UNIVERSE})
    df_all = yf.download(
        all_syms,
        period="2mo",
        interval="1d",
        group_by="ticker",
        auto_adjust=False,
        progress=False,
        threads=False,
    )

    def extract_stats(sym):
        try:
            df = df_all[sym] if sym in df_all.columns.get_level_values(0) else None
            if df is None or df.empty:
                return None
            df = df.dropna(subset=["Close"])
            if len(df) < 2:
                return None
            last = df.iloc[-1]
            prev = df.iloc[-2]
            close = safe_float(last["Close"])
            prev_close = safe_float(prev["Close"])
            vol = safe_float(last.get("Volume")) or 0.0
            vols = [safe_float(x) or 0.0 for x in df["Volume"].iloc[-21:-1]] if "Volume" in df else []
            non_zero_vols = [v for v in vols if v > 0]
            avg_vol20 = sum(non_zero_vols) / len(non_zero_vols) if non_zero_vols else 0.0
            rel_vol = (vol / avg_vol20) if avg_vol20 > 0 else 1.0
            chg_pct = ((close - prev_close) / prev_close * 100.0) if prev_close else 0.0
            trade_date = df.index[-1].strftime("%Y-%m-%d")
            return {
                "symbol": sym,
                "price": round(close, 2),
                "prevClose": round(prev_close, 2),
                "changePct": round(chg_pct, 2),
                "volume": int(vol),
                "avgVol20": int(avg_vol20),
                "relVol": round(rel_vol, 2),
                "dollarVolB": round((close * vol) / 1e9, 2),
                "tradeDate": trade_date,
                "sourceName": "Yahoo Finance",
                "sourceUrl": f"https://finance.yahoo.com/quote/{urllib.parse.quote(sym)}",
            }
        except Exception:
            return None

    benchmarks = []
    latest_trade_date = None
    for sym, label in BENCHMARKS:
        st = extract_stats(sym)
        if st:
            st["name"] = label
            benchmarks.append(st)
            if sym == "SPY":
                latest_trade_date = st["tradeDate"]

    flows = []
    for sym, name, sector in FLOW_UNIVERSE:
        st = extract_stats(sym)
        if st:
            st["name"] = name
            st["sector"] = sector
            if st["relVol"] >= 1.3 and st["changePct"] > 0.5:
                st["signal"] = "爆量資金流入"
            elif st["relVol"] >= 1.3 and st["changePct"] < -0.5:
                st["signal"] = "爆量資金流出"
            elif st["changePct"] >= 2.0:
                st["signal"] = "強勢走高"
            elif st["changePct"] <= -2.0:
                st["signal"] = "明顯回檔"
            else:
                st["signal"] = "量價平穩"
            flows.append(st)

    flows.sort(key=lambda x: (x["relVol"], abs(x["changePct"])), reverse=True)
    return latest_trade_date, benchmarks, flows


def parse_form4_xml(xml_text: str):
    """Extract insider name, title, action (買進/賣出/授予), shares, and price from SEC Form 4 XML."""
    try:
        root = ET.fromstring(xml_text)
        owner = root.findtext(".//reportingOwner/reportingOwnerId/rptOwnerName") or ""
        title = root.findtext(".//reportingOwner/reportingOwnerRelationship/officerTitle") or ""
        is_dir = root.findtext(".//reportingOwner/reportingOwnerRelationship/isDirector")
        is_10pct = root.findtext(".//reportingOwner/reportingOwnerRelationship/isTenPercentOwner")
        if not title:
            if is_10pct in ("1", "true", "True"):
                title = "10%以上大股東"
            elif is_dir in ("1", "true", "True"):
                title = "董事"

        total_buy_shares = 0.0
        total_sell_shares = 0.0
        total_buy_val = 0.0
        total_sell_val = 0.0
        other_codes = set()

        for tx in root.findall(".//nonDerivativeTransaction"):
            code = (tx.findtext(".//transactionCoding/transactionCode") or "").strip().upper()
            shares = safe_float(tx.findtext(".//transactionAmounts/transactionShares/value")) or 0.0
            price = safe_float(tx.findtext(".//transactionAmounts/transactionPricePerShare/value")) or 0.0
            if code == "P":
                total_buy_shares += shares
                total_buy_val += shares * price
            elif code == "S":
                total_sell_shares += shares
                total_sell_val += shares * price
            elif code:
                other_codes.add(code)

        if total_buy_shares > 0 and total_sell_shares == 0:
            action = "公開市場買進 (P)"
            shares = total_buy_shares
            est_val = total_buy_val
        elif total_sell_shares > 0 and total_buy_shares == 0:
            action = "公開市場賣出 (S)"
            shares = total_sell_shares
            est_val = total_sell_val
        elif total_buy_shares > 0 and total_sell_shares > 0:
            action = "買賣皆有 (P/S)"
            shares = total_buy_shares - total_sell_shares
            est_val = total_buy_val - total_sell_val
        else:
            action = f"股權變動/授予 ({','.join(sorted(other_codes)) or 'Form 4'})"
            shares = 0.0
            est_val = 0.0

        return {
            "insider": owner.strip(),
            "role": title.strip(),
            "action": action,
            "shares": int(round(shares)),
            "estValueUsd": round(est_val, 0),
        }
    except Exception:
        return None


def fetch_sec_whales():
    insiders = []
    funds = []
    cutoff = (datetime.now(timezone.utc) - timedelta(days=45)).strftime("%Y-%m-%d")

    # 1. Company Form 4 & SC 13D/13G
    for ticker, name, cik in SEC_COMPANIES:
        try:
            url = f"https://data.sec.gov/submissions/CIK{cik}.json"
            data = json.loads(fetch_url_text(url, SEC_HEADERS, timeout=15))
            recent = data.get("filings", {}).get("recent", {})
            forms = recent.get("form", [])
            dates = recent.get("filingDate", [])
            accs = recent.get("accessionNumber", [])
            docs = recent.get("primaryDocument", [])

            found_for_ticker = 0
            for form, fdate, acc, doc in zip(forms, dates, accs, docs):
                if fdate < cutoff:
                    continue
                if form not in ("4", "SC 13D", "SC 13D/A", "SC 13G", "SC 13G/A"):
                    continue
                acc_nodash = acc.replace("-", "")
                cik_int = str(int(cik))
                # primaryDocument sometimes has an XSL stylesheet prefix like xslF345X05/form4.xml
                raw_doc = doc.split("/")[-1] if "/" in doc else doc
                view_url = f"https://www.sec.gov/Archives/edgar/data/{cik_int}/{acc_nodash}/{doc}"
                xml_url = f"https://www.sec.gov/Archives/edgar/data/{cik_int}/{acc_nodash}/{raw_doc}"

                entry = {
                    "ticker": ticker,
                    "company": name,
                    "form": form,
                    "filingDate": fdate,
                    "insider": "",
                    "role": "",
                    "action": "5%以上大股東持股申報" if form.startswith("SC 13") else "內部人股權申報",
                    "shares": 0,
                    "estValueUsd": 0,
                    "sourceName": "SEC EDGAR",
                    "sourceUrl": view_url,
                }

                if form == "4" and raw_doc.lower().endswith(".xml") and found_for_ticker < 2:
                    try:
                        time.sleep(0.15)
                        xml_text = fetch_url_text(xml_url, SEC_HEADERS, timeout=12)
                        parsed = parse_form4_xml(xml_text)
                        if parsed:
                            entry.update(parsed)
                    except Exception:
                        pass

                insiders.append(entry)
                found_for_ticker += 1
                if found_for_ticker >= 2:
                    break
            time.sleep(0.15)
        except Exception as exc:
            print(f"[WARN] SEC company {ticker}: {exc}")

    insiders.sort(key=lambda x: x["filingDate"], reverse=True)

    # 2. Institutional 13F-HR filings
    for fund_name, cik in SEC_FUNDS:
        try:
            url = f"https://data.sec.gov/submissions/CIK{cik}.json"
            data = json.loads(fetch_url_text(url, SEC_HEADERS, timeout=15))
            recent = data.get("filings", {}).get("recent", {})
            forms = recent.get("form", [])
            dates = recent.get("filingDate", [])
            rdates = recent.get("reportDate", [])
            accs = recent.get("accessionNumber", [])
            docs = recent.get("primaryDocument", [])

            for form, fdate, rdate, acc, doc in zip(forms, dates, rdates, accs, docs):
                if form in ("13F-HR", "13F-HR/A"):
                    acc_nodash = acc.replace("-", "")
                    cik_int = str(int(cik))
                    index_url = f"https://www.sec.gov/Archives/edgar/data/{cik_int}/{acc_nodash}/{acc}-index.htm"
                    funds.append({
                        "fund": fund_name,
                        "form": form,
                        "filingDate": fdate,
                        "reportPeriod": rdate,
                        "sourceName": "SEC EDGAR 13F",
                        "sourceUrl": index_url,
                    })
                    break
            time.sleep(0.15)
        except Exception as exc:
            print(f"[WARN] SEC fund {fund_name}: {exc}")

    funds.sort(key=lambda x: x["filingDate"], reverse=True)
    return insiders[:16], funds


def fetch_cftc_cot(prev_reports=None):
    """Fetch official CFTC Commitments of Traders (Financial & Commodity futures) with WoW net change."""
    cot_items = []
    source_url = "https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm"

    # Financial Futures (Asset Manager & Leveraged Funds)
    try:
        txt = fetch_url_text("https://www.cftc.gov/dea/newcot/FinFutWk.txt", STD_HEADERS, timeout=20)
        targets = [
            ("E-MINI S&P 500", "小 S&P 500 期貨 (ES)"),
            ("NASDAQ MINI", "小那斯達克期貨 (NQ)"),
            ("NASDAQ-100 CONSOLIDATED", "那斯達克 100 期貨 (NQ)"),
            ("BITCOIN - CHICAGO MERCANTILE EXCHANGE", "CME 比特幣期貨 (BTC)"),
        ]
        seen = set()
        for row in csv.reader(io.StringIO(txt)):
            if len(row) < 16:
                continue
            mkt = row[0].strip().upper()
            for needle, label in targets:
                if needle in mkt and label not in seen:
                    report_date = row[2].strip()
                    # CFTC FinFutWk columns (0-based):
                    # 7=OI, 11=Asset_Mgr_Long, 12=Asset_Mgr_Short, 14=Lev_Money_Long, 15=Lev_Money_Short
                    # 28=Change_in_Asset_Mgr_Long_All, 29=Change_in_Asset_Mgr_Short_All
                    # 31=Change_in_Lev_Money_Long_All, 32=Change_in_Lev_Money_Short_All
                    am_long = int(safe_float(row[11]) or 0)
                    am_short = int(safe_float(row[12]) or 0)
                    lev_long = int(safe_float(row[14]) or 0)
                    lev_short = int(safe_float(row[15]) or 0)
                    chg_am_l = safe_float(row[28]) if len(row) > 29 else None
                    chg_am_s = safe_float(row[29]) if len(row) > 29 else None
                    change_net = (
                        int(round(chg_am_l - chg_am_s))
                        if (chg_am_l is not None and chg_am_s is not None)
                        else None
                    )
                    chg_lev_l = safe_float(row[31]) if len(row) > 32 else None
                    chg_lev_s = safe_float(row[32]) if len(row) > 32 else None
                    sec_change_net = (
                        int(round(chg_lev_l - chg_lev_s))
                        if (chg_lev_l is not None and chg_lev_s is not None)
                        else None
                    )
                    cot_items.append({
                        "market": label,
                        "reportDate": report_date,
                        "group": "資產管理機構 (Asset Mgr)",
                        "long": am_long,
                        "short": am_short,
                        "net": am_long - am_short,
                        "changeNet": change_net,
                        "secondaryGroup": "槓桿基金 (Leveraged)",
                        "secondaryNet": lev_long - lev_short,
                        "secondaryChangeNet": sec_change_net,
                        "sourceName": "CFTC COT 官方報告",
                        "sourceUrl": source_url,
                    })
                    seen.add(label)
                    break
    except Exception as exc:
        print(f"[WARN] CFTC FinFutWk: {exc}")

    # Disaggregated Commodities (Managed Money: Gold, Silver, Crude Oil)
    try:
        txt = fetch_url_text("https://www.cftc.gov/dea/newcot/f_disagg.txt", STD_HEADERS, timeout=20)
        targets = [
            ("GOLD - COMMODITY EXCHANGE INC.", "COMEX 黃金期貨 (GC)"),
            ("SILVER - COMMODITY EXCHANGE INC.", "COMEX 白銀期貨 (SI)"),
            ("CRUDE OIL, LIGHT SWEET - NEW YORK MERCANTILE EXCHANGE", "WTI 原油期貨 (CL)"),
        ]
        seen = set()
        for row in csv.reader(io.StringIO(txt)):
            if len(row) < 16:
                continue
            mkt = row[0].strip().upper()
            for needle, label in targets:
                if needle in mkt and label not in seen:
                    report_date = row[2].strip()
                    # Disaggregated f_disagg columns (0-based):
                    # 13=M_Money_Positions_Long_All, 14=M_Money_Positions_Short_All
                    # 61=Change_in_M_Money_Long_All, 62=Change_in_M_Money_Short_All
                    mm_long = int(safe_float(row[13]) or 0)
                    mm_short = int(safe_float(row[14]) or 0)
                    chg_mm_l = safe_float(row[61]) if len(row) > 62 else None
                    chg_mm_s = safe_float(row[62]) if len(row) > 62 else None
                    change_net = (
                        int(round(chg_mm_l - chg_mm_s))
                        if (chg_mm_l is not None and chg_mm_s is not None)
                        else None
                    )
                    cot_items.append({
                        "market": label,
                        "reportDate": report_date,
                        "group": "管理基金 (Managed Money)",
                        "long": mm_long,
                        "short": mm_short,
                        "net": mm_long - mm_short,
                        "changeNet": change_net,
                        "secondaryGroup": "",
                        "secondaryNet": None,
                        "secondaryChangeNet": None,
                        "sourceName": "CFTC COT 官方報告",
                        "sourceUrl": source_url,
                    })
                    seen.add(label)
                    break
    except Exception as exc:
        print(f"[WARN] CFTC f_disagg: {exc}")

    # Fallback: compute WoW changeNet from prior archived reportDate if missing
    if prev_reports:
        for item in cot_items:
            if item.get("changeNet") is not None:
                continue
            curr_rd = item.get("reportDate") or ""
            best_prev = None
            for r in prev_reports:
                for p in (r.get("cftcCot") or []):
                    if p.get("market") != item["market"]:
                        continue
                    prev_rd = p.get("reportDate") or ""
                    if prev_rd and curr_rd and prev_rd < curr_rd and p.get("net") is not None:
                        if best_prev is None or prev_rd > best_prev["reportDate"]:
                            best_prev = p
            if best_prev is not None:
                item["changeNet"] = int(item["net"] - best_prev["net"])

    return cot_items


def build_summary_bullets(benchmarks, flows, insiders, cot_items):
    bullets = []
    bmap = {b["symbol"]: b for b in benchmarks}
    spy = bmap.get("SPY")
    qqq = bmap.get("QQQ")
    vix = bmap.get("^VIX")
    tlt = bmap.get("TLT")
    gld = bmap.get("GLD")

    if spy and qqq:
        mood = "偏多（Risk-On）" if spy["changePct"] > 0.2 and qqq["changePct"] > 0.2 else (
            "偏保守（Risk-Off）" if spy["changePct"] < -0.2 and qqq["changePct"] < -0.2 else "震盪整理"
        )
        vix_str = f"，VIX 恐慌指數報 {vix['price']} ({vix['changePct']:+.2f}%)" if vix else ""
        bullets.append(
            f"美股大盤格局{mood}：SPY 收 {spy['price']} ({spy['changePct']:+.2f}%)、QQQ 收 {qqq['price']} ({qqq['changePct']:+.2f}%){vix_str}。"
        )

    if flows:
        inflows = [f for f in flows if f["changePct"] > 0 and f["relVol"] >= 1.15]
        outflows = [f for f in flows if f["changePct"] < 0 and f["relVol"] >= 1.15]
        top_up = sorted(flows, key=lambda x: x["changePct"], reverse=True)[:3]
        top_dn = sorted(flows, key=lambda x: x["changePct"])[:2]
        if inflows:
            names = "、".join(f"{f['symbol']}({f['changePct']:+.2f}%, {f['relVol']}x量)" for f in inflows[:3])
            bullets.append(f"爆量資金流入焦點：{names}。")
        else:
            names = "、".join(f"{f['symbol']}({f['changePct']:+.2f}%)" for f in top_up)
            bullets.append(f"盤面領漲權值／板塊：{names}。")
        if outflows:
            names = "、".join(f"{f['symbol']}({f['changePct']:+.2f}%, {f['relVol']}x量)" for f in outflows[:3])
            bullets.append(f"量增調節／資金流出：{names}。")
        elif top_dn:
            names = "、".join(f"{f['symbol']}({f['changePct']:+.2f}%)" for f in top_dn)
            bullets.append(f"盤面相對偏弱標的：{names}。")

    if tlt or gld:
        parts = []
        if tlt:
            parts.append(f"長天期美債 TLT {tlt['changePct']:+.2f}%")
        if gld:
            parts.append(f"黃金 GLD {gld['changePct']:+.2f}%")
        bullets.append(f"避險與利率連動：{'；'.join(parts)}。")

    if insiders:
        buys = [x for x in insiders if "買進" in x.get("action", "")]
        sells = [x for x in insiders if "賣出" in x.get("action", "")]
        bullets.append(
            f"SEC EDGAR 近期追蹤到 {len(insiders)} 筆科技權值股內部人／大股東申報（其中公開市場買進 {len(buys)} 筆、賣出 {len(sells)} 筆），皆可點擊來源檢視原始文件。"
        )

    if cot_items:
        es = next((c for c in cot_items if "(ES)" in c["market"]), None)
        nq = next((c for c in cot_items if "(NQ)" in c["market"]), None)
        parts = []
        if es:
            parts.append(f"ES 資產管理機構淨部位 {es['net']:+,} 口")
        if nq:
            parts.append(f"NQ 資產管理機構淨部位 {nq['net']:+,} 口")
        if parts:
            bullets.append(f"CFTC 最新期貨大戶籌碼：{'、'.join(parts)}。")

    return bullets


NEWS_BLOCKLIST = (
    # Generic intraday / boilerplate noise
    "盤中快訊", "早盤速報", "盤中速報", "午盤速報", "盤前速報", "盤後速報",
    "開盤速報", "收盤快訊", "早盤快訊", "盤中焦點", "盤中解析", "早盤解析",
    "盤中點評", "盤中漲停", "盤中跌停",
    # Clickbait / sponsored / advertorial
    "廣編", "業配", "特企", "贊助", "廣告", "限時優惠", "買一送一", "超商優惠",
    "免費領", "抽獎", "贈品", "網驚呆", "網看傻", "網戰翻", "網嗨翻", "網友暴動",
    "網笑翻", "太神啦", "這1招", "3招教你", "專家曝1招", "sponsored", "advertorial",
    # Lottery / entertainment / lifestyle / horoscope / celebrity / local gossip
    "威力彩", "大樂透", "今彩539", "統一發票", "中獎號碼", "彩券", "刮刮樂",
    "星座", "運勢", "生肖", "命理", "塔羅", "風水", "八字", "算命",
    "娛樂", "女星", "男星", "藝人", "網紅", "網美", "離婚", "戀情", "緋聞",
    "婚禮", "出軌", "偷吃", "八卦", "綜藝", "演唱會", "電影票房", "戲劇",
    "美食", "旅遊", "打卡", "景點", "住宿", "餐廳", "手搖飲", "咖啡優惠",
    "氣象", "天氣預報", "地震", "颱風", "車禍", "酒駕", "命案",
    "horoscope", "lottery", "powerball", "mega millions", "celebrity",
)

# (concept_id, weight, ((term, word_boundary_for_ascii), ...))
# Grouping synonyms by concept prevents keyword-stuffed headlines from double-counting.
NEWS_KEYWORD_CONCEPTS = (
    # Macro & central banks
    ("fed", 4.0, (("聯準會", False), ("fed", True), ("fomc", True), ("federal reserve", False))),
    ("rate", 3.5, (("利率", False), ("降息", False), ("升息", False), ("rate cut", False))),
    ("inflation", 3.5, (("cpi", True), ("pce", True), ("通膨", False), ("inflation", True))),
    ("payroll", 3.5, (("非農", False), ("payroll", True))),
    ("treasury", 3.5, (("美債", False), ("殖利率", False), ("treasury", True))),
    ("tariff", 3.5, (("關稅", False), ("tariff", True))),
    ("central_bank", 3.0, (("央行", False),)),
    # Earnings & corporate events
    ("earnings", 3.5, (("財報", False), ("earnings", True))),
    ("revenue", 2.5, (("營收", False), ("法說", False))),
    ("guidance", 3.5, (("指引", False), ("guidance", True))),
    ("ma", 3.5, (("併購", False), ("acquisition", True))),
    # AI, semis & US mega-cap / indices
    ("ai", 3.0, (("ai", True),)),
    ("nvda", 3.5, (("輝達", False), ("nvda", True), ("nvidia", True))),
    ("tsmc", 3.5, (("台積電", False), ("tsm", True), ("tsmc", True), ("2330", True))),
    ("semi", 3.0, (("晶片", False), ("半導體", False), ("semiconductor", True), ("chip", True))),
    ("tech_idx", 2.5, (("科技股", False), ("那斯達克", False), ("那指", False), ("nasdaq", True))),
    ("sp500", 2.5, (("標普", False), ("s&p", True))),
    ("dow", 2.0, (("道瓊", False), ("dow", True))),
    # Crypto & commodities
    ("btc", 3.0, (("比特幣", False), ("btc", True), ("bitcoin", True))),
    ("gold", 3.0, (("黃金", False), ("gold", True))),
    ("oil", 3.0, (("原油", False), ("oil", True), ("opec", True))),
)

TRUSTED_NEWS_SOURCES = (
    # Tier 1 (+4.0)
    ("鉅亨網", 4.0), ("經濟日報", 4.0), ("工商時報", 4.0), ("中央社", 4.0),
    ("reuters", 4.0), ("路透", 4.0), ("bloomberg", 4.0), ("彭博", 4.0),
    ("wsj", 4.0), ("wall street journal", 4.0),
    ("financial times", 4.0), ("金融時報", 4.0), ("cnbc", 4.0),
    # Tier 2 (+2.5)
    ("財訊", 2.5), ("數位時代", 2.5), ("technews", 2.5), ("科技新報", 2.5),
    ("yahoo奇摩股市", 2.5), ("yahoo奇摩財經", 2.5), ("yahoo finance", 2.5),
    ("moneydj", 2.5),
)

NEWS_CATEGORY_RULES = (
    ("總經央行", (
        ("聯準會", False), ("fed", True), ("fomc", True), ("利率", False),
        ("降息", False), ("升息", False), ("cpi", True), ("pce", True),
        ("非農", False), ("通膨", False), ("美債", False), ("殖利率", False),
        ("關稅", False), ("央行", False), ("federal reserve", False),
        ("inflation", True), ("treasury", True), ("tariff", True),
        ("rate cut", False), ("payroll", True), ("gdp", True),
        ("美元", False), ("日圓", False),
    )),
    ("台股晶片", (
        ("台積電", False), ("tsm", True), ("tsmc", True), ("2330", True),
        ("半導體", False), ("晶片", False), ("台股", False), ("加權", False),
        ("晶圓", False), ("法說", False), ("外資", False),
        ("semiconductor", True), ("chip", True),
    )),
    ("商品BTC", (
        ("比特幣", False), ("btc", True), ("bitcoin", True), ("加密貨幣", False),
        ("以太幣", False), ("黃金", False), ("gold", True), ("白銀", False),
        ("原油", False), ("oil", True), ("opec", True), ("大宗商品", False),
    )),
    ("美股科技", (
        ("輝達", False), ("nvda", True), ("nvidia", True), ("ai", True),
        ("科技股", False), ("那斯達克", False), ("那指", False), ("nasdaq", True),
        ("標普", False), ("s&p", True), ("道瓊", False), ("美股", False),
        ("財報", False), ("營收", False), ("指引", False), ("併購", False),
        ("earnings", True), ("guidance", True), ("蘋果", False), ("微軟", False),
        ("谷歌", False), ("亞馬遜", False), ("meta", True), ("特斯拉", False),
        ("博通", False), ("amd", True), ("美光", False),
    )),
)

HIGH_IMPORTANCE_THRESHOLD = 8.0


def _term_matches(text_lower: str, term: str, word_boundary: bool) -> bool:
    if not word_boundary:
        return term in text_lower
    return re.search(rf"(?<![a-z0-9]){re.escape(term)}(?![a-z0-9])", text_lower) is not None


def _clean_news_title(raw_title: str, feed_name: str, source: str):
    title = raw_title.strip()
    if " - " in title:
        parts = title.rsplit(" - ", 1)
        if len(parts[0].strip()) >= 10:
            title = parts[0].strip()
            if source == feed_name:
                source = parts[1].strip()
    # Strip trailing boilerplate section tags like "| 全球財經| 全球" or " - 商品原物料 - 新聞"
    for sep in (" | ", "| ", "｜"):
        if sep in title:
            head = title.split(sep, 1)[0].strip()
            if len(head) >= 12:
                title = head
    title = re.sub(r"\s*-\s*(?:商品原物料|美股|國際財經|財經|新聞)(?:\s*-\s*新聞)?$", "", title).strip()
    return title, source


def _is_blocked_news(title: str) -> bool:
    if len(title) < 8:
        return True
    lower = title.lower()
    return any(term in lower for term in NEWS_BLOCKLIST)


def _classify_news_category(title: str) -> str:
    lower = title.lower()
    best_cat = "市場焦點"
    best_hits = 0
    for cat, terms in NEWS_CATEGORY_RULES:
        hits = sum(1 for term, wb in terms if _term_matches(lower, term, wb))
        if hits > best_hits:
            best_hits = hits
            best_cat = cat
    return best_cat


def _match_news_concepts(title: str) -> tuple[set[str], float]:
    lower = title.lower()
    matched = set()
    kw_score = 0.0
    for concept_id, weight, terms in NEWS_KEYWORD_CONCEPTS:
        if any(_term_matches(lower, term, wb) for term, wb in terms):
            matched.add(concept_id)
            kw_score += weight
    return matched, min(kw_score, 10.0)


def _score_news_item(
    title: str, source: str, pub_tw: datetime, now_tw: datetime, is_weekend: bool
) -> tuple[float, set[str]]:
    matched_concepts, kw_score = _match_news_concepts(title)

    src_lower = source.lower()
    src_bonus = 0.0
    for trusted, bonus in TRUSTED_NEWS_SOURCES:
        if trusted in src_lower:
            src_bonus = max(src_bonus, bonus)

    age_hours = max(0.0, (now_tw - pub_tw).total_seconds() / 3600.0)
    recency_bonus = max(0.0, 1.5 - age_hours / 48.0) if is_weekend else max(0.0, 2.0 - age_hours / 24.0)

    return round(kw_score + src_bonus + recency_bonus, 2), matched_concepts


def _news_tokens(title: str) -> set[str]:
    lower = title.lower()
    tokens = set(re.findall(r"[a-z0-9]{2,}", lower))
    for run in re.findall(r"[\u4e00-\u9fff]+", title):
        if len(run) == 1:
            tokens.add(run)
        else:
            for i in range(len(run) - 1):
                tokens.add(run[i:i + 2])
    return tokens


def _is_near_duplicate(
    title_a: str,
    tokens_a: set[str],
    title_b: str,
    tokens_b: set[str],
    concepts_a: set[str] | None = None,
    concepts_b: set[str] | None = None,
    same_day: bool = False,
) -> bool:
    norm_a = re.sub(r"[\W_]+", "", title_a.lower())
    norm_b = re.sub(r"[\W_]+", "", title_b.lower())
    if norm_a == norm_b:
        return True
    if len(tokens_a) < 3 or len(tokens_b) < 3:
        return norm_a[:24] == norm_b[:24]
    inter = len(tokens_a & tokens_b)
    union = len(tokens_a | tokens_b)
    jaccard = (inter / union) if union else 0.0
    overlap = (inter / min(len(tokens_a), len(tokens_b))) if inter else 0.0
    if jaccard >= 0.42 or overlap >= 0.65:
        return True
    if same_day and concepts_a and concepts_b:
        shared_concepts = len(concepts_a & concepts_b)
        if shared_concepts >= 3 or (shared_concepts >= 2 and overlap >= 0.25):
            return True
    return False


def fetch_important_news(now_tw: datetime):
    """
    Fetch and curate high-signal financial news (Taipei time):
    - On Mondays (weekday == 0): collects Saturday & Sunday weekend news recap.
    - On Tue-Fri (and weekends if run manually): collects latest 24-36h important daily news.
    Scores candidates transparently by macro/market/earnings/sector keywords, trusted financial
    source bonus, and recency; filters clickbait/noise; deduplicates near-identical stories.
    """
    is_monday = now_tw.weekday() == 0 or os.environ.get("FORCE_WEEKEND_NEWS") == "1"

    sat_date = None
    sun_date = None
    if is_monday:
        days_since_sun = (now_tw.weekday() + 1) % 7
        if days_since_sun == 0:
            days_since_sun = 7
        sun_dt = now_tw - timedelta(days=days_since_sun)
        sat_dt = sun_dt - timedelta(days=1)
        sat_date = sat_dt.strftime("%Y-%m-%d")
        sun_date = sun_dt.strftime("%Y-%m-%d")
        target_dates = {
            sat_date: f"週六 {sat_dt.strftime('%m/%d')}",
            sun_date: f"週日 {sun_dt.strftime('%m/%d')}",
        }
        window_str = "4d"
        news_mode = "weekend"
    else:
        today_dt = now_tw
        yest_dt = now_tw - timedelta(days=1)
        target_dates = {
            today_dt.strftime("%Y-%m-%d"): f"今日 {today_dt.strftime('%m/%d')}",
            yest_dt.strftime("%Y-%m-%d"): f"昨日 {yest_dt.strftime('%m/%d')}",
        }
        window_str = "2d"
        news_mode = "weekday"

    rss_urls = [
        (
            "Google News 美股財經",
            "https://news.google.com/rss/search?q="
            + urllib.parse.quote(f"美股 OR 聯準會 OR 台積電 OR 輝達 OR 比特幣 OR 黃金 OR 原油 when:{window_str}")
            + "&hl=zh-TW&gl=TW&ceid=TW:zh-Hant",
        ),
        (
            "Google News 總經財報",
            "https://news.google.com/rss/search?q="
            + urllib.parse.quote(f"降息 OR CPI OR 非農 OR 財報 OR 半導體 OR AI OR 美債 OR 關稅 when:{window_str}")
            + "&hl=zh-TW&gl=TW&ceid=TW:zh-Hant",
        ),
        (
            "Google News 財經頭條",
            "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=zh-TW&gl=TW&ceid=TW:zh-Hant",
        ),
        (
            "CNBC Markets",
            "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114",
        ),
    ]

    candidates = []
    for feed_name, url in rss_urls:
        try:
            xml_text = fetch_url_text(url, STD_HEADERS, timeout=15)
            root = ET.fromstring(xml_text)
            for item in root.findall(".//item"):
                raw_title = (item.findtext("title") or "").strip()
                link = (item.findtext("link") or "").strip()
                pub_raw = (item.findtext("pubDate") or "").strip()
                src_el = item.find("source")
                source = (src_el.text.strip() if (src_el is not None and src_el.text) else feed_name)

                if not raw_title or not pub_raw:
                    continue
                try:
                    pub_dt = email.utils.parsedate_to_datetime(pub_raw)
                    if pub_dt.tzinfo is None:
                        pub_dt = pub_dt.replace(tzinfo=timezone.utc)
                    pub_tw = pub_dt.astimezone(TW_TZ)
                except Exception:
                    continue

                pub_date_str = pub_tw.strftime("%Y-%m-%d")
                if pub_date_str not in target_dates:
                    continue

                title, source = _clean_news_title(raw_title, feed_name, source)
                if _is_blocked_news(title):
                    continue

                score, matched_concepts = _score_news_item(title, source, pub_tw, now_tw, is_monday)
                category = _classify_news_category(title)
                importance = "high" if score >= HIGH_IMPORTANCE_THRESHOLD else "normal"

                candidates.append({
                    "title": title,
                    "source": source,
                    "url": link,
                    "publishedDate": pub_date_str,
                    "dayLabel": target_dates[pub_date_str],
                    "category": category,
                    "importance": importance,
                    "score": score,
                    "ts": int(pub_tw.timestamp()),
                    "_tokens": _news_tokens(title),
                    "_concepts": matched_concepts,
                })
        except Exception as exc:
            print(f"[WARN] News RSS ({feed_name}): {exc}")

    # Sort highest-signal first so deduplication always keeps the best-sourced version
    candidates.sort(key=lambda x: (x["score"], x["ts"]), reverse=True)

    deduped = []
    for cand in candidates:
        if any(
            _is_near_duplicate(
                cand["title"],
                cand["_tokens"],
                kept["title"],
                kept["_tokens"],
                cand["_concepts"],
                kept["_concepts"],
                same_day=(cand["publishedDate"] == kept["publishedDate"]),
            )
            for kept in deduped
        ):
            continue
        deduped.append(cand)

    # Select top 6; on Mondays ensure both Saturday and Sunday are represented if both exist
    if is_monday and sat_date and sun_date:
        sat_items = [x for x in deduped if x["publishedDate"] == sat_date]
        sun_items = [x for x in deduped if x["publishedDate"] == sun_date]
        if sat_items and sun_items:
            selected = []
            selected_ids = set()
            for bucket in (sat_items[:2], sun_items[:2]):
                for item in bucket:
                    if id(item) not in selected_ids:
                        selected.append(item)
                        selected_ids.add(id(item))
            for item in deduped:
                if len(selected) >= 6:
                    break
                if id(item) not in selected_ids:
                    selected.append(item)
                    selected_ids.add(id(item))
            selected.sort(key=lambda x: (x["score"], x["ts"]), reverse=True)
        else:
            selected = deduped[:6]
    else:
        selected = deduped[:6]

    items = [
        {k: v for k, v in item.items() if k not in ("ts", "_tokens", "_concepts")}
        for item in selected
    ]
    return news_mode, items


WEEKDAY_ZH = ("週一", "週二", "週三", "週四", "週五", "週六", "週日")


def _format_tw_day_label(d: date) -> str:
    return f"{d.strftime('%m/%d')} ({WEEKDAY_ZH[d.weekday()]})"


def _coerce_to_date(val) -> date | None:
    if val is None:
        return None
    if isinstance(val, datetime):
        return val.date()
    if isinstance(val, date):
        return val
    if hasattr(val, "to_pydatetime"):
        try:
            return val.to_pydatetime().date()
        except Exception:
            pass
    if isinstance(val, str):
        m = re.match(r"^(\d{4})-(\d{2})-(\d{2})", val.strip())
        if m:
            try:
                return date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
            except Exception:
                return None
    return None


def _extract_earnings_dates(tk) -> list[date]:
    found: list[date] = []
    # 1. Try tk.calendar (dict in yfinance >= 0.2.x, or DataFrame in older versions)
    try:
        cal = tk.calendar
        raw_vals = []
        if isinstance(cal, dict):
            val = cal.get("Earnings Date")
            if isinstance(val, (list, tuple)):
                raw_vals.extend(val)
            elif val is not None:
                raw_vals.append(val)
        elif cal is not None and hasattr(cal, "index") and "Earnings Date" in cal.index:
            row = cal.loc["Earnings Date"]
            raw_vals.extend(list(row.values) if hasattr(row, "values") else [row])
        for rv in raw_vals:
            d = _coerce_to_date(rv)
            if d:
                found.append(d)
    except Exception:
        pass

    # 2. Fallback to get_earnings_dates(limit=2)
    if not found:
        try:
            edf = tk.get_earnings_dates(limit=2)
            if edf is not None and not edf.empty:
                for idx in edf.index:
                    d = _coerce_to_date(idx)
                    if d:
                        found.append(d)
        except Exception:
            pass

    return sorted(set(found))


def fetch_upcoming_events(now_tw: datetime) -> list[dict]:
    """
    Build an upcoming 14-day financial events calendar:
    1. Big Tech & TSM earnings dates (9 giants) via yfinance.
    2. Deterministic US macro event windows (NFP first Friday, CPI 10th-15th, PCE last Friday).
    3. Google News RSS check for upcoming FOMC/Fed rate decision mentions.
    Returns up to 6 sorted events.
    """
    today = now_tw.date()
    end_date = today + timedelta(days=14)
    events: list[dict] = []

    # 1. Big Tech & TSM earnings (within next 14 days)
    earnings_targets = [(sym, name) for sym, name, _ in SEC_COMPANIES] + [("TSM", "台積電 ADR")]
    for sym, name in earnings_targets:
        try:
            tk = yf.Ticker(sym)
            edates = _extract_earnings_dates(tk)
            upcoming = [d for d in edates if today <= d <= end_date]
            if upcoming:
                d = upcoming[0]
                events.append({
                    "date": d.strftime("%Y-%m-%d"),
                    "dayLabel": _format_tw_day_label(d),
                    "category": "財報",
                    "title": f"{name} ({sym}) 財報公布",
                    "impact": "high",
                    "sourceUrl": f"https://finance.yahoo.com/quote/{urllib.parse.quote(sym)}",
                })
        except Exception as exc:
            print(f"[WARN] Upcoming earnings {sym}: {exc}")

    # 2. Deterministic US macro event windows within next 14 days
    months_to_check = sorted({(today.year, today.month), (end_date.year, end_date.month)})
    for yr, mo in months_to_check:
        first_day = date(yr, mo, 1)
        # First Friday of month: NFP
        first_friday = first_day + timedelta(days=(4 - first_day.weekday()) % 7)
        if today <= first_friday <= end_date:
            events.append({
                "date": first_friday.strftime("%Y-%m-%d"),
                "dayLabel": _format_tw_day_label(first_friday),
                "category": "總經",
                "title": "美國非農就業報告 (NFP)",
                "impact": "high",
                "sourceUrl": "https://www.bls.gov/schedule/news_release/empsit.htm",
            })

        # Mid-month 10th-15th Tue/Wed/Thu watch: CPI
        cpi_candidates = [
            date(yr, mo, day_num)
            for day_num in range(10, 16)
            if date(yr, mo, day_num).weekday() in (1, 2, 3)
        ]
        # Prefer Wednesday in 10..15; otherwise earliest Tue/Thu in 10..15
        cpi_weds = [d for d in cpi_candidates if d.weekday() == 2]
        cpi_date = cpi_weds[0] if cpi_weds else (cpi_candidates[0] if cpi_candidates else None)
        if cpi_date and today <= cpi_date <= end_date:
            events.append({
                "date": cpi_date.strftime("%Y-%m-%d"),
                "dayLabel": _format_tw_day_label(cpi_date),
                "category": "總經",
                "title": "美國 CPI 通膨數據視窗",
                "impact": "high",
                "sourceUrl": "https://www.bls.gov/schedule/news_release/cpi.htm",
            })

        # End-of-month last Friday: PCE
        next_month_first = date(yr + (mo // 12), (mo % 12) + 1, 1)
        last_day = next_month_first - timedelta(days=1)
        last_friday = last_day - timedelta(days=(last_day.weekday() - 4) % 7)
        if today <= last_friday <= end_date:
            events.append({
                "date": last_friday.strftime("%Y-%m-%d"),
                "dayLabel": _format_tw_day_label(last_friday),
                "category": "總經",
                "title": "美國 PCE 物價指數視窗",
                "impact": "medium",
                "sourceUrl": "https://www.bea.gov/news/schedule",
            })

    # 3. Check Google News RSS for upcoming FOMC / Fed rate decision mentions
    try:
        fomc_url = (
            "https://news.google.com/rss/search?q="
            + urllib.parse.quote('FOMC OR 聯準會利率決議 OR "Fed rate decision" when:7d')
            + "&hl=zh-TW&gl=TW&ceid=TW:zh-Hant"
        )
        xml_text = fetch_url_text(fomc_url, STD_HEADERS, timeout=12)
        root = ET.fromstring(xml_text)
        fomc_added = False
        for item in root.findall(".//item"):
            if fomc_added:
                break
            raw_title = (item.findtext("title") or "").strip()
            link = (item.findtext("link") or "").strip() or "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"
            lower = raw_title.lower()
            if not any(k in lower for k in ("fomc", "利率決議", "利率會議", "fed rate decision", "聯準會會議")):
                continue

            matched_date = None
            m = re.search(r"(\d{1,2})\s*[月/]\s*(\d{1,2})\s*日?", raw_title)
            if m:
                mo_i, da_i = int(m.group(1)), int(m.group(2))
                for cand_yr in (today.year, today.year + 1):
                    try:
                        cand = date(cand_yr, mo_i, da_i)
                        if today <= cand <= end_date:
                            matched_date = cand
                            break
                    except ValueError:
                        continue

            if matched_date is None:
                # Map "本週" / "下週" FOMC mentions to that week's Wednesday (FOMC decision day)
                this_wed = today + timedelta(days=(2 - today.weekday()))
                if "本週" in raw_title or "本周" in raw_title or "this week" in lower:
                    if today <= this_wed <= end_date:
                        matched_date = this_wed
                elif "下週" in raw_title or "下周" in raw_title or "next week" in lower:
                    next_wed = this_wed + timedelta(days=7)
                    if today <= next_wed <= end_date:
                        matched_date = next_wed

            if matched_date is not None:
                events.append({
                    "date": matched_date.strftime("%Y-%m-%d"),
                    "dayLabel": _format_tw_day_label(matched_date),
                    "category": "總經",
                    "title": "FOMC 聯準會利率決議",
                    "impact": "high",
                    "sourceUrl": link,
                })
                fomc_added = True
    except Exception as exc:
        print(f"[WARN] Upcoming FOMC RSS: {exc}")

    # Deduplicate by (date, title) and sort chronologically (high impact first on same date)
    deduped: list[dict] = []
    seen_keys: set[tuple[str, str]] = set()
    for ev in events:
        key = (ev["date"], ev["title"])
        if key not in seen_keys:
            seen_keys.add(key)
            deduped.append(ev)

    deduped.sort(key=lambda e: (e["date"], 0 if e["impact"] == "high" else 1, e["category"], e["title"]))
    return deduped[:6]


def main():
    now_tw = datetime.now(TW_TZ)

    # Load existing archived weekday reports early (used for CFTC WoW fallback and upsert)
    archive = {"reports": []}
    if DATA_FILE.exists():
        try:
            archive = json.loads(DATA_FILE.read_text(encoding="utf-8"))
        except Exception:
            archive = {"reports": []}

    print("Fetching US market benchmarks & volume flow...")
    trade_date, benchmarks, flows = fetch_market_and_flow()
    report_date = trade_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")

    print("Fetching SEC EDGAR Form 4 & 13F-HR filings...")
    insiders, funds = fetch_sec_whales()

    print("Fetching CFTC COT institutional positioning...")
    cot_items = fetch_cftc_cot(prev_reports=archive.get("reports", []))

    print("Fetching important financial news (weekday daily / Monday weekend recap)...")
    news_mode, important_news = fetch_important_news(now_tw)

    print("Fetching upcoming 14-day financial events calendar...")
    upcoming_events = fetch_upcoming_events(now_tw)

    summary = build_summary_bullets(benchmarks, flows, insiders, cot_items)

    prev_same = next((r for r in archive.get("reports", []) if r.get("date") == report_date), None)
    if not important_news and prev_same:
        important_news = prev_same.get("importantNews") or prev_same.get("weekendNews") or []
        news_mode = prev_same.get("newsMode") or news_mode

    report = {
        "date": report_date,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "summary": summary,
        "newsMode": news_mode,
        "importantNews": important_news,
        "weekendNews": important_news if news_mode == "weekend" else [],
        "upcomingEvents": upcoming_events,
        "benchmarks": benchmarks,
        "volumeFlow": flows,
        "secInsiders": insiders,
        "secFunds13F": funds,
        "cftcCot": cot_items,
    }

    existing = [r for r in archive.get("reports", []) if r.get("date") != report_date]
    existing.insert(0, report)
    existing.sort(key=lambda r: r.get("date", ""), reverse=True)
    archive = {
        "updatedAt": report["generatedAt"],
        "reports": existing[:30],
    }

    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(archive, ensure_ascii=False, indent=2)
    DATA_FILE.write_text(text, encoding="utf-8")
    OUT_FILE.write_text(text, encoding="utf-8")

    print(
        f"[OK] Daily report for {report_date}: "
        f"{len(benchmarks)} benchmarks, {len(flows)} flows, "
        f"{len(insiders)} SEC insiders, {len(funds)} 13F funds, "
        f"{len(cot_items)} CFTC COT items, {len(important_news)} {news_mode} news, "
        f"{len(upcoming_events)} upcoming events."
    )


if __name__ == "__main__":
    main()
