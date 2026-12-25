#!/usr/bin/env python3
"""
Fetch accurate market quotes and 1-year daily OHLCV history from Yahoo Finance
and write them to investment-app/public/market-data.json for static hosting.
Uses Python standard library only.
"""

import json
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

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
    "BTC-USD",
    "GC=F",
    "SI=F",
    "CL=F",
    "TWD=X",
]

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
    )
}


def fetch_yahoo(symbol: str, range_str: str = "1y", interval: str = "1d") -> dict:
    encoded = urllib.parse.quote(symbol, safe="")
    url = (
        f"https://query1.finance.yahoo.com/v8/finance/chart/{encoded}"
        f"?range={urllib.parse.quote(range_str)}&interval={urllib.parse.quote(interval)}"
    )
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    result = data.get("chart", {}).get("result", [])
    if not result:
        raise ValueError(f"No chart data for {symbol}")

    item = result[0]
    meta = item.get("meta", {})
    timestamps = item.get("timestamp", []) or []
    quote = (item.get("indicators", {}).get("quote") or [{}])[0]
    opens = quote.get("open", []) or []
    highs = quote.get("high", []) or []
    lows = quote.get("low", []) or []
    closes = quote.get("close", []) or []
    volumes = quote.get("volume", []) or []

    candles = []
    for i, ts in enumerate(timestamps):
        c = closes[i] if i < len(closes) else None
        o = opens[i] if i < len(opens) else None
        h = highs[i] if i < len(highs) else None
        l = lows[i] if i < len(lows) else None
        v = volumes[i] if i < len(volumes) else 0
        if c is None or o is None or h is None or l is None:
            continue
        candles.append({
            "t": int(ts),
            "o": round(float(o), 4),
            "h": round(float(h), 4),
            "l": round(float(l), 4),
            "c": round(float(c), 4),
            "v": int(v or 0),
        })

    price = meta.get("regularMarketPrice")
    prev_close = meta.get("chartPreviousClose") or meta.get("previousClose")
    if price is None and candles:
        price = candles[-1]["c"]
    if len(candles) >= 2:
        # Use prior trading day's close for accurate daily % change
        prev_close = candles[-2]["c"]

    return {
        "symbol": symbol,
        "currency": meta.get("currency", "USD"),
        "price": round(float(price), 4) if price is not None else None,
        "prevClose": round(float(prev_close), 4) if prev_close is not None else None,
        "candles": candles,
    }


def main():
    assets = {}
    errors = {}
    for sym in SYMBOLS:
        try:
            assets[sym] = fetch_yahoo(sym, "1y", "1d")
            print(f"[OK] {sym}: price={assets[sym]['price']} ({len(assets[sym]['candles'])} candles)")
        except Exception as exc:
            errors[sym] = str(exc)
            print(f"[WARN] {sym}: {exc}")
        time.sleep(0.25)

    fx_rate = None
    if "TWD=X" in assets and assets["TWD=X"].get("price"):
        fx_rate = assets["TWD=X"]["price"]

    payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "source": "Yahoo Finance",
        "fxRateUsdTwd": fx_rate,
        "assets": assets,
        "errors": errors,
    }

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {OUT_FILE} with {len(assets)} symbols.")


if __name__ == "__main__":
    main()
