#!/usr/bin/env python3
"""
Lightweight local server for the Personal Investment Studio.
Serves static files from ./public and provides optional live market data
proxy endpoints (/api/quote, /api/history) using Python's standard library.
"""

import http.server
import json
import os
import socketserver
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

PORT = int(os.environ.get("PORT", "8765"))
BASE_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = BASE_DIR / "public"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
    )
}


def fetch_yahoo_chart(symbol: str, range_str: str = "3mo", interval: str = "1d"):
    encoded = urllib.parse.quote(symbol, safe="")
    url = (
        f"https://query1.finance.yahoo.com/v8/finance/chart/{encoded}"
        f"?range={urllib.parse.quote(range_str)}&interval={urllib.parse.quote(interval)}"
    )
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=6) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    result = data.get("chart", {}).get("result", [])
    if not result:
        raise ValueError(f"No chart result for {symbol}")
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
            "t": ts,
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
    if prev_close is None and len(candles) >= 2:
        prev_close = candles[-2]["c"]

    return {
        "symbol": symbol,
        "currency": meta.get("currency", "USD"),
        "price": round(float(price), 4) if price is not None else None,
        "prevClose": round(float(prev_close), 4) if prev_close is not None else None,
        "candles": candles,
        "source": "yahoo",
    }


class AppHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC_DIR), **kwargs)

    def log_message(self, format, *args):
        pass

    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json(200, {"ok": True})
            return

        if parsed.path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return

        if parsed.path == "/api/history":
            qs = urllib.parse.parse_qs(parsed.query)
            symbol = (qs.get("symbol") or [""])[0].strip()
            range_str = (qs.get("range") or ["3mo"])[0].strip()
            interval = (qs.get("interval") or ["1d"])[0].strip()
            if not symbol:
                self._send_json(400, {"error": "Missing symbol"})
                return
            try:
                data = fetch_yahoo_chart(symbol, range_str, interval)
                self._send_json(200, data)
            except Exception as exc:
                self._send_json(200, {"offline": True, "error": str(exc), "symbol": symbol, "candles": []})
            return

        if parsed.path == "/api/quotes":
            qs = urllib.parse.parse_qs(parsed.query)
            raw_symbols = (qs.get("symbols") or [""])[0]
            symbols = [s.strip() for s in raw_symbols.split(",") if s.strip()]
            quotes = {}
            errors = {}
            for sym in symbols[:25]:
                try:
                    res = fetch_yahoo_chart(sym, "5d", "1d")
                    quotes[sym] = {
                        "price": res["price"],
                        "prevClose": res["prevClose"],
                        "currency": res["currency"],
                    }
                except Exception as exc:
                    errors[sym] = str(exc)
            self._send_json(200, {"quotes": quotes, "errors": errors})
            return

        return super().do_GET()


class ThreadingTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with ThreadingTCPServer(("0.0.0.0", PORT), AppHandler) as httpd:
        print(f"Investment Studio running at http://localhost:{PORT}")
        httpd.serve_forever()
