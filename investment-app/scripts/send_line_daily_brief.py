#!/usr/bin/env python3
"""
Send the InvestFlow morning US Smart-Money & Market Brief via LINE Official Account
(LINE Messaging API).

Environment variables:
  LINE_CHANNEL_ACCESS_TOKEN  (required) Long-lived Channel Access Token from LINE Developers
  LINE_USER_ID               (optional) Target LINE User ID (U...) or Group ID (C...).
                             If omitted, uses Messaging API Broadcast to all followers of the
                             personal LINE Official Account.
  LINE_DRY_RUN               (optional) Set to "1" to print the formatted message without sending.
"""

import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
REPORT_PATHS = [
    BASE_DIR / "public" / "daily-reports.json",
    BASE_DIR / "data" / "daily-reports.json",
]
MARKET_PATH = BASE_DIR / "public" / "market-data.json"
SITE_URL = "https://mouse6509.github.io/my-workspace/"


def load_json_first(paths):
    for p in paths:
        if p.exists():
            return json.loads(p.read_text(encoding="utf-8"))
    return None


def fmt_pct(val):
    if val is None:
        return "--"
    sign = "+" if val > 0 else ""
    return f"{sign}{val:.2f}%"


def build_message(report: dict, market: dict | None) -> str:
    date_str = report.get("date", "")
    lines = [f"📊 InvestFlow 美股大戶早報 ({date_str})", ""]

    # 1. Summary bullets
    summary = report.get("summary") or []
    if summary:
        lines.append("【今日盤勢重點】")
        for b in summary[:4]:
            lines.append(f"• {b}")
        lines.append("")

    # 2. Key US benchmarks & futures / cross-market prices
    bmap = {b["symbol"]: b for b in (report.get("benchmarks") or [])}
    m_assets = (market or {}).get("assets", {})

    lines.append("【關鍵市場報價】")
    key_pairs = [
        ("SPY", "SPY"),
        ("QQQ", "QQQ"),
        ("^VIX", "VIX"),
    ]
    row1 = []
    for sym, label in key_pairs:
        if sym in bmap:
            b = bmap[sym]
            row1.append(f"{label} {b['price']} ({fmt_pct(b['changePct'])})")
    if row1:
        lines.append(" / ".join(row1))

    futures_list = [
        ("NQ=F", "小那NQ"),
        ("ES=F", "小SP"),
        ("^TWII", "加權"),
        ("BTC-USD", "BTC"),
        ("GC=F", "黃金"),
        ("CL=F", "原油"),
    ]
    fut_parts = []
    for sym, label in futures_list:
        a = m_assets.get(sym)
        if a and a.get("price") is not None:
            price = a["price"]
            prev = a.get("prevClose")
            chg = ((price - prev) / prev * 100.0) if prev else None
            p_str = f"{price:,.0f}" if price >= 1000 else f"{price:.2f}"
            fut_parts.append(f"{label} {p_str} ({fmt_pct(chg)})")
    if fut_parts:
        lines.append("｜".join(fut_parts[:3]))
        if len(fut_parts) > 3:
            lines.append("｜".join(fut_parts[3:]))
    lines.append("")

    # 3. Top unusual volume / institutional flow
    flows = report.get("volumeFlow") or []
    if flows:
        lines.append("【美股異常量能資金流 TOP 3】")
        for f in flows[:3]:
            lines.append(
                f"• {f['symbol']} ${f['price']:.2f} ({fmt_pct(f['changePct'])}) "
                f"量比 {f['relVol']:.2f}x｜{f['signal']}"
            )
        lines.append("")

    # 4. SEC Form 4 / 13D / 13G Insiders
    insiders = report.get("secInsiders") or []
    if insiders:
        lines.append("【SEC 官方內部人／大股東申報】")
        for x in insiders[:3]:
            who = x.get("insider") or "內部人"
            val_part = (
                f" 約 ${abs(x['estValueUsd']):,.0f}"
                if x.get("estValueUsd")
                else (f" {abs(x['shares']):,}股" if x.get("shares") else "")
            )
            lines.append(f"• {x['filingDate']} {x['ticker']} ({x['form']}) {who}：{x['action']}{val_part}")
            if x.get("sourceUrl"):
                lines.append(f"  來源：{x['sourceUrl']}")
        lines.append("")

    # 5. CFTC COT highlights
    cot = report.get("cftcCot") or []
    if cot:
        lines.append("【CFTC 期貨大戶淨部位 (COT)】")
        for c in cot[:4]:
            net = c.get("net", 0)
            lines.append(f"• {c['market']}：{net:+,} 口 ({c['reportDate']})")
        lines.append("")

    lines.append(f"🔗 完整大戶日報與官方原文來源：\n{SITE_URL}")

    # LINE text message limit is 5000 characters
    msg = "\n".join(lines).strip()
    if len(msg) > 4900:
        msg = msg[:4890] + "\n...(完整內容請點擊網站)"
    return msg


def send_line_message(token: str, user_id: str, text: str):
    if user_id:
        url = "https://api.line.me/v2/bot/message/push"
        payload = {
            "to": user_id,
            "messages": [{"type": "text", "text": text}],
        }
        mode = "push"
    else:
        url = "https://api.line.me/v2/bot/message/broadcast"
        payload = {
            "messages": [{"type": "text", "text": text}],
        }
        mode = "broadcast"

    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {token}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            print(f"[OK] LINE Messaging API ({mode}) sent successfully: HTTP {resp.status}")
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        print(f"[ERROR] LINE API HTTP {exc.code}: {err_body}", file=sys.stderr)
        sys.exit(1)


def main():
    archive = load_json_first(REPORT_PATHS)
    if not archive or not archive.get("reports"):
        print("[WARN] No daily report found to send.")
        return

    report = archive["reports"][0]
    market = load_json_first([MARKET_PATH])
    message = build_message(report, market)

    if os.environ.get("LINE_DRY_RUN") == "1":
        print("--- LINE MESSAGE PREVIEW ---")
        print(message)
        print(f"--- LENGTH: {len(message)} chars ---")
        return

    token = os.environ.get("LINE_CHANNEL_ACCESS_TOKEN", "").strip()
    user_id = os.environ.get("LINE_USER_ID", "").strip()

    if not token:
        print(
            "[SKIP] LINE_CHANNEL_ACCESS_TOKEN is not set in GitHub Secrets yet. "
            "Add it in Repository Settings -> Secrets and variables -> Actions."
        )
        return

    send_line_message(token, user_id, message)


if __name__ == "__main__":
    main()
