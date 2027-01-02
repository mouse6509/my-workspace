#!/usr/bin/env python3
"""
Generate MA Touch Monitor + Adam Theory + Pivot Channel Squeeze dataset
(inspired by l1944tw-ian/ma-touch-monitor, MIT License).
Fetches real 5-minute intraday candles (5d) and daily candles (1mo) via yfinance
and writes investment-app/public/ma-monitor.json.
"""

import json
import math
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path

import yfinance as yf

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "ma-monitor.json"
OUT_FILE = BASE_DIR / "public" / "ma-monitor.json"

TARGETS = [
    {
        "symbol": "NQ=F",
        "name": "小那斯達克期貨 (NQ)",
        "currency": "USD",
        "unit": "pts",
        "thresholds": {"arm": 100, "touch": 30, "signal": 50, "reclaim": 20, "invalid": 100, "cooldown": 200},
    },
    {
        "symbol": "ES=F",
        "name": "小 S&P 500 期貨 (ES)",
        "currency": "USD",
        "unit": "pts",
        "thresholds": {"arm": 25, "touch": 8, "signal": 13, "reclaim": 5, "invalid": 25, "cooldown": 50},
    },
    {
        "symbol": "^TWII",
        "name": "台灣加權指數 (台指參考)",
        "currency": "TWD",
        "unit": "pts",
        "thresholds": {"arm": 100, "touch": 30, "signal": 50, "reclaim": 20, "invalid": 100, "cooldown": 200},
    },
    {
        "symbol": "BTC-USD",
        "name": "比特幣 (BTC)",
        "currency": "USD",
        "unit": "pct",
        "thresholds": {"arm": 0.26, "touch": 0.08, "signal": 0.13, "reclaim": 0.05, "invalid": 0.26, "cooldown": 0.50},
    },
    {
        "symbol": "GC=F",
        "name": "黃金期貨 (GC)",
        "currency": "USD",
        "unit": "pct",
        "thresholds": {"arm": 0.40, "touch": 0.12, "signal": 0.20, "reclaim": 0.08, "invalid": 0.40, "cooldown": 0.75},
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


def df_to_bars(df, limit=150):
    bars = []
    if df is None or df.empty:
        return bars
    for idx, row in df.tail(limit).iterrows():
        o = safe_float(row.get("Open"))
        h = safe_float(row.get("High"))
        l = safe_float(row.get("Low"))
        c = safe_float(row.get("Close"))
        if o is None or h is None or l is None or c is None:
            continue
        ts = int(idx.timestamp()) if hasattr(idx, "timestamp") else int(datetime.now(timezone.utc).timestamp())
        bars.append({
            "t": ts,
            "o": round(o, 2),
            "h": round(h, 2),
            "l": round(l, 2),
            "c": round(c, 2),
        })
    return bars


def calc_pivot_squeeze(daily_bars, latest_5m_ts=None):
    """
    Compute classic daily Pivot Points (P, R1, S1, R2, S2) from the prior completed trading day,
    and check Pivot Channel Squeeze: today's (R1 - S1) < yesterday's AND < 2 days ago.
    Skips an unclosed intraday daily bar if daily_bars[-1] belongs to today's ongoing session.
    """
    if not daily_bars or len(daily_bars) < 3:
        return None

    completed = list(daily_bars)
    if len(completed) >= 4:
        now_utc = datetime.now(timezone.utc)
        last_t = completed[-1]["t"]
        last_utc_date = datetime.fromtimestamp(last_t, tz=timezone.utc).date()
        is_today_utc = last_utc_date >= now_utc.date()
        is_active_intraday = (
            latest_5m_ts is not None
            and latest_5m_ts >= last_t
            and (now_utc.timestamp() - last_t) < 24 * 3600
            and (now_utc.timestamp() - latest_5m_ts) < 2 * 3600
        )
        if is_today_utc or is_active_intraday:
            completed = completed[:-1]

    if len(completed) < 3:
        return None

    def pivot_from_bar(b):
        p = (b["h"] + b["l"] + b["c"]) / 3.0
        r1 = 2 * p - b["l"]
        s1 = 2 * p - b["h"]
        r2 = p + (b["h"] - b["l"])
        s2 = p - (b["h"] - b["l"])
        return {
            "p": round(p, 2),
            "r1": round(r1, 2),
            "s1": round(s1, 2),
            "r2": round(r2, 2),
            "s2": round(s2, 2),
            "width": round(r1 - s1, 2),
        }

    # Use last 3 completed daily bars to compute today's, yesterday's, and 2-days-ago pivot channels
    today_pv = pivot_from_bar(completed[-1])
    prev1_pv = pivot_from_bar(completed[-2])
    prev2_pv = pivot_from_bar(completed[-3])

    squeezed = (today_pv["width"] < prev1_pv["width"]) and (today_pv["width"] < prev2_pv["width"])
    return {
        **today_pv,
        "prev1Width": prev1_pv["width"],
        "prev2Width": prev2_pv["width"],
        "squeezed": squeezed,
    }


def main():
    results = []
    for item in TARGETS:
        sym = item["symbol"]
        try:
            tk = yf.Ticker(sym)
            df_5m = tk.history(period="5d", interval="5m", auto_adjust=False)
            bars_5m = df_to_bars(df_5m, limit=150)
            tf_label = "5m"
            if len(bars_5m) < 65:
                # Fallback to 15m if 5m has too few bars (e.g., holiday/weekend)
                df_15m = tk.history(period="1mo", interval="15m", auto_adjust=False)
                bars_5m = df_to_bars(df_15m, limit=150)
                tf_label = "15m"

            df_1d = tk.history(period="1mo", interval="1d", auto_adjust=False)
            daily_bars = df_to_bars(df_1d, limit=25)
            latest_5m_ts = bars_5m[-1]["t"] if bars_5m else None
            pivot = calc_pivot_squeeze(daily_bars, latest_5m_ts=latest_5m_ts)

            price = bars_5m[-1]["c"] if bars_5m else (daily_bars[-1]["c"] if daily_bars else None)
            results.append({
                "symbol": sym,
                "name": item["name"],
                "currency": item["currency"],
                "unit": item["unit"],
                "timeframe": tf_label,
                "thresholds": item["thresholds"],
                "price": price,
                "pivot": pivot,
                "bars": bars_5m,
                "sourceUrl": f"https://finance.yahoo.com/quote/{urllib.parse.quote(sym)}",
            })
            print(f"[OK] MA Monitor {sym}: {len(bars_5m)} {tf_label} bars, squeezed={pivot['squeezed'] if pivot else None}")
        except Exception as exc:
            print(f"[WARN] MA Monitor {sym}: {exc}")

    payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "Yahoo Finance (5m/15m + Daily Pivot) / OKX Live (BTC)",
        "assets": results,
    }

    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, ensure_ascii=False)
    DATA_FILE.write_text(text, encoding="utf-8")
    OUT_FILE.write_text(text, encoding="utf-8")
    print(f"[OK] Wrote {OUT_FILE} with {len(results)}/{len(TARGETS)} monitored instruments.")


if __name__ == "__main__":
    main()
