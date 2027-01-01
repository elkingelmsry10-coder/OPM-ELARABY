// Public immutable application assets; never serve cached HTML or API data.
const OPM_SHELL_REVISION = "0e1e862414dc77ce";
const OPM_SHELL_BUILD = 1798845692222;
const OPM_STARTUP_ASSETS = [
  "assets/cairo-arabic.woff2?v=748022f50c42",
  "assets/cairo-latin-ext.woff2?v=da6ada83c3a8",
  "assets/cairo-latin.woff2?v=82c13cbd1352",
  "assets/exceljs-browser.js?v=7e49da68588e",
  "assets/opm-2027-config.js?v=1aad87226e02",
  "assets/opm-2027-rules.js?v=ad5d69614948",
  "assets/opm-2027.css?v=8cc1dc363245",
  "assets/opm-2027.js?v=120173ce8947",
  "assets/opm-39e9b8cfb18c.webp?v=39e9b8cfb18c",
  "assets/opm-5ecf1d8a2df9.avif?v=332217e4bb9d",
  "assets/opm-97612e96e519.webp?v=97612e96e519",
  "assets/opm-annual-review.js?v=168e89dd084e",
  "assets/opm-chat.js?v=9f733a22a2de",
  "assets/opm-collector-27.css?v=2a77b007058d",
  "assets/opm-collector-27.js?v=158e94e95c8c",
  "assets/opm-daily-model.js?v=2bd921fcd0c2",
  "assets/opm-daily.css?v=c3f4ee21d76f",
  "assets/opm-daily.js?v=408f73ab3588",
  "assets/opm-journey-charts.css?v=20256b2025ac",
  "assets/opm-journey-charts.js?v=c43ca3b18507",
  "assets/opm-journey-executive.css?v=1e7aa9837559",
  "assets/opm-journey-executive.js?v=22bb64ef5b12",
  "assets/opm-journey-v32.js?v=2b556b4962fa",
  "assets/opm-js-bundle-02-v71.js?v=3ddf43ddb8bd",
  "assets/opm-js-bundle-05-v71.js?v=b5afb3c9f844",
  "assets/opm-lab-sheets.js?v=9310376aa52d",
  "assets/opm-nursing-rules.js?v=e0f85e7dc3f8",
  "assets/opm-portal.css?v=947722fac315",
  "assets/opm-quesna-clinics.js?v=76303ad5ff02",
  "assets/opm-quran.js?v=c0d43f89ab1d",
  "assets/opm-rewind.js?v=ffb539335c38",
  "assets/opm-startup-01.js?v=f58491257943",
  "assets/opm-startup-02.js?v=71bbfb706664",
  "assets/opm-startup-03.js?v=60f5ef08b022",
  "assets/opm-startup-04.js?v=6a17824ba58d",
  "assets/opm-startup-05.js?v=d30cce8a7041",
  "assets/opm-startup-06.js?v=63caa4afff53",
  "assets/opm-survey-detailed.js?v=16f21cfa945d",
  "assets/opm-taqreeri-qr.js?v=59153100471e",
  "assets/opm-target-engine.js?v=d9820af6e7b5",
  "assets/opm-targets.js?v=bb3d6309ff7f",
  "assets/sheetjs-reader.js?v=3d028df93ea5"
];
const root = new URL("./", self.registration.scope);
const home = new URL("index.html", root).href;
const prefix = "opm-static:" + root.pathname + ":";
const cacheName = prefix + OPM_SHELL_REVISION;
const assets = new Set(OPM_STARTUP_ASSETS.map(path => new URL(path, root).href));
const assetDirectory = new URL("assets/", root).pathname;

function isStaticResponse(url, response) {
  if (!response || !response.ok || response.type === "opaque" || response.redirected) return false;
  const type = response.headers.get("Content-Type") || "";
  if (url.pathname.endsWith(".js")) return /javascript|ecmascript/i.test(type);
  if (url.pathname.endsWith(".css")) return type.includes("text/css");
  return !type.includes("text/html");
}
async function matchesRevision(url, response) {
  if (!isStaticResponse(url,response)) return false;
  const expected=url.searchParams.get("v");
  if (!expected || !/^[a-f0-9]{12}$/.test(expected)) return false;
  const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",await response.clone().arrayBuffer()));
  const hash=Array.from(digest,b=>b.toString(16).padStart(2,"0")).join("");
  return hash.startsWith(expected);
}
async function olderAsset(url) {
  const names=(await caches.keys()).filter(n=>n.startsWith(prefix)&&n!==cacheName).reverse();
  for (const name of names) {
    const old=await caches.open(name);
    const hit=await old.match(url.href).catch(()=>null);
    if (await matchesRevision(url,hit)) return hit;
  }
  return null;
}
async function fetchStatic(url,cacheMode) {
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),60000);
  try {
    const response=await fetch(url.href,{credentials:"omit",redirect:"error",cache:cacheMode,signal:controller.signal});
    return await matchesRevision(url,response)?response:null;
  } catch (_) {return null;}
  finally {clearTimeout(timeout);}
}

// Updating the worker cannot be held hostage by a slow asset or a stale HTML
// response. Assets are individually verified and cached only when requested.
self.addEventListener("install",event=>{event.waitUntil(self.skipWaiting());});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    try {
      const earlier=(await caches.keys()).filter(n=>n.startsWith(prefix)&&n!==cacheName).reverse();
      for(let i=0;i<earlier.length;i++) {
        if(i>=2) await caches.delete(earlier[i]);
        else {
          const old=await caches.open(earlier[i]);
          // No cached HTML is allowed to become an old navigation shell.
          await old.delete(home).catch(()=>{});
          await old.delete(root.href).catch(()=>{});
        }
      }
      const current=await caches.open(cacheName);
      await current.delete(home).catch(()=>{});
      await current.delete(root.href).catch(()=>{});
    } catch (_) {}
    await self.clients.claim();
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:false});
    windows.forEach(client=>client.postMessage({type:"OPM_RELEASE_UPDATED",revision:OPM_SHELL_REVISION,build:OPM_SHELL_BUILD}));
  })());
});
async function verifiedPage(response) {
  if (!response || !response.ok || response.type==="opaque" || response.redirected ||
      !(response.headers.get("Content-Type")||"").includes("text/html")) return false;
  const html=await response.clone().text();
  const revision=html.match(/<meta name="opm-shell-revision" content="([a-f0-9]{16})">/i)?.[1];
  const build=Number(html.match(/<meta name="opm-shell-build" content="(\d{13})">/i)?.[1]||0);
  // Accept this exact release or an explicitly newer build, never an earlier
  // cache or legacy page. A newly deployed worker may lag the new HTML briefly.
  return Boolean(revision && (revision===OPM_SHELL_REVISION && build===OPM_SHELL_BUILD || build>OPM_SHELL_BUILD));
}
function unavailablePage() {
  const page='<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OPM | اتصال غير متاح</title><style>body{font-family:Arial,sans-serif;background:#eef6f6;color:#123f45;min-height:100vh;display:grid;place-items:center;margin:0}main{padding:28px;border-radius:16px;background:white;max-width:340px;text-align:center}button{background:#08716f;color:white;border:0;border-radius:9px;padding:12px 28px;cursor:pointer;font-size:16px}</style><main><h2>جارٍ التحقق من النسخة الحالية</h2><p>تعذر فتح النسخة الجديدة من الخادم. لن نعرض نسخة قديمة أو بيانات غير محدثة.</p><button onclick="location.reload()">إعادة المحاولة</button></main><script>addEventListener("online",()=>location.reload(),{once:true});if("serviceWorker" in navigator){navigator.serviceWorker.addEventListener("controllerchange",()=>location.reload(),{once:true});navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{});}</script></html>';
  return new Response(page,{status:503,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}});
}
async function onlinePage(request) {
  async function attempt(url) {
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try {
      const response=await fetch(url,{credentials:"omit",cache:"no-store",redirect:"error",signal:controller.signal});
      return await verifiedPage(response)?response:null;
    } catch (_) {return null;}
    finally {clearTimeout(timer);}
  }
  const current=await attempt(request.url);
  if (current) return current;
  // A stale CDN response is retried under this release's unique URL. Nothing
  // from the shell cache can override the network's current HTML.
  const retry=new URL(request.url);
  retry.searchParams.set("_opm_release",OPM_SHELL_REVISION);
  return await attempt(retry.href)||unavailablePage();
}
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==root.origin||url.searchParams.has("token"))return;
  const nav=event.request.mode==="navigate"&&(url.pathname===root.pathname||url.pathname===new URL(home).pathname);
  const oldAsset=url.pathname.startsWith(assetDirectory)&&/^[\w.-]+\.(?:js|css|woff2|avif|webp)$/.test(url.pathname.slice(assetDirectory.length))&&/^\?v=[a-f0-9]{12}$/.test(url.search)&&!assets.has(url.href);
  if(!nav&&!assets.has(url.href)&&!oldAsset)return;
  event.respondWith((async()=>{
    if(nav)return onlinePage(event.request);
    const cache=await caches.open(cacheName).catch(()=>null);
    if(!oldAsset&&cache){
      const hit=await cache.match(url.href).catch(()=>null);
      if(hit&&isStaticResponse(url,hit))return hit;
    }
    const saved=await olderAsset(url).catch(()=>null);
    if(saved){
      if(!oldAsset&&cache)await cache.put(url.href,saved.clone()).catch(()=>{});
      return saved;
    }
    const response=await fetchStatic(url,"default")||await fetchStatic(url,"reload");
    if(!response)return new Response("Portal asset temporarily unavailable",{status:503,headers:{"Cache-Control":"no-store"}});
    if(!oldAsset&&cache)await cache.put(url.href,response.clone()).catch(()=>{});
    return response;
  })());
});
