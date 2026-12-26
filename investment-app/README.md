# InvestFlow 個人投資工作站

專為個人投資者設計的投資組合記帳、K 線看盤分析、美股大戶追蹤與每日早報工作站，涵蓋：
- **台股**（如 `2330.TW`、`0050.TW`）
- **美股 / ETF**（如 `VOO`、`QQQ`、`NVDA`）
- **指數期貨**（`^TWII`、`NQ=F`、`ES=F`、`YM=F`）
- **加密貨幣**：比特幣 (`BTC-USD`)
- **貴金屬與原油**：黃金 (`GC=F`)、白銀 (`SI=F`)、WTI 原油 (`CL=F`)
- **美股大戶與工作日日報**：SEC EDGAR（Form 4 / 13D / 13G / 13F）、CFTC COT 期貨籌碼、異常量能掃描

## 線上網站（GitHub Pages）

https://mouse6509.github.io/my-workspace/

## LINE 商業帳號（Messaging API）每日早上 07:00 自動推播設定

1. 前往 [LINE Developers Console](https://developers.line.biz/console/)，點進你的 **Messaging API Channel**。
2. 切到 **Messaging API** 分頁，捲到最下方 **Channel access token (long-lived)**，點擊 **Issue** 取得 Token（複製起來）。
3. 前往本儲存庫的 **Settings → Secrets and variables → Actions → New repository secret**：
   - Name：`LINE_CHANNEL_ACCESS_TOKEN`
   - Secret：貼上剛才複製的 Channel access token
   - *（選填）* 若只想推播給特定個人帳號（避免廣播給官方帳號所有好友），可再新增一個 Secret：Name 填 `LINE_USER_ID`，值填 LINE Developers 的 `Your user ID`（`U` 開頭的字串）。
4. 確認你的手機 LINE 已經把這個商業帳號「加為好友」。
5. 前往 GitHub 儲存庫的 **Actions → LINE Morning Investment Brief → Run workflow**，即可立刻測試收發第一則早報！

## 本機啟動方式

```bash
cd investment-app
python3 server.py
```

啟動後打開瀏覽器前往 `http://localhost:8765`。
