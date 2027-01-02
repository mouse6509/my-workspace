/* InvestFlow — Personal Investment Studio (Vanilla JS) */

const STORAGE_KEY = "investflow_state_v1";

const CATEGORY_META = {
  TW: { label: "台股", currency: "TWD", color: "#2563eb" },
  US: { label: "美股", currency: "USD", color: "#0ea5e9" },
  INDEX: { label: "指數期貨", currency: "USD", color: "#ec4899" },
  CRYPTO: { label: "BTC", currency: "USD", color: "#f59e0b" },
  COMMODITY: { label: "金銀油", currency: "USD", color: "#10b981" },
};

const DEFAULT_ASSETS = [
  { symbol: "2330.TW", name: "台積電", category: "TW", currency: "TWD", basePrice: 2120, prevClose: 2065 },
  { symbol: "0050.TW", name: "元大台灣50", category: "TW", currency: "TWD", basePrice: 89.25, prevClose: 87.05 },
  { symbol: "0056.TW", name: "元大高股息", category: "TW", currency: "TWD", basePrice: 44.76, prevClose: 44.5 },
  { symbol: "2317.TW", name: "鴻海", category: "TW", currency: "TWD", basePrice: 225.0, prevClose: 222.0 },
  { symbol: "2454.TW", name: "聯發科", category: "TW", currency: "TWD", basePrice: 3515.0, prevClose: 3480.0 },
  { symbol: "VOO", name: "Vanguard S&P 500", category: "US", currency: "USD", basePrice: 680.68, prevClose: 678.0 },
  { symbol: "QQQ", name: "Invesco QQQ", category: "US", currency: "USD", basePrice: 680.84, prevClose: 678.0 },
  { symbol: "NVDA", name: "NVIDIA 輝達", category: "US", currency: "USD", basePrice: 141.83, prevClose: 140.0 },
  { symbol: "AAPL", name: "Apple 蘋果", category: "US", currency: "USD", basePrice: 345.67, prevClose: 344.0 },
  { symbol: "MSFT", name: "Microsoft 微軟", category: "US", currency: "USD", basePrice: 466.63, prevClose: 464.0 },
  { symbol: "AMZN", name: "Amazon 亞馬遜", category: "US", currency: "USD", basePrice: 225.0, prevClose: 223.0 },
  { symbol: "GOOGL", name: "Alphabet (Google)", category: "US", currency: "USD", basePrice: 195.0, prevClose: 193.0 },
  { symbol: "META", name: "Meta", category: "US", currency: "USD", basePrice: 605.0, prevClose: 600.0 },
  { symbol: "TSLA", name: "Tesla 特斯拉", category: "US", currency: "USD", basePrice: 393.5, prevClose: 394.0 },
  { symbol: "AVGO", name: "Broadcom 博通", category: "US", currency: "USD", basePrice: 235.0, prevClose: 232.0 },
  { symbol: "^TWII", name: "台灣加權指數 (TAIEX)", category: "INDEX", currency: "TWD", basePrice: 23000, prevClose: 22900 },
  { symbol: "NQ=F", name: "小那斯達克期貨 (NQ)", category: "INDEX", currency: "USD", basePrice: 21500, prevClose: 21400 },
  { symbol: "ES=F", name: "小 S&P 500 期貨 (ES)", category: "INDEX", currency: "USD", basePrice: 6050, prevClose: 6020 },
  { symbol: "YM=F", name: "小道瓊期貨 (YM)", category: "INDEX", currency: "USD", basePrice: 43500, prevClose: 43300 },
  { symbol: "BTC-USD", name: "Bitcoin (BTC)", category: "CRYPTO", currency: "USD", basePrice: 49448, prevClose: 49200 },
  { symbol: "GC=F", name: "黃金 (Gold)", category: "COMMODITY", currency: "USD", basePrice: 3646.7, prevClose: 3618.6 },
  { symbol: "SI=F", name: "白銀 (Silver)", category: "COMMODITY", currency: "USD", basePrice: 42.42, prevClose: 42.1 },
  { symbol: "CL=F", name: "WTI 原油 (Oil)", category: "COMMODITY", currency: "USD", basePrice: 80.93, prevClose: 80.2 },
];

const TECH_GIANTS_WATCHLIST = [
  {
    symbol: "NVDA",
    name: "NVIDIA 輝達",
    category: "US",
    tag: "波段觀察",
    targetBuy: "",
    targetSell: "",
    thesis: "AI 算力晶片與 CUDA 生態系絕對龍頭，資料中心需求為核心成長引擎。",
    risks: "波動度高且估值敏感，財報前後容易劇烈震盪，建議等拉回月季線分批觀察。",
  },
  {
    symbol: "AAPL",
    name: "Apple 蘋果",
    category: "US",
    tag: "長期核心",
    targetBuy: "",
    targetSell: "",
    thesis: "全球消費性電子與服務生態系護城河深厚，現金流充沛且持續回購庫藏股。",
    risks: "硬體換機週期趨緩與中國市場競爭，適合當防禦型科技核心部位。",
  },
  {
    symbol: "MSFT",
    name: "Microsoft 微軟",
    category: "US",
    tag: "長期核心",
    targetBuy: "",
    targetSell: "",
    thesis: "企業雲端 Azure + Office/Copilot 訂閱現金牛，體質最穩健的 AI 巨頭之一。",
    risks: "AI 資本支出龐大，需持續追蹤雲端成長率與毛利率變化。",
  },
  {
    symbol: "AMZN",
    name: "Amazon 亞馬遜",
    category: "US",
    tag: "長期核心",
    targetBuy: "",
    targetSell: "",
    thesis: "全球最大雲端服務 AWS 加上電商與高毛利廣告業務，營運槓桿持續放大。",
    risks: "消費景氣放緩與雲端同業競爭，留意資本支出對自由現金流的影響。",
  },
  {
    symbol: "GOOGL",
    name: "Alphabet (Google)",
    category: "US",
    tag: "長期核心",
    targetBuy: "",
    targetSell: "",
    thesis: "搜尋、YouTube 與 Google Cloud 三大引擎，AI 模型與自研晶片 TPU 垂直整合。",
    risks: "反壟斷監管風險與 AI 搜尋商業模式轉型期波動。",
  },
  {
    symbol: "META",
    name: "Meta",
    category: "US",
    tag: "波段觀察",
    targetBuy: "",
    targetSell: "",
    thesis: "擁有全球最大社群流量池，AI 推薦演算法顯著提升廣告轉換率與營收成長。",
    risks: "廣告支出受總經景氣循環影響，並需觀察 AI／元宇宙資本支出回收效率。",
  },
  {
    symbol: "TSLA",
    name: "Tesla 特斯拉",
    category: "US",
    tag: "波段觀察",
    targetBuy: "",
    targetSell: "",
    thesis: "電動車、儲能系統與自駕 FSD／機器人題材兼具，屬於高彈性科技巨頭。",
    risks: "股價波動極大且受消息面與毛利率影響顯著，嚴控單一部位倉位與停損。",
  },
  {
    symbol: "AVGO",
    name: "Broadcom 博通",
    category: "US",
    tag: "波段觀察",
    targetBuy: "",
    targetSell: "",
    thesis: "客製化 AI 晶片 (ASIC) 與高速網通晶片龍頭，加上企業軟體穩定現金流。",
    risks: "高度仰賴大型雲端客戶資本支出週期，忌追高，以均線拉回操作為主。",
  },
];

function createDefaultState() {
  return {
    settings: {
      theme: "light",
      colorMode: "tw",
      displayCurrency: "TWD",
      fxRate: 32.5,
      simpleMode: false,
      largeText: false,
      riskCapital: null,
      riskCapitalTwd: null,
    },
    assets: JSON.parse(JSON.stringify(DEFAULT_ASSETS)),
    transactions: [],
    holdingsClearedV2: true,
    addedTechGiantsWatchlistV1: true,
    watchlist: [
      ...JSON.parse(JSON.stringify(TECH_GIANTS_WATCHLIST)),
      {
        symbol: "2330.TW",
        name: "台積電",
        category: "TW",
        tag: "長期核心",
        targetBuy: "",
        targetSell: "",
        thesis: "先進製程與 AI 晶片代工龍頭，長期護城河穩固，適合逢回分批佈局。",
        risks: "注意地緣政治與資本支出週期波動，單一持股不超過總資產 30%。",
      },
      {
        symbol: "VOO",
        name: "Vanguard S&P 500",
        category: "US",
        tag: "定期定額",
        targetBuy: "",
        targetSell: "",
        thesis: "追蹤美國前 500 大企業，費用率僅 0.03%，最適合新手作為美股核心部位。",
        risks: "美股估值偏高時回檔幅度可能達 10-20%，需維持紀律分批扣款。",
      },
      {
        symbol: "BTC-USD",
        name: "Bitcoin (BTC)",
        category: "CRYPTO",
        tag: "波段觀察",
        targetBuy: "",
        targetSell: "",
        thesis: "總量固定 2,100 萬枚，現貨 ETF 帶來機構資金，作為高彈性衛星配置。",
        risks: "波動極大（單日可能 ±10%），嚴格控制倉位在總資產 5%~10% 以內。",
      },
      {
        symbol: "GC=F",
        name: "黃金 (Gold)",
        category: "COMMODITY",
        tag: "避險配置",
        targetBuy: "",
        targetSell: "",
        thesis: "對抗通膨與降息週期受惠，與股市相關性低，可降低整體投資組合波動。",
        risks: "黃金本身不產生現金流與股息，主要功能為資產避險而非高成長。",
      },
      {
        symbol: "SI=F",
        name: "白銀 (Silver)",
        category: "COMMODITY",
        tag: "波段觀察",
        targetBuy: "",
        targetSell: "",
        thesis: "兼具貴金屬避險與太陽能／電子工業需求雙重題材。",
        risks: "價格波動度明顯高於黃金，需注意工業需求降溫風險。",
      },
      {
        symbol: "CL=F",
        name: "WTI 原油 (Oil)",
        category: "COMMODITY",
        tag: "波段觀察",
        targetBuy: "",
        targetSell: "",
        thesis: "觀察全球景氣與通膨領先指標，地緣衝突時容易出現短線脈衝。",
        risks: "受 OPEC+ 產量政策與總經需求影響劇烈，不適合長期盲目追高。",
      },
    ],
    manualPrices: {},
  };
}

let state = loadState();
let currentView = "whales";
let selectedSymbol = "2330.TW";
let selectedWatchlistSymbol = state.watchlist[0]?.symbol || "NVDA";
let watchlistFilter = "ALL";
let chartRange = "3mo";
let chartType = "candle";
let liveMode = false;
const historyCache = {};
let activeCandles = [];
let hoverIndex = -1;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    const merged = {
      ...def,
      ...parsed,
      settings: { ...def.settings, ...(parsed.settings || {}) },
    };
    let mutated = false;
    if (!parsed.holdingsClearedV2) {
      merged.transactions = [];
      merged.holdingsClearedV2 = true;
      mutated = true;
    }
    if (!parsed.addedTechGiantsWatchlistV1) {
      const existingWl = new Set((merged.watchlist || []).map((w) => w.symbol));
      const toPrepend = TECH_GIANTS_WATCHLIST.filter((item) => !existingWl.has(item.symbol)).map((item) => ({ ...item }));
      merged.watchlist = [...toPrepend, ...(merged.watchlist || [])];
      merged.addedTechGiantsWatchlistV1 = true;
      mutated = true;
    }
    const existingSyms = new Set((merged.assets || []).map((a) => a.symbol));
    for (const defAsset of DEFAULT_ASSETS) {
      if (!existingSyms.has(defAsset.symbol)) {
        merged.assets.push({ ...defAsset });
        mutated = true;
      }
    }
    if (mutated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    }
    return merged;
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* ---------- Helpers ---------- */
function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHref(url) {
  if (typeof url !== "string") return "#";
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return "#";
}

let toastTimer = null;
function showToast(msg, durationMs = 2600) {
  const el = document.getElementById("toast-banner");
  if (!el || !msg) return;
  el.textContent = msg;
  el.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, durationMs);
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback below
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const binary = atob(b64.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function getTargetStatus(price, targetBuy, targetSell) {
  const tb = parseFloat(targetBuy);
  const ts = parseFloat(targetSell);
  const hasBuy = !Number.isNaN(tb) && tb > 0 && price > 0;
  const hasSell = !Number.isNaN(ts) && ts > 0 && price > 0;
  const hitBuy = hasBuy && price <= tb;
  const hitSell = hasSell && price >= ts;
  const buyDiffPct = hasBuy ? ((tb - price) / price) * 100 : null;
  const sellDiffPct = hasSell ? ((ts - price) / price) * 100 : null;

  let cardClass = "";
  let badgeHtml = "";
  if (hitBuy) {
    cardClass = "target-hit-buy";
    badgeHtml = `<span class="light-badge light-green">🟢 已達買入價</span>`;
  } else if (hitSell) {
    cardClass = "target-hit-sell";
    badgeHtml = `<span class="light-badge light-yellow">🟡 已達停利價</span>`;
  }

  const parts = [];
  if (hasBuy && !hitBuy) {
    parts.push(`距買價 ${buyDiffPct >= 0 ? "+" : ""}${buyDiffPct.toFixed(1)}%`);
  }
  if (hasSell && !hitSell) {
    parts.push(`距停利 ${sellDiffPct >= 0 ? "+" : ""}${sellDiffPct.toFixed(1)}%`);
  }

  return {
    cardClass,
    badgeHtml,
    distText: parts.join(" · "),
    hitBuy,
    hitSell,
    hasTarget: hasBuy || hasSell,
  };
}

function getAsset(symbol) {
  return state.assets.find((a) => a.symbol === symbol);
}

function getAssetCurrency(symbol, category) {
  const asset = getAsset(symbol);
  if (asset?.currency) return asset.currency;
  return CATEGORY_META[category]?.currency || (symbol.endsWith(".TW") ? "TWD" : "USD");
}

function getEffectivePrice(symbol) {
  if (state.manualPrices[symbol] != null) return Number(state.manualPrices[symbol]);
  const asset = getAsset(symbol);
  return asset ? Number(asset.basePrice) : 100;
}

function convertAmount(amount, fromCurr, toCurr) {
  if (fromCurr === toCurr) return amount;
  const fx = Number(state.settings.fxRate) || 32.5;
  if (fromCurr === "USD" && toCurr === "TWD") return amount * fx;
  if (fromCurr === "TWD" && toCurr === "USD") return amount / fx;
  return amount;
}

function formatMoney(val, curr = state.settings.displayCurrency) {
  const abs = Math.abs(val);
  const digits = curr === "TWD" ? (abs >= 1000 ? 0 : 2) : (abs >= 1000 ? 2 : 2);
  const prefix = curr === "TWD" ? "NT$" : "$";
  const sign = val < 0 ? "-" : "";
  return `${sign}${prefix}${abs.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function formatPrice(val, curr) {
  if (val == null || Number.isNaN(val)) return "--";
  const digits = val >= 1000 ? 2 : val >= 10 ? 2 : 4;
  const prefix = curr === "TWD" ? "NT$" : "$";
  return `${prefix}${Number(val).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

function formatPct(val) {
  const sign = val > 0 ? "+" : "";
  return `${sign}${val.toFixed(2)}%`;
}

function pnlClass(val) {
  if (val > 0.0001) return "up";
  if (val < -0.0001) return "down";
  return "";
}

/* ---------- Portfolio Calculation ---------- */
function computeHoldings() {
  const map = new Map();
  const sorted = [...state.transactions].sort((a, b) => a.date.localeCompare(b.date));

  for (const tx of sorted) {
    if (!map.has(tx.symbol)) {
      map.set(tx.symbol, {
        symbol: tx.symbol,
        name: tx.name,
        category: tx.category,
        currency: getAssetCurrency(tx.symbol, tx.category),
        qty: 0,
        totalCost: 0,
        dividends: 0,
      });
    }
    const h = map.get(tx.symbol);
    const qty = Number(tx.qty) || 0;
    const price = Number(tx.price) || 0;

    if (tx.type === "BUY") {
      h.qty += qty;
      h.totalCost += qty * price;
    } else if (tx.type === "SELL") {
      if (h.qty > 0) {
        const avg = h.totalCost / h.qty;
        const soldQty = Math.min(qty, h.qty);
        h.qty -= soldQty;
        h.totalCost -= soldQty * avg;
      }
    } else if (tx.type === "DIVIDEND") {
      h.dividends += qty * price;
    }
  }

  return Array.from(map.values()).filter((h) => h.qty > 0.000001);
}

/* ---------- Render Portfolio View ---------- */
function renderPortfolio() {
  const holdings = computeHoldings();
  const dispCurr = state.settings.displayCurrency;
  document.querySelectorAll(".curr-label").forEach((el) => (el.textContent = dispCurr));

  let totalValueDisp = 0;
  let totalCostDisp = 0;
  let totalDayChangeDisp = 0;
  const catTotals = { TW: 0, US: 0, INDEX: 0, CRYPTO: 0, COMMODITY: 0 };

  const enriched = holdings.map((h) => {
    const currentPrice = getEffectivePrice(h.symbol);
    const asset = getAsset(h.symbol);
    const prevClose = asset?.prevClose ?? currentPrice;
    const avgCost = h.qty > 0 ? h.totalCost / h.qty : 0;
    const marketValNative = h.qty * currentPrice;
    const costNative = h.totalCost;
    const pnlNative = marketValNative - costNative;
    const pnlPct = costNative > 0 ? (pnlNative / costNative) * 100 : 0;
    const dayChangeNative = h.qty * (currentPrice - prevClose);

    const marketValDisp = convertAmount(marketValNative, h.currency, dispCurr);
    const costDisp = convertAmount(costNative, h.currency, dispCurr);
    const dayChangeDisp = convertAmount(dayChangeNative, h.currency, dispCurr);

    totalValueDisp += marketValDisp;
    totalCostDisp += costDisp;
    totalDayChangeDisp += dayChangeDisp;
    catTotals[h.category] = (catTotals[h.category] || 0) + marketValDisp;

    return {
      ...h,
      currentPrice,
      avgCost,
      marketValDisp,
      pnlNative,
      pnlDisp: marketValDisp - costDisp,
      pnlPct,
    };
  });

  const totalPnlDisp = totalValueDisp - totalCostDisp;
  const totalPnlPct = totalCostDisp > 0 ? (totalPnlDisp / totalCostDisp) * 100 : 0;
  const dayPct = totalValueDisp - totalDayChangeDisp > 0
    ? (totalDayChangeDisp / (totalValueDisp - totalDayChangeDisp)) * 100
    : 0;

  let totalDividendsDisp = 0;
  for (const tx of state.transactions) {
    if (tx.type === "DIVIDEND") {
      const txCurr = getAssetCurrency(tx.symbol, tx.category);
      const amt = (Number(tx.qty) || 0) * (Number(tx.price) || 0);
      totalDividendsDisp += convertAmount(amt, txCurr, dispCurr);
    }
  }

  document.getElementById("kpi-total-value").textContent = formatMoney(totalValueDisp, dispCurr);
  document.getElementById("kpi-total-cost").textContent = formatMoney(totalCostDisp, dispCurr);
  document.getElementById("kpi-holdings-count").textContent =
    totalDividendsDisp > 0
      ? `共 ${enriched.length} 檔持股 · 累計領息 ${formatMoney(totalDividendsDisp, dispCurr)}`
      : `共 ${enriched.length} 檔持股`;
  document.getElementById("kpi-fx-note").textContent = `匯率基準：1 USD = ${state.settings.fxRate} TWD`;

  const pnlEl = document.getElementById("kpi-total-pnl");
  pnlEl.textContent = `${totalPnlDisp >= 0 ? "+" : ""}${formatMoney(totalPnlDisp, dispCurr)}`;
  pnlEl.className = `kpi-value mono ${pnlClass(totalPnlDisp)}`;

  const pnlPctEl = document.getElementById("kpi-total-pnl-pct");
  pnlPctEl.textContent = `報酬率 ${formatPct(totalPnlPct)}`;
  pnlPctEl.className = `kpi-foot mono ${pnlClass(totalPnlDisp)}`;

  const dayEl = document.getElementById("kpi-day-change");
  dayEl.textContent = `${totalDayChangeDisp >= 0 ? "+" : ""}${formatMoney(totalDayChangeDisp, dispCurr)}`;
  dayEl.className = `kpi-value mono ${pnlClass(totalDayChangeDisp)}`;

  const dayPctEl = document.getElementById("kpi-day-change-pct");
  dayPctEl.textContent = formatPct(dayPct);
  dayPctEl.className = `kpi-foot mono ${pnlClass(totalDayChangeDisp)}`;

  renderAllocationChart(catTotals, totalValueDisp, dispCurr);
  renderHoldingsTable(enriched, dispCurr);
  renderTransactionsTable();
}

function renderAllocationChart(catTotals, totalValue, dispCurr) {
  const svg = document.getElementById("allocation-donut");
  const legend = document.getElementById("allocation-legend");
  const entries = Object.entries(CATEGORY_META).map(([key, meta]) => ({
    key,
    ...meta,
    value: catTotals[key] || 0,
    pct: totalValue > 0 ? ((catTotals[key] || 0) / totalValue) * 100 : 0,
  }));

  const activeCount = entries.filter((e) => e.value > 0).length;
  document.getElementById("allocation-cat-count").textContent = String(activeCount);

  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  svg.innerHTML = `<circle cx="90" cy="90" r="${radius}" fill="none" stroke="var(--surface-alt)" stroke-width="22" />`;
  if (totalValue > 0) {
    for (const item of entries) {
      if (item.value <= 0) continue;
      const dash = (item.pct / 100) * circumference;
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", "90");
      circle.setAttribute("cy", "90");
      circle.setAttribute("r", String(radius));
      circle.setAttribute("fill", "none");
      circle.setAttribute("stroke", item.color);
      circle.setAttribute("stroke-width", "22");
      circle.setAttribute("stroke-dasharray", `${dash} ${circumference - dash}`);
      circle.setAttribute("stroke-dashoffset", String(-offset));
      svg.appendChild(circle);
      offset += dash;
    }
  }

  legend.innerHTML = entries
    .map(
      (item) => `
      <div class="legend-item">
        <div class="legend-top">
          <span class="legend-name">
            <span class="legend-swatch" style="background:${item.color}"></span>
            ${item.label}
          </span>
          <span class="mono">${item.pct.toFixed(1)}% · ${formatMoney(item.value, dispCurr)}</span>
        </div>
        <div class="legend-bar-bg">
          <div class="legend-bar-fill" style="width:${item.pct.toFixed(1)}%;background:${item.color}"></div>
        </div>
      </div>`
    )
    .join("");
}

function renderHoldingsTable(holdings, dispCurr) {
  const tbody = document.getElementById("holdings-tbody");
  if (!holdings.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:24px;">目前沒有持股，請從上方表單新增一筆買入紀錄。</td></tr>`;
    return;
  }

  tbody.innerHTML = holdings
    .map(
      (h) => `
      <tr>
        <td>
          <strong>${escapeHtml(h.name)}</strong>
          <div style="font-size:11px;color:var(--text-muted);" class="mono">${escapeHtml(h.symbol)}</div>
        </td>
        <td><span class="badge">${escapeHtml(CATEGORY_META[h.category]?.label || h.category)}</span></td>
        <td class="num mono">${h.qty.toLocaleString("en-US", { maximumFractionDigits: 4 })}</td>
        <td class="num mono">${formatPrice(h.avgCost, h.currency)}</td>
        <td class="num">
          <input type="number" step="any" class="inline-price-input" data-price-symbol="${escapeHtml(h.symbol)}" value="${h.currentPrice}" title="點擊可直接修改現價" />
        </td>
        <td class="num mono"><strong>${formatMoney(h.marketValDisp, dispCurr)}</strong></td>
        <td class="num mono ${pnlClass(h.pnlDisp)}">
          ${h.pnlDisp >= 0 ? "+" : ""}${formatMoney(h.pnlDisp, dispCurr)}
          <div style="font-size:11px;">${formatPct(h.pnlPct)}</div>
          ${h.dividends > 0 ? `<div style="font-size:11px;color:var(--accent);">領息 ${formatMoney(h.dividends, h.currency)}</div>` : ""}
        </td>
        <td class="actions-col">
          <button class="btn btn-ghost btn-sm" data-open-chart="${escapeHtml(h.symbol)}">看線圖</button>
          <button class="btn btn-ghost btn-sm" data-open-note="${escapeHtml(h.symbol)}">筆記</button>
        </td>
      </tr>`
    )
    .join("");

  tbody.querySelectorAll("[data-price-symbol]").forEach((input) => {
    input.addEventListener("change", (e) => {
      const sym = e.target.dataset.priceSymbol;
      const val = parseFloat(e.target.value);
      if (!Number.isNaN(val) && val >= 0) {
        state.manualPrices[sym] = val;
        saveState();
        renderPortfolio();
        renderMarketSidebar();
        renderBriefMyStrip();
      }
    });
  });

  tbody.querySelectorAll("[data-open-chart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSymbol = btn.dataset.openChart;
      switchView("market");
    });
  });

  tbody.querySelectorAll("[data-open-note]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ensureInWatchlist(btn.dataset.openNote);
      selectedWatchlistSymbol = btn.dataset.openNote;
      switchView("watchlist");
    });
  });
}

function renderTransactionsTable() {
  const tbody = document.getElementById("tx-tbody");
  const sorted = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date));
  if (!sorted.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:20px;">尚無交易紀錄</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted
    .map((tx) => {
      const curr = getAssetCurrency(tx.symbol, tx.category);
      const total = (Number(tx.qty) || 0) * (Number(tx.price) || 0);
      const badgeCls = tx.type === "BUY" ? "badge-buy" : tx.type === "SELL" ? "badge-sell" : "badge-div";
      const typeLabel = tx.type === "BUY" ? "買入" : tx.type === "SELL" ? "賣出" : "領息";
      return `
        <tr>
          <td class="mono">${escapeHtml(tx.date)}</td>
          <td><span class="badge ${badgeCls}">${typeLabel}</span></td>
          <td><strong>${escapeHtml(tx.name)}</strong> <span class="mono" style="color:var(--text-muted);font-size:11px;">${escapeHtml(tx.symbol)}</span></td>
          <td class="num mono">${Number(tx.qty).toLocaleString("en-US", { maximumFractionDigits: 4 })}</td>
          <td class="num mono">${formatPrice(tx.price, curr)}</td>
          <td class="num mono">${formatMoney(total, curr)}</td>
          <td style="color:var(--text-muted);">${escapeHtml(tx.note || "-")}</td>
          <td class="actions-col">
            <button class="btn btn-ghost btn-sm danger-text" data-del-tx="${escapeHtml(tx.id)}" title="刪除紀錄">✕</button>
          </td>
        </tr>`;
    })
    .join("");

  tbody.querySelectorAll("[data-del-tx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!confirm("確定要刪除這筆交易紀錄嗎？")) return;
      state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.delTx);
      saveState();
      renderPortfolio();
      renderBriefMyStrip();
      showToast("已刪除交易紀錄");
    });
  });
}

/* ---------- Market Data & Synthetic Fallback ---------- */
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function generateSyntheticCandles(symbol, days = 250) {
  const asset = getAsset(symbol) || { basePrice: 100, category: "US" };
  let seed = hashString(symbol);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const volScale =
    asset.category === "CRYPTO" ? 0.032 : asset.category === "COMMODITY" ? 0.016 : 0.018;
  const targetEnd = getEffectivePrice(symbol);
  const targetPrev = asset.prevClose ?? targetEnd;
  const rawCloses = [100];
  for (let i = 1; i < days; i++) {
    const drift = 0.0005;
    const shock = (rand() - 0.485) * 2 * volScale;
    rawCloses.push(Math.max(10, rawCloses[i - 1] * (1 + drift + shock)));
  }

  const ratio = targetEnd / rawCloses[rawCloses.length - 1];
  const now = Math.floor(Date.now() / 1000);
  const candles = [];

  for (let i = 0; i < days; i++) {
    const ts = now - (days - 1 - i) * 86400;
    let c = rawCloses[i] * ratio;
    if (i === days - 2) c = targetPrev;
    if (i === days - 1) c = targetEnd;
    const prev = i > 0 ? candles[i - 1].c : c * (1 - (rand() - 0.5) * volScale);
    const o = prev * (1 + (rand() - 0.5) * volScale * 0.35);
    const spread = Math.max(Math.abs(c - o), c * volScale * (0.4 + rand() * 0.8));
    const h = Math.max(o, c) + spread * rand() * 0.7;
    const l = Math.min(o, c) - spread * rand() * 0.7;
    const v = Math.round((500000 + rand() * 2500000) * (asset.category === "CRYPTO" ? 15 : 1));
    candles.push({
      t: ts,
      o: Number(o.toFixed(4)),
      h: Number(h.toFixed(4)),
      l: Number(l.toFixed(4)),
      c: Number(c.toFixed(4)),
      v,
    });
  }
  return candles;
}

let marketDataCache = null;
let marketUpdatedAt = null;

function isStaticHost() {
  return location.hostname.endsWith("github.io") || location.protocol === "file:";
}

function formatUpdatedLabel(isoStr) {
  if (!isoStr) return "真實報價";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return "真實報價";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `真實報價 · ${mm}/${dd} ${hh}:${mi}`;
}

async function loadStaticMarketData() {
  try {
    const res = await fetch(`./market-data.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return false;
    const data = await res.json();
    if (!data || !data.assets || Object.keys(data.assets).length === 0) return false;

    marketDataCache = data.assets;
    marketUpdatedAt = data.updatedAt || null;

    for (const asset of state.assets) {
      const remote = data.assets[asset.symbol];
      if (remote?.price != null) {
        asset.basePrice = remote.price;
        if (remote.prevClose != null) asset.prevClose = remote.prevClose;
      }
    }

    if (data.fxRateUsdTwd && !state.settings.customFxLocked) {
      state.settings.fxRate = Number(Number(data.fxRateUsdTwd).toFixed(2));
      const fxInput = document.getElementById("fx-rate-input");
      if (fxInput) fxInput.value = state.settings.fxRate;
    }

    setLiveStatus(true, formatUpdatedLabel(marketUpdatedAt));
    saveState();
    return true;
  } catch {
    return false;
  }
}

async function getCandlesForSymbol(symbol, rangeStr) {
  const key = `${symbol}_${rangeStr}`;
  if (historyCache[key]) return historyCache[key];

  const daysMap = { "1mo": 22, "3mo": 66, "6mo": 130, "1y": 250 };
  const sliceCount = daysMap[rangeStr] || 66;

  if (!isStaticHost()) {
    try {
      const res = await fetch(`/api/history?symbol=${encodeURIComponent(symbol)}&range=${encodeURIComponent(rangeStr)}&interval=1d`);
      if (res.ok) {
        const data = await res.json();
        if (data.candles && data.candles.length > 5) {
          historyCache[key] = data.candles;
          setLiveStatus(true, "即時連線數據");
          const asset = getAsset(symbol);
          if (asset && data.price) {
            asset.basePrice = data.price;
            if (data.prevClose) asset.prevClose = data.prevClose;
          }
          return data.candles;
        }
      }
    } catch {
      // fallback to market-data.json or synthetic
    }
  }

  if (!marketDataCache) {
    await loadStaticMarketData();
  }
  if (marketDataCache?.[symbol]?.candles?.length > 5) {
    const sliced = marketDataCache[symbol].candles.slice(-sliceCount);
    historyCache[key] = sliced;
    return sliced;
  }

  const full = generateSyntheticCandles(symbol, 250);
  return full.slice(-sliceCount);
}

async function syncAllQuotes() {
  const btn = document.getElementById("sync-quotes-btn");
  btn.disabled = true;
  btn.textContent = "同步中...";
  try {
    let anyLive = await loadStaticMarketData();

    if (isStaticHost()) {
      try {
        const cgRes = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true");
        if (cgRes.ok) {
          const cg = await cgRes.json();
          const btc = state.assets.find((a) => a.symbol === "BTC-USD");
          if (btc && cg.bitcoin?.usd) {
            btc.basePrice = cg.bitcoin.usd;
            const chg = cg.bitcoin.usd_24h_change || 0;
            btc.prevClose = Number((cg.bitcoin.usd / (1 + chg / 100)).toFixed(2));
            anyLive = true;
          }
        }
      } catch {
        // ignore CoinGecko rate limit
      }
      if (anyLive) {
        saveState();
        renderBriefMyStrip();
        if (currentView === "portfolio") renderPortfolio();
        if (currentView === "market") renderMarketView();
        if (currentView === "watchlist") renderWatchlist();
      } else {
        setLiveStatus(false);
      }
      return;
    }

    const symbols = state.assets.map((a) => a.symbol).join(",");
    const res = await fetch(`/api/quotes?symbols=${encodeURIComponent(symbols)}`);
    if (res.ok) {
      const data = await res.json();
      const quotes = data.quotes || {};
      let updated = 0;
      for (const asset of state.assets) {
        if (quotes[asset.symbol]?.price) {
          asset.basePrice = quotes[asset.symbol].price;
          if (quotes[asset.symbol].prevClose) asset.prevClose = quotes[asset.symbol].prevClose;
          updated++;
        }
      }
      if (updated > 0) {
        setLiveStatus(true, "即時連線數據");
        saveState();
        renderBriefMyStrip();
        if (currentView === "portfolio") renderPortfolio();
        if (currentView === "market") renderMarketView();
        if (currentView === "watchlist") renderWatchlist();
      } else if (!anyLive) {
        setLiveStatus(false);
      } else {
        renderBriefMyStrip();
      }
    } else if (!anyLive) {
      setLiveStatus(false);
    } else {
      renderBriefMyStrip();
    }
  } catch {
    setLiveStatus(false);
  } finally {
    btn.disabled = false;
    btn.textContent = "↻ 同步";
  }
}

function setLiveStatus(isLive, customLabel = null) {
  liveMode = isLive;
  const pill = document.getElementById("data-status-pill");
  const text = document.getElementById("data-status-text");
  if (isLive) {
    pill.classList.add("live");
    text.textContent = customLabel || "即時連線數據";
  } else {
    pill.classList.remove("live");
    text.textContent = "離線模擬數據";
  }
}

/* ---------- Technical Indicators ---------- */
function calcSMA(candles, period) {
  return candles.map((_, idx) => {
    if (idx < period - 1) return null;
    let sum = 0;
    for (let i = idx - period + 1; i <= idx; i++) sum += candles[i].c;
    return sum / period;
  });
}

function calcRSI(candles, period = 14) {
  const rsi = new Array(candles.length).fill(null);
  if (candles.length <= period) return rsi;

  let gains = 0;
  let losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = candles[i].c - candles[i - 1].c;
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;
  rsi[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < candles.length; i++) {
    const diff = candles[i].c - candles[i - 1].c;
    const g = diff > 0 ? diff : 0;
    const l = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + g) / period;
    avgLoss = (avgLoss * (period - 1) + l) / period;
    rsi[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return rsi;
}

/* ---------- Market View & Canvas Chart ---------- */
function renderMarketSidebar() {
  const container = document.getElementById("market-list");
  const groups = ["INDEX", "TW", "US", "CRYPTO", "COMMODITY"];

  container.innerHTML = groups
    .map((cat) => {
      const items = state.assets.filter((a) => a.category === cat);
      if (!items.length) return "";
      return `
        <div>
          <div class="market-group-title">${CATEGORY_META[cat].label}</div>
          ${items
            .map((a) => {
              const price = getEffectivePrice(a.symbol);
              const chg = a.prevClose ? ((price - a.prevClose) / a.prevClose) * 100 : 0;
              return `
                <button class="market-item ${a.symbol === selectedSymbol ? "active" : ""}" data-select-sym="${escapeHtml(a.symbol)}">
                  <div>
                    <div class="market-item-name">${escapeHtml(a.name)}</div>
                    <div class="market-item-sym mono">${escapeHtml(a.symbol)}</div>
                  </div>
                  <div class="market-item-right mono">
                    <div>${formatPrice(price, a.currency)}</div>
                    <div style="font-size:11px;" class="${pnlClass(chg)}">${formatPct(chg)}</div>
                  </div>
                </button>`;
            })
            .join("")}
        </div>`;
    })
    .join("");

  container.querySelectorAll("[data-select-sym]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSymbol = btn.dataset.selectSym;
      renderMarketView();
      if (window.innerWidth <= 1024) {
        document.querySelector(".chart-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

async function renderMarketView() {
  renderMarketSidebar();
  const asset = getAsset(selectedSymbol) || { symbol: selectedSymbol, name: selectedSymbol, category: "US", currency: "USD" };
  document.getElementById("chart-asset-name").textContent = `${asset.name} (${asset.symbol})`;
  document.getElementById("chart-asset-cat").textContent = CATEGORY_META[asset.category]?.label || asset.category;

  const candles = await getCandlesForSymbol(selectedSymbol, chartRange);
  activeCandles = candles;
  hoverIndex = candles.length - 1;

  const last = candles[candles.length - 1];
  const prev = candles[candles.length - 2] || last;
  const price = state.manualPrices[selectedSymbol] ?? last?.c ?? asset.basePrice;
  const chgPct = prev?.c ? ((price - prev.c) / prev.c) * 100 : 0;

  document.getElementById("chart-asset-price").textContent = formatPrice(price, asset.currency);
  const chgEl = document.getElementById("chart-asset-change");
  chgEl.textContent = `${formatPct(chgPct)} (日)`;
  chgEl.className = `chart-change mono ${pnlClass(chgPct)}`;

  drawCharts();
  renderTechnicalInsights(candles, asset);
}

function formatAxisPrice(val) {
  if (val == null || Number.isNaN(val)) return "--";
  const abs = Math.abs(val);
  if (abs >= 10000) return val.toFixed(0);
  if (abs >= 1000) return val.toFixed(1);
  if (abs >= 10) return val.toFixed(2);
  return val.toFixed(3);
}

function drawAxisPill(ctx, x, centerY, width, height, bgColor, text, textColor = "#ffffff") {
  const r = 4;
  const top = centerY - height / 2;
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.moveTo(x + r, top);
  ctx.lineTo(x + width - r, top);
  ctx.quadraticCurveTo(x + width, top, x + width, top + r);
  ctx.lineTo(x + width, top + height - r);
  ctx.quadraticCurveTo(x + width, top + height, x + width - r, top + height);
  ctx.lineTo(x + r, top + height);
  ctx.quadraticCurveTo(x, top + height, x, top + height - r);
  ctx.lineTo(x, top + r);
  ctx.quadraticCurveTo(x, top, x + r, top);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = textColor;
  ctx.font = "600 10.5px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + width / 2, centerY + 0.5);
  ctx.restore();
}

function formatShortDate(ts) {
  const iso = new Date(ts * 1000).toISOString();
  return `${iso.slice(5, 7)}/${iso.slice(8, 10)}`;
}

function drawCharts() {
  const candles = activeCandles;
  if (!candles.length) return;

  const priceCanvas = document.getElementById("price-canvas");
  const rsiCanvas = document.getElementById("rsi-canvas");
  const showRSI = document.getElementById("toggle-rsi").checked;
  document.getElementById("rsi-container").style.display = showRSI ? "block" : "none";

  const showMA5 = document.getElementById("toggle-ma5").checked;
  const showMA20 = document.getElementById("toggle-ma20").checked;
  const showMA60 = document.getElementById("toggle-ma60").checked;

  const ma5 = calcSMA(candles, 5);
  const ma20 = calcSMA(candles, 20);
  const ma60 = calcSMA(candles, 60);
  const rsi = calcRSI(candles, 14);

  const styles = getComputedStyle(document.body);
  const upColor = styles.getPropertyValue("--up").trim();
  const downColor = styles.getPropertyValue("--down").trim();
  const borderColor = styles.getPropertyValue("--border").trim();
  const mutedColor = styles.getPropertyValue("--text-muted").trim();
  const accentColor = styles.getPropertyValue("--accent").trim();
  const surfaceColor = styles.getPropertyValue("--surface").trim();

  // Setup HiDPI Price Canvas
  const dpr = window.devicePixelRatio || 1;
  const pw = priceCanvas.parentElement.clientWidth;
  const ph = priceCanvas.parentElement.clientHeight;
  if (!pw || !ph) return;
  priceCanvas.width = pw * dpr;
  priceCanvas.height = ph * dpr;
  const ctx = priceCanvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, pw, ph);

  const pad = { top: 14, right: 64, bottom: 24, left: 10 };
  const plotW = pw - pad.left - pad.right;
  const volH = ph < 280 ? 38 : 50;
  const priceH = ph - pad.top - pad.bottom - volH - 12;

  let minP = Infinity;
  let maxP = -Infinity;
  let maxV = 1;
  candles.forEach((c, i) => {
    minP = Math.min(minP, c.l);
    maxP = Math.max(maxP, c.h);
    if (showMA5 && ma5[i]) { minP = Math.min(minP, ma5[i]); maxP = Math.max(maxP, ma5[i]); }
    if (showMA20 && ma20[i]) { minP = Math.min(minP, ma20[i]); maxP = Math.max(maxP, ma20[i]); }
    if (showMA60 && ma60[i]) { minP = Math.min(minP, ma60[i]); maxP = Math.max(maxP, ma60[i]); }
    if (c.v > maxV) maxV = c.v;
  });
  const rangeP = maxP - minP || 1;
  minP -= rangeP * 0.04;
  maxP += rangeP * 0.04;

  const xFor = (i) => pad.left + ((i + 0.5) / candles.length) * plotW;
  const yFor = (p) => pad.top + ((maxP - p) / (maxP - minP)) * priceH;

  const idx = hoverIndex >= 0 && hoverIndex < candles.length ? hoverIndex : candles.length - 1;
  const hc = candles[idx];
  const hx = xFor(idx);
  const hy = yFor(hc.c);
  const stepW = plotW / candles.length;
  const barW = Math.max(2, stepW * 0.65);

  // Grid lines & Y-axis labels
  ctx.font = "10.5px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  for (let g = 0; g <= 4; g++) {
    const val = maxP - (g / 4) * (maxP - minP);
    const y = pad.top + (g / 4) * priceH;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pw - pad.right, y);
    ctx.stroke();

    ctx.fillStyle = mutedColor;
    ctx.fillText(formatAxisPrice(val), pw - pad.right + 6, y);
  }

  // Subtle active candle highlight band
  ctx.save();
  ctx.fillStyle = accentColor;
  ctx.globalAlpha = 0.09;
  const bandW = Math.max(barW + 4, stepW);
  ctx.fillRect(hx - bandW / 2, pad.top, bandW, ph - pad.top - pad.bottom);
  ctx.restore();

  // Volume bars
  const volTop = pad.top + priceH + 12;
  candles.forEach((c, i) => {
    const x = xFor(i);
    const isUp = c.c >= c.o;
    const vh = (c.v / maxV) * volH;
    ctx.fillStyle = isUp ? upColor : downColor;
    ctx.globalAlpha = i === idx ? 0.6 : 0.26;
    ctx.fillRect(x - barW / 2, volTop + volH - vh, barW, vh);
    ctx.globalAlpha = 1;
  });

  // Price Candles or Line
  if (chartType === "candle") {
    candles.forEach((c, i) => {
      const x = xFor(i);
      const isUp = c.c >= c.o;
      const isActive = i === idx;
      ctx.strokeStyle = isUp ? upColor : downColor;
      ctx.fillStyle = isUp ? upColor : downColor;
      ctx.lineWidth = isActive ? 1.8 : 1.2;

      ctx.beginPath();
      ctx.moveTo(x, yFor(c.h));
      ctx.lineTo(x, yFor(c.l));
      ctx.stroke();

      const yO = yFor(c.o);
      const yC = yFor(c.c);
      const top = Math.min(yO, yC);
      const height = Math.max(1.5, Math.abs(yC - yO));
      const drawW = isActive ? Math.max(barW + 1.5, 3.5) : barW;
      ctx.fillRect(x - drawW / 2, top, drawW, height);
    });
  } else {
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    candles.forEach((c, i) => {
      const x = xFor(i);
      const y = yFor(c.c);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  // Moving Averages
  const drawLine = (arr, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    let started = false;
    arr.forEach((v, i) => {
      if (v == null) return;
      const x = xFor(i);
      const y = yFor(v);
      if (!started) { ctx.moveTo(x, y); started = true; }
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };

  if (showMA5) drawLine(ma5, "#f59e0b");
  if (showMA20) drawLine(ma20, "#2563eb");
  if (showMA60) drawLine(ma60, "#10b981");

  // X-axis baseline & crisp date labels (start, quartiles, end)
  const axisY = ph - pad.bottom;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad.left, axisY);
  ctx.lineTo(pw - pad.right, axisY);
  ctx.stroke();

  const n = candles.length;
  const rawTicks = n <= 1
    ? [0]
    : [0, Math.round((n - 1) * 0.25), Math.round((n - 1) * 0.5), Math.round((n - 1) * 0.75), n - 1];
  const uniqueTicks = [...new Set(rawTicks)];
  ctx.font = "10.5px 'JetBrains Mono', monospace";
  ctx.fillStyle = mutedColor;
  ctx.textBaseline = "top";
  let lastLabelRight = -Infinity;
  const rightEdge = pw - pad.right;

  uniqueTicks.forEach((ti, pos) => {
    const label = formatShortDate(candles[ti].t);
    const labelW = ctx.measureText(label).width;
    let drawX = xFor(ti);
    let align = "center";
    if (pos === 0) {
      align = "left";
      drawX = pad.left;
    } else if (pos === uniqueTicks.length - 1) {
      align = "right";
      drawX = rightEdge;
    }

    const leftBound = align === "left" ? drawX : align === "right" ? drawX - labelW : drawX - labelW / 2;
    const rightBound = leftBound + labelW;
    // Always draw first and last; skip middle labels if they would crowd neighbors
    const isEnd = pos === uniqueTicks.length - 1;
    if (!isEnd && leftBound < lastLabelRight + 8) return;
    if (pos > 0 && !isEnd && rightBound > rightEdge - labelW - 8) return;

    ctx.textAlign = align;
    ctx.fillText(label, drawX, axisY + 6);
    lastLabelRight = rightBound;
  });

  // Crosshair (vertical + horizontal)
  ctx.save();
  ctx.strokeStyle = mutedColor;
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(hx, pad.top);
  ctx.lineTo(hx, axisY);
  ctx.moveTo(pad.left, hy);
  ctx.lineTo(pw - pad.right, hy);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Active close marker dot
  ctx.save();
  ctx.beginPath();
  ctx.arc(hx, hy, 3.8, 0, Math.PI * 2);
  ctx.fillStyle = hc.c >= hc.o ? upColor : downColor;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = surfaceColor;
  ctx.stroke();
  ctx.restore();

  // Y-axis close price pill
  const pillH = 18;
  const pillW = Math.max(48, pad.right - 4);
  const clampedPillY = Math.max(pad.top + pillH / 2, Math.min(pad.top + priceH - pillH / 2, hy));
  drawAxisPill(ctx, pw - pad.right + 2, clampedPillY, pillW, pillH, accentColor, formatAxisPrice(hc.c));

  // Structured OHLC hover bar (compact & mobile-friendly)
  const dateStr = new Date(hc.t * 1000).toISOString().slice(0, 10);
  const prevC = idx > 0 ? candles[idx - 1].c : hc.o;
  const chgPct = prevC ? ((hc.c - prevC) / prevC) * 100 : 0;
  const chgCls = pnlClass(chgPct);
  const fmtVal = (v) => (v >= 1000 ? v.toFixed(1) : v.toFixed(2));
  const ma5Html = ma5[idx] != null
    ? `<span class="ohlc-item"><span class="ohlc-label">MA5</span><span class="ohlc-val ma5">${fmtVal(ma5[idx])}</span></span>`
    : "";
  const ma20Html = ma20[idx] != null
    ? `<span class="ohlc-item"><span class="ohlc-label">MA20</span><span class="ohlc-val ma20">${fmtVal(ma20[idx])}</span></span>`
    : "";
  const rsiHtml = rsi[idx] != null
    ? `<span class="ohlc-item"><span class="ohlc-label">RSI</span><span class="ohlc-val rsi">${rsi[idx].toFixed(1)}</span></span>`
    : "";

  document.getElementById("ohlc-hover-bar").innerHTML = `
    <div class="ohlc-grid">
      <span class="ohlc-item ohlc-date">${dateStr}</span>
      <span class="ohlc-item"><span class="ohlc-label">漲跌</span><span class="ohlc-val ${chgCls}">${formatPct(chgPct)}</span></span>
      <span class="ohlc-item"><span class="ohlc-label">開</span><span class="ohlc-val">${fmtVal(hc.o)}</span></span>
      <span class="ohlc-item"><span class="ohlc-label">高</span><span class="ohlc-val">${fmtVal(hc.h)}</span></span>
      <span class="ohlc-item"><span class="ohlc-label">低</span><span class="ohlc-val">${fmtVal(hc.l)}</span></span>
      <span class="ohlc-item"><span class="ohlc-label">收</span><span class="ohlc-val ${chgCls}">${fmtVal(hc.c)}</span></span>
      ${ma5Html}${ma20Html}${rsiHtml}
    </div>`;

  // Draw RSI Canvas
  if (showRSI) {
    const rw = rsiCanvas.parentElement.clientWidth;
    const rh = rsiCanvas.parentElement.clientHeight - 8;
    if (!rw || !rh) return;
    rsiCanvas.width = rw * dpr;
    rsiCanvas.height = rh * dpr;
    const rctx = rsiCanvas.getContext("2d");
    rctx.scale(dpr, dpr);
    rctx.clearRect(0, 0, rw, rh);

    const ryFor = (val) => 8 + ((100 - val) / 100) * (rh - 18);
    // 70 / 30 threshold lines
    [30, 70].forEach((lvl) => {
      const y = ryFor(lvl);
      rctx.strokeStyle = borderColor;
      rctx.setLineDash([3, 3]);
      rctx.beginPath();
      rctx.moveTo(pad.left, y);
      rctx.lineTo(rw - pad.right, y);
      rctx.stroke();
      rctx.setLineDash([]);
      rctx.fillStyle = mutedColor;
      rctx.font = "10px 'JetBrains Mono', monospace";
      rctx.fillText(String(lvl), rw - pad.right + 6, y + 3);
    });

    rctx.strokeStyle = "#f59e0b";
    rctx.lineWidth = 1.5;
    rctx.beginPath();
    let started = false;
    rsi.forEach((v, i) => {
      if (v == null) return;
      const x = xFor(i);
      const y = ryFor(v);
      if (!started) { rctx.moveTo(x, y); started = true; }
      else rctx.lineTo(x, y);
    });
    rctx.stroke();

    // Sync vertical crosshair & active RSI dot
    rctx.save();
    rctx.strokeStyle = mutedColor;
    rctx.setLineDash([4, 4]);
    rctx.lineWidth = 1;
    rctx.beginPath();
    rctx.moveTo(hx, 4);
    rctx.lineTo(hx, rh - 4);
    rctx.stroke();
    rctx.setLineDash([]);
    if (rsi[idx] != null) {
      const ry = ryFor(rsi[idx]);
      rctx.beginPath();
      rctx.arc(hx, ry, 3.2, 0, Math.PI * 2);
      rctx.fillStyle = "#f59e0b";
      rctx.fill();
      rctx.lineWidth = 1.2;
      rctx.strokeStyle = surfaceColor;
      rctx.stroke();
    }
    rctx.restore();
  }
}

function renderTechnicalInsights(candles, asset) {
  const container = document.getElementById("technical-insights");
  if (candles.length < 20) {
    container.innerHTML = `<div class="insight-card"><h3>資料不足</h3><p>需要至少 20 根 K 線才能計算均線與 RSI 趨勢。</p></div>`;
    return;
  }
  const ma5 = calcSMA(candles, 5);
  const ma20 = calcSMA(candles, 20);
  const rsi = calcRSI(candles, 14);
  const lastIdx = candles.length - 1;
  const close = candles[lastIdx].c;
  const m5 = ma5[lastIdx];
  const m20 = ma20[lastIdx];
  const r14 = rsi[lastIdx] ?? 50;

  let trendTitle = "盤整觀察中";
  let trendDesc = "短期均線與月線糾結，建議等待明確方向再動作。";
  if (close > m5 && m5 > m20) {
    trendTitle = "多頭排列（偏強）";
    trendDesc = `${escapeHtml(asset.name)} 目前站穩 5 日線與 20 日月線之上，短中期趨勢偏多，可留意拉回均線時的支撐。`;
  } else if (close < m5 && m5 < m20) {
    trendTitle = "空頭排列（偏弱）";
    trendDesc = `價格位於 5 日線與 20 日月線之下，短線賣壓較重，新手建議先觀察止跌訊號再分批承接。`;
  }

  let rsiTitle = `RSI(14) = ${r14.toFixed(1)}（中性區間）`;
  let rsiDesc = "目前多空力道均衡，沒有明顯過熱或超賣現象。";
  if (r14 >= 70) {
    rsiTitle = `RSI(14) = ${r14.toFixed(1)}（短線過熱區）`;
    rsiDesc = "數值高於 70 代表近期漲勢較急，追高風險增加，可留意是否出現獲利了結回檔。";
  } else if (r14 <= 30) {
    rsiTitle = `RSI(14) = ${r14.toFixed(1)}（超賣觀察區）`;
    rsiDesc = "數值低於 30 代表近期跌深，市場情緒偏恐慌，長線投資人可開始留意分批價值區。";
  }

  const dist20 = ((close - m20) / m20) * 100;
  container.innerHTML = `
    <div class="insight-card">
      <h3>均線趨勢：${trendTitle}</h3>
      <p>${trendDesc}</p>
    </div>
    <div class="insight-card">
      <h3>動能指標：${rsiTitle}</h3>
      <p>${rsiDesc}</p>
    </div>
    <div class="insight-card">
      <h3>月線乖離率：${formatPct(dist20)}</h3>
      <p>目前價格與 20 日均線 (${m20.toFixed(2)}) 的距離為 ${formatPct(dist20)}。乖離過大時通常容易向均線收斂。</p>
    </div>
  `;
}

/* ---------- Watchlist & Notes ---------- */
function ensureInWatchlist(symbol) {
  if (state.watchlist.some((w) => w.symbol === symbol)) return;
  const asset = getAsset(symbol);
  state.watchlist.unshift({
    symbol,
    name: asset?.name || symbol,
    category: asset?.category || "US",
    tag: "波段觀察",
    targetBuy: "",
    targetSell: "",
    thesis: "",
    risks: "",
  });
  saveState();
}

function renderBriefMyStrip() {
  const panel = document.getElementById("brief-my-strip-panel");
  const container = document.getElementById("brief-my-strip");
  const countEl = document.getElementById("brief-my-strip-count");
  if (!panel || !container) return;

  const holdings = computeHoldings();
  const heldSet = new Set(holdings.map((h) => h.symbol));
  const wlMap = new Map(state.watchlist.map((w) => [w.symbol, w]));

  const combined = [];
  const seen = new Set();
  for (const h of holdings) {
    if (seen.has(h.symbol)) continue;
    seen.add(h.symbol);
    const wl = wlMap.get(h.symbol);
    combined.push({
      symbol: h.symbol,
      name: wl?.name || h.name,
      category: h.category,
      isHeld: true,
      targetBuy: wl?.targetBuy ?? "",
      targetSell: wl?.targetSell ?? "",
    });
  }
  for (const w of state.watchlist) {
    if (seen.has(w.symbol)) continue;
    seen.add(w.symbol);
    combined.push({
      symbol: w.symbol,
      name: w.name,
      category: w.category,
      isHeld: heldSet.has(w.symbol),
      targetBuy: w.targetBuy ?? "",
      targetSell: w.targetSell ?? "",
    });
  }

  if (!combined.length) {
    panel.style.display = "none";
    container.innerHTML = "";
    return;
  }

  panel.style.display = "block";
  if (countEl) countEl.textContent = `${combined.length} 檔`;

  container.innerHTML = combined
    .map((item) => {
      const asset = getAsset(item.symbol);
      const price = getEffectivePrice(item.symbol);
      const curr = getAssetCurrency(item.symbol, item.category);
      const prevClose = asset?.prevClose ?? price;
      const chgPct = prevClose > 0 ? ((price - prevClose) / prevClose) * 100 : 0;
      const ts = getTargetStatus(price, item.targetBuy, item.targetSell);

      return `
        <button type="button" class="my-strip-card ${ts.cardClass}" data-strip-sym="${escapeHtml(item.symbol)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
            <strong style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.name)}</strong>
            ${item.isHeld ? `<span class="badge badge-buy" style="font-size:10px;padding:1px 6px;">持股</span>` : ""}
          </div>
          <div class="mono" style="font-size:11px;color:var(--text-muted);">${escapeHtml(item.symbol)}</div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;width:100%;margin-top:4px;">
            <span class="mono" style="font-weight:700;font-size:14px;">${formatPrice(price, curr)}</span>
            <span class="mono ${pnlClass(chgPct)}" style="font-size:11.5px;font-weight:600;">${formatPct(chgPct)}</span>
          </div>
          ${
            ts.badgeHtml || ts.distText
              ? `<div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px;align-items:center;">
                  ${ts.badgeHtml}
                  ${ts.distText ? `<span class="mono" style="font-size:10.5px;color:var(--text-muted);">${ts.distText}</span>` : ""}
                </div>`
              : ""
          }
        </button>`;
    })
    .join("");

  container.querySelectorAll("[data-strip-sym]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSymbol = btn.dataset.stripSym;
      switchView("market");
    });
  });
}

function renderWatchlist() {
  const container = document.getElementById("watchlist-items");
  const filtered = state.watchlist.filter(
    (w) => watchlistFilter === "ALL" || w.category === watchlistFilter
  );

  if (!filtered.length) {
    container.innerHTML = `<div style="color:var(--text-muted);text-align:center;padding:24px;">此分類目前沒有觀察標的</div>`;
  } else {
    container.innerHTML = filtered
      .map((w) => {
        const price = getEffectivePrice(w.symbol);
        const curr = getAssetCurrency(w.symbol, w.category);
        const ts = getTargetStatus(price, w.targetBuy, w.targetSell);
        return `
          <div class="wl-card ${w.symbol === selectedWatchlistSymbol ? "active" : ""} ${ts.cardClass}" data-wl-sym="${escapeHtml(w.symbol)}">
            <div class="wl-card-top">
              <strong>${escapeHtml(w.name)} <span class="mono" style="font-size:12px;color:var(--text-muted);">${escapeHtml(w.symbol)}</span></strong>
              <span class="badge">${escapeHtml(w.tag)}</span>
            </div>
            <div class="wl-card-meta">
              <span>${escapeHtml(CATEGORY_META[w.category]?.label || w.category)}</span>
              <span class="mono">現價 ${formatPrice(price, curr)}</span>
            </div>
            ${
              ts.badgeHtml || ts.distText
                ? `<div class="wl-card-meta" style="margin-top:4px;gap:6px;flex-wrap:wrap;">
                    ${ts.badgeHtml}
                    ${ts.distText ? `<span class="mono" style="font-size:11px;color:var(--text-muted);">${ts.distText}</span>` : ""}
                  </div>`
                : ""
            }
          </div>`;
      })
      .join("");
  }

  container.querySelectorAll("[data-wl-sym]").forEach((el) => {
    el.addEventListener("click", () => {
      selectedWatchlistSymbol = el.dataset.wlSym;
      renderWatchlist();
      if (window.innerWidth <= 1024) {
        document.querySelector(".note-editor-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  const active = state.watchlist.find((w) => w.symbol === selectedWatchlistSymbol) || state.watchlist[0];
  if (active) {
    selectedWatchlistSymbol = active.symbol;
    document.getElementById("note-editor-title").textContent = `${active.name} (${active.symbol}) — 投資筆記`;
    document.getElementById("note-tag").value = active.tag || "長期核心";
    document.getElementById("note-target-buy").value = active.targetBuy ?? "";
    document.getElementById("note-target-sell").value = active.targetSell ?? "";
    document.getElementById("note-thesis").value = active.thesis || "";
    document.getElementById("note-risks").value = active.risks || "";
    document.getElementById("note-save-status").textContent = "編輯完成後點擊儲存即可寫入本機紀錄";
  }
}

/* ---------- US Whales & Weekday Daily Report ---------- */
let dailyReportsArchive = null;
let selectedReportDate = null;

async function loadDailyReports() {
  if (dailyReportsArchive) return dailyReportsArchive;
  try {
    const res = await fetch(`./daily-reports.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    dailyReportsArchive = await res.json();
    return dailyReportsArchive;
  } catch {
    return null;
  }
}

async function renderWhalesView() {
  const archive = await loadDailyReports();
  const dateSelect = document.getElementById("report-date-select");
  const summaryEl = document.getElementById("report-summary-list");
  const benchEl = document.getElementById("report-benchmarks");
  const flowTbody = document.getElementById("report-flow-tbody");
  const insidersTbody = document.getElementById("report-sec-insiders-tbody");
  const cotTbody = document.getElementById("report-cot-tbody");
  const fundsTbody = document.getElementById("report-funds-tbody");
  const eventsPanel = document.getElementById("report-events-panel");
  const eventsList = document.getElementById("report-events-list");
  const eventsCount = document.getElementById("report-events-count");

  if (!archive || !archive.reports || !archive.reports.length) {
    if (eventsPanel) eventsPanel.style.display = "none";
    summaryEl.innerHTML = `<li>尚無日報資料，請等待 GitHub Actions 工作日排程產出，或重新整理網頁。</li>`;
    benchEl.innerHTML = "";
    flowTbody.innerHTML = "";
    insidersTbody.innerHTML = "";
    cotTbody.innerHTML = "";
    fundsTbody.innerHTML = "";
    return;
  }

  if (!selectedReportDate || !archive.reports.some((r) => r.date === selectedReportDate)) {
    selectedReportDate = archive.reports[0].date;
  }

  dateSelect.innerHTML = archive.reports
    .map((r) => `<option value="${escapeHtml(r.date)}" ${r.date === selectedReportDate ? "selected" : ""}>${escapeHtml(r.date)}</option>`)
    .join("");

  const report = archive.reports.find((r) => r.date === selectedReportDate) || archive.reports[0];
  const genTime = report.generatedAt ? new Date(report.generatedAt).toLocaleString("zh-TW", { hour12: false }) : "";
  document.getElementById("report-meta-info").textContent =
    `交易日：${report.date} · 彙整時間：${genTime} · 每個工作天美股收盤後自動更新`;

  // 0.5. Upcoming Financial Events Panel (hidden if empty)
  const upcomingEvents = report.upcomingEvents || [];
  if (eventsPanel && eventsList) {
    if (upcomingEvents.length) {
      eventsPanel.style.display = "block";
      if (eventsCount) eventsCount.textContent = `${upcomingEvents.length} 項`;
      eventsList.innerHTML = upcomingEvents
        .map((ev) => {
          const isHigh = ev.impact === "high";
          return `
            <div class="event-item ${isHigh ? "event-impact-high" : ""}">
              <span class="badge mono">${escapeHtml(ev.dayLabel || ev.date || "")}</span>
              <span class="badge">${escapeHtml(ev.category || "財經")}</span>
              ${isHigh ? `<span class="light-badge light-red">高影響</span>` : ""}
              <strong style="flex:1;min-width:140px;font-size:13px;">${escapeHtml(ev.title)}</strong>
              ${ev.sourceUrl ? `<a class="source-link" href="${safeHref(ev.sourceUrl)}" target="_blank" rel="noopener noreferrer">詳情 ↗</a>` : ""}
            </div>`;
        })
        .join("");
    } else {
      eventsPanel.style.display = "none";
      eventsList.innerHTML = "";
    }
  }

  // Important financial news panel (weekday daily news + Monday Sat/Sun weekend recap)
  const wkPanel = document.getElementById("report-weekend-news-panel");
  const wkList = document.getElementById("report-weekend-news-list");
  const newsTitle = document.getElementById("report-news-title");
  const newsBadge = document.getElementById("report-news-badge");
  const newsItems = report.importantNews || report.weekendNews || [];
  if (wkPanel && wkList) {
    if (newsItems.length) {
      wkPanel.style.display = "block";
      const isWeekend = report.newsMode === "weekend" || (!report.importantNews && (report.weekendNews || []).length > 0);
      if (newsTitle) {
        newsTitle.textContent = isWeekend ? "📰 週末重要財經新聞回顧（週六／週日）" : "📰 當日重要財經新聞彙整";
      }
      if (newsBadge) {
        newsBadge.textContent = isWeekend ? "週一週末回顧" : "工作日重要新聞";
      }
      wkList.innerHTML = newsItems
        .map((n) => {
          const isHigh = n.importance === "high";
          const catBadge = n.category
            ? `<span class="badge news-cat-badge">${escapeHtml(n.category)}</span>`
            : "";
          return `
          <li class="${isHigh ? "news-item-high" : ""}">
            <span class="badge" style="margin-right:6px;">${escapeHtml(n.dayLabel || n.publishedDate || "新聞")}</span>${catBadge}<strong>${escapeHtml(n.title)}</strong>
            <span style="color:var(--text-muted);font-size:12px;">（${escapeHtml(n.source || "財經新聞")}）</span>
            ${n.url ? `<a class="source-link" href="${safeHref(n.url)}" target="_blank" rel="noopener noreferrer" style="margin-left:6px;">原文 ↗</a>` : ""}
          </li>`;
        })
        .join("");
    } else {
      wkPanel.style.display = "none";
      wkList.innerHTML = "";
    }
  }

  // 1. Summary bullets
  summaryEl.innerHTML = (report.summary || [])
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join("") || `<li>當日無摘要內容</li>`;

  // 2. Benchmarks
  benchEl.innerHTML = (report.benchmarks || [])
    .map(
      (b) => `
      <a class="bench-card" href="${safeHref(b.sourceUrl)}" target="_blank" rel="noopener noreferrer" title="前往 ${escapeHtml(b.sourceName)} 核對">
        <div class="bench-top">
          <span class="bench-sym mono">${escapeHtml(b.symbol)}</span>
          <span>${escapeHtml(b.name)} ↗</span>
        </div>
        <div class="bench-val mono">
          <span>${b.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          <span class="${pnlClass(b.changePct)}" style="font-size:12px;">${formatPct(b.changePct)}</span>
        </div>
      </a>`
    )
    .join("");

  // 3. Volume & Flow table
  flowTbody.innerHTML = (report.volumeFlow || [])
    .map((f) => {
      const sigCls = f.signal.includes("流入") || f.signal.includes("強勢")
        ? "badge-buy"
        : f.signal.includes("流出") || f.signal.includes("回檔")
        ? "badge-sell"
        : "";
      return `
        <tr>
          <td><strong>${escapeHtml(f.name)}</strong> <span class="mono" style="color:var(--text-muted);font-size:11px;">${escapeHtml(f.symbol)}</span></td>
          <td><span class="badge">${escapeHtml(f.sector)}</span></td>
          <td class="num mono">$${f.price.toFixed(2)}</td>
          <td class="num mono ${pnlClass(f.changePct)}">${formatPct(f.changePct)}</td>
          <td class="num mono"><strong>${f.relVol.toFixed(2)}x</strong></td>
          <td class="num mono">$${f.dollarVolB.toFixed(2)}B</td>
          <td><span class="badge ${sigCls}">${escapeHtml(f.signal)}</span></td>
          <td class="actions-col"><a class="source-link" href="${safeHref(f.sourceUrl)}" target="_blank" rel="noopener noreferrer">Yahoo ↗</a></td>
        </tr>`;
    })
    .join("");

  // 4. SEC Insiders (Form 4 / 13D / 13G)
  const insiders = report.secInsiders || [];
  insidersTbody.innerHTML = insiders.length
    ? insiders
        .map((x) => {
          const isBuy = (x.action || "").includes("買進");
          const isSell = (x.action || "").includes("賣出");
          const badgeCls = isBuy ? "badge-buy" : isSell ? "badge-sell" : "badge-div";
          const valStr = x.estValueUsd
            ? `$${Math.abs(x.estValueUsd).toLocaleString("en-US", { maximumFractionDigits: 0 })}`
            : x.shares
            ? `${Math.abs(x.shares).toLocaleString("en-US")} 股`
            : "詳見原文";
          return `
            <tr>
              <td class="mono">${escapeHtml(x.filingDate)}</td>
              <td><strong>${escapeHtml(x.ticker)}</strong> <span style="color:var(--text-muted);font-size:11px;">${escapeHtml(x.company)}</span></td>
              <td><span class="badge">${escapeHtml(x.form)}</span></td>
              <td>
                <div><strong>${escapeHtml(x.insider || "公司內部人／機構")}</strong></div>
                <div style="font-size:11px;color:var(--text-muted);">${escapeHtml(x.role || "")}</div>
              </td>
              <td><span class="badge ${badgeCls}">${escapeHtml(x.action)}</span></td>
              <td class="num mono">${escapeHtml(valStr)}</td>
              <td class="actions-col"><a class="source-link" href="${safeHref(x.sourceUrl)}" target="_blank" rel="noopener noreferrer">SEC 原文 ↗</a></td>
            </tr>`;
        })
        .join("")
    : `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:18px;">近 45 日暫無追蹤權值股之 SEC 申報紀錄</td></tr>`;

  // 5. CFTC COT
  const cot = report.cftcCot || [];
  cotTbody.innerHTML = cot.length
    ? cot
        .map((c) => {
          const hasWow = c.changeNet != null && !Number.isNaN(Number(c.changeNet));
          const wowVal = hasWow ? Number(c.changeNet) : 0;
          const wowHtml = hasWow
            ? `<div style="margin-top:2px;"><span class="wow-badge mono ${pnlClass(wowVal)}">週變動 ${wowVal >= 0 ? "+" : ""}${wowVal.toLocaleString("en-US")}</span></div>`
            : "";
          const hasSecWow = c.secondaryChangeNet != null && !Number.isNaN(Number(c.secondaryChangeNet));
          const secWowVal = hasSecWow ? Number(c.secondaryChangeNet) : 0;
          const secWowHtml = hasSecWow
            ? ` <span class="wow-badge mono ${pnlClass(secWowVal)}">週 ${secWowVal >= 0 ? "+" : ""}${secWowVal.toLocaleString("en-US")}</span>`
            : "";
          return `
          <tr>
            <td><strong>${escapeHtml(c.market)}</strong></td>
            <td class="mono" style="font-size:12px;">${escapeHtml(c.reportDate)}</td>
            <td>
              <div style="font-size:12px;">${escapeHtml(c.group)}</div>
              ${c.secondaryGroup ? `<div style="font-size:11px;color:var(--text-muted);">${escapeHtml(c.secondaryGroup)}: <span class="mono ${pnlClass(c.secondaryNet)}">${c.secondaryNet >= 0 ? "+" : ""}${c.secondaryNet.toLocaleString("en-US")}</span>${secWowHtml}</div>` : ""}
            </td>
            <td class="num mono ${pnlClass(c.net)}">
              <strong>${c.net >= 0 ? "+" : ""}${c.net.toLocaleString("en-US")}</strong>
              ${wowHtml}
              <div style="font-size:10px;color:var(--text-muted);">多 ${c.long.toLocaleString("en-US")} / 空 ${c.short.toLocaleString("en-US")}</div>
            </td>
            <td class="actions-col"><a class="source-link" href="${safeHref(c.sourceUrl)}" target="_blank" rel="noopener noreferrer">CFTC ↗</a></td>
          </tr>`;
        })
        .join("")
    : `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:18px;">暫無 CFTC 籌碼資料</td></tr>`;

  // 6. SEC 13F Funds
  const funds = report.secFunds13F || [];
  fundsTbody.innerHTML = funds.length
    ? funds
        .map(
          (f) => `
          <tr>
            <td><strong>${escapeHtml(f.fund)}</strong></td>
            <td class="mono">${escapeHtml(f.reportPeriod || "-")}</td>
            <td class="mono">${escapeHtml(f.filingDate)}</td>
            <td class="actions-col"><a class="source-link" href="${safeHref(f.sourceUrl)}" target="_blank" rel="noopener noreferrer">SEC 13F ↗</a></td>
          </tr>`
        )
        .join("")
    : `<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:18px;">暫無 13F 申報紀錄</td></tr>`;
}

/* ---------- Strategy Backtester & Futures ATR Risk Sizer ---------- */
const FUTURES_CONTRACTS = {
  MNQ: { symbol: "NQ=F", pointValue: 2, currency: "USD", defaultCap: 15000 },
  MES: { symbol: "ES=F", pointValue: 5, currency: "USD", defaultCap: 15000 },
  MYM: { symbol: "YM=F", pointValue: 0.5, currency: "USD", defaultCap: 10000 },
  NQ: { symbol: "NQ=F", pointValue: 20, currency: "USD", defaultCap: 100000 },
  ES: { symbol: "ES=F", pointValue: 50, currency: "USD", defaultCap: 100000 },
  TMF: { symbol: "^TWII", pointValue: 10, currency: "TWD", defaultCap: 200000 },
  MTX: { symbol: "^TWII", pointValue: 50, currency: "TWD", defaultCap: 500000 },
  STOCK: { symbol: "QQQ", pointValue: 1, currency: "USD", defaultCap: 15000, isStock: true },
};

let lastEquitySeries = null;
let lastOrderPlanText = "";
let lastRiskCurrency = "USD";
let riskCustomSymbol = null;

function calcATR(candles, period = 14) {
  const atr = new Array(candles.length).fill(null);
  if (candles.length <= period) return atr;
  const trs = [candles[0].h - candles[0].l];
  for (let i = 1; i < candles.length; i++) {
    const h = candles[i].h;
    const l = candles[i].l;
    const pc = candles[i - 1].c;
    trs.push(Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc)));
  }
  let sum = 0;
  for (let i = 1; i <= period; i++) sum += trs[i];
  atr[period] = sum / period;
  for (let i = period + 1; i < candles.length; i++) {
    atr[i] = (atr[i - 1] * (period - 1) + trs[i]) / period;
  }
  return atr;
}

async function updateRiskCalculator(resetEntry = false) {
  const contractSelect = document.getElementById("risk-contract");
  const contractKey = contractSelect.value;
  const cfg = FUTURES_CONTRACTS[contractKey] || FUTURES_CONTRACTS.MNQ;
  const side = document.getElementById("risk-side").value;
  const isStock = Boolean(cfg.isStock);
  const trackSymbol = isStock ? (riskCustomSymbol || selectedSymbol || cfg.symbol) : cfg.symbol;
  const effCurrency = isStock ? getAssetCurrency(trackSymbol, getAsset(trackSymbol)?.category) : cfg.currency;

  const currLabel = document.getElementById("risk-curr-label");
  currLabel.textContent = effCurrency;
  lastRiskCurrency = effCurrency;

  const candles = await getCandlesForSymbol(trackSymbol, "1y");
  const atrArr = calcATR(candles, 14);
  const latestClose = candles.length ? candles[candles.length - 1].c : getEffectivePrice(trackSymbol);
  const autoAtr = atrArr[atrArr.length - 1] || latestClose * 0.015;

  const entryInput = document.getElementById("risk-entry");
  if (resetEntry || !entryInput.value) {
    entryInput.value = latestClose.toFixed(2);
  }
  const entry = parseFloat(entryInput.value) || latestClose;
  const atrOverride = parseFloat(document.getElementById("risk-atr-override").value);
  const atr = !Number.isNaN(atrOverride) && atrOverride > 0 ? atrOverride : autoAtr;

  const atrPct = entry > 0 ? (atr / entry) * 100 : 0;
  document.getElementById("risk-atr-badge").textContent =
    `${trackSymbol} 真實日線 ATR(14): ${atr.toFixed(2)} (${atrPct.toFixed(2)}%)`;

  const capInput = document.getElementById("risk-capital");
  const capital = parseFloat(capInput.value) || cfg.defaultCap;
  const riskPct = parseFloat(document.getElementById("risk-pct").value) || 1.5;
  const atrMult = parseFloat(document.getElementById("risk-atr-mult").value) || 1.5;

  const stopOverrideEl = document.getElementById("risk-stop-override");
  const stopOverrideVal = stopOverrideEl ? parseFloat(stopOverrideEl.value) : NaN;
  const hasStopOverride = !Number.isNaN(stopOverrideVal) && stopOverrideVal > 0;
  const wrongSideStop =
    hasStopOverride &&
    ((side === "LONG" && stopOverrideVal >= entry) ||
      (side === "SHORT" && stopOverrideVal <= entry));

  const riskBudget = capital * (riskPct / 100);
  const unitName = isStock ? "股" : "口";

  const sizeLabelEl = document.getElementById("risk-size-label");
  if (sizeLabelEl) sizeLabelEl.textContent = isStock ? "建議安全股數" : "建議安全口數";
  const budgetLabelEl = document.getElementById("risk-budget-label");
  if (budgetLabelEl) budgetLabelEl.textContent = isStock ? "單筆風險預算 / 每股風險" : "單筆風險預算 / 單口風險";

  const prefix = effCurrency === "TWD" ? "NT$" : "$";
  const statusEl = document.getElementById("risk-out-status");

  if (wrongSideStop) {
    document.getElementById("risk-out-contracts").textContent = `0 ${unitName}`;
    statusEl.textContent = "停損價方向錯誤：做多須低於進場價 / 做空須高於進場價";
    statusEl.style.color = "#dc2626";
    document.getElementById("risk-out-budget").textContent = `${prefix}${Math.round(riskBudget).toLocaleString("en-US")}`;
    document.getElementById("risk-out-per-lot").textContent = "停損方向無效，請重新輸入";
    document.getElementById("risk-order-plan").innerHTML = `
      <div class="order-step" style="grid-column:1 / -1;border:1px solid #dc2626;">
        <span class="order-step-label" style="color:#dc2626;">⚠️ 停損價方向錯誤</span>
        <strong class="order-step-val" style="font-size:13px;color:#dc2626;">做多須低於進場價（< ${entry.toFixed(2)}）／ 做空須高於進場價（> ${entry.toFixed(2)}）</strong>
      </div>`;
    lastOrderPlanText = "";
    return;
  }

  const useStructuralStop = hasStopOverride && Math.abs(entry - stopOverrideVal) > 0.00001;
  const stopPoints = useStructuralStop ? Math.abs(entry - stopOverrideVal) : atr * atrMult;
  const riskPerUnit = stopPoints * cfg.pointValue;
  const units = riskPerUnit > 0 ? Math.floor(riskBudget / riskPerUnit) : 0;

  document.getElementById("risk-out-contracts").textContent = `${units.toLocaleString("en-US")} ${unitName}`;
  if (units >= 1) {
    statusEl.textContent = `符合風控（實際風險 ${prefix}${Math.round(units * riskPerUnit).toLocaleString("en-US")}）`;
    statusEl.style.color = "var(--down)";
  } else {
    statusEl.textContent = isStock
      ? "單股風險超標！建議縮小停損距離或增加本金"
      : "單口風險超標！建議觀望、換更小合約或增加本金";
    statusEl.style.color = "#dc2626";
  }

  document.getElementById("risk-out-budget").textContent = `${prefix}${Math.round(riskBudget).toLocaleString("en-US")}`;
  document.getElementById("risk-out-per-lot").textContent =
    `${isStock ? "每股" : "單口"}停損 ${stopPoints.toFixed(2)} ${isStock ? "元" : "點"} ≈ ${prefix}${riskPerUnit >= 100 ? Math.round(riskPerUnit).toLocaleString("en-US") : riskPerUnit.toFixed(2)}`;

  const dir = side === "LONG" ? 1 : -1;
  const stopPrice = useStructuralStop ? stopOverrideVal : entry - dir * stopPoints;
  const beTrigger = entry + dir * stopPoints * 1.5;
  const tp2 = entry + dir * stopPoints * 2.0;
  const tp3 = entry + dir * stopPoints * 3.0;
  const stopBasisLabel = useStructuralStop ? "結構停損價" : `${atrMult}x ATR`;

  document.getElementById("risk-order-plan").innerHTML = `
    <div class="order-step">
      <span class="order-step-label">1. 初始防洗盤停損 (-1R · ${stopBasisLabel})</span>
      <strong class="order-step-val mono down">${stopPrice.toFixed(2)}</strong>
    </div>
    <div class="order-step">
      <span class="order-step-label">2. 移至成本保本點 (+1.5R)</span>
      <strong class="order-step-val mono">${beTrigger.toFixed(2)}</strong>
    </div>
    <div class="order-step">
      <span class="order-step-label">3. 第一段分批停利 (+2R)</span>
      <strong class="order-step-val mono up">${tp2.toFixed(2)}</strong>
    </div>
    <div class="order-step">
      <span class="order-step-label">4. 大波段目標 / 移動停利 (+3R)</span>
      <strong class="order-step-val mono up">${tp3.toFixed(2)}</strong>
    </div>
  `;

  const sideZh = side === "LONG" ? "做多 Long" : "做空 Short";
  lastOrderPlanText = [
    `【InvestFlow 風控掛單計畫】`,
    `商品：${contractKey} (${trackSymbol}) · ${sideZh}`,
    `建議倉位：${units.toLocaleString("en-US")} ${unitName}（預算 ${prefix}${Math.round(riskBudget).toLocaleString("en-US")}）`,
    `進場價 (Entry)：${entry.toFixed(2)}`,
    `停損價 (-1R · ${stopBasisLabel})：${stopPrice.toFixed(2)}`,
    `保本點 (+1.5R)：${beTrigger.toFixed(2)}`,
    `第一停利 (+2R)：${tp2.toFixed(2)}`,
    `波段目標 (+3R)：${tp3.toFixed(2)}`,
  ].join("\n");
}

function syncBacktestControlVisibility() {
  const mode = document.getElementById("bt-mode")?.value || "pullback";
  const isDca = mode === "dca";
  document.querySelectorAll(".wave-only-ctrl").forEach((el) => {
    el.style.display = isDca ? "none" : "";
  });
  document.querySelectorAll(".dca-only-ctrl").forEach((el) => {
    el.style.display = isDca ? "" : "none";
  });
}

async function runBacktest() {
  syncBacktestControlVisibility();
  const symbol = document.getElementById("bt-symbol").value;
  const mode = document.getElementById("bt-mode").value;
  const direction = document.getElementById("bt-direction")?.value || "LONG";
  const feePct = Math.max(0, parseFloat(document.getElementById("bt-fee-pct")?.value) || 0);
  const fastPeriod = Math.max(3, parseInt(document.getElementById("bt-fast-ma").value, 10) || 10);
  const slowPeriod = Math.max(fastPeriod + 5, parseInt(document.getElementById("bt-slow-ma").value, 10) || 50);
  const atrMult = parseFloat(document.getElementById("bt-atr-mult").value) || 1.5;
  const riskPct = parseFloat(document.getElementById("bt-risk-pct").value) || 1.5;

  const candles = await getCandlesForSymbol(symbol, "1y");
  if (!candles || candles.length < (mode === "dca" ? 25 : slowPeriod + 5)) {
    document.getElementById("bt-trades-tbody").innerHTML =
      `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:18px;">歷史 K 線資料不足，無法執行回測。</td></tr>`;
    return;
  }

  const kpiL1 = document.getElementById("bt-kpi-label-1");
  const kpiL2 = document.getElementById("bt-kpi-label-2");
  const kpiL3 = document.getElementById("bt-kpi-label-3");
  const kpiL4 = document.getElementById("bt-kpi-label-4");
  const leg1 = document.getElementById("bt-legend-1");
  const leg2 = document.getElementById("bt-legend-2");
  const tradesTitle = document.getElementById("bt-trades-title");
  const tradesHint = document.getElementById("bt-trades-hint");
  const tradesThead = document.getElementById("bt-trades-thead");

  // ========== Mode: DCA Monthly Dollar-Cost Averaging ==========
  if (mode === "dca") {
    const monthlyAmt = Math.max(100, parseFloat(document.getElementById("bt-dca-amount")?.value) || 5000);
    const feeRate = feePct / 100;
    let totalInvested = 0;
    let totalShares = 0;
    let peakNav = 1;
    let maxDD = 0;
    const dcaCurve = [];
    const costCurve = [];
    const dates = [];
    const buys = [];
    const latestBar = candles[candles.length - 1];
    const latestPrice = latestBar.c;
    const latestDate = new Date(latestBar.t * 1000).toISOString().slice(0, 10);

    for (let i = 0; i < candles.length; i++) {
      const bar = candles[i];
      const dateStr = new Date(bar.t * 1000).toISOString().slice(0, 10);
      if (i % 21 === 0) {
        const netAmt = monthlyAmt * (1 - feeRate);
        const shares = bar.c > 0 ? netAmt / bar.c : 0;
        totalInvested += monthlyAmt;
        totalShares += shares;
        buys.push({
          seq: buys.length + 1,
          date: dateStr,
          price: bar.c,
          shares,
          amount: monthlyAmt,
        });
      }
      const val = totalShares * bar.c;
      const nav = totalInvested > 0 ? val / totalInvested : 1;
      if (nav > peakNav) peakNav = nav;
      const dd = ((nav - peakNav) / peakNav) * 100;
      if (dd < maxDD) maxDD = dd;

      dcaCurve.push(val);
      costCurve.push(totalInvested);
      dates.push(dateStr);
    }

    const finalValue = totalShares * latestPrice;
    const dcaRet = totalInvested > 0 ? ((finalValue - totalInvested) / totalInvested) * 100 : 0;
    const lumpSumRet = candles[0].c > 0 ? ((latestPrice - candles[0].c) / candles[0].c) * 100 : 0;
    const avgCost = totalShares > 0 ? totalInvested / totalShares : 0;
    const vsAvgPct = avgCost > 0 ? ((latestPrice - avgCost) / avgCost) * 100 : 0;

    if (kpiL1) kpiL1.textContent = "定期定額報酬 vs 單筆買進";
    if (kpiL2) kpiL2.textContent = "期末總市值 / 累積投入";
    if (kpiL3) kpiL3.textContent = "平均買進成本 vs 最新價";
    if (kpiL4) kpiL4.textContent = "最大回撤 (Max Drawdown)";
    if (leg1) leg1.textContent = "定期定額總市值 ($)";
    if (leg2) leg2.textContent = "累積投入成本 ($)";
    if (tradesTitle) tradesTitle.textContent = `每月定期定額扣款明細（每 21 交易日投入 $${monthlyAmt.toLocaleString("en-US")}）`;
    if (tradesHint) tradesHint.textContent = `已扣除單邊手續費+滑價 ${feePct.toFixed(2)}%，比較各期扣款買進成本與期末價值`;
    if (tradesThead) {
      tradesThead.innerHTML = `
        <tr>
          <th>扣款日</th>
          <th class="num">買進價</th>
          <th>結算日</th>
          <th class="num">最新價</th>
          <th>期數 / 投入</th>
          <th class="num">單期報酬</th>
          <th class="num">期末市值</th>
        </tr>`;
    }

    const retEl = document.getElementById("bt-kpi-return");
    retEl.textContent = formatPct(dcaRet);
    retEl.className = `kpi-value mono ${pnlClass(dcaRet)}`;
    document.getElementById("bt-kpi-bh").textContent = `單筆買進持有：${formatPct(lumpSumRet)}`;

    document.getElementById("bt-kpi-winrate").textContent = `$${Math.round(finalValue).toLocaleString("en-US")}`;
    document.getElementById("bt-kpi-trades").textContent = `總投入 $${Math.round(totalInvested).toLocaleString("en-US")}（共 ${buys.length} 期）`;

    document.getElementById("bt-kpi-rr").textContent = `${avgCost.toFixed(2)}`;
    document.getElementById("bt-kpi-pf").textContent = `最新價 ${latestPrice.toFixed(2)} (${formatPct(vsAvgPct)})`;

    const mddEl = document.getElementById("bt-kpi-mdd");
    mddEl.textContent = `${maxDD.toFixed(2)}%`;
    mddEl.className = "kpi-value mono down";
    const d0 = dates[0] || "--";
    const d1 = dates[dates.length - 1] || "--";
    document.getElementById("bt-kpi-period").textContent = `${d0} ~ ${d1}`;

    lastEquitySeries = { eqCurve: dcaCurve, bhCurve: costCurve, dates, hoverIdx: dcaCurve.length - 1, isDca: true };
    drawEquityCurve();

    const tbody = document.getElementById("bt-trades-tbody");
    tbody.innerHTML = [...buys]
      .reverse()
      .map((b) => {
        const curVal = b.shares * latestPrice;
        const ret = ((curVal - b.amount) / b.amount) * 100;
        return `
          <tr>
            <td class="mono">${b.date}</td>
            <td class="num mono">${b.price.toFixed(2)}</td>
            <td class="mono">${latestDate}</td>
            <td class="num mono">${latestPrice.toFixed(2)}</td>
            <td><span class="badge">第 ${b.seq} 期 ($${b.amount.toLocaleString("en-US")})</span></td>
            <td class="num mono ${pnlClass(ret)}"><strong>${formatPct(ret)}</strong></td>
            <td class="num mono">$${curVal.toFixed(0)}</td>
          </tr>`;
      })
      .join("");
    return;
  }

  // ========== Wave Strategies (Pullback / Breakout / MA Cross) ==========
  if (kpiL1) kpiL1.textContent = "策略總報酬 vs 買進持有";
  if (kpiL2) kpiL2.textContent = "勝率 / 交易次數";
  if (kpiL3) kpiL3.textContent = "平均盈虧比 / 獲利因子";
  if (kpiL4) kpiL4.textContent = "最大回撤 (Max Drawdown)";
  if (leg1) leg1.textContent = "策略資金曲線 (起始 $10,000)";
  if (leg2) leg2.textContent = "買進持有基準線";
  if (tradesTitle) tradesTitle.textContent = "逐筆回測交易明細";
  if (tradesHint) tradesHint.textContent = `訊號隔日開盤進場，已納入雙邊手續費+滑價 ${(feePct * 2).toFixed(2)}% 與真實隔夜跳空缺口`;
  if (tradesThead) {
    tradesThead.innerHTML = `
      <tr>
        <th>進場日</th>
        <th class="num">進場價</th>
        <th>出場日</th>
        <th class="num">出場價</th>
        <th>出場原因</th>
        <th class="num">損益 (R倍數)</th>
        <th class="num">單筆資金影響</th>
      </tr>`;
  }

  const maFast = calcSMA(candles, fastPeriod);
  const maSlow = calcSMA(candles, slowPeriod);
  const atr = calcATR(candles, 14);

  const startIdx = Math.max(slowPeriod, 21);
  const startCap = 10000;
  let equity = startCap;
  let peakEquity = startCap;
  let maxDD = 0;
  const roundTripFee = (2 * feePct) / 100;

  let pos = null; // { side, entryIdx, entryPrice, initStopDist, stopPrice, highestHigh, lowestLow, breakevenMoved, trailingActive, leverage }
  const trades = [];
  const eqCurve = [];
  const bhCurve = [];
  const dates = [];
  const bhBase = candles[startIdx].c;

  for (let i = startIdx; i < candles.length; i++) {
    const bar = candles[i];
    const prev = candles[i - 1];
    const curAtr = atr[i] || bar.c * 0.015;
    const fMA = maFast[i];
    const sMA = maSlow[i];

    // Manage open position
    if (pos) {
      let exitPrice = null;
      let reason = "";

      if (pos.side === "LONG") {
        if (bar.l <= pos.stopPrice) {
          exitPrice = Math.min(bar.o, pos.stopPrice);
          reason = pos.trailingActive ? "ATR移動停利" : pos.breakevenMoved ? "保本出場" : "初始ATR停損";
        } else {
          if (bar.h > pos.highestHigh) pos.highestHigh = bar.h;
          if (!pos.breakevenMoved && bar.h >= pos.entryPrice + 1.5 * pos.initStopDist) {
            pos.breakevenMoved = true;
            pos.stopPrice = Math.max(pos.stopPrice, pos.entryPrice);
          }
          if (bar.h >= pos.entryPrice + 2.0 * pos.initStopDist) {
            const trail = pos.highestHigh - 2.0 * curAtr;
            if (trail > pos.stopPrice) {
              pos.stopPrice = trail;
              pos.trailingActive = true;
            }
          }
          if (mode === "ma_cross" && fMA < sMA) {
            exitPrice = bar.c;
            reason = "均線死亡交叉";
          } else if (mode === "pullback" && pos.breakevenMoved && bar.c < fMA && bar.c < prev.c) {
            exitPrice = bar.c;
            reason = `跌破${fastPeriod}日線停利`;
          }
        }
      } else {
        // SHORT mirror management
        if (bar.h >= pos.stopPrice) {
          exitPrice = Math.max(bar.o, pos.stopPrice);
          reason = pos.trailingActive ? "ATR移動停利" : pos.breakevenMoved ? "保本出場" : "初始ATR停損";
        } else {
          if (bar.l < pos.lowestLow) pos.lowestLow = bar.l;
          if (!pos.breakevenMoved && bar.l <= pos.entryPrice - 1.5 * pos.initStopDist) {
            pos.breakevenMoved = true;
            pos.stopPrice = Math.min(pos.stopPrice, pos.entryPrice);
          }
          if (bar.l <= pos.entryPrice - 2.0 * pos.initStopDist) {
            const trail = pos.lowestLow + 2.0 * curAtr;
            if (trail < pos.stopPrice) {
              pos.stopPrice = trail;
              pos.trailingActive = true;
            }
          }
          if (mode === "ma_cross" && fMA > sMA) {
            exitPrice = bar.c;
            reason = "均線黃金交叉";
          } else if (mode === "pullback" && pos.breakevenMoved && bar.c > fMA && bar.c > prev.c) {
            exitPrice = bar.c;
            reason = `站上${fastPeriod}日線停利`;
          }
        }
      }

      if (exitPrice !== null) {
        const dir = pos.side === "LONG" ? 1 : -1;
        const rawReturn = dir * ((exitPrice - pos.entryPrice) / pos.entryPrice);
        const netReturn = rawReturn - roundTripFee;
        const feeR = (roundTripFee * pos.entryPrice) / pos.initStopDist;
        const rMult = (dir * (exitPrice - pos.entryPrice)) / pos.initStopDist - feeR;
        const deltaPct = netReturn * pos.leverage * 100;
        equity = Math.max(0, equity * (1 + deltaPct / 100));
        const sideTag = direction === "BOTH" ? (pos.side === "LONG" ? "[多] " : "[空] ") : "";
        trades.push({
          entryDate: new Date(candles[pos.entryIdx].t * 1000).toISOString().slice(0, 10),
          entryPrice: pos.entryPrice,
          exitDate: new Date(bar.t * 1000).toISOString().slice(0, 10),
          exitPrice,
          reason: `${sideTag}${reason}`,
          rMult,
          deltaPct,
        });
        pos = null;
      }
    }

    // Check new entry if flat
    if (!pos && i < candles.length - 1 && fMA && sMA) {
      let enterSide = null;
      if (mode === "pullback") {
        const trendUp = bar.c > sMA && fMA > sMA;
        const touchedPullback = bar.l <= fMA * 1.012 && bar.c >= fMA * 0.992 && bar.c >= bar.o;
        if (trendUp && touchedPullback) {
          enterSide = "LONG";
        } else if (direction === "BOTH") {
          const trendDown = bar.c < sMA && fMA < sMA;
          const touchedRally = bar.h >= fMA * 0.988 && bar.c <= fMA * 1.008 && bar.c <= bar.o;
          if (trendDown && touchedRally) enterSide = "SHORT";
        }
      } else if (mode === "breakout") {
        let high20 = -Infinity;
        let low20 = Infinity;
        for (let k = i - 20; k < i; k++) {
          high20 = Math.max(high20, candles[k].h);
          low20 = Math.min(low20, candles[k].l);
        }
        if (bar.c > sMA && bar.c > high20) {
          enterSide = "LONG";
        } else if (direction === "BOTH" && bar.c < sMA && bar.c < low20) {
          enterSide = "SHORT";
        }
      } else if (mode === "ma_cross") {
        const prevF = maFast[i - 1];
        const prevS = maSlow[i - 1];
        if (prevF && prevS && prevF <= prevS && fMA > sMA) {
          enterSide = "LONG";
        } else if (direction === "BOTH" && prevF && prevS && prevF >= prevS && fMA < sMA) {
          enterSide = "SHORT";
        }
      }

      if (enterSide) {
        const nextBar = candles[i + 1];
        const entryPrice = nextBar.o;
        const initStopDist = Math.max(curAtr * atrMult, entryPrice * 0.005);
        const rawLev = (riskPct / 100) / (initStopDist / entryPrice);
        const leverage = Math.min(2.5, Math.max(0.25, rawLev));
        pos = {
          side: enterSide,
          entryIdx: i + 1,
          entryPrice,
          initStopDist,
          stopPrice: enterSide === "LONG" ? entryPrice - initStopDist : entryPrice + initStopDist,
          highestHigh: nextBar.h,
          lowestLow: nextBar.l,
          breakevenMoved: false,
          trailingActive: false,
          leverage,
        };
      }
    }

    // Mark-to-market equity
    let mtm = equity;
    if (pos && i >= pos.entryIdx) {
      const dir = pos.side === "LONG" ? 1 : -1;
      const openRet = dir * ((bar.c - pos.entryPrice) / pos.entryPrice);
      mtm = Math.max(0, equity * (1 + openRet * pos.leverage));
    }
    if (mtm > peakEquity) peakEquity = mtm;
    const dd = peakEquity > 0 ? ((mtm - peakEquity) / peakEquity) * 100 : 0;
    if (dd < maxDD) maxDD = dd;

    eqCurve.push(mtm);
    bhCurve.push(startCap * (bar.c / bhBase));
    dates.push(new Date(bar.t * 1000).toISOString().slice(0, 10));
  }

  // Close open position at end of period for reporting
  if (pos) {
    const lastBar = candles[candles.length - 1];
    const dir = pos.side === "LONG" ? 1 : -1;
    const rawReturn = dir * ((lastBar.c - pos.entryPrice) / pos.entryPrice);
    const netReturn = rawReturn - roundTripFee;
    const feeR = (roundTripFee * pos.entryPrice) / pos.initStopDist;
    const rMult = (dir * (lastBar.c - pos.entryPrice)) / pos.initStopDist - feeR;
    const deltaPct = netReturn * pos.leverage * 100;
    equity = Math.max(0, equity * (1 + deltaPct / 100));
    const sideTag = direction === "BOTH" ? (pos.side === "LONG" ? "[多] " : "[空] ") : "";
    trades.push({
      entryDate: new Date(candles[pos.entryIdx].t * 1000).toISOString().slice(0, 10),
      entryPrice: pos.entryPrice,
      exitDate: new Date(lastBar.t * 1000).toISOString().slice(0, 10),
      exitPrice: lastBar.c,
      reason: `${sideTag}期末持倉中`,
      rMult,
      deltaPct,
    });
  }

  const totalRet = ((equity - startCap) / startCap) * 100;
  const bhRet = ((candles[candles.length - 1].c - bhBase) / bhBase) * 100;
  const wins = trades.filter((t) => t.rMult > 0);
  const losses = trades.filter((t) => t.rMult <= 0);
  const winRate = trades.length ? (wins.length / trades.length) * 100 : 0;
  const avgWinR = wins.length ? wins.reduce((s, t) => s + t.rMult, 0) / wins.length : 0;
  const avgLossR = losses.length ? Math.abs(losses.reduce((s, t) => s + t.rMult, 0) / losses.length) : 0;
  const rrRatio = avgLossR > 0 ? avgWinR / avgLossR : avgWinR;
  const grossWin = wins.reduce((s, t) => s + t.deltaPct, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.deltaPct, 0));
  const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? 9.99 : 0;

  const retEl = document.getElementById("bt-kpi-return");
  retEl.textContent = formatPct(totalRet);
  retEl.className = `kpi-value mono ${pnlClass(totalRet)}`;
  document.getElementById("bt-kpi-bh").textContent = `買進持有：${formatPct(bhRet)}`;

  document.getElementById("bt-kpi-winrate").textContent = `${winRate.toFixed(1)}%`;
  const sampleWarn = trades.length < 30 ? "（⚠️ 樣本 < 30 筆，僅供參考）" : "";
  document.getElementById("bt-kpi-trades").textContent = `共 ${trades.length} 筆（勝 ${wins.length} / 敗 ${losses.length}）${sampleWarn}`;

  document.getElementById("bt-kpi-rr").textContent = `${rrRatio.toFixed(2)} : 1`;
  document.getElementById("bt-kpi-pf").textContent = `獲利因子：${profitFactor.toFixed(2)}`;

  const mddEl = document.getElementById("bt-kpi-mdd");
  mddEl.textContent = `${maxDD.toFixed(2)}%`;
  mddEl.className = `kpi-value mono down`;
  const d0 = new Date(candles[startIdx].t * 1000).toISOString().slice(0, 10);
  const d1 = new Date(candles[candles.length - 1].t * 1000).toISOString().slice(0, 10);
  document.getElementById("bt-kpi-period").textContent = `${d0} ~ ${d1}`;

  lastEquitySeries = { eqCurve, bhCurve, dates, hoverIdx: eqCurve.length - 1, isDca: false };
  drawEquityCurve();

  const tbody = document.getElementById("bt-trades-tbody");
  tbody.innerHTML = trades.length
    ? [...trades]
        .reverse()
        .map(
          (t) => `
          <tr>
            <td class="mono">${t.entryDate}</td>
            <td class="num mono">${t.entryPrice.toFixed(2)}</td>
            <td class="mono">${t.exitDate}</td>
            <td class="num mono">${t.exitPrice.toFixed(2)}</td>
            <td><span class="badge ${t.rMult > 0 ? "badge-buy" : "badge-sell"}">${t.reason}</span></td>
            <td class="num mono ${pnlClass(t.rMult)}"><strong>${t.rMult >= 0 ? "+" : ""}${t.rMult.toFixed(2)}R</strong></td>
            <td class="num mono ${pnlClass(t.deltaPct)}">${formatPct(t.deltaPct)}</td>
          </tr>`
        )
        .join("")
    : `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:18px;">此參數在過去一年未觸發進場訊號，可嘗試調整快／慢均線天數。</td></tr>`;
}

function drawEquityCurve() {
  if (!lastEquitySeries) return;
  const { eqCurve, bhCurve, dates = [] } = lastEquitySeries;
  const canvas = document.getElementById("equity-canvas");
  if (!canvas || !eqCurve.length) return;

  const dpr = window.devicePixelRatio || 1;
  const w = canvas.parentElement.clientWidth;
  const h = canvas.parentElement.clientHeight;
  if (!w || !h) return;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const styles = getComputedStyle(document.body);
  const borderColor = styles.getPropertyValue("--border").trim();
  const mutedColor = styles.getPropertyValue("--text-muted").trim();
  const surfaceColor = styles.getPropertyValue("--surface").trim();

  const pad = { top: 12, right: 66, bottom: 24, left: 10 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  let minV = Infinity;
  let maxV = -Infinity;
  for (let i = 0; i < eqCurve.length; i++) {
    minV = Math.min(minV, eqCurve[i], bhCurve[i]);
    maxV = Math.max(maxV, eqCurve[i], bhCurve[i]);
  }
  const span = maxV - minV || 1;
  minV -= span * 0.06;
  maxV += span * 0.06;

  const xFor = (i) => pad.left + (i / Math.max(1, eqCurve.length - 1)) * plotW;
  const yFor = (v) => pad.top + ((maxV - v) / (maxV - minV)) * plotH;

  ctx.font = "10.5px 'JetBrains Mono', monospace";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  for (let g = 0; g <= 3; g++) {
    const val = maxV - (g / 3) * (maxV - minV);
    const y = pad.top + (g / 3) * plotH;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillStyle = mutedColor;
    ctx.fillText(`$${Math.round(val).toLocaleString("en-US")}`, w - pad.right + 6, y);
  }

  // Buy & Hold dashed line
  ctx.strokeStyle = "#9ca3af";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  bhCurve.forEach((v, i) => {
    const x = xFor(i);
    const y = yFor(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Strategy equity curve
  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  eqCurve.forEach((v, i) => {
    const x = xFor(i);
    const y = yFor(v);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // X-axis baseline & start / mid / end date labels
  const axisY = h - pad.bottom;
  if (dates.length) {
    const n = dates.length;
    const midIdx = Math.floor((n - 1) / 2);
    const tickDefs = n <= 1
      ? [{ i: 0, align: "left", x: pad.left }]
      : [
          { i: 0, align: "left", x: pad.left },
          { i: midIdx, align: "center", x: xFor(midIdx) },
          { i: n - 1, align: "right", x: w - pad.right },
        ];
    ctx.font = "10.5px 'JetBrains Mono', monospace";
    ctx.fillStyle = mutedColor;
    ctx.textBaseline = "top";
    tickDefs.forEach((tk) => {
      const raw = dates[tk.i] || "";
      const label = raw.length >= 10 ? raw.slice(2).replace(/-/g, "/") : raw;
      ctx.textAlign = tk.align;
      ctx.fillText(label, tk.x, axisY + 6);
    });
  }

  // Interactive hover crosshair & dots
  const idx = Math.max(0, Math.min(eqCurve.length - 1, lastEquitySeries.hoverIdx ?? eqCurve.length - 1));
  const hx = xFor(idx);
  const eqVal = eqCurve[idx];
  const bhVal = bhCurve[idx];
  const hyEq = yFor(eqVal);
  const hyBh = yFor(bhVal);

  ctx.save();
  ctx.strokeStyle = mutedColor;
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(hx, pad.top);
  ctx.lineTo(hx, axisY);
  ctx.moveTo(pad.left, hyEq);
  ctx.lineTo(w - pad.right, hyEq);
  ctx.stroke();
  ctx.setLineDash([]);

  // Buy & Hold dot
  ctx.beginPath();
  ctx.arc(hx, hyBh, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = "#6b7280";
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = surfaceColor;
  ctx.stroke();

  // Strategy dot
  ctx.beginPath();
  ctx.arc(hx, hyEq, 4.2, 0, Math.PI * 2);
  ctx.fillStyle = "#2563eb";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = surfaceColor;
  ctx.stroke();
  ctx.restore();

  // Y-axis Strategy Equity pill
  const pillH = 18;
  const pillW = Math.max(54, pad.right - 4);
  const clampedPillY = Math.max(pad.top + pillH / 2, Math.min(axisY - pillH / 2, hyEq));
  drawAxisPill(ctx, w - pad.right + 2, clampedPillY, pillW, pillH, "#2563eb", `$${Math.round(eqVal).toLocaleString("en-US")}`);

  // Update readout bar
  const hoverBar = document.getElementById("bt-hover-bar");
  if (hoverBar) {
    const dStr = dates[idx] || "--";
    if (lastEquitySeries.isDca) {
      const dcaRet = bhVal > 0 ? ((eqVal - bhVal) / bhVal) * 100 : 0;
      hoverBar.innerHTML = `
        <div class="ohlc-grid">
          <span class="ohlc-item ohlc-date">${dStr}</span>
          <span class="ohlc-item"><span class="ohlc-label">定期定額市值</span><span class="ohlc-val ma20">$${Math.round(eqVal).toLocaleString("en-US")}</span><span class="ohlc-val ${pnlClass(dcaRet)}">(${formatPct(dcaRet)})</span></span>
          <span class="ohlc-item"><span class="ohlc-label">累積投入</span><span class="ohlc-val">$${Math.round(bhVal).toLocaleString("en-US")}</span></span>
        </div>`;
    } else {
      const eqRet = ((eqVal - 10000) / 10000) * 100;
      const bhRet = ((bhVal - 10000) / 10000) * 100;
      hoverBar.innerHTML = `
        <div class="ohlc-grid">
          <span class="ohlc-item ohlc-date">${dStr}</span>
          <span class="ohlc-item"><span class="ohlc-label">策略淨值</span><span class="ohlc-val ma20">$${Math.round(eqVal).toLocaleString("en-US")}</span><span class="ohlc-val ${pnlClass(eqRet)}">(${formatPct(eqRet)})</span></span>
          <span class="ohlc-item"><span class="ohlc-label">買進持有</span><span class="ohlc-val">$${Math.round(bhVal).toLocaleString("en-US")}</span><span class="ohlc-val ${pnlClass(bhRet)}">(${formatPct(bhRet)})</span></span>
        </div>`;
    }
  }
}

async function renderStrategyView() {
  await updateRiskCalculator(false);
  await runBacktest();
}

/* ---------- Lazy Sector Rotation & Top Leaders Radar ---------- */
let sectorRadarData = null;
let radarFilter = "ALL";

function lightBadgeHtml(light, verdict) {
  const safeLight = ["green", "yellow", "red", "gray"].includes(light) ? light : "gray";
  const icon = safeLight === "green" ? "🟢" : safeLight === "yellow" ? "🟡" : safeLight === "red" ? "🔴" : "⚪";
  return `<span class="light-badge light-${safeLight}">${icon} ${escapeHtml(verdict)}</span>`;
}

function scoreColor(score) {
  if (score >= 70) return "#16a34a";
  if (score >= 50) return "#d97706";
  return "#dc2626";
}

async function loadSectorRadar() {
  if (sectorRadarData) return sectorRadarData;
  try {
    const res = await fetch(`./sector-radar.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    sectorRadarData = await res.json();
    return sectorRadarData;
  } catch {
    return null;
  }
}

async function renderRadarView() {
  const data = await loadSectorRadar();
  const sumEl = document.getElementById("radar-summary-grid");
  const picksEl = document.getElementById("radar-picks-grid");
  const listEl = document.getElementById("radar-sectors-list");

  if (!data || !data.sectors) {
    sumEl.innerHTML = `<div class="radar-sum-card"><p style="margin:0;color:var(--text-muted);">板塊雷達資料尚未載入，請稍後重新整理。</p></div>`;
    picksEl.innerHTML = "";
    listEl.innerHTML = "";
    return;
  }

  const spy20 = data.benchmarks20d?.SPY ?? 0;
  const tw20 = data.benchmarks20d?.["0050.TW"] ?? 0;
  document.getElementById("radar-meta-info").textContent =
    `資料日：${data.tradeDate} · 基準近月表現：SPY ${formatPct(spy20)} / 0050 ${formatPct(tw20)} · 紅黃綠燈自動分級`;

  // 1. 3-second lazy summary (Top 3 strong sectors vs Weakest 2 sectors)
  const topS = data.lazySummary?.topSectors || [];
  const weakS = data.lazySummary?.weakSectors || [];
  sumEl.innerHTML = `
    <div class="radar-sum-card">
      <h3>🔥 資金最集中板塊 TOP 3（優先從這裡找龍頭）</h3>
      ${topS
        .map(
          (s, idx) => `
          <div class="radar-sum-row">
            <span><strong>#${idx + 1} ${escapeHtml(s.name)}</strong> <span class="mono" style="color:var(--text-muted);font-size:11px;">${escapeHtml(s.etf)}</span></span>
            <span class="mono ${pnlClass(s.ret20d)}">近月 ${formatPct(s.ret20d)} · ${s.score}分</span>
          </div>`
        )
        .join("")}
    </div>
    <div class="radar-sum-card">
      <h3>🧊 目前相對偏弱板塊（資金流出・先避開）</h3>
      ${weakS
        .map(
          (s) => `
          <div class="radar-sum-row">
            <span><strong>${escapeHtml(s.name)}</strong> <span class="mono" style="color:var(--text-muted);font-size:11px;">${escapeHtml(s.etf)}</span></span>
            <span class="mono ${pnlClass(s.ret20d)}">近月 ${formatPct(s.ret20d)} · ${s.score}分</span>
          </div>`
        )
        .join("")}
    </div>
  `;

  // 2. Top 6 green picks
  const picks = data.lazySummary?.topPicks || [];
  picksEl.innerHTML = picks.length
    ? picks
        .map(
          (p) => `
          <div class="pick-card">
            <div class="pick-top">
              <div>
                <strong>${escapeHtml(p.name)}</strong>
                <div class="mono" style="font-size:11px;color:var(--text-muted);">${escapeHtml(p.symbol)} · ${escapeHtml(p.sectorName)}</div>
              </div>
              <span class="mono" style="font-weight:700;">${formatPrice(p.price, p.currency)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              ${lightBadgeHtml(p.light, p.verdict)}
              <span class="mono ${pnlClass(p.ret20d)}" style="font-size:12px;">近月 ${formatPct(p.ret20d)}</span>
            </div>
            <p class="pick-reason">${escapeHtml(p.reason)}</p>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:auto;">
              <span class="mono" style="font-size:11px;color:var(--text-muted);">強度 ${p.score}/100 · RSI ${p.rsi}</span>
              <div style="display:inline-flex;align-items:center;gap:6px;">
                <button type="button" class="btn btn-ghost btn-sm" data-open-chart="${escapeHtml(p.symbol)}" data-chart-name="${escapeHtml(p.name)}" data-chart-curr="${escapeHtml(p.currency || "USD")}" data-chart-price="${Number(p.price) || 0}">看K線</button>
                <a class="source-link" href="${safeHref(p.sourceUrl)}" target="_blank" rel="noopener noreferrer">Yahoo ↗</a>
              </div>
            </div>
          </div>`
        )
        .join("")
    : `<div style="color:var(--text-muted);padding:12px;">目前多數龍頭處於過熱或震盪整理，暫無綠燈首選，建議耐心等待拉回均線。</div>`;

  // 3. Sector cards with leaders table
  const filteredSectors = data.sectors.filter((sec) => {
    if (radarFilter === "US") return sec.market === "US";
    if (radarFilter === "TW") return sec.market === "TW";
    return true;
  });

  listEl.innerHTML = filteredSectors
    .map((sec, idx) => {
      const etf = sec.etf;
      const leaders =
        radarFilter === "GREEN"
          ? sec.leaders.filter((l) => l.light === "green")
          : sec.leaders;
      if (radarFilter === "GREEN" && !leaders.length) return "";

      return `
        <article class="panel">
          <div class="sector-card-head">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span class="sector-rank mono">#${idx + 1}</span>
              <div>
                <strong style="font-size:15px;">${escapeHtml(sec.name)}</strong>
                <span class="mono" style="font-size:12px;color:var(--text-muted);margin-left:6px;">${escapeHtml(etf.symbol)} (${escapeHtml(etf.name)})</span>
              </div>
              ${lightBadgeHtml(etf.light, etf.verdict)}
            </div>
            <div class="sector-metrics mono">
              <span>5日 <strong class="${pnlClass(etf.ret5d)}">${formatPct(etf.ret5d)}</strong></span>
              <span>近月 <strong class="${pnlClass(etf.ret20d)}">${formatPct(etf.ret20d)}</strong></span>
              <span>3月 <strong class="${pnlClass(etf.ret60d)}">${formatPct(etf.ret60d)}</strong></span>
              <span class="score-bar-wrap">
                <span>${etf.score}分</span>
                <span class="score-bar-track"><span class="score-bar-fill" style="width:${etf.score}%;background:${scoreColor(etf.score)};"></span></span>
              </span>
            </div>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>板塊龍頭股</th>
                  <th class="num">現價</th>
                  <th class="num">近5日</th>
                  <th class="num">近1月</th>
                  <th class="num">vs ${escapeHtml(sec.benchmark)}</th>
                  <th class="num">RSI</th>
                  <th>懶人結論</th>
                  <th>一句話理由</th>
                  <th class="actions-col">來源</th>
                </tr>
              </thead>
              <tbody>
                ${leaders
                  .map(
                    (l) => `
                    <tr>
                      <td>
                        <strong>${escapeHtml(l.name)}</strong>
                        <div class="mono" style="font-size:11px;color:var(--text-muted);">${escapeHtml(l.symbol)}</div>
                      </td>
                      <td class="num mono">${formatPrice(l.price, l.currency)}</td>
                      <td class="num mono ${pnlClass(l.ret5d)}">${formatPct(l.ret5d)}</td>
                      <td class="num mono ${pnlClass(l.ret20d)}">${formatPct(l.ret20d)}</td>
                      <td class="num mono ${pnlClass(l.rs20d)}">${formatPct(l.rs20d)}</td>
                      <td class="num mono">${l.rsi}</td>
                      <td>${lightBadgeHtml(l.light, l.verdict)}</td>
                      <td style="font-size:12px;color:var(--text-muted);min-width:190px;">${escapeHtml(l.reason)}</td>
                      <td class="actions-col">
                        <button type="button" class="btn btn-ghost btn-sm" data-open-chart="${escapeHtml(l.symbol)}" data-chart-name="${escapeHtml(l.name)}" data-chart-curr="${escapeHtml(l.currency || "USD")}" data-chart-price="${Number(l.price) || 0}">看K線</button>
                        <a class="source-link" href="${safeHref(l.sourceUrl)}" target="_blank" rel="noopener noreferrer">Yahoo ↗</a>
                      </td>
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </article>`;
    })
    .join("");

  const bindRadarChartButtons = (root) => {
    root.querySelectorAll("[data-open-chart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sym = btn.dataset.openChart;
        if (!sym) return;
        if (!getAsset(sym)) {
          const curr = btn.dataset.chartCurr || (sym.endsWith(".TW") ? "TWD" : "USD");
          const cat = curr === "TWD" || sym.endsWith(".TW") ? "TW" : "US";
          const price = parseFloat(btn.dataset.chartPrice) || 100;
          state.assets.push({
            symbol: sym,
            name: btn.dataset.chartName || sym,
            category: cat,
            currency: curr,
            basePrice: price,
            prevClose: price,
          });
          saveState();
          initSuggestions();
        }
        selectedSymbol = sym;
        switchView("market");
      });
    });
  };

  bindRadarChartButtons(picksEl);
  bindRadarChartButtons(listEl);
}

/* ---------- MA Touch Monitor + Adam Theory + Pivot Squeeze ---------- */
let maMonitorData = null;
const monitorDirections = {}; // { symbol: "LONG" | "SHORT" }

async function loadMaMonitorData() {
  if (maMonitorData) return maMonitorData;
  try {
    const res = await fetch(`./ma-monitor.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    maMonitorData = await res.json();
    return maMonitorData;
  } catch {
    return null;
  }
}

async function refreshLiveBtcOkx() {
  const btn = document.getElementById("monitor-refresh-btc-btn");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "抓取 OKX 5分K 中...";
  }
  try {
    const res = await fetch("https://www.okx.com/api/v5/market/candles?instId=BTC-USDT&bar=5m&limit=140");
    if (res.ok) {
      const json = await res.json();
      if (json.data && json.data.length > 30) {
        const bars = [...json.data].reverse().map((r) => ({
          t: Math.floor(Number(r[0]) / 1000),
          o: Number(r[1]),
          h: Number(r[2]),
          l: Number(r[3]),
          c: Number(r[4]),
        }));
        const data = await loadMaMonitorData();
        if (data && data.assets) {
          const btc = data.assets.find((a) => a.symbol === "BTC-USD");
          if (btc) {
            btc.bars = bars;
            btc.price = bars[bars.length - 1].c;
            btc.timeframe = "5m (OKX即時)";
          }
        }
        renderMonitorView();
      }
    }
  } catch {
    // keep cached Yahoo Finance BTC bars
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "⚡ 即時刷新 BTC 5分K (OKX)";
    }
  }
}

function evaluateMaTouch(bars, maPeriod, side, unit, th) {
  if (!bars || bars.length < maPeriod + 5) {
    return {
      state: "IDLE",
      light: "gray",
      label: "K棒資料不足",
      desc: "等待更多分K資料累積後自動計算均線碰線狀態。",
      maVal: null,
      stopA: null,
      distVal: 0,
    };
  }

  const sma = calcSMA(bars, maPeriod);
  const toOffset = (v, ma) => (unit === "pct" ? (ma * v) / 100.0 : v);
  const dir = side === "LONG" ? 1 : -1;

  let st = "IDLE"; // IDLE -> ARMED -> APPROACH -> SIGNAL | INVALID -> RETEST_SIGNAL | COOLDOWN
  let touchExtreme = null;
  let breachBars = 0;
  let consecutiveDeepBreak = 0;
  let retestUsed = false;
  let pulledBackAfterInvalid = false;

  for (let i = maPeriod; i < bars.length; i++) {
    const b = bars[i];
    const ma = sma[i];
    if (!ma) continue;

    const armOff = toOffset(th.arm, ma);
    const touchOff = toOffset(th.touch, ma);
    const sigOff = toOffset(th.signal, ma);
    const reclaimOff = toOffset(th.reclaim, ma);
    const invOff = toOffset(th.invalid, ma);
    const coolOff = toOffset(th.cooldown, ma);

    // Signed distance from MA in favorable direction
    const distClose = (b.c - ma) * dir;
    const distFav = ((side === "LONG" ? b.h : b.l) - ma) * dir;
    const distAdv = ((side === "LONG" ? b.l : b.h) - ma) * dir;

    if (st === "COOLDOWN") {
      if (distFav >= coolOff) {
        st = "ARMED";
        touchExtreme = null;
        breachBars = 0;
        consecutiveDeepBreak = 0;
        retestUsed = false;
      }
      continue;
    }

    if (st === "IDLE") {
      if (distFav >= armOff) {
        st = "ARMED";
        touchExtreme = null;
      }
      continue;
    }

    if (st === "ARMED") {
      if (distAdv <= touchOff) {
        st = "APPROACH";
        touchExtreme = side === "LONG" ? b.l : b.h;
        breachBars = distAdv < 0 ? 1 : 0;
        consecutiveDeepBreak = distClose <= -invOff * 0.5 ? 1 : 0;
      }
      continue;
    }

    if (st === "APPROACH") {
      if (side === "LONG") touchExtreme = Math.min(touchExtreme ?? b.l, b.l);
      else touchExtreme = Math.max(touchExtreme ?? b.h, b.h);

      if (distClose <= -invOff * 0.5) consecutiveDeepBreak++;
      else consecutiveDeepBreak = 0;

      if (distAdv <= -invOff || consecutiveDeepBreak >= 2) {
        st = "INVALID";
        pulledBackAfterInvalid = false;
        continue;
      }

      if (distAdv < 0) breachBars++;
      // Signal condition 1: touch & bounce >= signalOff
      // Signal condition 2: brief breach (<= 3 bars / 15min) & reclaim >= reclaimOff
      if (distClose >= sigOff || (breachBars > 0 && breachBars <= 3 && distClose >= reclaimOff)) {
        st = "SIGNAL";
        continue;
      }
      continue;
    }

    if (st === "SIGNAL" || st === "RETEST_SIGNAL") {
      // Stop hit -> cooldown
      if (touchExtreme != null && ((side === "LONG" && b.l < touchExtreme) || (side === "SHORT" && b.h > touchExtreme))) {
        st = "COOLDOWN";
      } else if (distFav >= coolOff && distClose < 0) {
        st = "COOLDOWN";
      }
      continue;
    }

    if (st === "INVALID") {
      if (distFav >= coolOff) {
        st = "ARMED";
        retestUsed = false;
        touchExtreme = null;
        continue;
      }
      if (!retestUsed) {
        if (!pulledBackAfterInvalid && distClose >= reclaimOff) {
          pulledBackAfterInvalid = true;
        } else if (pulledBackAfterInvalid && distAdv <= 0 && distClose > 0) {
          // Exception pattern: false-breakout retest touched/pierced MA and closed back on favorable side
          st = "RETEST_SIGNAL";
          touchExtreme = side === "LONG" ? b.l : b.h;
          retestUsed = true;
        }
      }
    }
  }

  const last = bars[bars.length - 1];
  const lastMa = sma[sma.length - 1];
  const rawDist = (last.c - lastMa) * dir;
  const distDisplay = unit === "pct" ? `${((rawDist / lastMa) * 100).toFixed(2)}%` : `${rawDist.toFixed(1)} 點`;
  const sideLabel = side === "LONG" ? "做多" : "做空";

  const map = {
    IDLE: {
      light: "gray",
      label: `未武裝 (${sideLabel})`,
      desc: `目前距離 ${maPeriod}MA 為 ${distDisplay}，尚未拉開至武裝門檻（${th.arm}${unit === "pct" ? "%" : "點"}），耐心等待趨勢成形。`,
    },
    ARMED: {
      light: "gray",
      label: `已武裝・等回測 (${sideLabel})`,
      desc: `價格已站穩有利方向並完成武裝，目前距 ${maPeriod}MA ${distDisplay}，等待回落至碰線區（${th.touch}${unit === "pct" ? "%" : "點"}內）。`,
    },
    APPROACH: {
      light: "yellow",
      label: `碰線預警・準備中 (${sideLabel})`,
      desc: `已進入 ${maPeriod}MA 碰線區！只準備、不進場；若守住均線反彈確認，A 版參考停損為 ${touchExtreme?.toFixed(2)}。`,
    },
    SIGNAL: {
      light: "green",
      label: `🟢 ${sideLabel}訊號成立`,
      desc: `碰線反彈／快速拉回確認！A 版防守停損守碰線 K 棒極值 ${touchExtreme?.toFixed(2)}（停損過遠則放棄該輪）。`,
    },
    RETEST_SIGNAL: {
      light: "green",
      label: `⚡ 失效後假跌破回測 (${sideLabel})`,
      desc: `符合例外型態：失效後站回均線並回測踩線收站穩，A 版參考停損守 ${touchExtreme?.toFixed(2)}。`,
    },
    INVALID: {
      light: "red",
      label: `型態失效・觀望 (${sideLabel})`,
      desc: `價格已跌破／突破失效門檻，本輪結束；除非出現「站回均線＋回測不破」的例外型態，否則不動作。`,
    },
    COOLDOWN: {
      light: "red",
      label: `冷卻中 (${sideLabel})`,
      desc: `前輪結束進入冷卻，需重新往有利方向離開均線 ${th.cooldown}${unit === "pct" ? "%" : "點"} 才會重新武裝。`,
    },
  };

  return {
    state: st,
    ...map[st],
    maVal: lastMa,
    stopA: touchExtreme,
    distDisplay,
    sma,
  };
}

function calcAdamProjection(bars, side) {
  if (!bars || bars.length < 30) return null;
  const last = bars[bars.length - 1];
  const calcTier = (lookback, label) => {
    const slice = bars.slice(-lookback);
    // Find the swing extreme and the strongest breakout/turn bar in the recent window
    let low = Infinity;
    let high = -Infinity;
    for (const b of slice) {
      if (b.l < low) low = b.l;
      if (b.h > high) high = b.h;
    }
    const recent = slice.slice(-Math.min(12, slice.length));
    let flipBar = recent[recent.length - 1];
    let bestBody = -1;
    for (const b of recent) {
      const body = side === "LONG" ? b.c - b.o : b.o - b.c;
      if (body > bestBody) {
        bestBody = body;
        flipBar = b;
      }
    }
    // Adam formula: Long = flipClose - swingLow + flipOpen; Short = flipClose - swingHigh + flipOpen
    const target = side === "LONG"
      ? flipBar.c - low + flipBar.o
      : flipBar.c - high + flipBar.o;
    const base = flipBar.c;
    const totalDist = side === "LONG" ? target - base : base - target;
    const moved = side === "LONG" ? last.c - base : base - last.c;
    const progress = totalDist > 0 ? Math.max(0, Math.min(100, (moved / totalDist) * 100)) : 0;
    return { label, target: Number(target.toFixed(2)), progress: Math.round(progress) };
  };

  return [
    calcTier(24, "近階目標"),
    calcTier(60, "遠階目標"),
    calcTier(Math.min(140, bars.length), "大波目標"),
  ];
}

function drawMonitorMiniChart(canvas, bars, sma, pivot, stopA) {
  if (!canvas || !bars || bars.length < 10) return;
  const sliceLen = Math.min(70, bars.length);
  const viewBars = bars.slice(-sliceLen);
  const viewSma = sma ? sma.slice(-sliceLen) : [];

  const dpr = window.devicePixelRatio || 1;
  const w = canvas.parentElement.clientWidth || 320;
  const h = canvas.parentElement.clientHeight || 136;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  let minP = Infinity;
  let maxP = -Infinity;
  viewBars.forEach((b, i) => {
    minP = Math.min(minP, b.l);
    maxP = Math.max(maxP, b.h);
    if (viewSma[i]) {
      minP = Math.min(minP, viewSma[i]);
      maxP = Math.max(maxP, viewSma[i]);
    }
  });
  if (stopA != null && Math.abs(stopA - viewBars[viewBars.length - 1].c) / viewBars[viewBars.length - 1].c < 0.05) {
    minP = Math.min(minP, stopA);
    maxP = Math.max(maxP, stopA);
  }
  const span = maxP - minP || 1;
  minP -= span * 0.09;
  maxP += span * 0.09;

  const pad = { top: 12, right: 62, bottom: 12, left: 8 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const xFor = (i) => pad.left + (i / Math.max(1, viewBars.length - 1)) * plotW;
  const yFor = (p) => pad.top + ((maxP - p) / (maxP - minP)) * plotH;
  const clampLabelY = (y) => Math.max(pad.top + 6, Math.min(h - pad.bottom - 6, y));

  const lastC = viewBars[viewBars.length - 1].c;
  const lastPillY = Math.max(pad.top + 9, Math.min(h - pad.bottom - 9, yFor(lastC)));

  // Pivot R1 / S1 dashed references if within visible range
  if (pivot) {
    [
      { val: pivot.r1, lbl: "R1", col: "rgba(217,56,58,0.6)" },
      { val: pivot.s1, lbl: "S1", col: "rgba(21,128,61,0.6)" },
    ].forEach((lv) => {
      if (lv.val >= minP && lv.val <= maxP) {
        const y = yFor(lv.val);
        ctx.strokeStyle = lv.col;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(w - pad.right, y);
        ctx.stroke();
        ctx.setLineDash([]);

        const lblY = clampLabelY(y);
        // Only draw right-axis R1/S1 text if it won't collide with the current price pill
        if (Math.abs(lblY - lastPillY) >= 14) {
          ctx.fillStyle = lv.col;
          ctx.font = "600 10px 'JetBrains Mono', monospace";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(lv.lbl, w - pad.right + 5, lblY);
        }
      }
    });
  }

  // Stop A line
  if (stopA != null && stopA >= minP && stopA <= maxP) {
    const y = yFor(stopA);
    ctx.strokeStyle = "#dc2626";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // MA line
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  let started = false;
  viewSma.forEach((v, i) => {
    if (v == null) return;
    const x = xFor(i);
    const y = yFor(v);
    if (!started) { ctx.moveTo(x, y); started = true; }
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Price close line
  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  viewBars.forEach((b, i) => {
    const x = xFor(i);
    const y = yFor(b.c);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Last price pill (clamped so it never clips on 390px screens)
  const pillW = Math.max(48, pad.right - 4);
  drawAxisPill(ctx, w - pad.right + 2, lastPillY, pillW, 17, "#2563eb", formatAxisPrice(lastC));
}

async function renderMonitorView() {
  const data = await loadMaMonitorData();
  const grid = document.getElementById("ma-monitor-grid");
  const maPeriod = parseInt(document.getElementById("monitor-ma-period")?.value || "60", 10);

  if (!data || !data.assets || !data.assets.length) {
    grid.innerHTML = `<article class="panel"><p style="margin:0;color:var(--text-muted);">MA 碰線監控資料尚未載入，請稍後重新整理。</p></article>`;
    return;
  }

  const upd = data.updatedAt ? new Date(data.updatedAt).toLocaleString("zh-TW", { hour12: false }) : "";
  document.getElementById("monitor-meta-info").textContent =
    `最後取樣：${upd} · 每 30 分鐘自動更新 5分K 與日線 Pivot（BTC 可按右側按鈕即時抓 OKX 5分K）`;

  grid.innerHTML = data.assets
    .map((asset, idx) => {
      const side = monitorDirections[asset.symbol] || "LONG";
      const evalRes = evaluateMaTouch(asset.bars, maPeriod, side, asset.unit, asset.thresholds);
      const adam = calcAdamProjection(asset.bars, side) || [];
      const pv = asset.pivot;

      return `
        <article class="panel monitor-card">
          <div class="monitor-card-head">
            <div>
              <strong style="font-size:15px;">${escapeHtml(asset.name)}</strong>
              <div class="mono" style="font-size:11px;color:var(--text-muted);">${escapeHtml(asset.symbol)} · ${escapeHtml(asset.timeframe)} K棒</div>
            </div>
            <div class="segmented-control">
              <button class="seg-btn ${side === "LONG" ? "active" : ""}" data-mon-dir="LONG" data-mon-sym="${escapeHtml(asset.symbol)}">做多</button>
              <button class="seg-btn ${side === "SHORT" ? "active" : ""}" data-mon-dir="SHORT" data-mon-sym="${escapeHtml(asset.symbol)}">做空</button>
            </div>
          </div>

          <div class="monitor-price-row mono">
            <span class="monitor-price">${formatPrice(asset.price, asset.currency)}</span>
            <span style="font-size:12px;color:var(--text-muted);">${maPeriod}MA: ${evalRes.maVal ? evalRes.maVal.toFixed(2) : "--"} (距 ${escapeHtml(evalRes.distDisplay || "--")})</span>
          </div>

          <div class="monitor-state-box">
            <div class="monitor-state-top">
              ${lightBadgeHtml(evalRes.light, evalRes.label)}
              ${evalRes.stopA ? `<span class="mono" style="font-size:11.5px;color:#dc2626;">A版停損：${evalRes.stopA.toFixed(2)}</span>` : ""}
            </div>
            <p class="monitor-state-desc">${escapeHtml(evalRes.desc)}</p>
          </div>

          <div class="monitor-chart-block">
            <div class="monitor-chart-legend" aria-label="迷你走勢圖圖例">
              <span class="mon-leg-item"><span class="mon-leg-line" style="color:#2563eb;"></span>藍線:現價</span>
              <span class="mon-leg-item"><span class="mon-leg-line" style="color:#f59e0b;"></span>橘線:${maPeriod}MA</span>
              <span class="mon-leg-item"><span class="mon-leg-line dashed" style="color:#dc2626;"></span>紅虛:A版停損</span>
              <span class="mon-leg-item"><span class="mon-leg-line dashed" style="color:var(--text-muted);"></span>虛線:R1/S1</span>
            </div>
            <div class="monitor-canvas-wrap">
              <canvas id="mon-canvas-${idx}"></canvas>
            </div>
          </div>

          <div class="monitor-subbox">
            <div class="monitor-subbox-title">
              <span>📐 翻亞當滿足目標 (${side === "LONG" ? "多方" : "空方"})</span>
              <span style="color:var(--text-muted);font-weight:500;">滿足價 &amp; 達成進度</span>
            </div>
            ${adam
              .map(
                (t) => `
                <div class="adam-row">
                  <div class="adam-row-top mono">
                    <span>${t.label}：<strong>${t.target.toLocaleString("en-US")}</strong></span>
                    <span>${t.progress}%</span>
                  </div>
                  <div class="legend-bar-bg">
                    <div class="legend-bar-fill" style="width:${t.progress}%;background:${t.progress >= 80 ? "#16a34a" : "#2563eb"};"></div>
                  </div>
                </div>`
              )
              .join("")}
          </div>

          ${
            pv
              ? `
            <div class="monitor-subbox">
              <div class="monitor-subbox-title">
                <span>🎯 日線 Pivot 通道</span>
                ${
                  pv.squeezed
                    ? `<span class="light-badge light-green">🔥 通道收縮成立（易出行情）</span>`
                    : `<span class="badge">寬度 ${pv.width}（昨 ${pv.prev1Width}）</span>`
                }
              </div>
              <div class="pivot-levels mono">
                <div class="pivot-cell"><span>S2</span><strong>${pv.s2}</strong></div>
                <div class="pivot-cell"><span>S1</span><strong class="down">${pv.s1}</strong></div>
                <div class="pivot-cell"><span>P</span><strong>${pv.p}</strong></div>
                <div class="pivot-cell"><span>R1</span><strong class="up">${pv.r1}</strong></div>
                <div class="pivot-cell"><span>R2</span><strong>${pv.r2}</strong></div>
              </div>
            </div>`
              : ""
          }
          <div style="display:flex;justify-content:flex-end;margin-top:2px;">
            <button type="button" class="btn btn-secondary btn-sm" data-send-risk="${asset.symbol}" data-risk-side="${side}" data-risk-price="${asset.price}" data-risk-stop="${evalRes.stopA != null ? evalRes.stopA.toFixed(2) : ""}">🛡️ 帶入風控試算</button>
          </div>
        </article>`;
    })
    .join("");

  // Bind Long/Short toggles, Send-to-Risk buttons & draw mini charts
  grid.querySelectorAll("[data-mon-dir]").forEach((btn) => {
    btn.addEventListener("click", () => {
      monitorDirections[btn.dataset.monSym] = btn.dataset.monDir;
      renderMonitorView();
    });
  });

  grid.querySelectorAll("[data-send-risk]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sym = btn.dataset.sendRisk;
      const side = btn.dataset.riskSide || "LONG";
      const price = parseFloat(btn.dataset.riskPrice);
      const stopA = btn.dataset.riskStop || "";
      const mapContract = { "NQ=F": "MNQ", "ES=F": "MES", "^TWII": "TMF", "YM=F": "MYM" };
      const targetContract = mapContract[sym] || "STOCK";
      riskCustomSymbol = targetContract === "STOCK" ? sym : null;

      const contractEl = document.getElementById("risk-contract");
      const capEl = document.getElementById("risk-capital");
      if (contractEl) {
        const prevCurr = lastRiskCurrency;
        contractEl.value = targetContract;
        const cfg = FUTURES_CONTRACTS[targetContract] || FUTURES_CONTRACTS.MNQ;
        const nextCurr = cfg.isStock ? getAssetCurrency(sym, getAsset(sym)?.category) : cfg.currency;
        if (capEl && nextCurr !== prevCurr) {
          capEl.value = nextCurr === "TWD"
            ? (state.settings.riskCapitalTwd || cfg.defaultCap)
            : (state.settings.riskCapital || cfg.defaultCap);
        }
      }
      const sideEl = document.getElementById("risk-side");
      if (sideEl) sideEl.value = side;
      const entryEl = document.getElementById("risk-entry");
      if (entryEl && !Number.isNaN(price)) entryEl.value = price.toFixed(2);
      const stopOverrideEl = document.getElementById("risk-stop-override");
      if (stopOverrideEl) stopOverrideEl.value = stopA;
      const atrOverrideEl = document.getElementById("risk-atr-override");
      if (atrOverrideEl) atrOverrideEl.value = "";

      switchView("trading", "risk");
      showToast(`已帶入 ${sym} 風控試算 ✓`);
    });
  });

  data.assets.forEach((asset, idx) => {
    const side = monitorDirections[asset.symbol] || "LONG";
    const evalRes = evaluateMaTouch(asset.bars, maPeriod, side, asset.unit, asset.thresholds);
    const canvas = document.getElementById(`mon-canvas-${idx}`);
    drawMonitorMiniChart(canvas, asset.bars, evalRes.sma, asset.pivot, evalRes.stopA);
  });
}

/* ---------- Global Quick Search Modal ---------- */
function openQuickSearch() {
  const backdrop = document.getElementById("search-modal-backdrop");
  const input = document.getElementById("quick-search-input");
  if (!backdrop || !input) return;
  backdrop.hidden = false;
  input.value = "";
  renderQuickSearchResults("");
  setTimeout(() => input.focus(), 20);
}

function closeQuickSearch() {
  const backdrop = document.getElementById("search-modal-backdrop");
  if (backdrop) backdrop.hidden = true;
}

function renderQuickSearchResults(query) {
  const container = document.getElementById("quick-search-results");
  if (!container) return;
  const q = (query || "").trim().toLowerCase();

  const map = new Map();
  for (const a of state.assets) {
    map.set(a.symbol, { symbol: a.symbol, name: a.name, category: a.category });
  }
  for (const w of state.watchlist) {
    if (!map.has(w.symbol)) {
      map.set(w.symbol, { symbol: w.symbol, name: w.name, category: w.category });
    }
  }

  const allItems = Array.from(map.values());
  const matched = q
    ? allItems.filter(
        (item) =>
          item.symbol.toLowerCase().includes(q) ||
          (item.name || "").toLowerCase().includes(q)
      )
    : allItems.slice(0, 12);

  if (!matched.length) {
    container.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:13px;">找不到符合「${escapeHtml(query)}」的標的</div>`;
    return;
  }

  container.innerHTML = matched
    .slice(0, 16)
    .map((item) => {
      const price = getEffectivePrice(item.symbol);
      const curr = getAssetCurrency(item.symbol, item.category);
      const catLabel = CATEGORY_META[item.category]?.label || item.category;
      return `
        <div class="search-result-item">
          <div style="min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong>${escapeHtml(item.name)}</strong>
              <span class="mono" style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(item.symbol)}</span>
              <span class="badge" style="font-size:10px;">${escapeHtml(catLabel)}</span>
            </div>
            <div class="mono" style="font-size:12px;color:var(--text-muted);margin-top:2px;">${formatPrice(price, curr)}</div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button type="button" class="btn btn-secondary btn-sm" data-qs-chart="${escapeHtml(item.symbol)}">看K線</button>
            <button type="button" class="btn btn-ghost btn-sm" data-qs-note="${escapeHtml(item.symbol)}">看筆記</button>
          </div>
        </div>`;
    })
    .join("");

  container.querySelectorAll("[data-qs-chart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSymbol = btn.dataset.qsChart;
      closeQuickSearch();
      switchView("market");
    });
  });

  container.querySelectorAll("[data-qs-note]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sym = btn.dataset.qsNote;
      ensureInWatchlist(sym);
      selectedWatchlistSymbol = sym;
      closeQuickSearch();
      switchView("watchlist");
    });
  });
}

/* ---------- Navigation & Events ---------- */
let currentMainTab = "brief";
const activeSubTabs = {
  trading: "monitor",
  tools: "watchlist",
};

function switchView(target, forcedSubTab = null) {
  let mainTab = target;
  let subTab = forcedSubTab;

  if (target === "whales" || target === "radar" || target === "brief") {
    mainTab = "brief";
    subTab = null;
  } else if (target === "monitor" || target === "market" || target === "risk") {
    mainTab = "trading";
    subTab = target;
  } else if (target === "watchlist" || target === "portfolio" || target === "backtest" || target === "strategy") {
    mainTab = "tools";
    subTab = target === "strategy" ? "backtest" : target;
  }

  if (mainTab === "trading") {
    subTab = subTab || activeSubTabs.trading;
    if (state.settings.simpleMode && (subTab === "monitor" || subTab === "risk")) {
      subTab = "market";
    }
    activeSubTabs.trading = subTab;
  } else if (mainTab === "tools") {
    subTab = subTab || activeSubTabs.tools;
    activeSubTabs.tools = subTab;
  }

  currentMainTab = mainTab;
  currentView = subTab || mainTab;

  document.querySelectorAll("[data-main-tab]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mainTab === mainTab);
  });
  document.querySelectorAll(".view").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${mainTab}`);
  });

  if (mainTab === "trading" || mainTab === "tools") {
    document.querySelectorAll(`.sub-tab[data-sub-group="${mainTab}"]`).forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.subTab === subTab);
    });
    const viewEl = document.getElementById(`view-${mainTab}`);
    if (viewEl) {
      viewEl.querySelectorAll(".sub-view").forEach((sv) => {
        sv.classList.toggle("active", sv.id === `sub-${subTab}`);
      });
    }
  }

  if (mainTab === "brief") {
    renderBriefMyStrip();
    renderWhalesView();
    renderRadarView();
  } else if (subTab === "monitor") {
    renderMonitorView();
  } else if (subTab === "market") {
    renderMarketView();
  } else if (subTab === "risk") {
    updateRiskCalculator(false);
  } else if (subTab === "watchlist") {
    renderWatchlist();
  } else if (subTab === "portfolio") {
    renderPortfolio();
  } else if (subTab === "backtest") {
    runBacktest();
  }
}

function initSuggestions() {
  const dl = document.getElementById("symbol-suggestions");
  dl.innerHTML = state.assets
    .map((a) => `<option value="${escapeHtml(a.symbol)}">${escapeHtml(a.name)} (${escapeHtml(CATEGORY_META[a.category]?.label || a.category)})</option>`)
    .join("");
}

function applySettingsToDOM() {
  document.body.dataset.theme = state.settings.theme;
  document.body.dataset.colorMode = state.settings.colorMode;
  document.body.dataset.simpleMode = state.settings.simpleMode ? "1" : "0";
  document.body.dataset.largeText = state.settings.largeText ? "1" : "0";
  document.getElementById("color-mode-btn").textContent =
    state.settings.colorMode === "tw" ? "紅漲綠跌" : "綠漲紅跌";
  const simpleBtn = document.getElementById("simple-mode-btn");
  if (simpleBtn) {
    simpleBtn.textContent = state.settings.simpleMode ? "開啟（隱藏期貨）" : "關閉";
  }
  const largeTextBtn = document.getElementById("large-text-btn");
  if (largeTextBtn) {
    largeTextBtn.textContent = state.settings.largeText ? "開啟 (16px)" : "關閉";
  }
  document.getElementById("fx-rate-input").value = state.settings.fxRate;
  document.querySelectorAll("[data-currency]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.currency === state.settings.displayCurrency);
  });
  const riskCapEl = document.getElementById("risk-capital");
  if (riskCapEl) {
    const cKey = document.getElementById("risk-contract")?.value || "MNQ";
    const cfg = FUTURES_CONTRACTS[cKey] || FUTURES_CONTRACTS.MNQ;
    if (cfg.currency === "TWD" && state.settings.riskCapitalTwd > 0) {
      riskCapEl.value = state.settings.riskCapitalTwd;
    } else if (cfg.currency !== "TWD" && state.settings.riskCapital > 0) {
      riskCapEl.value = state.settings.riskCapital;
    }
  }
}

function bindEvents() {
  document.querySelectorAll("[data-main-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.mainTab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-sub-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.subGroup, btn.dataset.subTab);
    });
  });

  // Delegated jargon help-tip click -> toast
  document.addEventListener("click", (e) => {
    const tip = e.target.closest?.(".help-tip");
    if (tip) {
      e.preventDefault();
      e.stopPropagation();
      showToast(tip.dataset.help || tip.title || "", 5500);
    }
  });

  // Global Quick Search
  const qsBtn = document.getElementById("quick-search-btn");
  const qsBackdrop = document.getElementById("search-modal-backdrop");
  const qsInput = document.getElementById("quick-search-input");
  const qsClose = document.getElementById("quick-search-close");
  if (qsBtn) qsBtn.addEventListener("click", openQuickSearch);
  if (qsClose) qsClose.addEventListener("click", closeQuickSearch);
  if (qsBackdrop) {
    qsBackdrop.addEventListener("click", (e) => {
      if (e.target === qsBackdrop) closeQuickSearch();
    });
  }
  if (qsInput) {
    qsInput.addEventListener("input", (e) => renderQuickSearchResults(e.target.value));
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && qsBackdrop && !qsBackdrop.hidden) {
      closeQuickSearch();
      return;
    }
    const tag = (document.activeElement?.tagName || "").toUpperCase();
    const inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openQuickSearch();
    } else if (!inField && e.key === "/") {
      e.preventDefault();
      openQuickSearch();
    }
  });

  const settingsToggle = document.getElementById("settings-toggle-btn");
  const settingsPopover = document.getElementById("settings-popover");
  if (settingsToggle && settingsPopover) {
    settingsToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      settingsPopover.hidden = !settingsPopover.hidden;
    });
    document.addEventListener("click", (e) => {
      if (!settingsPopover.hidden && !settingsPopover.contains(e.target) && e.target !== settingsToggle) {
        settingsPopover.hidden = true;
      }
    });
  }

  document.getElementById("theme-toggle-btn").addEventListener("click", () => {
    state.settings.theme = state.settings.theme === "light" ? "dark" : "light";
    saveState();
    applySettingsToDOM();
    if (currentView === "market") drawCharts();
    if (currentView === "backtest") drawEquityCurve();
    if (currentView === "monitor") renderMonitorView();
  });

  document.getElementById("color-mode-btn").addEventListener("click", () => {
    state.settings.colorMode = state.settings.colorMode === "tw" ? "us" : "tw";
    saveState();
    applySettingsToDOM();
    renderBriefMyStrip();
    if (currentView === "portfolio") renderPortfolio();
    if (currentView === "market") renderMarketView();
  });

  const simpleModeBtn = document.getElementById("simple-mode-btn");
  if (simpleModeBtn) {
    simpleModeBtn.addEventListener("click", () => {
      state.settings.simpleMode = !state.settings.simpleMode;
      saveState();
      applySettingsToDOM();
      if (state.settings.simpleMode && (currentView === "monitor" || currentView === "risk")) {
        switchView("trading", "market");
      }
      showToast(state.settings.simpleMode ? "已開啟簡潔模式（隱藏期貨進階功能）" : "已關閉簡潔模式");
    });
  }

  const largeTextBtn = document.getElementById("large-text-btn");
  if (largeTextBtn) {
    largeTextBtn.addEventListener("click", () => {
      state.settings.largeText = !state.settings.largeText;
      saveState();
      applySettingsToDOM();
      showToast(state.settings.largeText ? "已開啟長輩大字體模式 (16px)" : "已恢復標準字體");
    });
  }

  // Cross-device Sync Code
  const copySyncBtn = document.getElementById("copy-sync-code-btn");
  if (copySyncBtn) {
    copySyncBtn.addEventListener("click", async () => {
      const payload = {
        transactions: state.transactions,
        watchlist: state.watchlist,
        settings: state.settings,
        manualPrices: state.manualPrices,
      };
      const code = utf8ToBase64(JSON.stringify(payload));
      const ok = await copyTextToClipboard(code);
      if (ok) {
        showToast("已複製同步碼 ✓ 可貼到其他裝置還原");
      } else {
        prompt("請手動複製以下同步碼：", code);
      }
    });
  }

  const pasteSyncBtn = document.getElementById("paste-sync-code-btn");
  if (pasteSyncBtn) {
    pasteSyncBtn.addEventListener("click", () => {
      const code = prompt("請貼上從其他裝置複製的 InvestFlow 同步碼：");
      if (!code || !code.trim()) return;
      try {
        const parsed = JSON.parse(base64ToUtf8(code));
        if (!parsed || typeof parsed !== "object") throw new Error("invalid");
        if (Array.isArray(parsed.transactions)) state.transactions = parsed.transactions;
        if (Array.isArray(parsed.watchlist)) state.watchlist = parsed.watchlist;
        if (parsed.settings && typeof parsed.settings === "object") {
          state.settings = { ...state.settings, ...parsed.settings };
        }
        if (parsed.manualPrices && typeof parsed.manualPrices === "object") {
          state.manualPrices = parsed.manualPrices;
        }
        // Ensure any symbols in watchlist/transactions exist in state.assets
        for (const item of [...state.watchlist, ...state.transactions]) {
          if (item?.symbol && !getAsset(item.symbol)) {
            const cat = item.category || (item.symbol.endsWith(".TW") ? "TW" : "US");
            state.assets.push({
              symbol: item.symbol,
              name: item.name || item.symbol,
              category: cat,
              currency: cat === "TW" ? "TWD" : "USD",
              basePrice: Number(item.price) || 100,
              prevClose: Number(item.price) || 100,
            });
          }
        }
        saveState();
        applySettingsToDOM();
        initSuggestions();
        renderBriefMyStrip();
        if (currentView === "portfolio") renderPortfolio();
        if (currentView === "watchlist") renderWatchlist();
        if (currentView === "market") renderMarketView();
        showToast("已從同步碼還原資料 ✓");
      } catch {
        alert("還原失敗：同步碼格式不正確或已損毀。");
      }
    });
  }

  document.querySelectorAll("[data-currency]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.settings.displayCurrency = btn.dataset.currency;
      saveState();
      applySettingsToDOM();
      renderPortfolio();
    });
  });

  document.getElementById("fx-rate-input").addEventListener("change", (e) => {
    const val = parseFloat(e.target.value);
    if (val > 0) {
      state.settings.fxRate = val;
      saveState();
      renderPortfolio();
    }
  });

  document.getElementById("sync-quotes-btn").addEventListener("click", syncAllQuotes);

  // Transaction form
  document.getElementById("tx-date").value = new Date().toISOString().slice(0, 10);
  document.getElementById("tx-category").addEventListener("change", (e) => {
    document.getElementById("tx-price-curr").textContent = e.target.value === "TW" ? "TWD" : "USD";
  });

  document.getElementById("tx-symbol").addEventListener("change", (e) => {
    const asset = getAsset(e.target.value.trim().toUpperCase()) || getAsset(e.target.value.trim());
    if (asset) {
      document.getElementById("tx-name").value = asset.name;
      document.getElementById("tx-category").value = asset.category;
      document.getElementById("tx-price-curr").textContent = asset.currency;
      document.getElementById("tx-price").value = getEffectivePrice(asset.symbol);
    }
  });

  document.getElementById("tx-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const symbol = document.getElementById("tx-symbol").value.trim().toUpperCase();
    const name = document.getElementById("tx-name").value.trim();
    const category = document.getElementById("tx-category").value;
    const type = document.getElementById("tx-type").value;
    const date = document.getElementById("tx-date").value;
    const qty = parseFloat(document.getElementById("tx-qty").value);
    const price = parseFloat(document.getElementById("tx-price").value);
    const note = document.getElementById("tx-note").value.trim();

    if (!getAsset(symbol)) {
      state.assets.push({
        symbol,
        name,
        category,
        currency: category === "TW" ? "TWD" : "USD",
        basePrice: price,
        prevClose: price,
      });
      initSuggestions();
    }

    state.transactions.push({
      id: `tx-${Date.now()}`,
      date,
      type,
      symbol,
      name,
      category,
      qty,
      price,
      note,
    });
    saveState();
    e.target.reset();
    document.getElementById("tx-date").value = new Date().toISOString().slice(0, 10);
    renderPortfolio();
    renderBriefMyStrip();
    showToast("已新增交易紀錄 ✓");
  });

  // Export / Import / Reset
  document.getElementById("export-json-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `investflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("import-json-input").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const def = createDefaultState();
        state = {
          ...def,
          ...parsed,
          settings: { ...def.settings, ...(parsed.settings || {}) },
        };
        saveState();
        applySettingsToDOM();
        initSuggestions();
        renderPortfolio();
        renderBriefMyStrip();
        showToast("已匯入備份資料 ✓");
      } catch {
        alert("匯入失敗：JSON 格式不正確");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("reset-demo-btn").addEventListener("click", () => {
    if (confirm("確定要清空所有交易與持股紀錄嗎？（觀察名單與筆記會保留）")) {
      state.transactions = [];
      saveState();
      renderPortfolio();
      renderBriefMyStrip();
      showToast("已清空所有交易與持股紀錄 ✓");
    }
  });

  // Market controls
  document.querySelectorAll("#timeframe-group .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#timeframe-group .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      chartRange = btn.dataset.range;
      renderMarketView();
    });
  });

  document.querySelectorAll("#chart-type-group .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#chart-type-group .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      chartType = btn.dataset.type;
      drawCharts();
    });
  });

  ["toggle-ma5", "toggle-ma20", "toggle-ma60", "toggle-rsi"].forEach((id) => {
    document.getElementById(id).addEventListener("change", drawCharts);
  });

  document.getElementById("add-custom-symbol-btn").addEventListener("click", () => {
    const input = document.getElementById("custom-symbol-input");
    const sym = input.value.trim().toUpperCase();
    if (!sym) return;
    if (!getAsset(sym)) {
      const cat = sym.endsWith(".TW") ? "TW" : sym.includes("BTC") ? "CRYPTO" : sym.includes("=F") ? "COMMODITY" : "US";
      state.assets.push({
        symbol: sym,
        name: sym,
        category: cat,
        currency: cat === "TW" ? "TWD" : "USD",
        basePrice: 100,
        prevClose: 100,
      });
      saveState();
      initSuggestions();
    }
    selectedSymbol = sym;
    input.value = "";
    renderMarketView();
  });

  const bindChartScrub = (canvas, onClientX) => {
    if (!canvas) return;
    let startX = 0;
    let startY = 0;
    let dragMode = null; // null | "horizontal" | "vertical"

    canvas.addEventListener("mousemove", (e) => {
      onClientX(e.clientX);
    });

    canvas.addEventListener("touchstart", (e) => {
      if (!e.touches || !e.touches[0]) return;
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      dragMode = null;
      onClientX(t.clientX);
    }, { passive: true });

    canvas.addEventListener("touchmove", (e) => {
      if (!e.touches || !e.touches[0]) return;
      const t = e.touches[0];
      const dx = Math.abs(t.clientX - startX);
      const dy = Math.abs(t.clientY - startY);
      if (dragMode === null && (dx > 6 || dy > 6)) {
        dragMode = dx >= dy * 0.85 ? "horizontal" : "vertical";
      }
      if (dragMode === "horizontal") {
        e.preventDefault();
        onClientX(t.clientX);
      }
    }, { passive: false });

    const resetTouch = () => {
      dragMode = null;
    };
    canvas.addEventListener("touchend", resetTouch, { passive: true });
    canvas.addEventListener("touchcancel", resetTouch, { passive: true });
  };

  const updateHoverFromClientX = (clientX) => {
    if (!activeCandles.length) return;
    const canvas = document.getElementById("price-canvas");
    const rect = canvas.getBoundingClientRect();
    const plotW = Math.max(1, rect.width - 74); // pad.left(10) + pad.right(64)
    const rel = Math.max(0, Math.min(1, (clientX - rect.left - 10) / plotW));
    const nextIdx = Math.min(activeCandles.length - 1, Math.floor(rel * activeCandles.length));
    if (nextIdx !== hoverIndex) {
      hoverIndex = nextIdx;
      drawCharts();
    }
  };

  bindChartScrub(document.getElementById("price-canvas"), updateHoverFromClientX);
  bindChartScrub(document.getElementById("rsi-canvas"), updateHoverFromClientX);

  const updateEquityHoverFromClientX = (clientX) => {
    if (!lastEquitySeries || !lastEquitySeries.eqCurve?.length) return;
    const canvas = document.getElementById("equity-canvas");
    const rect = canvas.getBoundingClientRect();
    const plotW = Math.max(1, rect.width - 76); // pad.left(10) + pad.right(66)
    const rel = Math.max(0, Math.min(1, (clientX - rect.left - 10) / plotW));
    const nextIdx = Math.round(rel * (lastEquitySeries.eqCurve.length - 1));
    if (nextIdx !== lastEquitySeries.hoverIdx) {
      lastEquitySeries.hoverIdx = nextIdx;
      drawEquityCurve();
    }
  };

  bindChartScrub(document.getElementById("equity-canvas"), updateEquityHoverFromClientX);

  document.getElementById("jump-to-note-btn").addEventListener("click", () => {
    ensureInWatchlist(selectedSymbol);
    selectedWatchlistSymbol = selectedSymbol;
    switchView("watchlist");
  });

  // Watchlist events
  document.querySelectorAll("#watchlist-filters .pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#watchlist-filters .pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      watchlistFilter = btn.dataset.filter;
      renderWatchlist();
    });
  });

  document.getElementById("watchlist-add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const symbol = document.getElementById("wl-symbol").value.trim().toUpperCase();
    const name = document.getElementById("wl-name").value.trim();
    const category = document.getElementById("wl-cat").value;
    if (!state.watchlist.some((w) => w.symbol === symbol)) {
      state.watchlist.unshift({
        symbol,
        name,
        category,
        tag: "波段觀察",
        targetBuy: "",
        targetSell: "",
        thesis: "",
        risks: "",
      });
    }
    if (!getAsset(symbol)) {
      state.assets.push({
        symbol,
        name,
        category,
        currency: category === "TW" ? "TWD" : "USD",
        basePrice: 100,
        prevClose: 100,
      });
      initSuggestions();
    }
    selectedWatchlistSymbol = symbol;
    saveState();
    e.target.reset();
    renderWatchlist();
    renderBriefMyStrip();
    showToast(`已將 ${name} 加入觀察名單 ✓`);
  });

  document.getElementById("note-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const item = state.watchlist.find((w) => w.symbol === selectedWatchlistSymbol);
    if (!item) return;
    item.tag = document.getElementById("note-tag").value;
    item.targetBuy = document.getElementById("note-target-buy").value;
    item.targetSell = document.getElementById("note-target-sell").value;
    item.thesis = document.getElementById("note-thesis").value;
    item.risks = document.getElementById("note-risks").value;
    saveState();
    document.getElementById("note-save-status").textContent = "已儲存筆記 ✓";
    renderWatchlist();
    renderBriefMyStrip();
    showToast("已儲存投資筆記 ✓");
  });

  document.getElementById("note-delete-btn").addEventListener("click", () => {
    if (!selectedWatchlistSymbol) return;
    if (!confirm(`確定要將 ${selectedWatchlistSymbol} 從觀察名單移除嗎？`)) return;
    state.watchlist = state.watchlist.filter((w) => w.symbol !== selectedWatchlistSymbol);
    selectedWatchlistSymbol = state.watchlist[0]?.symbol || "";
    saveState();
    renderWatchlist();
    renderBriefMyStrip();
    showToast("已從觀察名單移除");
  });

  document.getElementById("note-view-chart-btn").addEventListener("click", () => {
    if (selectedWatchlistSymbol) {
      selectedSymbol = selectedWatchlistSymbol;
      switchView("market");
    }
  });

  const reportDateSelect = document.getElementById("report-date-select");
  if (reportDateSelect) {
    reportDateSelect.addEventListener("change", (e) => {
      selectedReportDate = e.target.value;
      renderWhalesView();
    });
  }

  const riskContract = document.getElementById("risk-contract");
  if (riskContract) {
    riskContract.addEventListener("change", () => {
      const cfg = FUTURES_CONTRACTS[riskContract.value];
      if (cfg) {
        if (!cfg.isStock) riskCustomSymbol = null;
        const nextCurr = cfg.isStock
          ? getAssetCurrency(riskCustomSymbol || selectedSymbol || cfg.symbol, getAsset(riskCustomSymbol || selectedSymbol || cfg.symbol)?.category)
          : cfg.currency;
        const capEl = document.getElementById("risk-capital");
        if (capEl && nextCurr !== lastRiskCurrency) {
          capEl.value = nextCurr === "TWD"
            ? (state.settings.riskCapitalTwd || cfg.defaultCap)
            : (state.settings.riskCapital || cfg.defaultCap);
        }
        document.getElementById("risk-atr-override").value = "";
        const stopOv = document.getElementById("risk-stop-override");
        if (stopOv) stopOv.value = "";
      }
      updateRiskCalculator(true);
    });
  }

  const riskCapInput = document.getElementById("risk-capital");
  if (riskCapInput) {
    riskCapInput.addEventListener("input", () => {
      const val = parseFloat(riskCapInput.value);
      if (!Number.isNaN(val) && val > 0) {
        if (lastRiskCurrency === "TWD") {
          state.settings.riskCapitalTwd = val;
        } else {
          state.settings.riskCapital = val;
        }
        saveState();
      }
      updateRiskCalculator(false);
    });
  }

  ["risk-side", "risk-pct", "risk-atr-mult", "risk-entry", "risk-stop-override", "risk-atr-override"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", () => updateRiskCalculator(false));
  });

  const copyPlanBtn = document.getElementById("copy-order-plan-btn");
  if (copyPlanBtn) {
    copyPlanBtn.addEventListener("click", async () => {
      if (!lastOrderPlanText) return;
      const ok = await copyTextToClipboard(lastOrderPlanText);
      if (ok) {
        showToast("已複製掛單計畫 ✓");
      } else {
        prompt("請手動複製掛單計畫：", lastOrderPlanText);
      }
    });
  }

  const runBtBtn = document.getElementById("run-backtest-btn");
  if (runBtBtn) runBtBtn.addEventListener("click", runBacktest);

  ["bt-symbol", "bt-mode", "bt-direction", "bt-dca-amount", "bt-fee-pct", "bt-fast-ma", "bt-slow-ma", "bt-atr-mult", "bt-risk-pct"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", runBacktest);
  });
  syncBacktestControlVisibility();

  document.querySelectorAll("[data-radar-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-radar-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      radarFilter = btn.dataset.radarFilter;
      renderRadarView();
    });
  });

  const monPeriod = document.getElementById("monitor-ma-period");
  if (monPeriod) monPeriod.addEventListener("change", renderMonitorView);

  const monRefreshBtc = document.getElementById("monitor-refresh-btc-btn");
  if (monRefreshBtc) monRefreshBtc.addEventListener("click", refreshLiveBtcOkx);

  window.addEventListener("resize", () => {
    if (currentView === "market") drawCharts();
    if (currentView === "backtest") drawEquityCurve();
    if (currentView === "monitor") renderMonitorView();
  });
}

/* ---------- Init ---------- */
applySettingsToDOM();
initSuggestions();
bindEvents();
switchView("brief");
syncAllQuotes();

if (
  "serviceWorker" in navigator &&
  (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")
) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
