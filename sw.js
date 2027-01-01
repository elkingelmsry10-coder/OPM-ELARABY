// Public application shell only. API replies, sheet data and session state never enter this cache.
const OPM_SHELL_REVISION = "e111763217cca4a5";
const OPM_STARTUP_ASSETS = [
  "assets/cairo-arabic.woff2?v=748022f50c42",
  "assets/cairo-latin-ext.woff2?v=da6ada83c3a8",
  "assets/cairo-latin.woff2?v=82c13cbd1352",
  "assets/exceljs-browser.js?v=7e49da68588e",
  "assets/opm-2027-config.js?v=1aad87226e02",
  "assets/opm-2027-rules.js?v=5c9d6d25ad65",
  "assets/opm-2027.css?v=8cc1dc363245",
  "assets/opm-2027.js?v=e83fb388e974",
  "assets/opm-39e9b8cfb18c.webp?v=39e9b8cfb18c",
  "assets/opm-5ecf1d8a2df9.avif?v=332217e4bb9d",
  "assets/opm-97612e96e519.webp?v=97612e96e519",
  "assets/opm-annual-review.js?v=168e89dd084e",
  "assets/opm-chat.js?v=9f733a22a2de",
  "assets/opm-collector-27.css?v=2a77b007058d",
  "assets/opm-collector-27.js?v=902a71c60ceb",
  "assets/opm-daily-model.js?v=2bd921fcd0c2",
  "assets/opm-daily.css?v=c3f4ee21d76f",
  "assets/opm-daily.js?v=38d0580acf0c",
  "assets/opm-journey-charts.css?v=20256b2025ac",
  "assets/opm-journey-charts.js?v=c43ca3b18507",
  "assets/opm-journey-executive.css?v=1e7aa9837559",
  "assets/opm-journey-executive.js?v=22bb64ef5b12",
  "assets/opm-journey-v32.js?v=2b556b4962fa",
  "assets/opm-js-bundle-02-v71.js?v=ee8f2f6df36c",
  "assets/opm-js-bundle-05-v71.js?v=b5afb3c9f844",
  "assets/opm-lab-sheets.js?v=9310376aa52d",
  "assets/opm-nursing-rules.js?v=e0f85e7dc3f8",
  "assets/opm-portal.css?v=cf14c6bbf2af",
  "assets/opm-quesna-clinics.js?v=76303ad5ff02",
  "assets/opm-quran.js?v=c0d43f89ab1d",
  "assets/opm-rewind.js?v=ffb539335c38",
  "assets/opm-startup-01.js?v=f58491257943",
  "assets/opm-startup-02.js?v=71bbfb706664",
  "assets/opm-startup-03.js?v=5bc8c0d681a0",
  "assets/opm-startup-04.js?v=156531547cb7",
  "assets/opm-startup-05.js?v=f3f353906097",
  "assets/opm-startup-06.js?v=cea3cfd94730",
  "assets/opm-survey-detailed.js?v=16f21cfa945d",
  "assets/opm-taqreeri-qr.js?v=59153100471e",
  "assets/opm-target-engine.js?v=d9820af6e7b5",
  "assets/opm-targets.js?v=bb3d6309ff7f",
  "assets/sheetjs-reader.js?v=3d028df93ea5"
];
const OPM_CORE_ASSETS = [
  "assets/opm-daily.css?v=c3f4ee21d76f",
  "assets/opm-daily-model.js?v=2bd921fcd0c2",
  "assets/opm-target-engine.js?v=d9820af6e7b5",
  "assets/opm-rewind.js?v=ffb539335c38",
  "assets/opm-targets.js?v=bb3d6309ff7f",
  "assets/opm-annual-review.js?v=168e89dd084e",
  "assets/opm-daily.js?v=38d0580acf0c",

  "assets/opm-portal.css?v=cf14c6bbf2af",
  "assets/opm-startup-01.js?v=f58491257943",
  "assets/opm-js-bundle-02-v71.js?v=ee8f2f6df36c",
  "assets/opm-startup-02.js?v=71bbfb706664",
  "assets/opm-js-bundle-05-v71.js?v=b5afb3c9f844",
  "assets/opm-startup-03.js?v=5bc8c0d681a0",
  "assets/opm-startup-04.js?v=156531547cb7",
  "assets/opm-startup-05.js?v=f3f353906097",
  "assets/opm-startup-06.js?v=cea3cfd94730",
  "assets/opm-2027-config.js?v=1aad87226e02",
  "assets/opm-2027-rules.js?v=5c9d6d25ad65",
  "assets/opm-nursing-rules.js?v=e0f85e7dc3f8",
  "assets/opm-2027.css?v=8cc1dc363245",
  "assets/opm-2027.js?v=e83fb388e974"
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
    previousCache = (async () => {
      const names = (await caches.keys()).filter(name=>name.startsWith(prefix) && name!==cacheName);
      for (const name of names.reverse()) {
        const candidate = await caches.open(name);
        if (await candidate.match(home)) return candidate;
      }
      return null;
    })().catch(()=>null);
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
    const group = await Promise.allSettled(OPM_CORE_ASSETS.slice(start,start+5).map(async path => {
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
    const failed = group.find(item=>item.status==="rejected");
    if (failed) throw failed.reason;
  }
  // Publish the shell only after the files needed to open it have been saved.
  await cache.put(home,page);
}

self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    try {
      await cacheRelease(cache);
    } catch (error) {
      // Keep the active shell intact. Only discard this revision if it never published its home.
      if (!await cache.match(home)) await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const earlier=(await caches.keys()).filter(name=>name.startsWith(prefix) && name!==cacheName);
    let keptPrevious = false;
    for (const name of earlier.reverse()) {
      const cache = await caches.open(name);
      if (!keptPrevious && await cache.match(home)) keptPrevious = true;
      else await caches.delete(name);
    }
    previousCache = undefined;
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
