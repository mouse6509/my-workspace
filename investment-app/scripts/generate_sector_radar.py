#!/usr/bin/env python3
"""
Generate a Lazy-Investor Sector Rotation & Top Leaders Radar (sector-radar.json).
Uses real 6-month daily OHLCV from Yahoo Finance (yfinance) to rank:
- 8 Major US Sectors + Top 3-4 Market-Cap Leaders in each sector
- Taiwan Core Top Leaders (benchmarked against 0050.TW)

Computes 5D / 20D / 60D returns, Relative Strength vs Benchmark (SPY / 0050.TW),
MA20/MA60 trend alignment, RSI(14), 0-100 composite score, and traffic-light verdict.
"""

import json
import math
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path

import yfinance as yf

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "sector-radar.json"
OUT_FILE = BASE_DIR / "public" / "sector-radar.json"

SECTORS = [
    {
        "id": "semi",
        "market": "US",
        "name": "AI 與半導體",
        "etf": "SMH",
        "etfName": "VanEck 半導體 ETF",
        "benchmark": "SPY",
        "leaders": [
            ("NVDA", "NVIDIA 輝達"),
            ("AVGO", "Broadcom 博通"),
            ("TSM", "台積電 ADR"),
            ("AMD", "AMD 超微"),
        ],
    },
    {
        "id": "tech",
        "market": "US",
        "name": "大型科技與雲端軟體",
        "etf": "XLK",
        "etfName": "科技板塊 ETF",
        "benchmark": "SPY",
        "leaders": [
            ("AAPL", "Apple 蘋果"),
            ("MSFT", "Microsoft 微軟"),
            ("ORCL", "Oracle 甲骨文"),
            ("PLTR", "Palantir"),
        ],
    },
    {
        "id": "comm",
        "market": "US",
        "name": "網路平台與通訊媒體",
        "etf": "XLC",
        "etfName": "通訊服務 ETF",
        "benchmark": "SPY",
        "leaders": [
            ("META", "Meta"),
            ("GOOGL", "Alphabet (Google)"),
            ("NFLX", "Netflix"),
        ],
    },
    {
        "id": "cons",
        "market": "US",
        "name": "消費零售與電動車",
        "etf": "XLY",
        "etfName": "非必需消費 ETF",
        "benchmark": "SPY",
        "leaders": [
            ("AMZN", "Amazon 亞馬遜"),
            ("TSLA", "Tesla 特斯拉"),
            ("COST", "Costco 好市多"),
        ],
    },
    {
        "id": "fin",
        "market": "US",
        "name": "金融與大型銀行",
        "etf": "XLF",
        "etfName": "金融板塊 ETF",
        "benchmark": "SPY",
        "leaders": [
            ("BRK-B", "Berkshire 波克夏"),
            ("JPM", "JPMorgan 摩根大通"),
            ("V", "Visa"),
        ],
    },
    {
        "id": "health",
        "market": "US",
        "name": "醫療保健與製藥",
        "etf": "XLV",
        "etfName": "醫療保健 ETF",
        "benchmark": "SPY",
        "leaders": [
            ("LLY", "Eli Lilly 禮來"),
            ("UNH", "UnitedHealth"),
            ("ABBV", "AbbVie 艾伯維"),
        ],
    },
    {
        "id": "energy",
        "market": "US",
        "name": "能源與石油龍頭",
        "etf": "XLE",
        "etfName": "能源板塊 ETF",
        "benchmark": "SPY",
        "leaders": [
            ("XOM", "ExxonMobil 艾克森美孚"),
            ("CVX", "Chevron 雪佛龍"),
            ("COP", "ConocoPhillips"),
        ],
    },
    {
        "id": "ind",
        "market": "US",
        "name": "工業製造與航太基礎建設",
        "etf": "XLI",
        "etfName": "工業板塊 ETF",
        "benchmark": "SPY",
        "leaders": [
            ("GE", "GE Aerospace"),
            ("CAT", "Caterpillar 開拓重工"),
            ("RTX", "RTX 雷神"),
        ],
    },
    {
        "id": "tw_core",
        "market": "TW",
        "name": "台股核心權值龍頭",
        "etf": "0050.TW",
        "etfName": "元大台灣50",
        "benchmark": "0050.TW",
        "leaders": [
            ("2330.TW", "台積電"),
            ("2454.TW", "聯發科"),
            ("2317.TW", "鴻海"),
            ("2308.TW", "台達電"),
            ("2881.TW", "富邦金"),
        ],
    },
]


def safe_float(val):
    if val is None:
        return None
    try:
        f = float(val)
        return None if math.isnan(f) or math.isinf(f) else f
    except Exception:
        return None


def calc_rsi(closes, period=14):
    if len(closes) <= period:
        return 50.0
    gains = 0.0
    losses = 0.0
    for i in range(1, period + 1):
        d = closes[i] - closes[i - 1]
        if d >= 0:
            gains += d
        else:
            losses -= d
    avg_g = gains / period
    avg_l = losses / period
    for i in range(period + 1, len(closes)):
        d = closes[i] - closes[i - 1]
        g = d if d > 0 else 0.0
        l = -d if d < 0 else 0.0
        avg_g = (avg_g * (period - 1) + g) / period
        avg_l = (avg_l * (period - 1) + l) / period
    if avg_l == 0:
        return 100.0
    rs = avg_g / avg_l
    return 100.0 - (100.0 / (1.0 + rs))


def analyze_series(sym, name, df, bench_20d):
    if df is None or df.empty:
        return None
    df = df.dropna(subset=["Close"])
    closes = [safe_float(x) for x in df["Close"].tolist()]
    closes = [c for c in closes if c is not None]
    if len(closes) < 25:
        return None

    price = closes[-1]
    prev1 = closes[-2]
    ret_1d = (price - prev1) / prev1 * 100.0
    ret_5d = (price - closes[-6]) / closes[-6] * 100.0 if len(closes) >= 6 else 0.0
    ret_20d = (price - closes[-21]) / closes[-21] * 100.0 if len(closes) >= 21 else 0.0
    ret_60d = (price - closes[-61]) / closes[-61] * 100.0 if len(closes) >= 61 else ret_20d

    ma20 = sum(closes[-20:]) / 20.0
    ma60 = sum(closes[-60:]) / 60.0 if len(closes) >= 60 else sum(closes) / len(closes)
    rsi = calc_rsi(closes, 14)
    dist20 = (price - ma20) / ma20 * 100.0
    rs_vs_bench = ret_20d - (bench_20d if bench_20d is not None else 0.0)

    # Composite score (0-100) for easy ranking
    score = 50.0
    if price > ma20:
        score += 12
    else:
        score -= 12
    if price > ma60:
        score += 12
    else:
        score -= 12
    if ma20 > ma60:
        score += 8
    else:
        score -= 8
    score += max(-15.0, min(15.0, rs_vs_bench * 1.5))
    score += max(-8.0, min(8.0, ret_5d * 1.2))
    score = int(round(max(5.0, min(98.0, score))))

    # Lazy Traffic-Light Verdict
    bullish = price > ma20 and ma20 > ma60
    bearish = price < ma20 and price < ma60
    if bullish and (rsi >= 72 or dist20 >= 8.5):
        light = "yellow"
        verdict = "短線過熱・等拉回"
        reason = f"趨勢偏多但 RSI={rsi:.0f}、月線乖離 {dist20:+.1f}%，不追高，等回測均線。"
    elif bullish and rs_vs_bench >= -1.0:
        light = "green"
        verdict = "強勢多頭・優先關注"
        reason = f"站穩月季線且近月跑贏基準 {rs_vs_bench:+.1f}%，拉回均線可留意。"
    elif bullish:
        light = "green"
        verdict = "穩健多頭・溫和輪動"
        reason = f"均線多頭排列，節奏較大盤溫和（RSI={rsi:.0f}）。"
    elif bearish:
        light = "red"
        verdict = "弱勢整理・暫時避開"
        reason = f"跌破月線與季線（近月 {ret_20d:+.1f}%），右側轉強前不急著接刀。"
    else:
        light = "gray"
        verdict = "震盪換手・先觀察"
        reason = f"均線糾結方向未明（近月 {ret_20d:+.1f}%），等站穩月線再動作。"

    return {
        "symbol": sym,
        "name": name,
        "currency": "TWD" if sym.endswith(".TW") else "USD",
        "price": round(price, 2),
        "ret1d": round(ret_1d, 2),
        "ret5d": round(ret_5d, 2),
        "ret20d": round(ret_20d, 2),
        "ret60d": round(ret_60d, 2),
        "rs20d": round(rs_vs_bench, 2),
        "rsi": round(rsi, 1),
        "dist20": round(dist20, 2),
        "score": score,
        "light": light,
        "verdict": verdict,
        "reason": reason,
        "sourceUrl": f"https://finance.yahoo.com/quote/{urllib.parse.quote(sym)}",
    }


def main():
    all_syms = {"SPY", "0050.TW"}
    for sec in SECTORS:
        all_syms.add(sec["etf"])
        for sym, _ in sec["leaders"]:
            all_syms.add(sym)

    sym_list = sorted(all_syms)
    print(f"Downloading 6mo history for {len(sym_list)} sector & leader symbols...")
    df_all = yf.download(
        sym_list,
        period="6mo",
        interval="1d",
        group_by="ticker",
        auto_adjust=False,
        progress=False,
        threads=False,
    )

    def get_df(sym):
        try:
            return df_all[sym] if sym in df_all.columns.get_level_values(0) else None
        except Exception:
            return None

    def get_20d_ret(sym):
        df = get_df(sym)
        if df is None or df.empty:
            return 0.0
        closes = [safe_float(x) for x in df["Close"].dropna().tolist()]
        closes = [c for c in closes if c is not None]
        if len(closes) < 21:
            return 0.0
        return (closes[-1] - closes[-21]) / closes[-21] * 100.0

    bench_rets = {
        "SPY": get_20d_ret("SPY"),
        "0050.TW": get_20d_ret("0050.TW"),
    }

    trade_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    spy_df = get_df("SPY")
    if spy_df is not None and not spy_df.dropna(subset=["Close"]).empty:
        trade_date = spy_df.dropna(subset=["Close"]).index[-1].strftime("%Y-%m-%d")

    sector_results = []
    all_leader_candidates = []

    for sec in SECTORS:
        b_ret = bench_rets.get(sec["benchmark"], 0.0)
        etf_stats = analyze_series(sec["etf"], sec["etfName"], get_df(sec["etf"]), b_ret)
        if not etf_stats:
            print(f"[WARN] Missing ETF {sec['etf']}")
            continue

        leaders_stats = []
        for sym, lname in sec["leaders"]:
            st = analyze_series(sym, lname, get_df(sym), b_ret)
            if st:
                st["sectorName"] = sec["name"]
                st["market"] = sec["market"]
                leaders_stats.append(st)
                all_leader_candidates.append(st)
            else:
                print(f"[WARN] Missing leader {sym}")

        leaders_stats.sort(key=lambda x: x["score"], reverse=True)
        sector_results.append({
            "id": sec["id"],
            "market": sec["market"],
            "name": sec["name"],
            "benchmark": sec["benchmark"],
            "etf": etf_stats,
            "leaders": leaders_stats,
        })

    # Rank US sectors by composite score
    us_sectors = sorted([s for s in sector_results if s["market"] == "US"], key=lambda s: s["etf"]["score"], reverse=True)
    tw_sectors = [s for s in sector_results if s["market"] == "TW"]
    ordered_sectors = us_sectors + tw_sectors

    top_sectors = [
        {"name": s["name"], "etf": s["etf"]["symbol"], "ret20d": s["etf"]["ret20d"], "score": s["etf"]["score"], "verdict": s["etf"]["verdict"]}
        for s in us_sectors[:3]
    ]
    weak_sectors = [
        {"name": s["name"], "etf": s["etf"]["symbol"], "ret20d": s["etf"]["ret20d"], "score": s["etf"]["score"], "verdict": s["etf"]["verdict"]}
        for s in reversed(us_sectors[-2:])
    ]

    # Top lazy picks: green light (bullish, not overbought) sorted by score
    green_picks = [c for c in all_leader_candidates if c["light"] == "green"]
    green_picks.sort(key=lambda x: (x["score"], x["rs20d"]), reverse=True)
    top_picks = green_picks[:6]

    payload = {
        "tradeDate": trade_date,
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "benchmarks20d": {k: round(v, 2) for k, v in bench_rets.items()},
        "lazySummary": {
            "topSectors": top_sectors,
            "weakSectors": weak_sectors,
            "topPicks": top_picks,
        },
        "sectors": ordered_sectors,
    }

    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, ensure_ascii=False, indent=2)
    DATA_FILE.write_text(text, encoding="utf-8")
    OUT_FILE.write_text(text, encoding="utf-8")
    print(f"[OK] Sector radar generated for {trade_date}: {len(ordered_sectors)} sectors, {len(all_leader_candidates)} leaders, {len(top_picks)} green picks.")


if __name__ == "__main__":
    main()
