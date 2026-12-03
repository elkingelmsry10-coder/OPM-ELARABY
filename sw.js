// Public application shell only. API replies, sheet data and session state never enter this cache.
const OPM_SHELL_REVISION = "75b05fdcaa5f630f";
const OPM_STARTUP_ASSETS = ["assets/cairo-arabic.woff2?v=748022f50c42","assets/cairo-latin-ext.woff2?v=da6ada83c3a8","assets/cairo-latin.woff2?v=82c13cbd1352","assets/exceljs-browser.js?v=7e49da68588e","assets/opm-39e9b8cfb18c.webp?v=39e9b8cfb18c","assets/opm-5ecf1d8a2df9.avif?v=5ecf1d8a2df9","assets/opm-97612e96e519.webp?v=97612e96e519","assets/opm-chat.js?v=aa637be53f58","assets/opm-checkup-v53-c77968f50884.js?v=380468bdf840","assets/opm-clinical-followup-v20.js?v=16226f52980b","assets/opm-journey-charts.css?v=20256b2025ac","assets/opm-journey-charts.js?v=c43ca3b18507","assets/opm-journey-executive.css?v=91cf7f0af234","assets/opm-journey-executive.js?v=4b5f91c94f44","assets/opm-journey-v32.js?v=a703adf0beaf","assets/opm-js-bundle-01-v71.js?v=e79417833f63","assets/opm-js-bundle-02-v71.js?v=fe131182c590","assets/opm-js-bundle-03-v71.js?v=052d059b1287","assets/opm-js-bundle-04-v71.js?v=299b1e033e6e","assets/opm-js-bundle-05-v71.js?v=b5afb3c9f844","assets/opm-js-bundle-06-v71.js?v=adc07af756ab","assets/opm-js-bundle-07-v71.js?v=8f91babd7d17","assets/opm-js-bundle-08-v71.js?v=905e282a5308","assets/opm-js-bundle-09-v71.js?v=72fc2cc1b158","assets/opm-js-bundle-10-v71.js?v=15a65eee4e01","assets/opm-js-bundle-11-v71.js?v=a1a14cd05107","assets/opm-js-bundle-12-v71.js?v=49cd7e63eb01","assets/opm-js-bundle-13-v71.js?v=e111b23bdca3","assets/opm-js-bundle-14-v71.js?v=131463f5d299","assets/opm-js-bundle-15-v71.js?v=24d31c03f3b1","assets/opm-js-bundle-16-v71.js?v=18e086671a77","assets/opm-js-bundle-17-v71.js?v=4e7f4da18a17","assets/opm-js-bundle-19-v71.js?v=f3b1fd75491a","assets/opm-lab-reader.js?v=2fb7538629d0","assets/opm-lab-sheets.js?v=0cf7a79c5f83","assets/opm-oncology-reference.js?v=add314f23786","assets/opm-portal.css?v=401f3a2141dd","assets/opm-quesna-clinics.js?v=c6e7384b5368","assets/opm-quran.js?v=e17c36eab391","assets/opm-survey-detailed.js?v=62260fc0c124","assets/opm-team-attendance.js?v=d29d1c8a221b","assets/opm-team-data.js?v=df95b9e9a38e","assets/opm-team-work.css?v=31a33cde404a","assets/opm-team-work.js?v=6ccca303334a","assets/opm-v52-opm-excel-date-types-v72-a0fa7d311be9.js?v=121b0560eb4f","assets/opm-v52-opm-other-sites-popover-v180-a2feb1a965f6.js?v=c773b17d7d3f","assets/opm-v52-opm-v156-initial-data-guard-39d2c986bb82.js?v=a1ad1a749ef2","assets/opm-v52-prepaint-state-sync-125fb00f6489.js?v=125fb00f6489","assets/opm-v52-radical-navigation-performance-core-20260914-78d8a727e212.js?v=1ce8e7998690","assets/opm-workspace-loader.js?v=b73b5f92816d","assets/sheetjs-reader.js?v=c9506197caf8"];
const root = new URL("./", self.registration.scope);
const home = new URL("index.html", root).href;
const prefix = "opm-static:" + root.pathname + ":";
const cacheName = prefix + OPM_SHELL_REVISION;
const assets = new Set(OPM_STARTUP_ASSETS.map(path=>new URL(path,root).href));

self.addEventListener("install", event=>{
  event.waitUntil((async()=>{
    const cache = await caches.open(cacheName);
    const response = await fetch(home,{cache:"reload",credentials:"omit"});
    if(!response.ok || !response.headers.get("Content-Type")?.includes("text/html"))throw Error("Offline shell unavailable");
    await cache.put(home,response);
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(name=>name.startsWith(prefix)&&name!==cacheName).map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});
async function loadPage(cache) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const response = await fetch(home, {cache:"no-cache", signal:controller.signal});
    if (response.ok && response.headers.get("Content-Type")?.includes("text/html")) {
      await cache.put(home, response.clone()).catch(() => {});
      return response;
    }
    return (await cache.match(home)) || response;
  } catch (error) {
    const saved = await cache.match(home);
    if (saved) return saved;
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function isStaticResponse(url, response) {
  if (!response.ok || response.type === "opaque") return false;
  const type = response.headers.get("Content-Type") || "";
  if (url.pathname.endsWith(".js")) return /javascript|ecmascript/i.test(type);
  if (url.pathname.endsWith(".css")) return type.includes("text/css");
  return !type.includes("text/html");
}

self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==root.origin || url.searchParams.has("token"))return;
  const navigation=event.request.mode==="navigate"&&(url.pathname===root.pathname||url.pathname===new URL(home).pathname)&&!url.search;
  if(!navigation&&!assets.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    if (navigation) return loadPage(cache);
    const hit=await cache.match(url.href);
    if(hit && isStaticResponse(url, hit))return hit;
    const res=await fetch(event.request,{cache:"no-cache"});
    if(isStaticResponse(url, res))await cache.put(url.href,res.clone()).catch(() => {});
    return res;
  })());
});
