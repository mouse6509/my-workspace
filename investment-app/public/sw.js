const SHELL_CACHE = "investflow-shell-v1";
const DATA_CACHE = "investflow-data-v1";
const ACTIVE_CACHES = [SHELL_CACHE, DATA_CACHE];

const APP_SHELL_URLS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icon.svg"
];

const DATA_FILES = [
  "market-data.json",
  "daily-reports.json",
  "sector-radar.json",
  "ma-monitor.json"
];

function isDataRequest(url) {
  return DATA_FILES.some(
    (file) => url.pathname.endsWith("/" + file) || url.pathname === file
  );
}

function getNormalizedKey(url) {
  return new Request(url.origin + url.pathname);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.all(
          APP_SHELL_URLS.map((assetUrl) =>
            cache.add(assetUrl).catch(() => null)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !ACTIVE_CACHES.includes(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request, cacheName, fallbackToIndex) {
  const url = new URL(request.url);
  const normalizedKey = getNormalizedKey(url);
  const cache = await caches.open(cacheName);

  try {
    const response = await fetch(request);
    if (response && response.ok && response.type === "basic") {
      cache.put(normalizedKey, response.clone()).catch(() => null);
      if (url.search) {
        cache.put(request, response.clone()).catch(() => null);
      }
    }
    return response;
  } catch (err) {
    const exactMatch = await cache.match(request);
    if (exactMatch) return exactMatch;

    const normalizedMatch = await cache.match(normalizedKey);
    if (normalizedMatch) return normalizedMatch;

    if (fallbackToIndex && request.mode === "navigate") {
      const indexMatch =
        (await cache.match("./index.html")) || (await cache.match("./"));
      if (indexMatch) return indexMatch;
    }

    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isDataRequest(url)) {
    event.respondWith(networkFirst(request, DATA_CACHE, false));
    return;
  }

  event.respondWith(networkFirst(request, SHELL_CACHE, true));
});
