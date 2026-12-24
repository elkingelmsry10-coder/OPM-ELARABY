// Public application shell only. API replies, sheet data and session state never enter this cache.
const OPM_SHELL_REVISION = "ed32456d4a65192a";
const OPM_STARTUP_ASSETS = [
  "assets/cairo-arabic.woff2?v=748022f50c42",
  "assets/cairo-latin-ext.woff2?v=da6ada83c3a8",
  "assets/cairo-latin.woff2?v=82c13cbd1352",
  "assets/exceljs-browser.js?v=7e49da68588e",
  "assets/opm-39e9b8cfb18c.webp?v=39e9b8cfb18c",
  "assets/opm-5ecf1d8a2df9.avif?v=332217e4bb9d",
  "assets/opm-97612e96e519.webp?v=97612e96e519",
  "assets/opm-booking-region.js?v=492700211e1f",
  "assets/opm-chat.js?v=aa637be53f58",
  "assets/opm-daily-model.js?v=3d76293d6afa",
  "assets/opm-daily.css?v=e9b1ae5247e3",
  "assets/opm-daily.js?v=3b6337576fbe",
  "assets/opm-journey-charts.css?v=20256b2025ac",
  "assets/opm-journey-charts.js?v=c43ca3b18507",
  "assets/opm-journey-executive.css?v=1e7aa9837559",
  "assets/opm-journey-executive.js?v=22bb64ef5b12",
  "assets/opm-journey-v32.js?v=2b556b4962fa",
  "assets/opm-js-bundle-02-v71.js?v=d738a5471302",
  "assets/opm-js-bundle-05-v71.js?v=b5afb3c9f844",
  "assets/opm-lab-sheets.js?v=f60dfa4aeef3",
  "assets/opm-lab-ui.css?v=5ccbffd9d3b4",
  "assets/opm-portal.css?v=0162df41565f",
  "assets/opm-quesna-clinics.js?v=c6e7384b5368",
  "assets/opm-quran.js?v=c0d43f89ab1d",
  "assets/opm-rewind.js?v=765c94f2b1f7",
  "assets/opm-startup-01.js?v=08f6413c0354",
  "assets/opm-startup-02.js?v=a0217d6a9c04",
  "assets/opm-startup-03.js?v=f5c99e19f903",
  "assets/opm-startup-04.js?v=d5a6aa0c5cf5",
  "assets/opm-startup-05.js?v=caf59e4ef819",
  "assets/opm-startup-06.js?v=3e64c179e7d8",
  "assets/opm-survey-detailed.js?v=56cad05332e0",
  "assets/opm-target-engine.js?v=9810862eac9f",
  "assets/opm-targets.js?v=3fa9ee0ef50f",
  "assets/sheetjs-reader.js?v=3d028df93ea5"
];
const OPM_CORE_ASSETS = [
  "assets/opm-rewind.js?v=765c94f2b1f7",
  "assets/opm-target-engine.js?v=9810862eac9f",
  "assets/opm-targets.js?v=3fa9ee0ef50f",

  "assets/opm-lab-sheets.js?v=f60dfa4aeef3",
  "assets/opm-daily.css?v=e9b1ae5247e3",
  "assets/opm-lab-ui.css?v=5ccbffd9d3b4",
  "assets/opm-daily.js?v=3b6337576fbe",
  "assets/opm-daily-model.js?v=3d76293d6afa",
  "assets/opm-booking-region.js?v=492700211e1f",
  "assets/opm-portal.css?v=0162df41565f",
  "assets/opm-startup-01.js?v=08f6413c0354",
  "assets/opm-js-bundle-02-v71.js?v=d738a5471302",
  "assets/opm-startup-02.js?v=a0217d6a9c04",
  "assets/opm-js-bundle-05-v71.js?v=b5afb3c9f844",
  "assets/opm-startup-03.js?v=f5c99e19f903",
  "assets/opm-startup-04.js?v=d5a6aa0c5cf5",
  "assets/opm-startup-05.js?v=caf59e4ef819",
  "assets/opm-startup-06.js?v=3e64c179e7d8"
];
const root = new URL("./", self.registration.scope);
const home = new URL("index.html", root).href;
const prefix = "opm-static:" + root.pathname + ":";
const cacheName = prefix + OPM_SHELL_REVISION;
const assets = new Set(OPM_STARTUP_ASSETS.map(path=>new URL(path,root).href));
const assetDirectory = new URL("assets/", root).pathname;
let previousCache;
async function olderCache() {
  if (!previousCache) {
    previousCache = caches.keys().then(names=>names.filter(name=>name.startsWith(prefix)&&name!==cacheName).at(-1))
      .then(name=>name?caches.open(name):null).catch(()=>null);
  }
  return previousCache;
}

function isStaticResponse(url, response) {
  if (!response.ok || response.type === "opaque" || response.redirected) return false;
  const type = response.headers.get("Content-Type") || "";
  if (url.pathname.endsWith(".js")) return /javascript|ecmascript/i.test(type);
  if (url.pathname.endsWith(".css")) return type.includes("text/css");
  return !type.includes("text/html");
}

async function fetchStatic(path, cacheMode, consume) {
  const url = new URL(path, root);
  const controller = new AbortController();
  let timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response=await fetch(url.href, {
      credentials:"omit", redirect:"error", cache: cacheMode, signal: controller.signal
    });
    clearTimeout(timeout);
    timeout = setTimeout(() => controller.abort(), 120000);
    return await consume(response, url);
  } finally {
    clearTimeout(timeout);
  }
}

async function matchesRevision(url,response) {
  if (!response || !isStaticResponse(url,response)) return false;
  const expected=url.searchParams.get("v");
  if (!expected) return false;
  const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",await response.clone().arrayBuffer()));
  const hash=Array.from(digest,byte=>byte.toString(16).padStart(2,"0")).join("");
  return hash.startsWith(expected);
}

async function cacheRelease(cache) {
  const page = await fetchStatic(home, "no-cache", async response => {
    if (!response.ok || !response.headers.get("Content-Type")?.includes("text/html")) {
      throw Error("Offline shell unavailable");
    }
    const html = await response.clone().text();
    if (!html.includes('<meta name="opm-shell-revision" content="'+OPM_SHELL_REVISION+'">')) {
      throw Error("Portal deployment is still updating");
    }
    return response;
  });
  const old=await olderCache();
  for (let start=0; start<OPM_CORE_ASSETS.length; start+=5) {
    await Promise.all(OPM_CORE_ASSETS.slice(start,start+5).map(async path => {
      const current = new URL(path, root);
      if (await cache.match(current.href)) return;
      const existing=await old?.match(current.href).catch(()=>null);
      if (await matchesRevision(current,existing)) {
        await cache.put(current.href,existing);
        return;
      }
      await fetchStatic(current.href, "default", async (response, url) => {
        if (!await matchesRevision(url,response)) throw Error("Portal asset revision mismatch");
        await cache.put(url.href,response);
      });
    }));
  }
  // Publish the shell only after the files needed to open it have been saved.
  await cache.put(home,page);
}

self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await cacheRelease(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    const earlier=names.filter(name=>name.startsWith(prefix)&&name!==cacheName);
    await Promise.all(earlier.slice(0,-1).map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});

async function loadPage(cache,request) {
  const ready = await cache.match(home).catch(()=>null);
  if (ready) return ready;
  // A network navigation still works if the browser cleared its local cache.
  return fetch(request);
}

self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==root.origin || url.searchParams.has("token"))return;
  const navigation=event.request.mode==="navigate"&&(url.pathname===root.pathname||url.pathname===new URL(home).pathname)&&!url.search;
  const oldAsset=url.pathname.startsWith(assetDirectory)&&/^[\w.-]+\.(?:js|css|woff2|avif|webp)$/.test(url.pathname.slice(assetDirectory.length))&&/^\?v=[a-f0-9]{12}$/.test(url.search)&&!assets.has(url.href);
  if(!navigation&&!assets.has(url.href)&&!oldAsset)return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName).catch(()=>null);
    if (!cache) return fetch(event.request);
    if (navigation) return loadPage(cache,event.request);
    if (!oldAsset) {
      const hit=await cache.match(url.href).catch(()=>null);
      if (hit && isStaticResponse(url,hit)) return hit;
    }
    // An unchanged dependency can be reused after an upgrade, even offline.
    // Open tabs on an earlier release can also finish using their pinned assets.
    const old=await olderCache();
    const saved=await old?.match(url.href).catch(()=>null);
    if (await matchesRevision(url,saved)) {
      if (!oldAsset) await cache.put(url.href,saved.clone()).catch(()=>{});
      return saved;
    }
    const verified=async cacheMode=>fetchStatic(url.href,cacheMode,async response=>{
      return await matchesRevision(url,response)?response:null;
    }).catch(()=>null);
    const response=await verified("default") || await verified("reload");
    if (!response) return new Response("Portal asset temporarily unavailable", {status:503});
    if (!oldAsset) await cache.put(url.href,response.clone()).catch(()=>{});
    return response;
  })());
});
