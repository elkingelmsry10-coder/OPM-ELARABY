!function(){"use strict";
if(window.__OPM_QURAN_V1__)return;
window.__OPM_QURAN_V1__=!0;

/* ------------------------------------------------------------------
   1. Reciters & Multi-Host Audio Mirrors (Enterprise-Network Resilient)
   ------------------------------------------------------------------ */
const pad3=n=>String(n).padStart(3,"0");
const RECITERS=Object.freeze({
  alafasy:{
    name:"مشاري راشد العفاسي",
    mirrors:[
      {host:"qdc",url:n=>`https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/${n}.mp3`},
      {host:"mirrors.quranicaudio.com",url:n=>`https://mirrors.quranicaudio.com/quran/mishaari_raashid_al_3afaasee/${pad3(n)}.mp3`},
      {host:"cdn.islamic.network",url:n=>`https://cdn.islamic.network/quran/audio-surah/64/ar.alafasy/${n}.mp3`},
      {host:"cdn.islamic.network-128",url:n=>`https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${n}.mp3`},
      {host:"download.quranicaudio.com",url:n=>`https://download.quranicaudio.com/quran/mishaari_raashid_al_3afaasee/${pad3(n)}.mp3`},
      {host:"mp3quran.net",url:n=>`https://server8.mp3quran.net/afs/${pad3(n)}.mp3`}
    ],
    verseMirrors:[
      {host:"audio.qurancdn.com",url:(s,a)=>`https://audio.qurancdn.com/Alafasy/mp3/${pad3(s)}${pad3(a)}.mp3`},
      {host:"everyayah.com",url:(s,a)=>`https://everyayah.com/data/Alafasy_64kbps/${pad3(s)}${pad3(a)}.mp3`},
      {host:"mirrors.everyayah",url:(s,a)=>`https://mirrors.quranicaudio.com/everyayah/Alafasy_64kbps/${pad3(s)}${pad3(a)}.mp3`}
    ]
  },
  basit:{
    name:"عبد الباسط عبد الصمد",
    mirrors:[
      {host:"qdc",url:n=>`https://download.quranicaudio.com/qdc/abdul_baset/murattal/${n}.mp3`},
      {host:"mirrors.quranicaudio.com",url:n=>`https://mirrors.quranicaudio.com/quran/abdul_basit_murattal/${pad3(n)}.mp3`},
      {host:"cdn.islamic.network",url:n=>`https://cdn.islamic.network/quran/audio-surah/64/ar.abdulbasitmurattal/${n}.mp3`},
      {host:"download.quranicaudio.com",url:n=>`https://download.quranicaudio.com/quran/abdul_basit_murattal/${pad3(n)}.mp3`},
      {host:"mp3quran.net",url:n=>`https://server7.mp3quran.net/basit/${pad3(n)}.mp3`}
    ],
    verseMirrors:[
      {host:"audio.qurancdn.com",url:(s,a)=>`https://audio.qurancdn.com/AbdulBaset/Murattal/mp3/${pad3(s)}${pad3(a)}.mp3`},
      {host:"everyayah.com",url:(s,a)=>`https://everyayah.com/data/Abdul_Basit_Murattal_64kbps/${pad3(s)}${pad3(a)}.mp3`},
      {host:"mirrors.everyayah",url:(s,a)=>`https://mirrors.quranicaudio.com/everyayah/Abdul_Basit_Murattal_64kbps/${pad3(s)}${pad3(a)}.mp3`}
    ]
  },
  minshawi:{
    name:"محمد صديق المنشاوي",
    mirrors:[
      {host:"qdc",url:n=>`https://download.quranicaudio.com/qdc/siddiq_minshawi/murattal/${n}.mp3`},
      {host:"mirrors.quranicaudio.com",url:n=>`https://mirrors.quranicaudio.com/quran/muhammad_siddeeq_al-minshaawee/${pad3(n)}.mp3`},
      {host:"cdn.islamic.network",url:n=>`https://cdn.islamic.network/quran/audio-surah/64/ar.minshawi/${n}.mp3`},
      {host:"download.quranicaudio.com",url:n=>`https://download.quranicaudio.com/quran/muhammad_siddeeq_al-minshaawee/${pad3(n)}.mp3`},
      {host:"mp3quran.net",url:n=>`https://server10.mp3quran.net/minsh/${pad3(n)}.mp3`}
    ],
    verseMirrors:[
      {host:"audio.qurancdn.com",url:(s,a)=>`https://audio.qurancdn.com/Minshawi/Murattal/mp3/${pad3(s)}${pad3(a)}.mp3`},
      {host:"everyayah.com",url:(s,a)=>`https://everyayah.com/data/Minshawy_Murattal_128kbps/${pad3(s)}${pad3(a)}.mp3`},
      {host:"mirrors.everyayah",url:(s,a)=>`https://mirrors.quranicaudio.com/everyayah/Minshawy_Murattal_128kbps/${pad3(s)}${pad3(a)}.mp3`}
    ]
  },
  husary:{
    name:"محمود خليل الحصري",
    mirrors:[
      {host:"qdc",url:n=>`https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/${n}.mp3`},
      {host:"mirrors.quranicaudio.com",url:n=>`https://mirrors.quranicaudio.com/quran/mahmood_khaleel_al-husaree/${pad3(n)}.mp3`},
      {host:"cdn.islamic.network",url:n=>`https://cdn.islamic.network/quran/audio-surah/64/ar.husary/${n}.mp3`},
      {host:"download.quranicaudio.com",url:n=>`https://download.quranicaudio.com/quran/mahmood_khaleel_al-husaree/${pad3(n)}.mp3`},
      {host:"mp3quran.net",url:n=>`https://server13.mp3quran.net/husr/${pad3(n)}.mp3`}
    ],
    verseMirrors:[
      {host:"audio.qurancdn.com",url:(s,a)=>`https://audio.qurancdn.com/Husary/mp3/${pad3(s)}${pad3(a)}.mp3`},
      {host:"everyayah.com",url:(s,a)=>`https://everyayah.com/data/Husary_64kbps/${pad3(s)}${pad3(a)}.mp3`},
      {host:"mirrors.everyayah",url:(s,a)=>`https://mirrors.quranicaudio.com/everyayah/Husary_64kbps/${pad3(s)}${pad3(a)}.mp3`}
    ]
  },
  maher:{
    name:"ماهر المعيقلي",
    mirrors:[
      {host:"mirrors.quranicaudio.com",url:n=>`https://mirrors.quranicaudio.com/quran/maher_256/${pad3(n)}.mp3`},
      {host:"cdn.islamic.network",url:n=>`https://cdn.islamic.network/quran/audio-surah/64/ar.mahermuaiqly/${n}.mp3`},
      {host:"download.quranicaudio.com",url:n=>`https://download.quranicaudio.com/quran/maher_256/${pad3(n)}.mp3`},
      {host:"mp3quran.net",url:n=>`https://server12.mp3quran.net/maher/${pad3(n)}.mp3`}
    ],
    verseMirrors:[
      {host:"everyayah.com",url:(s,a)=>`https://everyayah.com/data/MaherAlMuaiqly64kbps/${pad3(s)}${pad3(a)}.mp3`},
      {host:"mirrors.everyayah",url:(s,a)=>`https://mirrors.quranicaudio.com/everyayah/MaherAlMuaiqly64kbps/${pad3(s)}${pad3(a)}.mp3`}
    ]
  },
  sudais:{
    name:"عبد الرحمن السديس",
    mirrors:[
      {host:"qdc",url:n=>`https://download.quranicaudio.com/qdc/abdurrahmaan_as_sudais/murattal/${n}.mp3`},
      {host:"mirrors.quranicaudio.com",url:n=>`https://mirrors.quranicaudio.com/quran/abdurrahmaan_as-sudays/${pad3(n)}.mp3`},
      {host:"cdn.islamic.network",url:n=>`https://cdn.islamic.network/quran/audio-surah/64/ar.abdurrahmaanasudais/${n}.mp3`},
      {host:"download.quranicaudio.com",url:n=>`https://download.quranicaudio.com/quran/abdurrahmaan_as-sudays/${pad3(n)}.mp3`},
      {host:"mp3quran.net",url:n=>`https://server11.mp3quran.net/sds/${pad3(n)}.mp3`}
    ],
    verseMirrors:[
      {host:"audio.qurancdn.com",url:(s,a)=>`https://audio.qurancdn.com/Sudais/mp3/${pad3(s)}${pad3(a)}.mp3`},
      {host:"everyayah.com",url:(s,a)=>`https://everyayah.com/data/Abdurrahmaan_As-Sudais_64kbps/${pad3(s)}${pad3(a)}.mp3`},
      {host:"mirrors.everyayah",url:(s,a)=>`https://mirrors.quranicaudio.com/everyayah/Abdurrahmaan_As-Sudais_64kbps/${pad3(s)}${pad3(a)}.mp3`}
    ]
  },
  yasser:{
    name:"ياسر الدوسري",
    mirrors:[
      {host:"mirrors.quranicaudio.com",url:n=>`https://mirrors.quranicaudio.com/quran/yasser_ad-dussary/${pad3(n)}.mp3`},
      {host:"download.quranicaudio.com",url:n=>`https://download.quranicaudio.com/quran/yasser_ad-dussary/${pad3(n)}.mp3`},
      {host:"mp3quran.net",url:n=>`https://server11.mp3quran.net/yasser/${pad3(n)}.mp3`}
    ],
    verseMirrors:[
      {host:"everyayah.com",url:(s,a)=>`https://everyayah.com/data/Yasser_Ad-Dussary_128kbps/${pad3(s)}${pad3(a)}.mp3`},
      {host:"mirrors.everyayah",url:(s,a)=>`https://mirrors.quranicaudio.com/everyayah/Yasser_Ad-Dussary_128kbps/${pad3(s)}${pad3(a)}.mp3`}
    ]
  }
});

/* ------------------------------------------------------------------
   2. Static Metadata (114 Surahs & 30 Juz Start Surahs)
   ------------------------------------------------------------------ */
const KEY_BM="opm:quran:bookmark:v1";
const KEY_KH="opm:quran:khatmah:v1";
const KEY_PREFS="opm:quran:prefs:v1";
const KEY_LS_SURAH="opm:quran:s:";
const KEY_WIN_TEXT="opm:quran:winText:v2";
const KEY_WIN_AUDIO="opm:quran:winAudio:v2";
const IDB_NAME="opm_quran_cache_v2";
const IDB_STORE="surahs";

const SURAHS=[[1,"الفاتحة",7,1,1],[2,"البقرة",286,0,1],[3,"آل عمران",200,0,3],[4,"النساء",176,0,4],[5,"المائدة",120,0,6],[6,"الأنعام",165,1,7],[7,"الأعراف",206,1,8],[8,"الأنفال",75,0,9],[9,"التوبة",129,0,10],[10,"يونس",109,1,11],[11,"هود",123,1,11],[12,"يوسف",111,1,12],[13,"الرعد",43,0,13],[14,"إبراهيم",52,1,13],[15,"الحجر",99,1,14],[16,"النحل",128,1,14],[17,"الإسراء",111,1,15],[18,"الكهف",110,1,15],[19,"مريم",98,1,16],[20,"طه",135,1,16],[21,"الأنبياء",112,1,17],[22,"الحج",78,0,17],[23,"المؤمنون",118,1,18],[24,"النور",64,0,18],[25,"الفرقان",77,1,18],[26,"الشعراء",227,1,19],[27,"النمل",93,1,19],[28,"القصص",88,1,20],[29,"العنكبوت",69,1,20],[30,"الروم",60,1,21],[31,"لقمان",34,1,21],[32,"السجدة",30,1,21],[33,"الأحزاب",73,0,21],[34,"سبأ",54,1,22],[35,"فاطر",45,1,22],[36,"يس",83,1,22],[37,"الصافات",182,1,23],[38,"ص",88,1,23],[39,"الزمر",75,1,23],[40,"غافر",85,1,24],[41,"فصلت",54,1,24],[42,"الشورى",53,1,25],[43,"الزخرف",89,1,25],[44,"الدخان",59,1,25],[45,"الجاثية",37,1,25],[46,"الأحقاف",35,1,26],[47,"محمد",38,0,26],[48,"الفتح",29,0,26],[49,"الحجرات",18,0,26],[50,"ق",45,1,26],[51,"الذاريات",60,1,26],[52,"الطور",49,1,27],[53,"النجم",62,1,27],[54,"القمر",55,1,27],[55,"الرحمن",78,0,27],[56,"الواقعة",96,1,27],[57,"الحديد",29,0,27],[58,"المجادلة",22,0,28],[59,"الحشر",24,0,28],[60,"الممتحنة",13,0,28],[61,"الصف",14,0,28],[62,"الجمعة",11,0,28],[63,"المنافقون",11,0,28],[64,"التغابن",18,0,28],[65,"الطلاق",12,0,28],[66,"التحريم",12,0,28],[67,"الملك",30,1,29],[68,"القلم",52,1,29],[69,"الحاقة",52,1,29],[70,"المعارج",44,1,29],[71,"نوح",28,1,29],[72,"الجن",28,1,29],[73,"المزمل",20,1,29],[74,"المدثر",56,1,29],[75,"القيامة",40,1,29],[76,"الإنسان",31,0,29],[77,"المرسلات",50,1,29],[78,"النبأ",40,1,30],[79,"النازعات",46,1,30],[80,"عبس",42,1,30],[81,"التكوير",29,1,30],[82,"الانفطار",19,1,30],[83,"المطففين",36,1,30],[84,"الانشقاق",25,1,30],[85,"البروج",22,1,30],[86,"الطارق",17,1,30],[87,"الأعلى",19,1,30],[88,"الغاشية",26,1,30],[89,"الفجر",30,1,30],[90,"البلد",20,1,30],[91,"الشمس",15,1,30],[92,"الليل",21,1,30],[93,"الضحى",11,1,30],[94,"الشرح",8,1,30],[95,"التين",8,1,30],[96,"العلق",19,1,30],[97,"القدر",5,1,30],[98,"البينة",8,0,30],[99,"الزلزلة",8,0,30],[100,"العاديات",11,1,30],[101,"القارعة",11,1,30],[102,"التكاثر",8,1,30],[103,"العصر",3,1,30],[104,"الهمزة",9,1,30],[105,"الفيل",5,1,30],[106,"قريش",4,1,30],[107,"الماعون",7,1,30],[108,"الكوثر",3,1,30],[109,"الكافرون",6,1,30],[110,"النصر",3,0,30],[111,"المسد",5,1,30],[112,"الإخلاص",4,1,30],[113,"الفلق",5,1,30],[114,"الناس",6,1,30]];
const JUZ_START=[1,2,2,3,4,4,5,6,7,8,9,11,12,15,17,18,21,23,25,27,29,33,36,39,41,46,51,58,67,78];
const ICON_SVG='<svg class="opm-qf-ico" viewBox="0 0 36 36" fill="none" aria-hidden="true"><defs><linearGradient id="opmQGold" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#f6d365"/><stop offset="100%" stop-color="#b8860b"/></linearGradient><linearGradient id="opmQGrn" x1="4" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs><path d="M9 30L18 24L27 30" stroke="url(#opmQGold)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path class="q-page-r" d="M18 10C14.2 8.2 9.2 8.2 5.5 9.8V24.5C9.2 22.9 14.2 22.9 18 24.8V10Z" fill="url(#opmQGrn)" stroke="url(#opmQGold)" stroke-width="1.5" stroke-linejoin="round"/><path class="q-page-l" d="M18 10C21.8 8.2 26.8 8.2 30.5 9.8V24.5C26.8 22.9 21.8 22.9 18 24.8V10Z" fill="url(#opmQGrn)" stroke="url(#opmQGold)" stroke-width="1.5" stroke-linejoin="round"/><path class="q-page-r" d="M8.5 13.5H14.5M8.5 16.8H14.5M8.5 20H13.5" stroke="#fde68a" stroke-width="1.15" stroke-linecap="round" opacity=".85"/><path class="q-page-l" d="M21.5 13.5H27.5M21.5 16.8H27.5M22.5 20H27.5" stroke="#fde68a" stroke-width="1.15" stroke-linecap="round" opacity=".85"/><circle class="q-spark" cx="18" cy="5.5" r="1.8" fill="#fde68a"/></svg>';

/* ------------------------------------------------------------------
   3. State & Persistent Offline Cache (IndexedDB + Memory + LS Fallback)
   ------------------------------------------------------------------ */
const memCache=new Map();
let fullQuranMem=null;
let offlineSyncing=!1;
let fetchCtrl=null;
let renderedSurah=null;
let prevFocus=null;
let miniRefs=null;
let lastRenderedSec=-1;
let playToken=0;

const state={
  tab:"read",
  surah:1,
  ayahs:[],
  bm:null,
  khatmah:{doneJuz:[],completed:0,days:30},
  prefs:{
    theme:"dark"===document.documentElement.getAttribute("data-theme")?"dark":"sepia",
    fontSize:28,
    autoNext:!0,
    reciter:"alafasy",
    rate:1
  },
  audio:null,
  audioSurah:null,
  audioReciter:null,
  playing:!1,
  audioStarting:!1,
  audioStatus:"",
  fontLoaded:!1
};

const getReciter=()=>RECITERS[state.prefs.reciter]||RECITERS.alafasy;
const ssGet=k=>{try{return sessionStorage.getItem(k)||""}catch(e){return""}};
const ssSet=(k,v)=>{try{sessionStorage.setItem(k,String(v||""))}catch(e){}};
const normAr=s=>String(s||"").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/\s+/g," ").trim();
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toArDigits=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]);
const fmtTime=sec=>{if(!isFinite(sec)||sec<0)return"00:00";const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),s=Math.floor(sec%60);return(h?h+":":"")+(m<10?"0":"")+m+":"+(s<10?"0":"")+s};

let idbPromise=null;
function openDB(){
  if(idbPromise)return idbPromise;
  idbPromise=new Promise(res=>{
    if(!window.indexedDB)return res(null);
    try{
      const req=indexedDB.open(IDB_NAME,1);
      req.onupgradeneeded=()=>{
        const db=req.result;
        if(!db.objectStoreNames.contains(IDB_STORE))db.createObjectStore(IDB_STORE);
      };
      req.onsuccess=()=>res(req.result);
      req.onerror=()=>res(null);
    }catch(e){res(null)}
  });
  return idbPromise;
}
async function idbGet(key){
  const db=await openDB();
  if(!db)return null;
  return new Promise(res=>{
    try{
      const tx=db.transaction(IDB_STORE,"readonly");
      const r=tx.objectStore(IDB_STORE).get(key);
      r.onsuccess=()=>res(r.result||null);
      r.onerror=()=>res(null);
    }catch(e){res(null)}
  });
}
async function idbSet(key,val){
  const db=await openDB();
  if(!db)return;
  return new Promise(res=>{
    try{
      const tx=db.transaction(IDB_STORE,"readwrite");
      tx.objectStore(IDB_STORE).put(val,key);
      tx.oncomplete=()=>res();
      tx.onerror=()=>res();
    }catch(e){res()}
  });
}
async function idbCountSurahs(){
  const db=await openDB();
  if(!db)return memCache.size;
  return new Promise(res=>{
    try{
      const tx=db.transaction(IDB_STORE,"readonly");
      const r=tx.objectStore(IDB_STORE).getAllKeys();
      r.onsuccess=()=>res((r.result||[]).filter(k=>typeof k==="number"&&k>=1&&k<=114).length);
      r.onerror=()=>res(memCache.size);
    }catch(e){res(memCache.size)}
  });
}

function validAyahs(arr){
  return Array.isArray(arr)&&arr.length>0&&arr.every((v,i)=>v&&v.n===i+1&&typeof v.t==="string"&&v.t.length>0);
}

/* ------------------------------------------------------------------
   4. Safe Fetch with Timeout (Works on ALL browsers & Corporate Proxies)
   ------------------------------------------------------------------ */
async function fetchJSON(url,parentSignal,timeoutMs=8500){
  const ctrl=new AbortController();
  let timedOut=!1;
  const timer=setTimeout(()=>{timedOut=!0;ctrl.abort()},timeoutMs);
  const onParentAbort=()=>ctrl.abort();
  if(parentSignal){
    if(parentSignal.aborted){clearTimeout(timer);throw new DOMException("Aborted","AbortError")}
    parentSignal.addEventListener("abort",onParentAbort,{once:!0});
  }
  try{
    const res=await fetch(url,{
      signal:ctrl.signal,
      referrerPolicy:"no-referrer",
      mode:"cors",
      credentials:"omit"
    });
    if(!res.ok)throw new Error("HTTP "+res.status);
    return await res.json();
  }catch(err){
    if(timedOut)throw new Error("Timeout");
    throw err;
  }finally{
    clearTimeout(timer);
    if(parentSignal)parentSignal.removeEventListener("abort",onParentAbort);
  }
}

/* ------------------------------------------------------------------
   5. Multi-Mirror Quran Text Loader (6 Independent Hosts + Smart Memory)
   ------------------------------------------------------------------ */
const TEXT_MIRRORS=[
  {
    id:"qurancom",
    url:n=>`https://api.quran.com/api/v4/quran/verses/uthmani?chapter_number=${n}`,
    parse:d=>(d?.verses||[]).map((v,i)=>({n:i+1,t:v.text_uthmani||v.text||""}))
  },
  {
    id:"github_risan",
    url:n=>`https://raw.githubusercontent.com/risan/quran-json/main/dist/chapters/${n}.json`,
    parse:d=>(d?.verses||[]).map((v,i)=>({n:i+1,t:v.text||""}))
  },
  {
    id:"github_fawaz",
    url:n=>`https://raw.githubusercontent.com/fawazahmed0/quran-api/1/editions/ara-quranuthmani/${n}.json`,
    parse:d=>(d?.chapter||[]).map((v,i)=>({n:v.verse||i+1,t:v.text||""}))
  },
  {
    id:"unpkg",
    url:n=>`https://unpkg.com/quran-json@3.1.2/dist/chapters/${n}.json`,
    parse:d=>(d?.verses||[]).map((v,i)=>({n:i+1,t:v.text||""}))
  },
  {
    id:"jsdelivr",
    url:n=>`https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/chapters/${n}.json`,
    parse:d=>(d?.verses||[]).map((v,i)=>({n:i+1,t:v.text||""}))
  },
  {
    id:"alquran",
    url:n=>`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`,
    parse:d=>(d?.data?.ayahs||[]).map(v=>({n:v.numberInSurah,t:v.text||""}))
  }
];

function orderedTextMirrors(){
  const win=ssGet(KEY_WIN_TEXT);
  if(!win)return TEXT_MIRRORS;
  const hit=TEXT_MIRRORS.find(m=>m.id===win);
  return hit?[hit,...TEXT_MIRRORS.filter(m=>m.id!==win)]:TEXT_MIRRORS;
}

async function loadSurahText(n,signal){
  if(memCache.has(n))return memCache.get(n);
  // 1) IndexedDB offline cache
  const cached=await idbGet(n);
  if(validAyahs(cached)){memCache.set(n,cached);return cached}
  // 2) Legacy localStorage migration
  try{
    const ls=JSON.parse(localStorage.getItem(KEY_LS_SURAH+n)||"null");
    if(validAyahs(ls)){
      memCache.set(n,ls);
      idbSet(n,ls);
      return ls;
    }
  }catch(e){}
  // 3) Full Quran in memory
  if(fullQuranMem&&validAyahs(fullQuranMem[n])){
    memCache.set(n,fullQuranMem[n]);
    return fullQuranMem[n];
  }
  // 4) Winner-first if known, otherwise hedged parallel race (3 hosts at once) to bypass corporate blackholes instantly
  const list=orderedTextMirrors();
  const winId=ssGet(KEY_WIN_TEXT);
  if(winId){
    const first=list[0];
    try{
      const data=await fetchJSON(first.url(n),signal,6000);
      const ayahs=first.parse(data);
      if(validAyahs(ayahs)){memCache.set(n,ayahs);idbSet(n,ayahs);return ayahs}
    }catch(err){if(signal?.aborted)throw err}
  }
  const rest=winId?list.slice(1):list;
  const raceBatch=async batch=>{
    const batchCtrl=new AbortController();
    const onAbort=()=>batchCtrl.abort();
    if(signal){
      if(signal.aborted)throw new DOMException("Aborted","AbortError");
      signal.addEventListener("abort",onAbort,{once:!0});
    }
    try{
      return await new Promise((resolve,reject)=>{
        let left=batch.length,done=!1;
        batch.forEach(m=>{
          fetchJSON(m.url(n),batchCtrl.signal,6500).then(data=>{
            const ayahs=m.parse(data);
            if(!done&&validAyahs(ayahs)){
              done=!0;batchCtrl.abort();
              ssSet(KEY_WIN_TEXT,m.id);
              memCache.set(n,ayahs);
              idbSet(n,ayahs);
              resolve(ayahs);
            }else if(--left===0&&!done)reject(new Error("batch_empty"));
          }).catch(()=>{if(--left===0&&!done)reject(new Error("batch_fail"))});
        });
      });
    }finally{if(signal)signal.removeEventListener("abort",onAbort)}
  };
  for(let i=0;i<rest.length;i+=3){
    if(signal?.aborted)throw new DOMException("Aborted","AbortError");
    try{return await raceBatch(rest.slice(i,i+3))}catch(err){if(signal?.aborted)throw err}
  }
  throw new Error("تعذّر تحميل السورة من جميع الخوادم — تأكّد من الاتصال أو جرّب «حفظ أوفلاين» عند توفر الإنترنت.");
}

/* ------------------------------------------------------------------
   6. Full Quran Offline Pack (Single Compact JSON -> All 114 Surahs)
   ------------------------------------------------------------------ */
const FULL_QURAN_MIRRORS=[
  {
    id:"github_risan_full",
    url:"https://raw.githubusercontent.com/risan/quran-json/main/dist/quran.json",
    parse:d=>{
      if(!Array.isArray(d)||d.length<114)return null;
      const out={};
      for(const ch of d){
        const num=Number(ch.id);
        if(num>=1&&num<=114&&Array.isArray(ch.verses)){
          out[num]=ch.verses.map((v,i)=>({n:i+1,t:v.text||""}));
        }
      }
      return Object.keys(out).length===114?out:null;
    }
  },
  {
    id:"unpkg_full",
    url:"https://unpkg.com/quran-json@3.1.2/dist/quran.json",
    parse:d=>FULL_QURAN_MIRRORS[0].parse(d)
  },
  {
    id:"jsdelivr_full",
    url:"https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/quran.json",
    parse:d=>FULL_QURAN_MIRRORS[0].parse(d)
  },
  {
    id:"alquran_full",
    url:"https://api.alquran.cloud/v1/quran/quran-uthmani",
    parse:d=>{
      const arr=d?.data?.surahs;
      if(!Array.isArray(arr)||arr.length<114)return null;
      const out={};
      for(const s of arr){
        const num=Number(s.number);
        if(num>=1&&num<=114&&Array.isArray(s.ayahs)){
          out[num]=s.ayahs.map(a=>({n:a.numberInSurah,t:a.text||""}));
        }
      }
      return Object.keys(out).length===114?out:null;
    }
  }
];

async function ensureFullQuranCached(onStatus){
  if(fullQuranMem)return fullQuranMem;
  const cachedAll=await idbGet("full_pack_ready");
  if(cachedAll){
    const db=await openDB();
    if(db){
      const map={};
      let ok=0;
      for(let i=1;i<=114;i++){
        const a=memCache.get(i)||await idbGet(i);
        if(validAyahs(a)){map[i]=a;memCache.set(i,a);ok++}
      }
      if(ok===114){fullQuranMem=map;return map}
    }
  }
  for(const m of FULL_QURAN_MIRRORS){
    try{
      onStatus&&onStatus("جارٍ تحميل المصحف كاملًا للحفظ أوفلاين…");
      const raw=await fetchJSON(m.url,null,22000);
      const parsed=m.parse(raw);
      if(parsed){
        fullQuranMem=parsed;
        const db=await openDB();
        if(db){
          await new Promise(res=>{
            try{
              const tx=db.transaction(IDB_STORE,"readwrite");
              const st=tx.objectStore(IDB_STORE);
              for(let i=1;i<=114;i++){memCache.set(i,parsed[i]);st.put(parsed[i],i)}
              st.put(!0,"full_pack_ready");
              tx.oncomplete=()=>res();
              tx.onerror=()=>res();
            }catch(e){res()}
          });
        }else{
          for(let i=1;i<=114;i++)memCache.set(i,parsed[i]);
        }
        return parsed;
      }
    }catch(e){}
  }
  return null;
}

/* ------------------------------------------------------------------
   7. Persistence & Toast Helpers
   ------------------------------------------------------------------ */
function saveKhatmah(){try{localStorage.setItem(KEY_KH,JSON.stringify(state.khatmah))}catch(e){}updateFabBadge()}
function savePrefs(){try{localStorage.setItem(KEY_PREFS,JSON.stringify(state.prefs))}catch(e){}}
function toast(msg){
  const el=document.getElementById("opmQToast");
  if(!el)return;
  el.textContent=msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t=setTimeout(()=>el.classList.remove("show"),3200);
}
function setAudioStatus(msg){
  state.audioStatus=msg||"";
  const el=document.getElementById("opmQAudioStatus");
  if(el&&el.textContent!==state.audioStatus)el.textContent=state.audioStatus;
}

/* ------------------------------------------------------------------
   8. Rock-Solid Audio Engine (Zero Race Conditions, Stall Recovery,
      Smart Host Memory, Inline + Mini Player Sync, MediaSession)
   ------------------------------------------------------------------ */
const failedAudioHosts=new Set();
function orderedAudioMirrors(reciterKey,surahNum){
  const rec=RECITERS[reciterKey]||RECITERS.alafasy;
  const raw=(rec.mirrors||[]).map(m=>({host:m.host,url:m.url(surahNum)})).filter(m=>m.url);
  const seen=new Set();
  const list=raw.filter(m=>!seen.has(m.url)&&(seen.add(m.url),!0));
  const winHost=ssGet(KEY_WIN_AUDIO);
  list.sort((a,b)=>{
    if(winHost&&a.host===winHost&&b.host!==winHost)return -1;
    if(winHost&&b.host===winHost&&a.host!==winHost)return 1;
    return (failedAudioHosts.has(a.host)?1:0)-(failedAudioHosts.has(b.host)?1:0);
  });
  return list;
}

/* Verse-by-Verse Fallback Engine (tiny ~40KB files per ayah via audio.qurancdn.com / everyayah)
   Automatically activates if a corporate firewall blocks large full-surah MP3 streams! */
function playSurahVerseByVerse(surahNum,recKey,startAyah=1){
  const rec=RECITERS[recKey]||RECITERS.alafasy;
  const vMirrors=rec.verseMirrors||[];
  if(!vMirrors.length)return!1;
  const tok=++playToken;
  const sNum=Math.max(1,Math.min(114,Number(surahNum)||1));
  const totalAyahs=SURAHS[sNum-1]?.[2]||1;
  let curAyah=Math.max(1,Math.min(totalAyahs,Number(startAyah)||1));
  let vmIdx=0,attemptId=0,connectTimer=0;

  const audio=new Audio();
  audio.preload="auto";
  try{audio.referrerPolicy="no-referrer"}catch(e){}
  audio.playbackRate=state.prefs.rate||1;
  const preloader=new Audio();
  preloader.preload="auto";
  try{preloader.referrerPolicy="no-referrer"}catch(e){}

  state.audio=audio;
  state.audioSurah=sNum;
  state.audioReciter=recKey;
  state.audioStarting=!0;
  state.playing=!1;

  const isAlive=()=>tok===playToken&&state.audio===audio;
  const clearT=()=>{if(connectTimer){clearTimeout(connectTimer);connectTimer=0}};

  const loadAyah=(aNum,mIdx)=>{
    if(!isAlive())return;
    clearT();
    if(mIdx>=vMirrors.length){
      stopAudio();
      const msg="تعذّر تشغيل الصوت — يبدو أن شبكة الشركة تحجب جميع خوادم الصوت (القراءة والحفظ أوفلاين يعملان بالكامل).";
      setAudioStatus(msg);
      toast("خوادم الصوت محجوبة على هذه الشبكة — القراءة والبحث يعملان بالكامل");
      return;
    }
    curAyah=aNum;vmIdx=mIdx;
    const myAttempt=++attemptId;
    const url=vMirrors[mIdx].url(sNum,aNum);
    state.audioStarting=!0;
    setAudioStatus(`تشغيل آية بآية (وضع الشبكات المقيدة) · آية ${aNum}/${totalAyahs}`);
    syncUI(!0);
    try{audio.src=url;audio.load()}catch(e){if(isAlive()&&myAttempt===attemptId)loadAyah(aNum,mIdx+1);return}
    // Preload next ayah smoothly
    if(aNum<totalAyahs){try{preloader.src=vMirrors[mIdx].url(sNum,aNum+1)}catch(e){}}
    connectTimer=setTimeout(()=>{
      if(isAlive()&&myAttempt===attemptId&&state.audioStarting&&!state.playing)loadAyah(aNum,mIdx+1);
    },9000);
    const p=audio.play();
    if(p&&typeof p.catch==="function"){
      p.catch(err=>{
        if(!isAlive()||myAttempt!==attemptId||err?.name==="AbortError")return;
        if(err?.name==="NotAllowedError"){clearT();state.audioStarting=!1;state.playing=!1;setAudioStatus("اضغط زر التشغيل للسماح بالصوت");syncUI(!0);return}
        if(!state.playing)loadAyah(aNum,mIdx+1);
      });
    }
  };

  audio.addEventListener("playing",()=>{
    if(!isAlive())return;
    clearT();state.audioStarting=!1;state.playing=!0;
    ssSet(KEY_WIN_AUDIO,"verse:"+vMirrors[vmIdx].host);
    setAudioStatus(`آية ${curAyah} / ${totalAyahs}`);
    updateMediaSession(sNum);
    syncUI(!0);
  });
  audio.addEventListener("pause",()=>{if(isAlive()&&!audio.ended){clearT();state.audioStarting=!1;state.playing=!1;syncUI(!0)}});
  audio.addEventListener("timeupdate",()=>{if(isAlive())syncUI(!1)});
  audio.addEventListener("error",()=>{if(isAlive())loadAyah(curAyah,vmIdx+1)});
  audio.addEventListener("ended",()=>{
    if(!isAlive())return;
    clearT();
    if(curAyah<totalAyahs){loadAyah(curAyah+1,vmIdx);return}
    if(state.prefs.autoNext===!1||sNum===114){stopAudio();return}
    const next=sNum+1;
    const ov=document.getElementById("opmQuranOverlay");
    if(ov&&!ov.hidden&&state.surah===sNum&&state.tab==="read")renderSurah(next);
    playSurah(next);
    toast("تشغيل تلقائي: سورة "+SURAHS[next-1][1]);
  });

  loadAyah(curAyah,0);
  return!0;
}

function updateMediaSession(surahNum){
  if(!("mediaSession"in navigator))return;
  try{
    const s=SURAHS[surahNum-1]||SURAHS[0];
    navigator.mediaSession.metadata=new MediaMetadata({
      title:"سورة "+s[1],
      artist:getReciter().name,
      album:"المصحف الشريف"
    });
    navigator.mediaSession.setActionHandler("play",()=>togglePlayPause());
    navigator.mediaSession.setActionHandler("pause",()=>togglePlayPause());
    navigator.mediaSession.setActionHandler("previoustrack",()=>{if(surahNum>1)playSurah(surahNum-1)});
    navigator.mediaSession.setActionHandler("nexttrack",()=>{if(surahNum<114)playSurah(surahNum+1)});
    navigator.mediaSession.setActionHandler("stop",()=>stopAudio());
  }catch(e){}
}

function stopAudio(){
  playToken++;
  const a=state.audio;
  state.audio=null;
  if(a){
    try{a.pause()}catch(e){}
    try{a.removeAttribute("src");a.load()}catch(e){}
  }
  state.audioSurah=null;
  state.audioReciter=null;
  state.playing=!1;
  state.audioStarting=!1;
  lastRenderedSec=-1;
  setAudioStatus("");
  syncUI(!0);
}

function togglePlayPause(){
  const a=state.audio;
  if(!a)return playSurah(state.surah);
  if(state.audioStarting){stopAudio();return}
  if(a.paused){
    const tok=playToken;
    state.audioStarting=!0;
    setAudioStatus("جارٍ متابعة التلاوة…");
    syncUI(!0);
    const p=a.play();
    if(p&&typeof p.catch==="function"){
      p.catch(err=>{
        if(tok!==playToken||state.audio!==a)return;
        if(err?.name==="AbortError")return;
        state.audioStarting=!1;
        state.playing=!1;
        if(err?.name==="NotAllowedError"){
          setAudioStatus("اضغط زر التشغيل لبدء الصوت");
        }else{
          // Try recovering from current position on another mirror
          const resumeSec=a.currentTime||0;
          playSurah(state.audioSurah||state.surah,resumeSec);
          return;
        }
        syncUI(!0);
      });
    }
  }else{
    a.pause();
  }
}

function playSurah(surahNum,resumeAtSec=0){
  stopAudio();
  const tok=++playToken;
  const sNum=Math.max(1,Math.min(114,Number(surahNum)||1));
  const recKey=state.prefs.reciter;
  if(ssGet(KEY_WIN_AUDIO).startsWith("verse:")&&playSurahVerseByVerse(sNum,recKey,1))return;
  const mirrors=orderedAudioMirrors(recKey,sNum);
  if(!mirrors.length){
    setAudioStatus("لا يوجد مصدر صوت متاح لهذا القارئ.");
    return;
  }

  const audio=new Audio();
  audio.preload="metadata";
  try{audio.referrerPolicy="no-referrer"}catch(e){}
  audio.playbackRate=state.prefs.rate||1;

  state.audio=audio;
  state.audioSurah=sNum;
  state.audioReciter=recKey;
  state.audioStarting=!0;
  state.playing=!1;

  let mirrorIdx=0;
  let attemptId=0;
  let hasEverPlayed=!1;
  let savedTime=Math.max(0,Number(resumeAtSec)||0);
  let connectTimer=0;
  let stallTimer=0;
  let reconnectCount=0;

  const clearTimers=()=>{
    if(connectTimer){clearTimeout(connectTimer);connectTimer=0}
    if(stallTimer){clearTimeout(stallTimer);stallTimer=0}
  };

  const isAlive=()=>tok===playToken&&state.audio===audio;

  const tryMirror=(idx,reason)=>{
    if(!isAlive())return;
    clearTimers();
    if(idx>0&&mirrors[idx-1]&&reason!=="init")failedAudioHosts.add(mirrors[idx-1].host);
    if(idx>=mirrors.length){
      if(playSurahVerseByVerse(sNum,recKey,1))return;
      stopAudio();
      const msg="تعذّر تشغيل الصوت على هذه الشبكة (قد تكون الخوادم الصوتية محجوبة على شبكة الشركة). جرّب قارئاً آخر أو شبكة أخرى.";
      setAudioStatus(msg);
      toast("تعذّر تشغيل التلاوة — قد تكون خوادم الصوت محجوبة على الشبكة");
      return;
    }
    mirrorIdx=idx;
    const myAttempt=++attemptId;
    const cur=mirrors[idx];
    state.audioStarting=!0;
    state.playing=!1;
    setAudioStatus(idx===0
      ? `جارٍ تحميل تلاوة ${getReciter().name}…`
      : `جارٍ تجربة خادم بديل (${idx+1}/${mirrors.length})…`
    );
    syncUI(!0);

    try{
      audio.src=cur.url;
      audio.load();
    }catch(e){
      if(isAlive()&&myAttempt===attemptId)tryMirror(idx+1,"load-throw");
      return;
    }

    // Generous 12s initial connect timeout (extended if metadata/progress arrives)
    connectTimer=setTimeout(()=>{
      if(isAlive()&&myAttempt===attemptId&&state.audioStarting&&!state.playing){
        tryMirror(idx+1,"connect-timeout");
      }
    },9000);

    const p=audio.play();
    if(p&&typeof p.catch==="function"){
      p.catch(err=>{
        if(!isAlive()||myAttempt!==attemptId)return;
        if(err?.name==="AbortError")return; // Normal when switching src/load
        if(err?.name==="NotAllowedError"){
          clearTimers();
          state.audioStarting=!1;
          state.playing=!1;
          setAudioStatus("اضغط زر التشغيل للسماح بالصوت في المتصفح");
          syncUI(!0);
          return;
        }
        // Only advance once per attemptId
        if(!state.playing)tryMirror(idx+1,"play-reject");
      });
    }
  };

  audio.addEventListener("loadedmetadata",()=>{
    if(!isAlive())return;
    // Extend connect timeout since server responded!
    if(connectTimer){
      clearTimeout(connectTimer);
      connectTimer=setTimeout(()=>{
        if(isAlive()&&state.audioStarting&&!state.playing){
          tryMirror(mirrorIdx+1,"buffer-timeout");
        }
      },15000);
    }
    if(savedTime>1&&isFinite(audio.duration)&&savedTime<audio.duration-2){
      try{audio.currentTime=savedTime}catch(e){}
      savedTime=0;
    }
    audio.playbackRate=state.prefs.rate||1;
    syncUI(!0);
  });

  audio.addEventListener("canplay",()=>{
    if(!isAlive())return;
    if(connectTimer){clearTimeout(connectTimer);connectTimer=0}
    if(stallTimer){clearTimeout(stallTimer);stallTimer=0}
  });

  audio.addEventListener("playing",()=>{
    if(!isAlive())return;
    clearTimers();
    hasEverPlayed=!0;
    reconnectCount=0;
    state.audioStarting=!1;
    state.playing=!0;
    if(mirrors[mirrorIdx])ssSet(KEY_WIN_AUDIO,mirrors[mirrorIdx].host);
    setAudioStatus("");
    updateMediaSession(sNum);
    syncUI(!0);
  });

  audio.addEventListener("pause",()=>{
    if(!isAlive())return;
    clearTimers();
    if(!audio.ended){
      state.audioStarting=!1;
      state.playing=!1;
      syncUI(!0);
    }
  });

  audio.addEventListener("waiting",()=>{
    if(!isAlive()||audio.paused)return;
    if(hasEverPlayed){
      setAudioStatus("جارٍ التخزين المؤقت…");
      if(!stallTimer){
        stallTimer=setTimeout(()=>{
          if(!isAlive()||audio.paused||!hasEverPlayed)return;
          savedTime=audio.currentTime||savedTime;
          if(reconnectCount<2){
            reconnectCount++;
            tryMirror((mirrorIdx+1)%mirrors.length,"stall-recover");
          }
        },16000);
      }
    }
  });

  audio.addEventListener("timeupdate",()=>{
    if(!isAlive())return;
    if(stallTimer){clearTimeout(stallTimer);stallTimer=0;if(state.audioStatus)setAudioStatus("")}
    if(audio.currentTime>0)savedTime=audio.currentTime;
    syncUI(!1);
  });

  audio.addEventListener("error",()=>{
    if(!isAlive())return;
    const myAttempt=attemptId;
    clearTimers();
    if(hasEverPlayed&&reconnectCount<2){
      // Mid-surah network hiccup: switch mirror and resume from exact time
      reconnectCount++;
      savedTime=audio.currentTime||savedTime;
      setAudioStatus("انقطع الاتصال مؤقتاً — جارٍ الاستكمال تلقائياً…");
      tryMirror(mirrorIdx+1<mirrors.length?mirrorIdx+1:0,"mid-error");
      return;
    }
    if(myAttempt===attemptId){
      tryMirror(mirrorIdx+1,"media-error");
    }
  });

  audio.addEventListener("ended",()=>{
    if(!isAlive())return;
    clearTimers();
    if(state.prefs.autoNext===!1||sNum===114){stopAudio();return}
    const next=sNum+1;
    const ov=document.getElementById("opmQuranOverlay");
    if(ov&&!ov.hidden&&state.surah===sNum&&state.tab==="read")renderSurah(next);
    playSurah(next);
    toast("تشغيل تلقائي: سورة "+SURAHS[next-1][1]);
  });

  tryMirror(0,"init");
}

function cycleRate(){
  const rates=[1,1.25,1.5,0.75];
  const idx=rates.indexOf(state.prefs.rate||1);
  state.prefs.rate=rates[(idx+1)%rates.length];
  savePrefs();
  if(state.audio)state.audio.playbackRate=state.prefs.rate;
  syncUI(!0);
  toast("سرعة التلاوة: "+state.prefs.rate+"×");
}

function toggleAutoNext(){
  state.prefs.autoNext=!state.prefs.autoNext;
  savePrefs();
  syncUI(!0);
  toast(state.prefs.autoNext?"تم تفعيل التشغيل التلقائي للسورة التالية":"تم إيقاف التشغيل التلقائي");
}

function onReciterChange(ev){
  const val=ev.target.value;
  if(!Object.hasOwn(RECITERS,val)||val===state.prefs.reciter)return;
  const wasActive=state.playing||state.audioStarting;
  state.prefs.reciter=val;
  savePrefs();
  if(wasActive)playSurah(state.surah);
  else syncUI(!0);
}

/* ------------------------------------------------------------------
   9. Unified UI Synchronizer (FAB + Inline Player + Mini Player)
   ------------------------------------------------------------------ */
function ensureMiniPlayer(){
  if(miniRefs&&miniRefs.root&&miniRefs.root.isConnected)return miniRefs;
  let el=document.getElementById("opmQMiniPlayer");
  if(!el){
    el=document.createElement("div");
    el.id="opmQMiniPlayer";
    el.hidden=!0;
    el.setAttribute("role","region");
    el.setAttribute("aria-label","مشغل القرآن الكريم المصغر");
    el.innerHTML='<div class="opm-qm-top"><div class="opm-qm-eq" aria-hidden="true"><i></i><i></i><i></i></div><div class="opm-qm-info"><div class="opm-qm-title" id="opmQmTitle">القرآن الكريم</div><div class="opm-qm-sub" id="opmQmSub">00:00</div></div><div class="opm-qm-btns"><button type="button" class="opm-qm-btn is-play" id="opmQmToggle" title="تشغيل / إيقاف مؤقت" aria-label="تشغيل أو إيقاف مؤقت">⏸</button><button type="button" class="opm-qm-btn is-auto" id="opmQmAuto" title="التشغيل التلقائي للسورة التالية" aria-label="التشغيل التلقائي للسورة التالية">🔁</button><button type="button" class="opm-qm-btn" id="opmQmOpen" title="العودة للمصحف" aria-label="العودة للمصحف">📖</button><button type="button" class="opm-qm-btn is-stop" id="opmQmStop" title="إيقاف وإغلاق التلاوة" aria-label="إيقاف وإغلاق التلاوة">×</button></div></div><div class="opm-qm-prog" id="opmQmProg" title="اضغط للتقديم أو التأخير"><i class="opm-qm-prog-fill" id="opmQmFill"></i></div>';
    document.body.appendChild(el);
    el.querySelector("#opmQmToggle").addEventListener("click",togglePlayPause);
    el.querySelector("#opmQmAuto").addEventListener("click",toggleAutoNext);
    el.querySelector("#opmQmOpen").addEventListener("click",()=>openOverlay(state.audioSurah||state.surah));
    el.querySelector("#opmQmStop").addEventListener("click",stopAudio);
    el.querySelector("#opmQmProg").addEventListener("click",ev=>{
      if(!state.audio||!isFinite(state.audio.duration)||state.audio.duration<=0)return;
      const r=ev.currentTarget.getBoundingClientRect();
      const ratio=Math.max(0,Math.min(1,(r.right-ev.clientX)/r.width));
      state.audio.currentTime=ratio*state.audio.duration;
      syncUI(!0);
    });
  }
  miniRefs={
    root:el,
    title:el.querySelector("#opmQmTitle"),
    sub:el.querySelector("#opmQmSub"),
    toggle:el.querySelector("#opmQmToggle"),
    auto:el.querySelector("#opmQmAuto"),
    fill:el.querySelector("#opmQmFill")
  };
  return miniRefs;
}

function syncUI(force){
  const ov=document.getElementById("opmQuranOverlay");
  const isOpen=!!(ov&&!ov.hidden);
  document.body.classList.toggle("opm-quran-open",isOpen);

  if(!force&&state.audio){
    const sec=Math.floor(state.audio.currentTime||0);
    if(sec===lastRenderedSec)return;
    lastRenderedSec=sec;
  }

  const fab=document.getElementById("opmQuranFab");
  if(fab)fab.classList.toggle("is-audio-playing",!!(state.audio&&state.playing));

  const sameSurah=!!(state.audio&&state.audioSurah===state.surah);
  const playBtn=document.getElementById("opmQPlayBtn");
  if(playBtn){
    playBtn.textContent=sameSurah&&state.audioStarting
      ?"✕ إلغاء التحميل"
      :sameSurah&&state.playing
        ?"⏸ إيقاف مؤقت"
        :(sameSurah?"▶ متابعة ":"▶ استماع بصوت ")+getReciter().name;
  }

  setAudioStatus(state.audioStatus);

  const autoBtn=document.getElementById("opmQAutoNextBtn");
  if(autoBtn){
    const on=state.prefs.autoNext!==!1;
    autoBtn.classList.toggle("pri",on);
    autoBtn.setAttribute("aria-pressed",String(on));
    autoBtn.textContent=on?"🔁 تلقائي: مفعل":"🔁 تلقائي: متوقف";
  }

  // Inline Seek & Speed Strip inside the Surah banner
  const strip=document.getElementById("opmQInlinePlayer");
  if(strip){
    const showStrip=!!state.audio;
    strip.hidden=!showStrip;
    if(showStrip){
      const cur=state.audio.currentTime||0;
      const dur=state.audio.duration||0;
      const pct=dur>0?Math.max(0,Math.min(1,cur/dur)):0;
      const sInfo=SURAHS[(state.audioSurah||1)-1]||SURAHS[0];
      const lbl=strip.querySelector("#opmQInLabel");
      const timeEl=strip.querySelector("#opmQInTime");
      const fill=strip.querySelector("#opmQInFill");
      const rateBtn=strip.querySelector("#opmQRateBtn");
      if(lbl)lbl.textContent="سورة "+sInfo[1];
      if(timeEl)timeEl.textContent=fmtTime(cur)+(dur?" / "+fmtTime(dur):"");
      if(fill)fill.style.transform="scaleX("+pct.toFixed(4)+")";
      if(rateBtn)rateBtn.textContent=(state.prefs.rate||1)+"×";
    }
  }

  // Floating Mini-Player when overlay is closed
  if(state.audio){
    const mp=ensureMiniPlayer();
    mp.root.hidden=isOpen;
    mp.root.classList.toggle("is-playing",!!state.playing);
    const sInfo=SURAHS[(state.audioSurah||1)-1]||SURAHS[0];
    if(mp.title)mp.title.textContent="سورة "+sInfo[1];
    const cur=state.audio.currentTime||0;
    const dur=state.audio.duration||0;
    if(mp.sub)mp.sub.textContent=getReciter().name+" · "+fmtTime(cur)+(dur?" / "+fmtTime(dur):"");
    if(mp.toggle)mp.toggle.textContent=state.audioStarting?"×":state.playing?"⏸":"▶";
    if(mp.auto){
      const on=state.prefs.autoNext!==!1;
      mp.auto.classList.toggle("is-on",on);
      mp.auto.title=on?"التشغيل التلقائي للسورة التالية: مفعل":"التشغيل التلقائي للسورة التالية: متوقف";
    }
    if(mp.fill){
      const pct=dur>0?Math.max(0,Math.min(1,cur/dur)):0;
      mp.fill.style.transform="scaleX("+pct.toFixed(4)+")";
    }
  }else if(miniRefs&&miniRefs.root){
    miniRefs.root.hidden=!0;
    miniRefs.root.classList.remove("is-playing");
  }
}

/* ------------------------------------------------------------------
   10. Sidebar, Badge, Tabs & Surah Renderer
   ------------------------------------------------------------------ */
function updateFabBadge(){
  const b=document.getElementById("opmQuranFabBadge");
  if(!b)return;
  const pct=Math.round((state.khatmah.doneJuz.length/30)*100);
  if(pct>0)b.textContent="الختمة "+pct+"%";
  else if(state.bm&&state.bm.surah){
    const s=SURAHS[state.bm.surah-1];
    b.textContent=s?s[1]+" "+state.bm.ayah:"المصحف";
  }else b.textContent="114 سورة";
}

function renderSurahList(query){
  const listEl=document.getElementById("opmQSurahList");
  if(!listEl)return;
  const q=normAr(query||"");
  const filtered=SURAHS.filter(s=>!q||normAr(s[1]).includes(q)||String(s[0])===q);
  listEl.innerHTML=filtered.map(s=>
    '<button type="button" class="q-surah-item'+(s[0]===state.surah&&state.tab==="read"?" on":"")+'" data-q-surah="'+s[0]+'"><span class="q-snum">'+s[0]+'</span><span class="q-smeta"><b>سورة '+s[1]+'</b><small>'+(s[3]?"مكية":"مدنية")+" · "+s[2]+" آية · جزء "+s[4]+"</small></span></button>"
  ).join("");
}

function updateBookmarkJump(){
  const btn=document.getElementById("opmQBmJump");
  if(!btn)return;
  if(state.bm&&state.bm.surah){
    const s=SURAHS[state.bm.surah-1];
    btn.innerHTML="<div><b>🔖 متابعة من حيث توقفت</b><small>سورة "+(s?s[1]:state.bm.surah)+" — آية "+state.bm.ayah+"</small></div><span>←</span>";
    btn.hidden=!1;
  }else btn.hidden=!0;
}

function updateActiveTabUI(){
  const ov=document.getElementById("opmQuranOverlay");
  if(ov)ov.querySelectorAll(".q-tab").forEach(el=>el.classList.toggle("on",el.getAttribute("data-q-tab")===state.tab));
}

async function renderSurah(num,jumpAyah){
  state.surah=Math.max(1,Math.min(114,Number(num)||1));
  state.tab="read";
  updateActiveTabUI();
  renderSurahList(document.getElementById("opmQSideSearch")?.value||"");
  const ov=document.getElementById("opmQuranOverlay");
  if(ov)ov.classList.remove("side-open");
  const stage=document.getElementById("opmQStage");
  if(!stage)return;

  const targetNum=state.surah;
  if(!jumpAyah&&renderedSurah===targetNum&&stage.querySelector("#opmQReciter"))return;

  fetchCtrl?.abort();
  const ctrl=new AbortController();
  fetchCtrl=ctrl;
  renderedSurah=null;

  const info=SURAHS[targetNum-1];
  stage.innerHTML='<div class="q-pane"><div class="q-surah-banner"><h3>سورة '+info[1]+'</h3><p>جارٍ تحميل الآيات الكريمة…</p></div></div>';

  try{
    const ayahs=await loadSurahText(targetNum,ctrl.signal);
    if(ctrl.signal.aborted||state.surah!==targetNum||state.tab!=="read")return;
    renderedSurah=targetNum;
    state.ayahs=ayahs;

    const showBasmalah=targetNum!==1&&targetNum!==9;
    const htmlAyahs=ayahs.map((a,idx)=>{
      let txt=a.t;
      if(showBasmalah&&idx===0&&txt.indexOf("بِسْمِ")===0&&txt.length>42){
        txt=txt.replace(/^بِسْمِ\s+[^\s]+\s+[^\s]+\s+[^\s]+\s*/,"");
      }
      const isBm=!!(state.bm&&state.bm.surah===targetNum&&state.bm.ayah===a.n);
      return '<span class="q-ayah'+(isBm?" is-bm":"")+'" data-q-ayah="'+a.n+'" role="button" tabindex="0" aria-pressed="'+isBm+'" title="حفظ علامة الوقف هنا">'+esc(txt)+'<span class="q-ayah-num">﴿'+toArDigits(a.n)+'﴾</span></span> ';
    }).join("");

    stage.innerHTML=
      '<div class="q-pane">'+
        '<div class="q-surah-banner">'+
          '<h3>سورة '+info[1]+'</h3>'+
          '<p>'+(info[3]?"مكية":"مدنية")+' · '+info[2]+' آية · الجزء '+info[4]+' · اضغط على أي آية لحفظ علامة الوقف</p>'+
          '<div class="q-audio-bar">'+
            '<button type="button" class="q-btn pri" id="opmQPlayBtn">▶ استماع للسورة</button>'+
            '<button type="button" class="q-btn" id="opmQAutoNextBtn" aria-pressed="true" title="تشغيل السورة التالية تلقائياً عند الانتهاء">🔁 تلقائي: مفعل</button>'+
            '<button type="button" class="q-btn" id="opmQMarkJuz">✓ تعليم الجزء '+info[4]+' كمكتمل</button>'+
            '<label class="q-reciter" for="opmQReciter">القارئ <select id="opmQReciter">'+
              Object.entries(RECITERS).map(([k,r])=>'<option value="'+k+'"'+(state.prefs.reciter===k?" selected":"")+'>'+r.name+'</option>').join("")+
            '</select></label>'+
            '<div id="opmQAudioStatus" class="q-audio-status" role="status"></div>'+
          '</div>'+
          '<div class="q-inline-player" id="opmQInlinePlayer" hidden>'+
            '<span class="q-in-label" id="opmQInLabel"></span>'+
            '<button type="button" class="q-in-btn" id="opmQBack10" title="ترجيع 10 ثوانٍ">↺ 10</button>'+
            '<div class="q-in-prog" id="opmQInProg" title="اضغط للتقديم أو التأخير"><i class="q-in-fill" id="opmQInFill"></i></div>'+
            '<button type="button" class="q-in-btn" id="opmQFwd10" title="تقديم 10 ثوانٍ">10 ↻</button>'+
            '<span class="q-in-time" id="opmQInTime">00:00</span>'+
            '<button type="button" class="q-in-btn" id="opmQRateBtn" title="سرعة التلاوة">1×</button>'+
            '<button type="button" class="q-in-btn is-stop" id="opmQInStop" title="إيقاف التلاوة">■</button>'+
          '</div>'+
        '</div>'+
        (showBasmalah?'<div class="q-bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>':"")+
        '<div class="q-ayahs" style="--q-font-size:'+state.prefs.fontSize+'px">'+htmlAyahs+'</div>'+
        '<div class="q-nav-foot">'+
          '<button type="button" class="q-btn" id="opmQPrevS"'+(targetNum<=1?" disabled":"")+'>→ السورة السابقة</button>'+
          '<button type="button" class="q-btn pri" id="opmQNextS"'+(targetNum>=114?" disabled":"")+'>السورة التالية ←</button>'+
        '</div>'+
      '</div>';

    stage.querySelector("#opmQPrevS")?.addEventListener("click",()=>{if(state.surah>1)renderSurah(state.surah-1)});
    stage.querySelector("#opmQNextS")?.addEventListener("click",()=>{if(state.surah<114)renderSurah(state.surah+1)});
    stage.querySelector("#opmQMarkJuz")?.addEventListener("click",()=>{
      const j=info[4];
      if(!state.khatmah.doneJuz.includes(j)){
        state.khatmah.doneJuz.push(j);saveKhatmah();
        toast("تم تعليم الجزء "+j+" كمكتمل في الختمة ✓");
      }else toast("الجزء "+j+" مسجّل بالفعل كمكتمل");
    });
    stage.querySelector("#opmQAutoNextBtn")?.addEventListener("click",toggleAutoNext);
    stage.querySelector("#opmQReciter")?.addEventListener("change",onReciterChange);
    stage.querySelector("#opmQPlayBtn")?.addEventListener("click",()=>{
      if(state.audio&&state.audioSurah===state.surah)togglePlayPause();
      else playSurah(state.surah);
    });
    stage.querySelector("#opmQInStop")?.addEventListener("click",stopAudio);
    stage.querySelector("#opmQRateBtn")?.addEventListener("click",cycleRate);
    stage.querySelector("#opmQBack10")?.addEventListener("click",()=>{
      if(state.audio)state.audio.currentTime=Math.max(0,(state.audio.currentTime||0)-10),syncUI(!0);
    });
    stage.querySelector("#opmQFwd10")?.addEventListener("click",()=>{
      if(state.audio&&isFinite(state.audio.duration))state.audio.currentTime=Math.min(state.audio.duration,(state.audio.currentTime||0)+10),syncUI(!0);
    });
    stage.querySelector("#opmQInProg")?.addEventListener("click",ev=>{
      if(!state.audio||!isFinite(state.audio.duration)||state.audio.duration<=0)return;
      const r=ev.currentTarget.getBoundingClientRect();
      const ratio=Math.max(0,Math.min(1,(r.right-ev.clientX)/r.width));
      state.audio.currentTime=ratio*state.audio.duration;
      syncUI(!0);
    });

    syncUI(!0);

    if(jumpAyah){
      const el=stage.querySelector('[data-q-ayah="'+jumpAyah+'"]');
      if(el)setTimeout(()=>el.scrollIntoView({behavior:"smooth",block:"center"}),80);
    }else stage.scrollTop=0;
  }catch(err){
    if(ctrl.signal.aborted||state.surah!==targetNum||state.tab!=="read")return;
    stage.innerHTML='<div class="q-pane"><div class="q-surah-banner"><h3>سورة '+info[1]+'</h3><p>'+esc(err?.message||"تعذر تحميل السورة. تأكّد من الاتصال ثم اضغط إعادة المحاولة.")+'</p><div class="q-audio-bar"><button id="opmQRetry" type="button" class="q-btn pri">إعادة المحاولة</button></div></div></div>';
    stage.querySelector("#opmQRetry")?.addEventListener("click",()=>renderSurah(targetNum,jumpAyah));
  }
}

/* ------------------------------------------------------------------
   11. Khatmah Tab (with working "فتح الجزء للقراءة")
   ------------------------------------------------------------------ */
function renderKhatmah(){
  const stage=document.getElementById("opmQStage");
  if(!stage)return;
  const doneCnt=state.khatmah.doneJuz.length;
  const pct=Math.round((doneCnt/30)*100);
  const days=Math.max(1,Number(state.khatmah.days)||30);
  const remPages=Math.max(0,Math.round(((30-doneCnt)/30)*604));
  const dailyPages=Math.max(1,Math.ceil(remPages/days));
  const perPrayer=(dailyPages/5).toFixed(1);

  stage.innerHTML=
    '<div class="q-pane">'+
      '<div class="q-khatmah-grid">'+
        '<div class="q-k-card"><small>الأجزاء المكتملة</small><strong>'+doneCnt+' / 30</strong></div>'+
        '<div class="q-k-card"><small>نسبة إنجاز الختمة</small><strong>'+pct+'%</strong></div>'+
        '<div class="q-k-card"><small>ختمات مكتملة</small><strong>'+(state.khatmah.completed||0)+'</strong></div>'+
      '</div>'+
      '<div class="q-prog-track"><div class="q-prog-fill" style="width:'+pct+'%"></div></div>'+
      '<div class="q-wird-box"><b>حاسبة الورد اليومي للختمة</b>'+
        '<div class="q-wird-pills">'+
          [7,15,30,60].map(d=>'<button type="button" class="q-btn'+(days===d?" pri":"")+'" data-q-days="'+d+'">ختمة في '+d+' يوم</button>').join("")+
          (doneCnt===30?'<button type="button" class="q-btn pri" id="opmQFinishKh">🎉 تسجيل إتمام الختمة وبدء جديدة</button>':"")+
        '</div>'+
        '<div class="q-wird-result">المتبقي لإتمام الختمة: <b>'+remPages+' صفحة</b> · وردك اليومي المطلوب: <b>'+dailyPages+' صفحة يومياً</b> (بمعدل <b>'+perPrayer+' صفحة</b> بعد كل صلاة).</div>'+
      '</div>'+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>متابعة الأجزاء الـ 30 (اضغط لتعليم الجزء كمكتمل — أو اضغط «قراءة» لفتحه)</b></div>'+
      '<div class="q-juz-grid">'+
        Array.from({length:30},(_,i)=>{
          const j=i+1,isDone=state.khatmah.doneJuz.includes(j),sStart=JUZ_START[i],sInfo=SURAHS[sStart-1];
          return '<div class="q-juz-card'+(isDone?" done":"")+'"><button type="button" class="q-juz-btn'+(isDone?" done":"")+'" data-q-juz="'+j+'"><span>الجزء '+j+(isDone?" ✓":"")+'</span><small>'+(sInfo?sInfo[1]:"")+'</small></button><button type="button" class="q-juz-read" data-q-juz-open="'+sStart+'" title="فتح سورة '+(sInfo?sInfo[1]:"")+'">قراءة</button></div>';
        }).join("")+
      '</div>'+
      '<div class="q-dua-box"><b>دعاء ختم القرآن الكريم</b><p>اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً، اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نُسِّيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ، وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ.</p></div>'+
    '</div>';

  stage.querySelectorAll("[data-q-days]").forEach(btn=>{
    btn.onclick=()=>{state.khatmah.days=Number(btn.getAttribute("data-q-days"))||30;saveKhatmah();renderKhatmah()};
  });
  stage.querySelectorAll("[data-q-juz]").forEach(btn=>{
    btn.onclick=()=>{
      const j=Number(btn.getAttribute("data-q-juz"));
      const idx=state.khatmah.doneJuz.indexOf(j);
      if(idx>=0)state.khatmah.doneJuz.splice(idx,1);else state.khatmah.doneJuz.push(j);
      saveKhatmah();renderKhatmah();
    };
  });
  stage.querySelectorAll("[data-q-juz-open]").forEach(btn=>{
    btn.onclick=()=>renderSurah(Number(btn.getAttribute("data-q-juz-open")));
  });
  stage.querySelector("#opmQFinishKh")?.addEventListener("click",()=>{
    state.khatmah.completed=(state.khatmah.completed||0)+1;
    state.khatmah.doneJuz=[];
    saveKhatmah();
    toast("تقبّل الله منك! تم تسجيل الختمة رقم "+state.khatmah.completed+" ✓");
    renderKhatmah();
  });
}

/* ------------------------------------------------------------------
   12. Corporate-Proof Global Search (Offline Local + 3 API Fallbacks)
   ------------------------------------------------------------------ */
function localSearchFull(pack,rawQuery){
  const q=normAr(rawQuery);
  if(!q)return{count:0,matches:[]};
  const matches=[];
  let total=0;
  for(let s=1;s<=114;s++){
    const ayahs=pack[s];
    if(!ayahs)continue;
    const sName="سورة "+SURAHS[s-1][1];
    for(const a of ayahs){
      if(normAr(a.t).includes(q)){
        total++;
        if(matches.length<50)matches.push({surahNum:s,surahName:sName,ayahNum:a.n,text:a.t});
      }
    }
  }
  return{count:total,matches};
}

function renderSearch(){
  const stage=document.getElementById("opmQStage");
  if(!stage)return;
  stage.innerHTML='<div class="q-pane q-search-panel"><div class="q-search-box"><input type="search" id="opmQGlobalIn" class="q-search-in" placeholder="ابحث عن أي كلمة أو آية في القرآن الكريم بالكامل (مثلاً: الصبر، الرحمن، الكرسي)..."><button type="button" id="opmQGlobalGo" class="q-btn pri">بحث</button></div><div id="opmQSearchOut"><div class="q-surah-banner"><p>اكتب كلمة أو جزءاً من آية للبحث الفوري في جميع سور القرآن الكريم (6,236 آية) — يعمل حتى على الشبكات المقيدة وأوفلاين.</p></div></div></div>';
  const input=stage.querySelector("#opmQGlobalIn");
  const out=stage.querySelector("#opmQSearchOut");
  let seq=0;

  async function doSearch(){
    const mySeq=++seq;
    const q=(input.value||"").trim();
    if(q.length<2){toast("اكتب حرفين على الأقل للبحث");return}
    out.innerHTML='<div class="q-surah-banner"><p>جارٍ البحث في آيات القرآن الكريم…</p></div>';

    const showResults=(total,list)=>{
      if(mySeq!==seq||!out.isConnected)return;
      if(!list.length){
        out.innerHTML='<div class="q-surah-banner"><p>لم يتم العثور على آيات مطابقة لـ «'+esc(q)+'».</p></div>';
        return;
      }
      out.innerHTML='<p style="font-size:12.5px;color:var(--q-muted);margin:0 4px 8px">تم العثور على '+total+' نتيجة (عرض أول '+list.length+'):</p>'+
        list.map(m=>'<button type="button" class="q-res-item" data-q-jump-s="'+m.surahNum+'" data-q-jump-a="'+m.ayahNum+'"><div class="q-res-meta">'+esc(m.surahName)+' · آية '+m.ayahNum+'</div><div class="q-res-txt">'+esc(m.text)+'</div></button>').join("");
    };

    // 1) Instant local search if full Quran is already cached
    if(fullQuranMem){
      const r=localSearchFull(fullQuranMem,q);
      return showResults(r.count,r.matches);
    }

    // 2) Try Quran.com v4 search API (enterprise-friendly)
    try{
      const d=await fetchJSON("https://api.quran.com/api/v4/search?q="+encodeURIComponent(q)+"&language=ar&size=40",null,7000);
      const res=d?.search?.results;
      if(Array.isArray(res)){
        const list=res.slice(0,40).map(item=>{
          const [sN,aN]=String(item.verse_key||"1:1").split(":").map(Number);
          return{surahNum:sN||1,surahName:"سورة "+(SURAHS[(sN||1)-1]?.[1]||sN),ayahNum:aN||1,text:String(item.text||"").replace(/<[^>]+>/g,"")};
        });
        return showResults(d.search.total_results||list.length,list);
      }
    }catch(e){}

    // 3) Try AlQuran Cloud search API
    try{
      const d=await fetchJSON("https://api.alquran.cloud/v1/search/"+encodeURIComponent(q)+"/all/quran-simple-clean",null,7000);
      if(d?.data&&Array.isArray(d.data.matches)){
        const list=d.data.matches.slice(0,40).map(m=>({
          surahNum:m.surah.number,surahName:m.surah.name,ayahNum:m.numberInSurah,text:m.text
        }));
        return showResults(d.data.count||list.length,list);
      }
    }catch(e){}

    // 4) Fallback: Download compact full Quran JSON (GitHub/Unpkg/jsDelivr) & search locally
    try{
      const pack=await ensureFullQuranCached(msg=>{
        if(mySeq===seq&&out.isConnected)out.innerHTML='<div class="q-surah-banner"><p>'+esc(msg)+'</p></div>';
      });
      if(pack){
        const r=localSearchFull(pack,q);
        return showResults(r.count,r.matches);
      }
    }catch(e){}

    if(mySeq===seq&&out.isConnected){
      out.innerHTML='<div class="q-surah-banner"><p>تعذر البحث الشامل — تأكد من الاتصال أو اضغط «حفظ أوفلاين» من الشريط العلوي عند توفر الإنترنت.</p></div>';
    }
  }

  stage.querySelector("#opmQGlobalGo").onclick=doSearch;
  input.addEventListener("keydown",ev=>{if(ev.key==="Enter")doSearch()});
  input.focus();
}

/* ------------------------------------------------------------------
   13. Overlay Creation, Offline Save Button & Open/Close Lifecycle
   ------------------------------------------------------------------ */
function closeOverlay(){
  const ov=document.getElementById("opmQuranOverlay");
  if(!ov||ov.hidden)return;
  ov.hidden=!0;
  syncUI(!0);
  if(prevFocus?.isConnected&&prevFocus.getClientRects().length)prevFocus.focus();
  else document.getElementById("opmQuranFab")?.focus();
  prevFocus=null;
}

async function updateOfflineBtn(){
  const btn=document.getElementById("opmQOfflineBtn");
  if(!btn)return;
  const cnt=await idbCountSurahs();
  if(cnt>=114){
    btn.textContent="✓ محفوظ أوفلاين";
    btn.classList.add("is-saved");
    btn.title="المصحف كاملًا (114 سورة) محفوظ على جهازك ويعمل بدون إنترنت";
  }else if(offlineSyncing){
    btn.textContent="⏳ جارٍ الحفظ…";
  }else{
    btn.textContent="⬇ حفظ أوفلاين";
    btn.classList.remove("is-saved");
    btn.title="حفظ المصحف كاملًا (114 سورة) على جهازك للعمل بدون إنترنت أو على شبكات الشركات";
  }
}

function openOverlay(surahArg){
  // Non-blocking Amiri font load (never stalls on corporate networks)
  if(!state.fontLoaded){
    state.fontLoaded=!0;
    const lk=document.createElement("link");
    lk.rel="stylesheet";
    lk.media="print";
    lk.onload=function(){this.media="all"};
    lk.href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap";
    document.head.appendChild(lk);
  }

  let ov=document.getElementById("opmQuranOverlay");
  if(!ov||ov.hidden)prevFocus=document.activeElement;

  if(!ov){
    ov=document.createElement("div");
    ov.id="opmQuranOverlay";
    ov.setAttribute("role","dialog");
    ov.setAttribute("aria-modal","true");
    ov.setAttribute("aria-label","المصحف الشريف ومتابعة الختمة");
    ov.setAttribute("data-qtheme",state.prefs.theme||"sepia");
    ov.innerHTML=
      '<header class="q-head">'+
        '<div class="q-brand"><button type="button" class="q-btn q-mob-surah-btn" id="opmQMobSide">☰ السور</button>'+ICON_SVG+'<div><h2>المصحف الشريف</h2><small>القرآن الكريم كاملًا · متابعة الختمة والوقف</small></div></div>'+
        '<div class="q-tabs"><button type="button" class="q-tab on" data-q-tab="read">📖 القراءة</button><button type="button" class="q-tab" data-q-tab="khatmah">🌙 الختمة</button><button type="button" class="q-tab" data-q-tab="search">🔍 بحث شامل</button></div>'+
        '<div class="q-tools">'+
          '<button type="button" class="q-btn" id="opmQOfflineBtn" title="حفظ المصحف كاملًا على جهازك للعمل بدون إنترنت">⬇ حفظ أوفلاين</button>'+
          '<button type="button" class="q-btn" id="opmQFontMinus" title="تصغير الخط">A−</button>'+
          '<button type="button" class="q-btn" id="opmQFontPlus" title="تكبير الخط">A+</button>'+
          '<button type="button" class="q-btn" id="opmQThemeBtn" title="تبديل وضع القراءة">◐ ورقي</button>'+
          '<button type="button" class="q-btn close" id="opmQClose" aria-label="إغلاق">✕</button>'+
        '</div>'+
      '</header>'+
      '<div class="q-body">'+
        '<aside class="q-side"><div class="q-side-top"><button type="button" class="q-bm-jump" id="opmQBmJump" hidden></button><input type="search" class="q-search-in" id="opmQSideSearch" placeholder="ابحث عن سورة (114 سورة)..."></div><div class="q-surah-list" id="opmQSurahList"></div></aside>'+
        '<main class="q-stage" id="opmQStage"></main>'+
      '</div>'+
      '<div class="q-toast" id="opmQToast" role="status"></div>';

    document.body.appendChild(ov);

    ov.querySelector("#opmQClose").onclick=closeOverlay;
    ov.querySelector("#opmQMobSide").onclick=()=>ov.classList.toggle("side-open");
    ov.querySelector("#opmQSideSearch").oninput=ev=>renderSurahList(ev.target.value);
    ov.querySelector("#opmQBmJump").onclick=()=>{if(state.bm&&state.bm.surah)renderSurah(state.bm.surah,state.bm.ayah)};
    ov.querySelector("#opmQFontPlus").onclick=()=>{
      state.prefs.fontSize=Math.min(42,(state.prefs.fontSize||26)+2);savePrefs();
      const el=ov.querySelector(".q-ayahs");if(el)el.style.setProperty("--q-font-size",state.prefs.fontSize+"px");
    };
    ov.querySelector("#opmQFontMinus").onclick=()=>{
      state.prefs.fontSize=Math.max(18,(state.prefs.fontSize||26)-2);savePrefs();
      const el=ov.querySelector(".q-ayahs");if(el)el.style.setProperty("--q-font-size",state.prefs.fontSize+"px");
    };

    ov.querySelector("#opmQOfflineBtn").onclick=async()=>{
      if(offlineSyncing)return;
      const cnt=await idbCountSurahs();
      if(cnt>=114){toast("المصحف كاملًا (114 سورة) محفوظ بالفعل ويعمل أوفلاين ✓");return}
      offlineSyncing=!0;
      updateOfflineBtn();
      const pack=await ensureFullQuranCached();
      offlineSyncing=!1;
      await updateOfflineBtn();
      if(pack)toast("تم حفظ المصحف كاملًا (114 سورة) — يعمل الآن بدون إنترنت ✓");
      else toast("تعذّر التحميل الآن — جرّب عند توفر اتصال إنترنت");
    };

    const themeBtn=ov.querySelector("#opmQThemeBtn");
    const themes=[["sepia","◐ ورقي"],["dark","☾ ليلي"],["light","☀ نهاري"]];
    const applyTheme=()=>{
      const cur=themes.find(x=>x[0]===state.prefs.theme)||themes[0];
      ov.setAttribute("data-qtheme",cur[0]);
      themeBtn.textContent=cur[1];
    };
    applyTheme();
    themeBtn.onclick=()=>{
      const idx=themes.findIndex(x=>x[0]===state.prefs.theme);
      state.prefs.theme=themes[(idx+1)%themes.length][0];
      savePrefs();applyTheme();
    };

    ov.querySelectorAll(".q-tab").forEach(btn=>{
      btn.onclick=()=>{
        state.tab=btn.getAttribute("data-q-tab");
        if(state.tab!=="read")fetchCtrl?.abort();
        updateActiveTabUI();
        if(state.tab==="read")renderSurah(state.surah);
        else if(state.tab==="khatmah")renderKhatmah();
        else if(state.tab==="search")renderSearch();
      };
    });

    ov.querySelector("#opmQSurahList").addEventListener("click",ev=>{
      const b=ev.target.closest("[data-q-surah]");
      if(b)renderSurah(Number(b.getAttribute("data-q-surah")));
    });

    ov.querySelector("#opmQStage").addEventListener("click",ev=>{
      const ay=ev.target.closest("[data-q-ayah]");
      if(ay){
        const n=Number(ay.getAttribute("data-q-ayah"));
        state.bm={surah:state.surah,ayah:n,at:Date.now()};
        try{localStorage.setItem(KEY_BM,JSON.stringify(state.bm))}catch(e){}
        updateFabBadge();
        ov.querySelectorAll(".q-ayah.is-bm").forEach(x=>{x.classList.remove("is-bm");x.setAttribute("aria-pressed","false")});
        ay.classList.add("is-bm");
        ay.setAttribute("aria-pressed","true");
        updateBookmarkJump();
        const s=SURAHS[state.surah-1];
        toast("تم حفظ علامة الوقف: سورة "+(s?s[1]:state.surah)+" — آية "+n+" 🔖");
        return;
      }
      const jmp=ev.target.closest("[data-q-jump-s]");
      if(jmp)renderSurah(Number(jmp.getAttribute("data-q-jump-s")),Number(jmp.getAttribute("data-q-jump-a")));
    });

    ov.addEventListener("keydown",ev=>{
      if(ev.key==="Escape"){ev.stopPropagation();closeOverlay()}
    });
  }

  ov.hidden=!1;
  ov.querySelector("#opmQClose").focus();
  syncUI(!0);
  updateBookmarkJump();
  updateOfflineBtn();

  // Fix: ignore MouseEvent / PointerEvent passed when called from click listener
  const explicitSurah=typeof surahArg==="number"&&surahArg>=1&&surahArg<=114?surahArg:null;
  const targetSurah=explicitSurah||state.audioSurah||(state.bm?state.bm.surah:state.surah);
  const targetAyah=!explicitSurah&&!state.audioSurah&&state.bm?state.bm.ayah:null;
  renderSurah(targetSurah,targetAyah);
}

/* ------------------------------------------------------------------
   14. Sidebar Mount & Bootstrap
   ------------------------------------------------------------------ */
function mountFab(){
  const host=document.querySelector("#uiSidebar .ui-sidebar-bottom");
  if(!host)return!1;
  let btn=document.getElementById("opmQuranFab");
  if(!btn){
    btn=document.createElement("button");
    btn.type="button";
    btn.id="opmQuranFab";
    btn.title="المصحف الشريف والختمة";
    btn.setAttribute("aria-label","فتح وضع المصحف الشريف والختمة");
    btn.innerHTML=ICON_SVG+'<span>المصحف</span><span class="opm-qf-badge" id="opmQuranFabBadge">114 سورة</span>';
    btn.addEventListener("click",()=>openOverlay());
  }
  if(btn.parentNode!==host){
    const ref=host.querySelector("#opmAdhkarFab")||host.querySelector("#opmSalawat");
    if(ref)host.insertBefore(btn,ref);else host.appendChild(btn);
  }
  updateFabBadge();
  return!0;
}

function init(){
  try{state.bm=JSON.parse(localStorage.getItem(KEY_BM)||"null")}catch(e){state.bm=null}
  try{const kh=JSON.parse(localStorage.getItem(KEY_KH)||"null");if(kh&&Array.isArray(kh.doneJuz))state.khatmah=kh}catch(e){}
  try{
    const pr=JSON.parse(localStorage.getItem(KEY_PREFS)||"null");
    if(pr&&typeof pr==="object")state.prefs={...state.prefs,...pr};
    if(!Object.hasOwn(RECITERS,state.prefs.reciter))state.prefs.reciter="alafasy";
    if(!["sepia","dark","light"].includes(state.prefs.theme))state.prefs.theme="sepia";
    state.prefs.fontSize=Math.max(18,Math.min(42,Number(state.prefs.fontSize)||28));
    if(![0.75,1,1.25,1.5].includes(Number(state.prefs.rate)))state.prefs.rate=1;
  }catch(e){}
  if(state.bm&&state.bm.surah)state.surah=state.bm.surah;

  document.addEventListener("elAuthStateChanged",ev=>{
    if(ev.detail?.locked||document.documentElement.classList.contains("el-auth-locked")){
      fetchCtrl?.abort();
      const ov=document.getElementById("opmQuranOverlay");
      if(ov)ov.hidden=!0;
      stopAudio();
    }else setTimeout(mountFab,60);
  });

  if(!mountFab()){
    const mo=new MutationObserver(()=>{if(mountFab())mo.disconnect()});
    mo.observe(document.body,{childList:!0,subtree:!0});
  }
}

window.OPM_QURAN={
  open:openOverlay,
  isPlaying:()=>!!(state.audio&&state.playing&&!state.audio.paused),
  isOpen:()=>{const ov=document.getElementById("opmQuranOverlay");return!!(ov&&!ov.hidden)},
  stop:stopAudio
};

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:!0});
else init();
}();
