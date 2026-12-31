#!/usr/bin/env python3
"""
Send a concise InvestFlow weekday morning Market Brief via LINE Official Account
(LINE Messaging API).
- Runs on Taipei weekdays (Mon-Fri 07:00 UTC+8) only; skips weekends automatically.
- On Mondays, appends important Saturday & Sunday financial news headlines.
- Detailed US whale / SEC / CFTC data stays on the web app.

Environment variables:
  LINE_CHANNEL_ACCESS_TOKEN  (required) Long-lived Channel Access Token from LINE Developers
  LINE_USER_ID               (optional) Target LINE User ID (U...) or Group ID (C...).
                             If omitted, uses Messaging API Broadcast to all followers.
  LINE_DRY_RUN               (optional) Set to "1" to print the formatted message without sending.
  LINE_FORCE_SEND            (optional) Set to "1" to bypass the weekend skip guard.
"""

import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

TW_TZ = timezone(timedelta(hours=8))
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


def build_message(report: dict, market: dict | None, now_tw: datetime) -> str:
    date_str = report.get("date", "")
    is_monday = now_tw.weekday() == 0
    header_suffix = " (週一含週末新聞)" if is_monday else ""
    lines = [f"📊 InvestFlow 工作日早報 ({date_str}){header_suffix}", ""]

    # 1. Concise market summary (first 2 bullets: overall mood + top movers)
    summary = [
        b for b in (report.get("summary") or [])
        if "SEC EDGAR" not in b and "CFTC" not in b
    ]
    if summary:
        lines.append("【盤勢重點】")
        for b in summary[:2]:
            lines.append(f"• {b}")
        lines.append("")

    # 2. Key quotes snapshot (US ETFs, Index Futures, BTC, Gold/Silver/Oil)
    bmap = {b["symbol"]: b for b in (report.get("benchmarks") or [])}
    m_assets = (market or {}).get("assets", {})

    lines.append("【重點報價】")
    us_row = []
    for sym, label in [("SPY", "SPY"), ("QQQ", "QQQ"), ("^VIX", "VIX")]:
        if sym in bmap:
            b = bmap[sym]
            us_row.append(f"{label} {b['price']} ({fmt_pct(b['changePct'])})")
    if us_row:
        lines.append("美股：" + "｜".join(us_row))

    def format_group(pairs):
        parts = []
        for sym, label in pairs:
            a = m_assets.get(sym)
            if a and a.get("price") is not None:
                price = a["price"]
                prev = a.get("prevClose")
                chg = ((price - prev) / prev * 100.0) if prev else None
                p_str = f"{price:,.0f}" if price >= 1000 else f"{price:.2f}"
                parts.append(f"{label} {p_str} ({fmt_pct(chg)})")
        return "｜".join(parts)

    fut_str = format_group([("NQ=F", "小那"), ("ES=F", "小SP"), ("^TWII", "加權")])
    if fut_str:
        lines.append("指數：" + fut_str)

    alt_str = format_group([("BTC-USD", "BTC"), ("GC=F", "金"), ("SI=F", "銀"), ("CL=F", "油")])
    if alt_str:
        lines.append("商品：" + alt_str)

    # 3. Important financial news (Mon: Sat/Sun weekend recap; Tue-Fri: latest daily important news)
    news_items = report.get("importantNews") or report.get("weekendNews") or []
    if news_items:
        if any(item.get("score") is not None for item in news_items):
            news_items = [
                item for _, item in sorted(
                    enumerate(news_items),
                    key=lambda p: (-(p[1].get("score") or 0), p[0]),
                )
            ]
        lines.append("")
        if is_monday or report.get("newsMode") == "weekend":
            lines.append("【📰 週末重要財經新聞 (六/日)】")
        else:
            lines.append("【📰 重要財經新聞】")
        for item in news_items[:4]:
            cat_tag = item.get("category") or item.get("dayLabel") or "市場焦點"
            src = item.get("source") or ""
            src_part = f" ({src})" if src else ""
            lines.append(f"• [{cat_tag}] {item['title']}{src_part}")

    lines.append("")
    lines.append(f"🔗 完整美股大戶動向、板塊雷達與新聞原文：\n{SITE_URL}")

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
    now_tw = datetime.now(TW_TZ)
    dry_run = os.environ.get("LINE_DRY_RUN") == "1"
    force_send = os.environ.get("LINE_FORCE_SEND") == "1"
    event_name = os.environ.get("GITHUB_EVENT_NAME", "")

    # Skip Saturday (5) & Sunday (6) Taipei time on scheduled runs
    if now_tw.weekday() >= 5 and event_name == "schedule" and not force_send and not dry_run:
        print(f"[SKIP] Today is weekend in Taipei ({now_tw.strftime('%Y-%m-%d %A')}); weekday-only brief skipped.")
        return

    archive = load_json_first(REPORT_PATHS)
    if not archive or not archive.get("reports"):
        print("[WARN] No daily report found to send.")
        return

    report = archive["reports"][0]
    market = load_json_first([MARKET_PATH])
    message = build_message(report, market, now_tw)

    if dry_run:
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
