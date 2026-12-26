#!/usr/bin/env python3
"""
Fetch accurate market quotes and 1-year daily OHLCV history using yfinance
(with CoinGecko fallback for BTC-USD) and write them to
investment-app/public/market-data.json for static hosting.
"""

import json
import math
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

import yfinance as yf

BASE_DIR = Path(__file__).resolve().parent.parent
OUT_FILE = BASE_DIR / "public" / "market-data.json"

SYMBOLS = [
    "2330.TW",
    "0050.TW",
    "0056.TW",
    "2317.TW",
    "2454.TW",
    "VOO",
    "QQQ",
    "NVDA",
    "AAPL",
    "MSFT",
    "AMZN",
    "GOOGL",
    "META",
    "TSLA",
    "AVGO",
    "BTC-USD",
    "GC=F",
    "SI=F",
    "CL=F",
    "^TWII",
    "NQ=F",
    "ES=F",
    "YM=F",
    "TWD=X",
]


def safe_float(val):
    if val is None:
        return None
    try:
        f = float(val)
        return None if math.isnan(f) or math.isinf(f) else f
    except Exception:
        return None


def df_to_candles(df):
    candles = []
    if df is None or df.empty:
        return candles
    for idx, row in df.iterrows():
        o = safe_float(row.get("Open"))
        h = safe_float(row.get("High"))
        l = safe_float(row.get("Low"))
        c = safe_float(row.get("Close"))
        v = safe_float(row.get("Volume")) or 0
        if o is None or h is None or l is None or c is None:
            continue
        ts = int(idx.timestamp()) if hasattr(idx, "timestamp") else int(datetime.now(timezone.utc).timestamp())
        candles.append({
            "t": ts,
            "o": round(o, 4),
            "h": round(h, 4),
            "l": round(l, 4),
            "c": round(c, 4),
            "v": int(v),
        })
    return candles


def fetch_btc_coingecko():
    url = "https://api.coingecko.com/api/v3/coins/bitcoin/ohlc?vs_currency=usd&days=365"
    req = urllib.request.Request(url, headers={"User-Agent": "InvestFlow/1.0"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        rows = json.loads(resp.read().decode("utf-8"))
    candles = []
    for r in rows:
        candles.append({
            "t": int(r[0] // 1000),
            "o": round(float(r[1]), 2),
            "h": round(float(r[2]), 2),
            "l": round(float(r[3]), 2),
            "c": round(float(r[4]), 2),
            "v": 0,
        })
    price = candles[-1]["c"] if candles else None
    prev = candles[-2]["c"] if len(candles) >= 2 else price
    return {
        "symbol": "BTC-USD",
        "currency": "USD",
        "price": price,
        "prevClose": prev,
        "candles": candles,
    }


def main():
    assets = {}
    errors = {}

    print("Downloading 1y market data via yfinance...")
    data = yf.download(
        SYMBOLS,
        period="1y",
        interval="1d",
        group_by="ticker",
        auto_adjust=False,
        progress=False,
        threads=False,
    )

    for sym in SYMBOLS:
        try:
            df = data[sym] if sym in data.columns.get_level_values(0) else None
            candles = df_to_candles(df)
            if not candles:
                # Try individual ticker fallback
                hist = yf.Ticker(sym).history(period="1y", interval="1d", auto_adjust=False)
                candles = df_to_candles(hist)

            if candles:
                price = candles[-1]["c"]
                prev_close = candles[-2]["c"] if len(candles) >= 2 else price
                assets[sym] = {
                    "symbol": sym,
                    "currency": "TWD" if (sym.endswith(".TW") or sym == "^TWII") else "USD",
                    "price": price,
                    "prevClose": prev_close,
                    "candles": candles,
                }
                print(f"[OK] {sym}: price={price} ({len(candles)} candles)")
            else:
                raise ValueError("Empty candle data")
        except Exception as exc:
            errors[sym] = str(exc)
            print(f"[WARN] {sym}: {exc}")

    if "BTC-USD" not in assets:
        try:
            assets["BTC-USD"] = fetch_btc_coingecko()
            errors.pop("BTC-USD", None)
            print(f"[OK] BTC-USD (CoinGecko fallback): price={assets['BTC-USD']['price']}")
        except Exception as exc:
            errors["BTC-USD_cg"] = str(exc)

    fx_rate = None
    if "TWD=X" in assets and assets["TWD=X"].get("price"):
        fx_rate = assets["TWD=X"]["price"]

    payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "Yahoo Finance (yfinance)",
        "fxRateUsdTwd": fx_rate,
        "assets": assets,
        "errors": errors,
    }

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {OUT_FILE} with {len(assets)}/{len(SYMBOLS)} symbols.")


if __name__ == "__main__":
    main()
