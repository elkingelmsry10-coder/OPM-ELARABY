(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const panel = $("dailyRegionalOperationsPanel"),
    model = window.OPMDailyModel;
  if (!panel || !model) return;
  const root = document.createElement("section");
  root.id = "opmDailyReview";
  root.dir = "rtl";
  root.hidden = true;
  root.setAttribute("aria-label", "المستهدف والتنفيذ");
  panel.querySelector(".regional-controls").after(root);
  const reading=document.createElement("div");
  reading.id="opmDailySourceStatus";
  reading.hidden=true;
  reading.setAttribute("role","status");
  root.before(reading);
  const sourceTimes=new WeakMap();
  let clinicRead=null,clinicReadAt=0,clinicPacket=null,clinicError="";
  window.__opmExecutiveClinicSource=()=>session()&&session()===token?clinicPacket:null;
  function clinicFresh(source){
    return !!(source?.periodic?.ready&&source.periodic.byUser&&!source.cached&&!source.error&&!source.loading);
  }
  async function fetchClinic(force=false){
    if(!token||clinicRead||!active()||navigator.onLine===false)return;
    const annual=window.__CHECKUP_EXECUTION_STATE__;
    const readAt=sourceTimes.get(annual)||Date.parse(annual?.checkedAt||annual?.updatedAt||"")||0;
    if(!force&&((!clinicPacket&&clinicFresh(annual)&&readAt>0&&Date.now()-readAt<300000)||Date.now()-clinicReadAt<(clinicError?60000:300000)))return;
    if(typeof window.__opmReadGviz!=="function")return;
    const ctrl=clinicRead=new AbortController(), sid=token;
    clinicReadAt=Date.now();queue();
    try{
      const query="select A,B,C,D where A is not null";
      const url="https://docs.google.com/spreadsheets/d/1zUal4mM2_m9HKDkku0Efk_zKNbIK5QI65xHt2a3xHP8/gviz/tq?gid=1247029273&headers=1&tq="+encodeURIComponent(query);
      const reply=await window.__opmReadGviz(url,{priority:4,fresh:true,timeout:65000,signal:ctrl.signal});
      if(clinicRead!==ctrl||sid!==session())return;
      const table=reply?.table,gw=reply?.gw||{};
      const labels=table?.cols?.map(x=>String(x?.label||"").trim().toLowerCase());
      if(reply?.status!=="ok"||!Array.isArray(table?.rows)||labels?.join("|")!=="person id|date perf.|health s. protocol|changed by"||
        gw.stale||gw.pendingSourceCheck||gw.refreshing||gw.fresh===false||!gw.hash||
        Number(gw.rows)!==table.rows.length||(!table.rows.length&&!gw.confirmedEmpty))throw Error("لم تتأكد قراءة مصدر الحجوزات");
      if(clinicPacket?.hash===gw.hash&&clinicPacket.rows===table.rows.length){
        clinicPacket.readAt=Date.now();clinicError="";return;
      }
      const bookings=new Map(),bySap=new Map(),badClinicDates=new Set(),dateCounts=new Map(),bookingDateCounts=new Map(),bookingProtocolDates=new Map();
      const add=(map,d,id)=>{if(!map.has(d))map.set(d,new Set());map.get(d).add(id);};
      let tick=performance.now(),j=0;
      for(const row of table.rows){
        if(++j%128===0&&performance.now()-tick>7){
          await pauseTurn();if(clinicRead!==ctrl||sid!==session())return;
          tick=performance.now();
        }
        const c=row.c||[], text=i=>String(c[i]?.v??"").trim();
        const sap=window.__opmNormalizeId(text(0)), raw=String(c[1]?.f||"");
        const d=window.__opmDate?.parse(/^\d{4}-\d{2}-\d{2}$/.test(raw)?raw:text(1),"dmy");
        const prot=text(2).toLowerCase().replace(/[\u2010-\u2015\u2212]/g,"-").replace(/\s*-\s*/g,"-");
        const kind=prot==="general-per"?"periodic":prot==="consul-gen"||prot==="genconsul"||prot==="gen-consul"?"repeat":"other";
        const user=text(3);
        if(!sap||!d||!d.startsWith("2026-")){window.OPMBookings?.invalidDate(badClinicDates,user,kind);continue;}
        if(kind==="other")continue;
        window.OPMBookings.record(bookings,sap,d,kind,user);
        add(bookingDateCounts,d,"s:"+sap);
        if(!bookingProtocolDates.has(d))bookingProtocolDates.set(d,{periodic:new Set(),repeat:new Set(),other:new Set()});
        bookingProtocolDates.get(d)[kind].add("s:"+sap);
        if(kind==="periodic"){
          const r=bySap.get(sap)||{done:true,date:"",dates:new Set(),raw:"General-Per"};
          r.dates.add(d);if(d>r.date)r.date=d;bySap.set(sap,r);add(dateCounts,d,sap);
        }
      }
      clinicPacket={ready:true,byUser:true,bookings,bySap,badClinicDates,dateCounts,bookingDateCounts,bookingProtocolDates,rows:table.rows.length,doneUnique:bySap.size,readAt:Date.now(),hash:gw.hash};
      clinicError="";
      window.renderDailyRegionalData?.();
    }catch(err){if(!ctrl.signal.aborted)clinicError=String(err?.message||"تعذر تحديث الحجوزات");}
    finally{if(clinicRead===ctrl){clinicRead=null;queue();}}
  }
  document.addEventListener("checkupSourcesUpdated",ev=>{
    const data=ev.detail;
    if(data?.loaded&&!data.cached&&!data.error)sourceTimes.set(data,Date.now());
  });
  function readStatus(enabled){
    const selected=$("dailyOpRegion").value||"all";
    const start=$("dailyOpDateFrom").value||"2026-01-01";
    const end=$("dailyOpDateTo").value||(today()>"2026-12-31"?"2026-12-31":today());
    const switching=enabled&&!!current&&(current.from!==start||current.to!==end||
      current.scope!==selected||current.town!==(window.__singleTown?.()?window.__banhaQalyoubSubFilter:""));
    const wait=enabled&&(!current||switching);
    if(switching)root.setAttribute("inert","");
    else root.removeAttribute("inert");
    const annual=window.__CHECKUP_EXECUTION_STATE__;
    const activeRead=enabled&&!!clinicRead,at=clinicPacket?.readAt||sourceTimes.get(annual);
    const status=wait?"جارٍ تجهيز البيانات للفترة المختارة…":enabled&&buildJob?"جارٍ تحديث البيانات… تظهر آخر قراءة مؤكدة":"";
    const info=buildFailed?"تعذّر تجهيز البيانات. "+(current?"تظهر آخر قراءة مؤكدة. ":"")+"أعد التحديث.":status;
    if(reading.textContent!==info)reading.textContent=info;
    reading.hidden=!info;
    if(wait)bar.querySelector("[data-refresh]").disabled=true;
  }
  for(const id of ["dailyOpRegion","dailyOpDateFrom","dailyOpDateTo"])
    $(id).addEventListener("change",()=>{if(current&&visible()&&session()){closeProof();readStatus(true);} queue();});
  panel.addEventListener("click",ev=>{
    if(!ev.target.closest("[data-daily-preset]")||!current||!visible()||!session())return;
    closeProof();
    readStatus(true);
  });
  panel.addEventListener("click",ev=>{if(ev.target.closest("[data-daily-preset]"))queue();});
  const e = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const n = (v) => (v == null ? "—" : v.toLocaleString("en-US"));
  const fmt = (d) => (d ? d.split("-").reverse().join("/") : "—");
  const short = (d) => d.slice(5).split("-").reverse().join("/");
  const calendar=new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit"});
  const today=()=>calendar.format(new Date());
  const cols = [
    "استبيانات",
    "FIT",
    "PSA",
    "P1",
    "P2",
    "الدوري المسجل",
    "التردد",
    "حجز المبادرة",
  ];
  const { labels, fields } = model;
  const paths = {
    survey: "M9 4H5v17h14V4h-4M9 3h6v4H9zM9 12h6m-6 4h4",
    fit: "M12 3C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-12ZM9 15q0 2 2 3",
    psa: "M8 3h8m-6 0v7L5 19q-1 2 2 2h10q3 0 2-2l-5-9V3M8 14h8",
    periodic: "M4 5h16v16H4zM8 3v5m8-5v5M4 11h16m-11 5 2 2 4-4",
    repeat: "M3 12h4l3-8 4 16 3-8h4",
    initiative: "M12 21 4 13C-2 6 6 0 12 7 18 0 26 6 20 13zM9 12h6m-3-3v6",
    refresh: "M20 10a8 8 0 1 0-2 7M20 4v6h-6",
    chart: "M3 19h18M6 15v-4m6 4V4m6 11V8",
    list: "M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1",
    team: "M3 21v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 4a4 4 0 0 1 0 7m1 4a5 5 0 0 1 3 5",
    ok: "M5 12l5 5L20 6",
    less: "M6 6l12 12M18 7v11H7",
    more: "M6 18 18 6M18 17V6H7",
    date: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16",
    back: "M15 5l-7 7 7 7",
    forward: "M9 5l7 7-7 7",
    mark: "M3 12h4l3-8 4 16 3-8h4",
  };
  const icon = (k) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
  const bar = document.createElement("div");
  bar.id = "opmReportNav";
  bar.hidden = true;
  bar.innerHTML = `<div class="dr-modes" role="group" aria-label="تقارير المناطق">
    <button data-mode="overview" type="button" aria-controls="opmExecDashV1">${icon("chart")} مؤشرات المناطق</button>
    <button data-mode="compare" type="button" aria-controls="opmDailyReview">${icon("team")} المستهدف والتنفيذ</button>
    </div><div class="dr-actions"><small role="status"></small>
    <button type="button" data-jump>${icon("list")}الأفراد</button>
    <button type="button" data-refresh title="تحديث التسجيلات" aria-label="تحديث التسجيلات">${icon("refresh")}<span>تحديث</span></button></div>`;
  panel.querySelector(".regional-controls").prepend(bar);
  const globalControls=document.querySelector("#dashboardMain .nova-context");
 if(globalControls){
   const disclosure=document.createElement("button");
   disclosure.type="button";disclosure.dataset.sourcesToggle="";
   disclosure.setAttribute("aria-expanded","false");
   disclosure.innerHTML=icon("list")+"المصادر";
   disclosure.title="إظهار حالة تحديثات الموقع وفلاتر الصفحة";
   disclosure.addEventListener("click",()=>{
     disclosure.setAttribute("aria-expanded",String(disclosure.getAttribute("aria-expanded")!=="true"));
   });
   bar.querySelector(".dr-actions").prepend(disclosure);
 }
 let issueKind = "all",
    userMetric = false;
  let token = "",
    request = null,
    lastRead = 0,
    team = {},
    network = {},
    extract = null,
    lastProblem = "",
    errors = [],
    mode = "compare",
    metric = "survey",
    day = "",
    person = "",
    report = null,
    current = null;
  let layout = "cards",
    gapPage = 0;
  let renderFrame = 0,
    painted = null,
    dataKey = null;
  let buildJob=null;
  const modelCache=[];
  const sameKey=(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]);
  let firstDefer=false;
  const session = () =>
    document.documentElement.dataset.elAuthRole === "admin" &&
    !document.documentElement.classList.contains("el-auth-locked") &&
    window.__opmAuthToken?.()
      ? String(window.__opmAuthSid?.() || window.__opmAuthToken())
      : "";
  const active = () =>
    document.body.dataset.activeTab === "regionalDaily" &&
    document.body.dataset.checkupsOpen !== "1" &&
    document.body.dataset.activeInitiative !== "chronic";
  const visible = () => !root.hidden && mode === "compare";
  window.__opmComparing = (scope) =>
    mode === "compare" && !!session() && (scope === "all" || model.areas.includes(scope));
  const T = window.OPMTargets;
  const historyState = T.create({ session, today, changed: queue, esc: e, n, fmt });
  window.opmClinicPending=()=>active() && (window.__opmExecutive?.pending ||
      visible() && !!(historyState.busy||request||buildJob||root.hasAttribute("inert")));
  const kinds = {
    target: "المستهدف الكلي",
    attendance: "مستهدف الحضور",
    actual: "المنفّذ",
    logged: "تسجيل التمريض",
    diff: "الفرق",
    ours: "تسجيلنا",
    labDiff: "الفرق مع المعمل",
  };

  const sumKnown=(a,b)=>a==null||b==null?null:a+b;
  const dayMemo=new WeakMap();
  function dayData(c,date){
    let cache=dayMemo.get(c);
    if(!cache||cache.archive!==c.archive||cache.revision!==historyState.revision){cache={archive:c.archive,revision:historyState.revision,days:new Map()};dayMemo.set(c,cache);}
    if(cache.days.has(date))return cache.days.get(date);
    const d=T.getDay(c,date),sumField=f=>sumKnown(d.fit[f],d.psa[f]);
    d.samples={actual:sumField("actual"),logged:sumField("logged"),ours:sumField("ours"),estimated:d.fit.estimated+d.psa.estimated};
    d.samples.diff=d.samples.actual==null||d.samples.logged==null?null:d.samples.actual-d.samples.logged;
    d.samples.labDiff=d.samples.ours==null||d.samples.actual==null?null:d.samples.ours-d.samples.actual;
    const v=c.visitTotal([...c.days.get(date).values()]);
    d.clinicTotal={actual:v&&!v.partial?v.count:null,logged:sumKnown(d.periodic.logged,d.repeat.logged)};
    d.clinicTotal.diff=d.clinicTotal.actual==null||d.clinicTotal.logged==null?null:d.clinicTotal.actual-d.clinicTotal.logged;
    cache.days.set(date,d);return d;
  }
  const serviceLabel=k=>({samples:"إجمالي العينات FIT / PSA",clinicTotal:"إجمالي كشف العيادة"}[k]||T.serviceNames[k]);
  function samplePeriod(c,group){
    const actual=sumKnown(c.total(group,"fit","actual"),c.total(group,"psa","actual"));
    const logged=sumKnown(c.total(group,"fit","counts"),c.total(group,"psa","counts"));
    const ours=c.ready.ours?group.reduce((n,r)=>n+r.actual.fit+r.actual.psa,0):null;
    return {actual,logged,ours,diff:actual==null||logged==null?null:actual-logged,labDiff:ours==null||actual==null?null:ours-actual};
  }
  function clinicPeriod(c,group){
    const v=c.visitTotal(group),actual=v&&!v.partial?v.count:null;
    const logged=sumKnown(c.total(group,"periodic","counts"),c.total(group,"repeat","counts"));
    return {actual,logged,diff:actual==null||logged==null?null:actual-logged,visits:v};
  }
  function titleOf(k, f) {
    if (f === "attendance" && k !== "periodic") return "حضور أولوية أولى";
    if (f === "actual")
      return ["psa", "fit","samples"].includes(k) ? "تسجيل المعمل المطابق لتسجيلنا" : k === "survey" ? "المنفّذ" : "حجز SAP";
    return kinds[f];
  }
  function targetExplanation(c, date, k, f) {
    if(!c.days.has(date))return [serviceLabel(k)+" · "+titleOf(k,f),"<section><p>لا توجد قراءة لهذا اليوم.</p></section>"];
    const data = dayData(c, date),
      r = data[k],
      lab = k === "fit" || k === "psa";
    const rows = r.records || [];
    const heading = serviceLabel(k) + " · " + titleOf(k, f);
    if(k==="samples"||k==="clinicTotal"){
      const keys=k==="samples"?["fit","psa"]:["periodic","repeat"];
      const explain=k==="samples"?"إجمالي العينات = استلام FIT + سحب PSA، لا يشمل تسليم الكب.":"إجمالي تسجيل الفريق = G + H + J. الحجز الفعلي = الأشخاص المختلفون في يوم الأداء؛ التكرار لا يضاعف العدد.";
      if(k==="samples"&&(f==="diff"||f==="labDiff")){
        const left=f==="diff"?"actual":"ours",right=f==="diff"?"logged":"actual";
        const label=f==="diff"?"تسجيل المعمل المطابق لتسجيلنا − تسجيل التمريض":"تسجيلنا − تسجيل المعمل المطابق لتسجيلنا";
        return [heading,`<section><h3>${label}<b>${n(r[f])}</b></h3><p>${n(r[left])} − ${n(r[right])} = ${n(r[f])}</p><p>${explain}</p></section>${keys.map(key=>targetExplanation(c,date,key,left)[1]+targetExplanation(c,date,key,right)[1]).join("")}`];
      }
      return [heading,`<section><h3>${heading}<b>${n(r[f])}</b></h3><p>${explain}</p>${r[f]==null?"<p>المصدران غير مكتملين؛ لا يُحسب الإجمالي الناقص.</p>":""}</section>${keys.map(key=>targetExplanation(c,date,key,f)[1]).join("")}`];
    }
    let source = "",
      rule = "",
      extra = "";
    const attendance = f === "attendance";
    if (attendance || f === "target") {
      rule = attendance
        ? k === "periodic"
          ? "العاملون المستحقون للدوري بموقع عمل المنطقة ممن ثبت حضورهم في ذلك اليوم، حتى لو كانت البصمة بموقع آخر."
          : "المستحقون للتحليل الذين بصموا في المنطقة، حتى لو كان موقع العمل مختلفًا. يُحسب الشخص مرة واحدة حسب آخر بصمة صالحة."
        : k === "survey"
          ? "عدد الأفراد المتبقي لهم استبيان في قائمة ذلك اليوم."
          : k === "periodic"
            ? "العاملون في مرجعية المنطقة الذين لم يكتمل لهم General-Per عند الرصد. التردد لا يغلق استحقاق الدوري."
            : k === "lab"
              ? "عدد الأشخاص المطلوب لهم FIT أو PSA. الشخص المطلوب له التحليلان محسوب مرة واحدة."
              : "عدد المستحقين لهذا التحليل بما فيهم من يلزمه التحليلان.";
      source = rows.some((x) => x[8] === "estimated")
        ? "القائمة الحالية وتواريخ التنفيذ"
        : "سجل المستهدفات اليومية";
      if (attendance)
        rule += " دخول P10 من 06:30:00 حتى 10:00:00 فقط بتوقيت القاهرة. لا تُحتسب البصمات اللاحقة.";

      if (!rows.length)
        extra = "لا يوجد رصيد موثّق لهذا اليوم. رصيد اليوم الحالي لا يصلح لإعادة بناء الماضي.";
      else {
        extra = rows
          .map((row) => {
            const v = row[attendance ? 5 : 3],
              tm = row[attendance ? 6 : 4];
            return [
              { BNHA: "بنها", QLUP: "قليوب", QUSN: "قويسنا", BNQL: "بنها وقليوب" }[row[1]],
              historyState.origin(row),
              T.modes[row[8]],
              tm || "",
              n(v),
            ]
              .filter(Boolean)
              .join(" · ");
          })
          .join("\n");
        if (r[f] == null) extra += "\nبيانات بعض المناطق أو سجل الحضور غير مكتمل. لم يُحتسب إجمالي ناقص.";
        if (rows.some((x) => x[8] === "estimated")) {
          extra +=
            "\nرصيد تقديري لبداية اليوم. يدخل الشخص في يوم التنفيذ ويخرج في اليوم التالي. " +
            (k === "survey"
              ? "التاريخ من سجل الاستبيانات."
              : k === "periodic"
                ? "نستخدم أول General-Per وتاريخ حلول الاستحقاق إن توفر."
                : "نبدأ من طلب التحليل أو الاستبيان ونغلقه بأول سحب مؤكد في تسجيلنا أو المعمل.") +
            " عند غياب تاريخ البداية نفترض أول السنة وموقع العمل الحالي. لا يمكن تأكيد الحركات الوظيفية غير المؤرخة.";
          if (historyState.omitted)
            extra += "\nسجلات تستدعي مراجعة الهوية أو التاريخ في المصادر " + n(historyState.omitted);
        }
        if (rows.some((x) => x[8] === "first"))
          extra += "\nهذه قراءة من الموقع وقت الرصد. قد تكون بعد بداية العمل.";
        if (rows.some((x) => x[8] === "reconstructed"))
          extra +=
            "\nمن القوائم المؤرخة المعتمدة وفترات التغطية. الحضور من دخول P10 من 06:30 وحتى 10:00 بتوقيت القاهرة.";
      }
    } else if (lab && f === "ours") {
      source = excelTab;
      rule = "حالات تسجيلنا بعد مطابقة الهوية وتاريخ العينة، من دون قصرها على أسماء فريق التمريض.";
    } else if (lab && f === "actual") {
      source = "MOH · تابة MOH";
      rule =
        (k === "fit" ? "FIT · موقف I وتاريخ تنفيذ J" : "PSA · موقف O وتاريخ تنفيذ P") +
        " · تُحسب مطابقة المعمل لنفس العينة والمجموعة ويوم تسجيل التمريض فقط. تُستبعد حالات المعمل فقط وغير المطابقة وتسليم العبوة.";
      extra = r.estimated
        ? "يشمل " + n(r.estimated) + " سجلًا مؤرخًا بيوم النتيجة لغياب تاريخ التنفيذ، كما في مؤشرات المناطق."
        : "";
    } else if (f === "diff") {
      source = (lab ? "تسجيل المعمل المطابق لتسجيلنا" : k === "survey" ? "المنفّذ" : "حجز SAP") + " − تسجيل التمريض";
      rule =
        r.diff == null
          ? "لا يُحسب الفرق قبل وصول الطرفين."
          : n(r.actual) + " − " + n(r.logged) + " = " + n(r.diff);
      extra =
        "في التحاليل السالب هو عدد تسجيلاتنا غير المطابقة (المطابق − تسجيلنا). وفي غيرها الموجب نقص في تسجيل التمريض والسالب زيادة.";
    } else {
      const desc = describe(c, k, f !== "logged");
      source = desc[0];
      rule = desc.slice(1).join("\n");
    }
    if (
      attendance &&
      date === today() &&
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Cairo",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(new Date()) < "10:00"
    )
      extra += "\nلم تكتمل بعد فترة الحضور الصباحية.";
    if (r[f] == null && !extra) extra = "لم تصل قراءة كاملة لهذا الرقم في النطاق المختار.";
    return [
      heading,
      `<section class="dr-src-${f === "logged" ? "l" : "a"}"><h3>${e(source)}<b>${n(r[f])}</b></h3><p>${e(rule)}</p>${extra ? `<p class="dr-reason">${e(extra)}</p>` : ""}</section>`,
    ];
  }
  let category = "all",
    labKind = "fit",
    trend = "compare";
  // A person contributes once per Cairo performance date. The two operational comparisons
  // have independent denominators and are never summed to infer people.
  function activityPeriod(c,k,group){
    const keys=activityKeysFor(k);
    const knownSum=(rows,side)=>keys.reduce((acc,key)=>sumKnown(acc,c.total(rows,key,side)),0);
    const actualOf=rows=>k==="clinicTotal"?c.visitTotal(rows)?.count??null:knownSum(rows,"actual");
    const byDay=new Map();
    for(const row of group){if(!byDay.has(row.date))byDay.set(row.date,[]);byDay.get(row.date).push(row);}
    // Retain the SAP person-day union for each calendar day, including combined regions.
    let actual=0,logged=0,actualDays=0,loggedDays=0,matchA=0,matchL=0,matches=0,onlyA=0,onlyL=0,neither=0;
    const knownDates=new Set(),actualDates=new Set(),loggedDates=new Set();
    for(const [day,rows] of byDay){
      const a=actualOf(rows);
      if(a!=null){actual+=a;actualDates.add(day);actualDays++;knownDates.add(day);}
      let dayLogged=false;
      for(const row of rows){
        const bv=knownSum([row],"counts"),av=actualOf([row]);
        if(bv!=null){logged+=bv;loggedDates.add(day);dayLogged=true;knownDates.add(day);}
        if(av!=null&&bv!=null){matchA+=av;matchL+=bv;matches++;}
        else if(av!=null)onlyA++;else if(bv!=null)onlyL++;else neither++;
      }
      if(dayLogged)loggedDays++;
    }
    const a=actualDays?actual:null,l=loggedDays?logged:null;
    const unresolved=k==="samples"&&group.some(r=>keys.some(key=>c.labUnresolved?.has(r.date+"|"+key)));
    const exact=!unresolved&&matches>0&&!onlyA&&!onlyL&&!neither&&matchA===a&&matchL===l;
    const diff=exact?a-l:null;
    const coverage=!unresolved&&matches>0&&!exact;
    return {actual:a,logged:l,diff,matchedDiff:matches&&!unresolved?matchA-matchL:null,matchA,matchL,matches,exact,coverage,actualDays,loggedDays,onlyA,onlyL,neither,
      unresolved,aLast:[...actualDates].sort().at(-1)||"",lLast:[...loggedDates].sort().at(-1)||"",ours:k==="samples"&&c.ready.ours?group.reduce((n,r)=>n+r.actual.fit+r.actual.psa,0):null,
      visits:k==="clinicTotal"?c.visitTotal(group):null};
  }
  function activityKeysFor(k){return k==="clinicTotal"?["periodic","repeat"]:k==="samples"?["fit","psa"]:["survey"];}
  function* staffProjection(c,keys,byRegion){
    const results=[],worked=new Set(),sections=[],people=new Map(c.people.map(p=>[p.id,p]));
    const allKeys=[...keys,...(keys.includes("periodic")?["p1","p2"]:[])];
    const homeRegion=p=>{
      if(p.site==="قويسنا")return "قويسنا";
      if(c.town&&p.site!==(c.town==="banha"?"بنها":"قليوب"))return null;
      return ["بنها","قليوب","بنها_قليوب"].includes(p.site)?"بنها_قليوب":null;
    };
    let count=0;
    for(const region of c.regions){
      const rows=byRegion.get(region),values=new Map(),covered={};
      for(const row of rows){
        const valid=allKeys.filter(k=>c.total([row],k,"counts")!==null);
        for(const k of valid)covered[k]=(covered[k]||0)+1;
        for(const [id,activity] of row.people){
          if(++count%512===0)yield;
          if(!people.has(id)||!keys.some(k=>activity.solo[k]||activity.joint[k]))continue;
          worked.add(id);
          if(!values.has(id))values.set(id,{});
          const parts=values.get(id);
          for(const k of valid){
            const pair=parts[k]??=[0,0];
            pair[0]+=activity.solo[k]||0;pair[1]+=activity.joint[k]||0;
          }
        }
      }
      sections.push({region,values,covered,size:rows.length});
    }
    for(const {region,values,covered,size} of sections){
      for(const [id,person] of people){
        const active=values.has(id);
        if(!active&&(worked.has(id)||homeRegion(person)!==region))continue;
        const parts=values.get(id)||{};
        for(const k of allKeys)parts[k]??=covered[k]&&(active||covered[k]===size)?[0,0]:null;
        results.push({person,region,values:parts});
      }
    }
    return results;
  }
  function sumPerson(r,keys,index){
    const vals=keys.map(k=>r.values[k]?.[index]);
    return vals.every(v=>v!=null)?vals.reduce((n,v)=>n+v,0):null;
  }
  const execDateFmt = new Intl.DateTimeFormat("ar-EG", { day:"numeric", month:"long", year:"numeric", timeZone:"UTC", numberingSystem:"latn" });
  const execDate=d=>d&&/^\d{4}-\d{2}-\d{2}$/.test(d)?execDateFmt.format(new Date(d+"T00:00:00Z")):"—";
  // The comparison model owns the calendar and coverage. Views below consume
  // that model once and keep independent service units throughout.
  const services = [
    {id:"survey",k:"survey",target:"survey",name:"الاستبيانات",pic:"survey",a:"تنفيذ الموقع",l:"تسجيل التمريض",ra:"الموقع",rl:"التمريض",note:"حسب موقف التشغيل",unit:"استبيان",order:["actual","logged"]},
    {id:"lab",k:"samples",target:"lab",name:"التحاليل",pic:"psa",a:"مطابق بالمعمل",l:"عينات التمريض",ra:"مطابق",rl:"التمريض",note:"من عينات التمريض فقط",unit:"عينات FIT / PSA",order:["logged","actual"]},
    {id:"clinic",k:"clinicTotal",target:"periodic",name:"كشف العيادة",pic:"periodic",a:"حجز SAP",l:"تسجيل التمريض",ra:"حجز SAP",rl:"التمريض",note:"الدوري والتردد",unit:"شخص / يوم",order:["actual","logged"]}
  ];
  const number=v=>v==null?"غير متاح":n(v);
  const projections=new WeakMap(), rendered=new WeakMap();
  const confirmed=row=>row.exact&&!row.unresolved&&!row.anomalous&&Number.isFinite(row.actual)&&Number.isFinite(row.logged)&&row.actual>=0&&row.logged>=0&&row.diff===row.actual-row.logged;
  const collator=new Intl.Collator("ar",{numeric:true});
  // Iteration also supports cooperative preparation on large date ranges.
  function* derive(c){
    const group=c.ledger,parts=new Map(c.regions.map(r=>[r,[]])),out=new Map();
    for(const row of group)parts.get(row.region)?.push(row);
    for(const r of services){
      const regional=new Map(),keys=activityKeysFor(r.k);
      for(const region of c.regions){
        regional.set(region,activityPeriod(c,r.k,parts.get(region)));
        yield;
      }
      const total=c.regions.length===1?regional.get(c.regions[0]):activityPeriod(c,r.k,group);
      yield;
      const people=(yield* staffProjection(c,keys,parts)).map(p=>({...p,solo:sumPerson(p,keys,0),joint:sumPerson(p,keys,1)}));
      people.sort((a,b)=>(b.solo??-1)-(a.solo??-1)||(b.joint??-1)-(a.joint??-1)||collator.compare(a.person.name,b.person.name));
      const outside=r.id==="lab"?group.reduce((s,row)=>s+keys.reduce((t,k)=>t+(row.outside[k]||0),0),0):0;
      out.set(r.id,{regional,total,keys,people,outside});
      yield;
    }
    projections.set(c,out);
  }
  function projection(c){
    if(!projections.has(c))for(const _ of derive(c)){}
    return projections.get(c);
  }
  const pauseTurn=()=>new Promise(resolve=>setTimeout(resolve,0));
  async function prepare(c,alive){
    if(!c||projections.has(c))return c;
    let start=performance.now();
    for(const _ of derive(c))if(performance.now()-start>7){
      await pauseTurn();
      if(!alive())return null;
      start=performance.now();
    }
    return c;
  }
  function sourceHint(c,r,q){
    const rows=[...q.regional.values()],t=q.total;
    if(t.unresolved||t.anomalous)return "راجع النطاق";
    if(!confirmed(t))return t.coverage?"تغطية جزئية":"البيانات غير مكتملة";
    if(c.regions.length<2)return areaName(c,c.regions[0]);
    if(!rows.every(confirmed)||["actual","logged","diff"].some(k=>rows.reduce((s,a)=>s+a[k],0)!==t[k]))return "راجع توزيع المناطق";
    const affected=c.regions.filter(k=>q.regional.get(k).diff);
    if(!affected.length)return "المنطقتان";
    if(affected.length===1)return areaName(c,affected[0]);
    return rows[0].diff*rows[1].diff<0?"فروق متعاكسة":"المنطقتان";
  }
  // Service totals stay in the verified projection. Only the presentation is shared.
  function displayPeriod(c){
    return c.from===c.to?execDate(c.to):execDate(c.from)+" – "+execDate(c.to);
  }
  function serviceCard(c,r,compact){
    const q=projection(c).get(r.id),{total,regional,people,outside}=q;
    const multi=c.from!==c.to,clinic=r.id==="clinic",lab=r.id==="lab",att=r.id!=="survey";
    const proof=(f,region="")=>proofAttr(r.k,"activity-total",multi?"":c.to,region,"",f);
    const hint=sourceHint(c,r,q);
    const caption=clinic?"الدوري والتردد":lab?"عينات FIT / PSA":"حسب موقف التشغيل";
    const title=clinic?"إجمالي مستهدف الدوري":"إجمالي المستهدف";
    const labels={actual:lab?"مطابق المعمل لنفس اليوم":clinic?"حجز SAP":"منفّذ الموقع",logged:lab?"تسجيل عينات التمريض":"تسجيل التمريض",diff:"الفرق"};
    function gap(row,small){
      if(!confirmed(row))return [row.anomalous||row.unresolved?"تحتاج مراجعة":row.coverage?"تغطية جزئية":"غير متاح","missing"];
      const d=row.diff;
      if(!d)return [!small&&hint==="فروق متعاكسة"?"الصافي 0":lab?(row.logged?"تطابق كامل":"0 عينات"):"لا فرق · 0",!small&&hint==="فروق متعاكسة"?"warn":"ok"];
      if(lab)return d>0?["تحتاج مراجعة","missing"]:[n(-d)+(small?" غير مطابق":" عينة غير مطابقة"),"warn"];
      return [(d>0?"نقص ":"زيادة ")+n(Math.abs(d))+(small?"":" في تسجيل التمريض"),d>0?"warn":"excess"];
    }
    function amount(row,f,region=""){
      const [txt,tone]=f==="diff"?gap(row,!!region):[number(row[f]),row[f]==null?"missing":f];
      const output=f==="diff"&&!region?e(txt).replace(/([0-9,]+)/,"<bdi>$1</bdi>"):e(txt);
      return `<button type="button" class="ev-num ev-${tone}" ${proof(f,region)} data-value="${row[f]??""}" ${clinic&&f==="actual"&&!region?"data-visit-count":""} aria-label="${e([r.name,region?areaName(c,region):"الإجمالي",labels[f],txt].join(" · "))}">${output}</button>`;
    }
    const target=(part,region="")=>`<${region?"bdi":"button"} ${region?"":'type="button"'} class="ev-balance" data-balance="${r.target}" data-location="${e(region)}" data-field="${part}" ${region?"":proofAttr(r.target,"balance","","","",part)}>—</${region?"bdi":"button"}>`;
    const scale=confirmed(total)?Math.max(total.actual,total.logged):0;
    function line(f){
      const v=total[f],label=labels[f];
      const chart=scale>0?`<span class="ev-axis ev-${f}" role="img" aria-label="${label} ${n(v)}" data-max="${scale}"><i style="width:${100*v/scale}%"></i></span>`:"";
      return `<div class="ev-line" data-overview-part="${f}"><span>${label}</span>${amount(total,f)}${chart}</div>`;
    }
    const heads=[title,...(att?["حضور المستهدف"]:[]),...r.order.map(f=>labels[f]),"الفرق"];
    const regionTable=c.regions.length<2?"":`<div class="ev-table" data-att="${att}" role="table" aria-label="المقارنة حسب المنطقة · ${r.name}">
      <div role="row"><span role="columnheader">المنطقة</span>${heads.map(name=>`<span role="columnheader">${name}</span>`).join("")}</div>
      ${c.regions.map(region=>{
        const cells=[target("target",region),...(att?[target("attendance",region)]:[]),...[...r.order,"diff"].map(f=>amount(regional.get(region),f,region))];
        return `<div role="row" data-overview-region="${e(region)}"><span role="rowheader">${e(areaName(c,region))}</span>${cells.map((val,i)=>`<span role="cell" data-label="${heads[i]}">${val}</span>`).join("")}</div>`;
      }).join("")}</div>`;
    const notices=[
      total.unresolved?"بعض السجلات بلا منطقة مؤكدة.":"",total.anomalous?"تداخل في الحجز أو المنطقة.":"",total.visits?.partial?"الزيارات للأيام المتاحة فقط.":"",
      total.coverage?`المقارنة جزئية · ${n(total.matches)} من ${n(total.matches+total.onlyA+total.onlyL+total.neither)} يوم / منطقة.`:"",
      outside?`عينات بلا مسؤول مؤكد · ${n(outside)}`:"",people.some(p=>p.joint>0)?"العمل المشترك يُحسب مرة واحدة في الإجمالي.":""
    ].filter(Boolean);
    const extra=lab?"تفاصيل FIT / PSA":clinic?"تفاصيل الدوري والتردد":"تفاصيل الاستبيانات";
    const balances=`<div class="ev-balances"><div data-overview-part="target"><span>${title}</span>${target("target")}</div>${att?`<div data-overview-part="attendance"><span>حضور المستهدف</span>${target("attendance")}</div>`:""}</div>`;
    const opening=compact?`<button type="button" class="ev-heading ex-overview-detail" data-category="${r.id}" aria-label="تفاصيل ${r.name}"><span class="ev-symbol">${icon(r.pic)}</span><strong>${r.name}</strong>${icon("back")}<small>${caption}</small></button>`:
      `<header class="ev-heading">${icon(r.pic)}<strong>${r.name}</strong></header><div class="ev-stamp"><span data-reading-date></span><span data-mode-for="${r.target}"></span></div>`;
    const difference=`<div class="ev-gap" data-overview-part="diff">${amount(total,"diff")}${compact&&regionTable&&hint!=="فروق متعاكسة"&&confirmed(total)&&hint!=="راجع توزيع المناطق"?"":`<span>${confirmed(total)&&total.diff&&["المنطقتان","قويسنا","بنها وقليوب"].includes(hint)?"مصدر الفرق · ":""}${e(hint)}</span>`}</div>`;
    const byArea=regionTable&&compact?`<div class="ev-breaklist">${c.regions.map(region=>{
      const [txt,tone]=gap(regional.get(region),true);
      return `<div><span>${e(areaName(c,region))}</span><span class="ev-${tone}">${e(txt)}</span></div>`;
    }).join("")}</div>`:"";
    return `<article class="ev-card" data-kind="${r.id}" ${compact?`data-all-service="${r.id}"`:""}>
      <div class="ev-comparison">
        <section class="ev-stock">${opening}${balances}${compact?"":`<div class="ev-origin">${att?'فترة الحضور <bdi dir="ltr">06:30 – 10:00</bdi>':"منفّذ الموقع حسب موقف التشغيل"}</div>`}</section>
        <section class="ev-main ex-execution" data-overview-region="all">
          ${compact?"":`<div class="ev-main-title"><strong>مقارنة التنفيذ</strong><span>${displayPeriod(c)}</span></div>`}
          <div class="ev-pair">${r.order.map(line).join("")}</div>
          <div class="ev-delta">${difference}${byArea}</div>
        </section>
      </div>
      ${compact?(regionTable?`<details class="ev-breakdown"><summary aria-label="عرض تفاصيل المناطق · ${r.name}">تفاصيل المناطق ${icon("back")}</summary>${regionTable}</details>`:""):regionTable}
      ${compact?"":`<div class="ev-context"><span>${lab?"تُحتسب المطابقة لنفس يوم التسجيل والمجموعة ونوع التحليل. تُستبعد حالات المعمل فقط وتسليم الكوب.":clinic?"كل شخص يُحسب مرة في اليوم، حتى لو جمع بين الدوري والتردد.":"الفرق بين ما نفّذه الموقع حسب موقف التشغيل وما سجّله التمريض."}</span><button type="button" ${proof("details")}>${extra} ${icon("back")}</button></div>`}
      ${notices.length?`<p class="ev-warning">${e(notices.join(" "))}</p>`:""}
    </article>`;
  }

  function teamView(c,list,all){
    const results=projection(c),multi=c.from!==c.to;
    const groups=c.regions.map(region=>{
      const members=new Map();
      for(const service of list){
        for(const row of results.get(service.id).people){
          if(row.region!==region)continue;
          if(!members.has(row.person.id))members.set(row.person.id,{person:row.person,values:{}});
          members.get(row.person.id).values[service.id]=row;
        }
      }
      const ordered=[...members.values()].filter(m=>!all||Object.values(m.values).some(x=>x.solo||x.joint));
      if(all)ordered.sort((a,b)=>collator.compare(a.person.name,b.person.name));
      const joint=ordered.some(m=>Object.values(m.values).some(x=>x.joint));
      function attributes(service,x){
        const label=[x.person.name,service.name,areaName(c,region),"فردي "+number(x.solo),"مشترك "+number(x.joint)].join(" · ");
        return `type="button" data-simple-person="${e(x.person.id)}" data-person-region="${e(region)}" data-activity="${service.k}" data-period="${multi?"1":"0"}" aria-label="${e(label)}"`;
      }
      
      const headings=all?["استبيانات","عينات","كشوف"]:joint?["فردي","مشترك"]:["التسجيلات"];
      const title=`<div class="ev-area"><strong>${e(areaName(c,region))}</strong>${headings.map(txt=>`<span>${txt}</span>`).join("")}</div>`;
      const names=ordered.map(m=>{
        if(!all){
          const x=m.values[list[0].id];
          return `<button class="ev-person${!x.joint&&x.solo===0?" ev-idle":""}" ${attributes(list[0],x)}><bdi>${e(m.person.name)}</bdi><bdi>${number(x.solo)}</bdi>${joint?`<bdi>${number(x.joint)}</bdi>`:""}</button>`;
        }
        return `<div data-team-member class="ev-person"><bdi>${e(m.person.name)}</bdi>${list.map(service=>{
          const x=m.values[service.id];
          return `<span data-team-service="${service.id}">${!x?'<span aria-label="لا يوجد سجل">—</span>':`<button ${attributes(service,x)} class="${x.solo||x.joint?"":"ev-zero"}"><bdi>${x.solo==null?"—":number(x.solo)}</bdi>${x.joint?`<small>مشترك ${number(x.joint)}</small>`:""}</button>`}</span>`;
        }).join("")}</div>`;
      }).join("");
      const incomplete=list.some(s=>results.get(s.id).regional.get(region)?.logged==null);
      return `<section class="ev-group" data-columns="${headings.length}">${title}${names||`<p>${incomplete?"لا توجد قراءة مؤكدة للتسجيلات":list.some(s=>results.get(s.id).regional.get(region)?.logged)?"لا يوجد اسم مؤكد":"لا توجد تسجيلات"}</p>`}</section>`;
    }).join("");
    return `<section class="ev-team"><header class="ev-team-title">${icon("team")}<strong>تسجيلات فريق التمريض</strong><span>${all?"اختر العدد لتفاصيل الفرد":"اختر الاسم لعرض التفاصيل"}</span></header><div class="ev-rosters" data-regions="${c.regions.length}">${groups}</div></section>`;
  }
  function comparisonView(c,chosen,all){
    const header=all?`<div class="ev-key"><div>النشاط والمستهدف <span data-reading-date></span></div><div>مقارنة التنفيذ <span>${c.from===c.to?"":displayPeriod(c)}</span></div><div>الفرق ومصدره</div></div>`:"";
    return `<div class="ev-sheet">${header}${chosen.map(s=>serviceCard(c,s,all)).join("")}</div>${teamView(c,chosen,all)}`;
  }

  const setText=(node,text)=>{if(node&&node.textContent!==text)node.textContent=text;};
  const readDate=c=>c.to;
  function bindTargets(c,view){
    const d=readDate(c);
    if(view.stamp===d&&view.revision===historyState.revision&&view.archive===c.archive)return;
    view.stamp=d;view.revision=historyState.revision;view.archive=c.archive;
    const targets=new Map();
    for(const region of ["",...c.regions]){
      if(c.days.get(d)?.size&&(!region||c.days.get(d).has(region)))targets.set(region,T.getDay(c,d,region||undefined));
    }
    for(const el of view.balances){
      const {balance,location,field}=el.dataset,t=targets.get(location)?.[balance],v=t?.[field]??null;
      setText(el,number(v));el.classList.toggle("ev-na",v==null);
      el.title=(field==="target"?"المستهدف":"حضور المستهدف")+" · "+execDate(d)+" · "+(T.modes[t?.mode]||"غير متاح");
      if(el.tagName==="BUTTON"){
        el.dataset.when=d;el.setAttribute("aria-label",el.title+" · "+number(v));
      }
    }
    for(const el of view.node.querySelectorAll("[data-reading-date]"))setText(el,execDate(d));
    for(const el of view.node.querySelectorAll("[data-mode-for]")){
      const t=targets.get("")?.[el.dataset.modeFor],time=t?.mode==="first"?[...new Set(t.records.map(x=>x[4]?.slice(0,5)))].join(" / "):"";
      setText(el,[T.modes[t?.mode]||"غير متاح",time].filter(Boolean).join(" "));
    }
  }
  function switchView(c){
    const host=root.querySelector(".ev-pages");
    if(!host||!c)return;
    let views=rendered.get(c);
    if(!views){views=new Map();rendered.set(c,views);}
    let view=views.get(category);
    if(!view){
      const all=category==="all",r=services.find(s=>s.id===category);
      const node=document.createElement("div");
      node.className="rv-simple rv-exec20 ev-page "+(all?"ev-combined":"ev-single");
      node.dataset.serviceView=all?"all":r.k;
      node.innerHTML=comparisonView(c,all?services:[r],all);
      view={node,balances:node.querySelectorAll("[data-balance]")};
      views.set(category,view);
    }
    bindTargets(c,view);
    // Keep mounted views for one projection only. A changed scope, session
    // or data revision may never retain a previous ledger in the live DOM.
    if(host._ledger!==c){
      host.replaceChildren();host._ledger=c;host._shown=null;
    }
    if(host._shown!==view.node){
      if(host._shown){host._shown.hidden=true;host._shown.inert=true;}
      view.node.hidden=false;view.node.inert=false;
      if(view.node.parentNode!==host)host.append(view.node);
      host._shown=view.node;
    }
    for(const tab of root.querySelectorAll(".rv-tabs button")){
      const active=tab.dataset.category===category;
      if(tab.getAttribute("aria-pressed")!==String(active))tab.setAttribute("aria-pressed",String(active));
    }
    const shown=category==="all"?services:services.filter(s=>s.id===category);
    const saved=shown.filter(s=>c.staleMap?.[s.id]).map(s=>s.name);
    const warning=root.querySelector(".ev-status");
    setText(warning,saved.length?"قراءة غير مؤكدة · "+saved.join("، ")+" · تظهر آخر قراءة متاحة.":"");
    warning.hidden=!saved.length;
    const note=root.querySelector(".ev-note");
    setText(note,c.from!==c.to?"المستهدف رصيد "+execDate(readDate(c))+" فقط. التنفيذ للفترة كاملة.":"");
    note.hidden=!note.textContent;
  }
  function board(c){
    const cats=[["all","المجمعة","chart"],...services.map(s=>[s.id,s.name,s.pic])];
    return `<section class="rv-board ev-board" aria-label="متابعة التنفيذ اليومي">
      <div class="ev-top"><nav class="rv-tabs" aria-label="اختر النشاط للمقارنة">${cats.map(([id,label,pic])=>`<button type="button" data-category="${id}" aria-pressed="${id===category}">${icon(pic)}${label}</button>`).join("")}</nav>
      <details class="ex-day-menu" data-exec-narrow="${executiveSmall.matches}" ${executiveSmall.matches&&!showArchive?"":"open"}><summary>السجل · <bdi data-current-day></bdi></summary><div class="rv-tools">
        <div class="tg-days"><button type="button" aria-label="اليوم الأقدم" data-day="">${icon("forward")}</button><select id="tgDay" aria-label="تاريخ يوم العمل"></select><button type="button" aria-label="اليوم الأحدث" data-day="">${icon("back")}</button></div>
        <button type="button" data-arch aria-expanded="${showArchive}">${icon("list")} السجل والحضور</button></div></details></div>
      <div class="tg-history" ${showArchive ? "" : "hidden"}><div class="tg-help">
        <strong>سجل المستهدفات</strong><span role="status">${e(historyState.status)}</span>
        <button type="button" data-pull ${historyState.busy ? "disabled" : ""}>حضور اليوم المحدد من Google</button>
        <button type="button" data-loadtargets ${historyState.busy ? "disabled" : ""}>استيراد الحضور أو الأرصدة</button>
        ${historyState.canClear ? `<button type="button" data-cleartargets>${historyState.busy ? "إلغاء" : "إزالة الملف"}</button>` : ""}
        <input type="file" multiple hidden id="tgFiles" accept=".xlsx,.xls,.xlsb,.csv"></div>
        <p>اختر سحبة SAP بعناوينها من Personnel Number حتى TID. لعرض رصيد معتمد أرفق الأرصدة أو قوائم الاستحقاق المؤرخة والتغطية. الأرقام التقديرية تتغير مع بيانات المصدر. للأرصدة المعتمدة اكتب am1 في sourceVersion لتوثيق توقيت الحضور.</p><div class="tg-table"></div></div>
      <div class="ev-status" role="status" hidden></div>
      <div class="ev-note" hidden></div>
      <div class="ev-pages"></div></section>`;
  }
  const dayLabels=new Map();
  function setCalendar(c){
    const pick=$("tgDay");
    const dates=[];
    const end=today()>"2026-12-31"?"2026-12-31":today();
    for(let ms=Date.parse(end);ms>=Date.parse("2026-01-01");ms-=86400000)dates.push(new Date(ms).toISOString().slice(0,10));
    const hash=dates.join("|");
    if(hash!==pick.dataset.calendar){
      pick.dataset.calendar=hash;
      pick.innerHTML=dates.map(d=>{
        if(!dayLabels.has(d))dayLabels.set(d,execDate(d));
        return `<option value="${e(d)}">${dayLabels.get(d)}</option>`;
      }).join("");
    }
    pick.value=day;setText(root.querySelector("[data-current-day]"),execDate(day));
    const i=dates.indexOf(day);
    const shift=k=>{
      const value=new Date(Date.parse(day)+k*86400000).toISOString().slice(0,10);
      return value.slice(0,4)===day.slice(0,4)&&value<=today()?value:"";
    };
    for(const [btn,d] of [[pick.previousElementSibling,dates[i+1]||shift(-1)],[pick.nextElementSibling,dates[i-1]||shift(1)]]){
      btn.dataset.day=d;btn.disabled=!d;
    }
  }
  function refreshTools(){
    setText(root.querySelector(".tg-help [role=status]"),historyState.status||"");
    for(const button of root.querySelectorAll("[data-pull],[data-loadtargets]"))button.disabled=!!historyState.busy;
    let clear=root.querySelector("[data-cleartargets]");
    if(!historyState.canClear)clear?.remove();
    else{
      if(!clear){clear=document.createElement("button");clear.type="button";clear.dataset.cleartargets="";$("tgFiles").before(clear);}
      setText(clear,historyState.busy?"إلغاء":"إزالة الملف");
    }
    renderArchive();
  }
  // Keep the shell, native date selector and current view in place across
  // network state changes. Only invalidate views when their ledger changes.
  function renderExecutive(c,stale){
    if(!c){
      root.innerHTML='<p class="dr-alert">اختر فترة داخل ٢٠٢٦ لمراجعة المستهدف والتنفيذ.</p>';
      return;
    }
    if(!root.querySelector(".ev-board")){
      root.innerHTML=board(c)+'<div class="ev-extras"></div>'+"";
    }
    tuneExecutiveTools();
    const extras=root.querySelector(".ev-extras");
    const message=content(c,stale);
    if(extras._source!==message){extras.innerHTML=message;extras._source=message;}
    const picker=$("tgDay");
    if(picker._dates!==c.dates||picker.value!==day||picker._today!==today()){
      setCalendar(c);picker._dates=c.dates;picker._today=today();
    }
    switchView(c);
    refreshTools();
    
  }
  const shapes=new WeakMap();
  function archiveSignature(map,from,to){
    const old=shapes.get(map);
    if(old&&old.from===from&&old.to===to&&old.rev===historyState.revision&&old.size===map.size)return old.text;
    const days=new Set();
    for(const r of map.values())if(r[0]>=from&&r[0]<=to)days.add(r[0]+"|"+r[1]);
    const text=[...days].sort().join(";");
    shapes.set(map,{from,to,rev:historyState.revision,size:map.size,text});
    return text;
  }
  // Exact, bounded row comparison. Unchanged refreshes reuse verified inputs
  // without synchronous stringification or sorting of a full year's roster.
  async function unchanged(previous,reply,signal){
    if(!previous||previous.rows.length!==reply.rows.length||previous.nurses.length!==reply.nurses.length)return false;
    if(JSON.stringify(previous.nurses)!==JSON.stringify(reply.nurses))return false;
    let stamp=performance.now();
    for(let i=0;i<reply.rows.length;i++){
      const a=previous.rows[i],b=reply.rows[i];
      for(let j=0;j<b.length;j++)if(a[j]!==b[j])return false;
      if(i%512===511&&performance.now()-stamp>7){
        await pauseTurn();
        if(signal.aborted)return false;
        stamp=performance.now();
      }
    }
    return true;
  }

  let showArchive = false,
    archivePage = 0;
  function renderArchive() {
    const el = root.querySelector(".tg-table");
    if (!el || !current || !showArchive) return;
    const c = current,
      pages = Math.ceil(c.dates.length / 12);
    archivePage = Math.min(Math.max(0, archivePage), pages - 1);
    const head = [
      "اليوم",
      "استبيان",
      "منفّذ",
      "تمريض",
      "تحاليل",
      "أولوية ١",
      "دوري",
      "حضور",
      "حجز دوري",
      "تردد",
    ];
    const columns = [
      ["survey", "target"],
      ["survey", "actual"],
      ["survey", "logged"],
      ["lab", "target"],
      ["lab", "attendance"],
      ["periodic", "target"],
      ["periodic", "attendance"],
      ["periodic", "actual"],
      ["repeat", "actual"],
    ];
    const html = `<div class="tg-over"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${c.dates
      .slice(archivePage * 12, archivePage * 12 + 12)
      .map((d) => {
        const data = T.getDay(c, d);
        return `<tr><th><button type="button" data-day="${d}">${fmt(d)}</button></th>${columns.map(([k, f]) => `<td><button type="button" ${proofAttr(k, "balance", d, "", "", f)}>${n(data[k][f])}</button></td>`).join("")}</tr>`;
      })
      .join(
        "",
      )}</tbody></table></div>${pages > 1 ? `<button type="button" data-archpage="-1" ${archivePage === 0 ? "disabled" : ""}>السابق</button> ${archivePage + 1} / ${pages} <button type="button" data-archpage="1" ${archivePage === pages - 1 ? "disabled" : ""}>التالي</button>` : ""}`;
    if(el.__archiveMarkup!==html){el.__archiveMarkup=html;el.innerHTML=html;}
  }
  function addTargetSheets(c, add) {
    const rows = [
      [
        "اليوم",
        "المنطقة",
        "الخدمة",
        "المستهدف",
        "حضور المستهدف 06:30–10:00",
        "نوع الرصيد",
        "التوقيت",
        "المنفّذ أو حجز SAP",
        "تسجيل المعمل المطابق لتسجيلنا",
        "تسجيل التمريض",
        "الفرق عن التمريض",
        "تسجيلنا Excel_Sync",
        "مصدر المستهدف",
        "وقت الحضور",
        "منها بتاريخ النتيجة",
      ],
    ];
    for (const date of c.dates)
      for (const area of c.regions) {
        const d = T.getDay(c, date, area);
        for (const k of ["survey", "lab", "fit", "psa", "periodic", "repeat"]) {
          const x = d[k],
            lab = k === "fit" || k === "psa";
          const values = (i) => [...new Set((x.records || []).map((r) => r[i]).filter(Boolean))].join(" / ");
          rows.push([
            date,
            areaName(c, area),
            T.serviceNames[k],
            x.target ?? null,
            k==="survey"?null:(x.attendance ?? null),
            T.modes[x.mode] || "",
            values(4),
            lab ? null : (x.actual ?? null),
            lab ? x.actual : null,
            x.logged ?? null,
            x.diff ?? null,
            lab ? x.ours : null,
            [...new Set((x.records || []).map(historyState.origin))].join(" / "),
            k==="survey"?"":values(6),
            lab ? x.estimated : null,
          ]);
        }
      }
    add("المستهدف والتنفيذ", rows);
    const keep = [...c.archive.values()].filter(
      (r) =>
        r[8] !== "estimated" &&
        r[0] >= c.from &&
        r[0] <= c.to &&
        c.regions.some((b) =>
          b === model.areas[0]
            ? r[1] === "QUSN"
            : c.town
              ? r[1] === (c.town === "banha" ? "BNHA" : "QLUP")
              : ["BNQL","BNHA","QLUP"].includes(r[1]),
        ),
    );
    add("OPM_المستهدفات_اليومية", [OPMTargetEngine.columns, ...keep]);
  }

  let latestCache;
  window.__opmDailyLastDay = (scope, facts) => {
    if (mode !== "compare" || !session() || !(scope === "all" || model.areas.includes(scope))) return "";
    const key = [facts, team, scope, window.__singleTown?.() ? window.__banhaQalyoubSubFilter : "", today()];
    if (!latestCache || key.some((x, i) => x !== latestCache.key[i]))
      latestCache = { key, value: model.latest(...key) };
    return latestCache.value;
  };
  let buildFailed=false;
  function reset() {
    model.reset?.();buildFailed=false;
    dockExecutiveChat(false);
    buildJob=null;modelCache.length=0;
    historyState.reset();
    category = "all";
    labKind = "fit";
    trend = "compare";
    showArchive = false;
    archivePage = 0;
    report = latestCache = null;
    request?.abort();
    clinicRead?.abort();clinicRead=null;clinicReadAt=0;clinicPacket=null;clinicError="";
    request = null;
    lastRead = 0;
    closeProof();
    team = network = {};
    extract = null;
    lastProblem = "";
    errors = [];
    day = person = "";
    layout = "cards";
    gapPage = 0;
    metric = "survey";
    mode = "compare";
    firstDefer=false;
    dataKey = current = painted = null;
    bar.hidden = true;
    reading.hidden=true;root.removeAttribute("inert");
    bar.querySelector("small").textContent = "";
    issueKind = "all";
    userMetric = false;
    panel.removeAttribute("data-tools-open");
    more.setAttribute("aria-expanded","false");
    root.replaceChildren();
    root.hidden = true;
    panel.removeAttribute("data-daily-review");
  }
  function chooseData() {
    const next={...network};
    if(extract){
      for(const key of ["periodic","initiative"]){
        if(!next[key]||next[key].homeOnly||next[key].saved)next[key]=extract[key];
      }
      if(!clinicPacket&&!window.__CHECKUP_EXECUTION_STATE__?.periodic?.byUser || !clinicPacket&&!window.__CHECKUP_EXECUTION_STATE__?.periodic?.ready)
        next.sap=team.sap?.rows===extract.bookings?team.sap:{rows:extract.bookings,through:extract.through,extract:true};
    }
    const keys=Object.keys(next);
    if(keys.length===Object.keys(team).length&&keys.every(k=>team[k]===next[k]))return false;
    team=next;return true;
  }
  function redraw() {
    const changed=chooseData();
    if(changed&&window.__dailyRegionalFollowLatest)window.renderDailyRegionalData?.();
    queue();
  }
  async function importExtract(file) {
    const sid = session();
    if (!sid || !file) return;
    try {
      if (file.size > 3000000) throw Error("size");
      const packet = model.readExtract(JSON.parse(await file.text()));
      if (sid !== session() || sid !== token) return;
      extract = packet;
      lastProblem = "";
    } catch {
      if (sid !== session()) return;
      lastProblem = "الملف غير صالح. اختر ملف استكمال المقارنة بصيغة JSON.";
    }
    redraw();
  }
  function supplement(c) {
    const need =
      c.legacyBookings ||
      !c.ready.periodic ||
      ["initiative", "periodic"].some((k) => !team[k] || team[k].homeOnly || team[k].saved);
    if ((request && !lastRead && !extract) || (!need && !extract && !lastProblem)) return "";
    const using = Object.values(team).some((k) => k.extract);
    return `<div class="dr-load">
      <span role="status">${e(lastProblem) || (extract ? (using ? "ملف خاص حتى " + fmt(extract.through) + " · للجلسة الحالية" : "اكتملت القراءة المباشرة") : "يمكن استكمال المصادر الناقصة بملف خاص على جهازك")}</span>
      ${using && c.to > extract.through ? `<button type="button" data-cutoff>عرض حتى ${fmt(extract.through)}</button>` : ""}
      <button type="button" data-import>${icon("list")}${extract ? "تغيير الملف" : "استكمال البيانات"}</button>
      ${extract ? '<button type="button" data-forget>إزالة الملف</button>' : ""}
      <input hidden type="file" accept=".json,application/json" id="drExtract"/>
    </div>`;
  }
  async function fetchDaily(refresh = false) {
    if (
      !token ||
      request ||
      !active() ||
      !visible() ||
      (!refresh && calendar.format(new Date(lastRead))===today() && Date.now() - lastRead < (errors.length ? 60000 : 300000))
    )
      return;
    const ctrl = (request = new AbortController()),
      sid = token;
    const tasks = ["periodic", "initiative"];
    errors = [];
    queue();
    const capabilityRead = Promise.resolve(window.__opmTransport52?.init?.(refresh)).catch(() => []);
    if (refresh) {
      void fetchClinic(true);
      Promise.resolve()
        .then(() => window.loadCheckupSourceSheets?.(true))
        .catch(() => {});
      Promise.resolve()
        .then(() => window.__opmRefreshGoogleAttendanceSoft?.())
        .catch(() => {});
    }
    const features = await capabilityRead;
    if (request !== ctrl || sid !== session()) return;
    const legacy = features?.includes("teamWorkReadV1") && !features.includes("teamDailyV1");
    async function read(params) {
      if(params.op==="teamDailyV1" && window.__opmGatewayAuthCall)
        return window.__opmGatewayAuthCall(params,45000,ctrl.signal);
      const url = new URL(window.OPM_GATEWAY_URL || window.OPM_CONFIG.gateway);
      url.search = new URLSearchParams(params);
      return window.__opmReadGvizDirect(url.href, {
        format: "api",
        priority: 4,
        timeout: 45000,
        signal: ctrl.signal,
      });
    }
    let roster;
    const getRoster = () => (roster ||= read({ op: "teamRoster" }));
    async function prior(source) {
      const [gid, tq] =
        source === "periodic"
          ? ["1221154039", "select B,E,F,G,H,I,J,K,L"]
          : ["1143929980", "select B,E,F,H,M"];
      const [list, sheet] = await Promise.all([
        getRoster(),
        read({
          op: "q",
          book: "1Ln-hAr4e3lbVU5bOltC7RFKo_OfCrinBtpPUd6z4pmI",
          gid,
          tq,
          headers: "1",
          fresh: "1",
        }),
      ]);
      if (
        !list?.people?.length ||
        sheet?.status !== "ok" ||
        !sheet.table?.rows ||
        (sheet.gw?.rows != null && Number(sheet.gw.rows) !== sheet.table.rows.length)
      )
        throw Error("source");
      return model.adapt(source, sheet.table.rows, list.people);
    }
    await Promise.allSettled(
      tasks.map(async (source,index) => {
        try{
        let reply;
        if (legacy) reply = await prior(source);
        else {
          try {
            reply = await read({ op: "teamDailyV1", source });
            if (!features?.length && reply?.status !== "ok") throw Error("contract");
          } catch (err) {
            if (ctrl.signal.aborted || features?.length) throw err;
            reply = await prior(source);
          }
        }
        if (
          reply?.status !== "ok" ||
          reply.schema !== "opm-daily-v1" ||
          reply.source !== source ||
          !Array.isArray(reply.rows) ||
          !reply.nurses?.length ||
          reply.gw?.rows !== reply.rows.length ||
          !reply.rows.every(
            (r) =>
              Array.isArray(r) &&
              r.length === (source === "periodic" ? 7 : 5) &&
              /^2026-\d\d-\d\d$/.test(r[0]),
          )
        )
          throw Error("daily");
        const prev=network[source],same=await unchanged(prev,reply,ctrl.signal);
        if(request===ctrl && !ctrl.signal.aborted && sid===session()){
          if(same){
            prev.readAt=Date.now();prev.saved=false;
          }else network={...network,[source]:{...reply,readAt:Date.now()}};
          redraw();
        }
        }catch(err){
          if(request===ctrl && !ctrl.signal.aborted && sid===session()){
            if(network[source])network[source].saved=true;
            errors.push(["الكشف الدوري","المبادرات"][index]);redraw();
          }
        }
      }),
    );
    if (request !== ctrl || ctrl.signal.aborted || sid !== session()) return;
    const next = {...network};
    if (roster && !next.initiative && !next.periodic) {
      const list = await roster.catch(() => null);
      if (sid !== session() || ctrl.signal.aborted) return;
      if (list?.people?.length) next.roster = { nurses: list.people };
    }
    request = null;
    network = next;
    lastRead = Date.now();
    redraw();
  }
  let deferredHistory=0,historyFacts=null;
  function scheduleHistory(facts,modelFacts=facts){
    historyFacts={facts,modelFacts};
    if(deferredHistory)return;
    const sid=token;
    deferredHistory=setTimeout(()=>{
      deferredHistory=0;
      const next=historyFacts;
      if(!sid||sid!==session()||!active()||!visible()||!next)return;
      if(window.__opmExecutive.readyFacts()!==next.facts)return;
      historyState.rebuild(next.modelFacts);
      void historyState.autoPull?.(day);
      historyState.checkpoint(next.facts);
      void historyState.sync();
    },70);
  }
  function queue() {
    if (!renderFrame)
      renderFrame = requestAnimationFrame(() => {
        renderFrame = 0;
        sync();
      });
  }
  function labReadFailed(){
    const api=window.__opmLabExecutive;
    if(!api?.snapshot)return false;
    const sample=api.snapshot();
    return !sample||sample.info?.fresh===false;
  }
  function sync() {
    const next = session();
    if (next !== token) {
      reset();
      token = next;
    }
    if(token && active())historyState.start();
    if (!token || !active()) {
      dockExecutiveChat(false);
      buildJob=null;
      if(request){request.abort();request=null;lastRead=0;}
      if(clinicRead){clinicRead.abort();clinicRead=null;clinicReadAt=0;}
      historyState.pause();
      readStatus(false);
      closeProof();
      return;
    }
    void fetchClinic();
    // Year-wide session sources. Period selection is always local.
    if(mode==="compare" && ["all",...model.areas].includes($("dailyOpRegion").value||"all")){
      root.hidden=false;
      panel.dataset.dailyReview="compare";
      if(!current)updateBar(true);
      readStatus(true);
      void fetchDaily();
      void historyState.sync();
    }
    if(mode==="compare"&&["dailyOpDateFrom","dailyOpDateTo"].some(id=>$(id).value&&!$(id).value.startsWith("2026-"))){
     buildJob=null;dataKey=painted=current=null;closeProof();
     root.hidden=false;root.removeAttribute("inert");reading.hidden=true;
     renderExecutive(null,false);
     return;
   }
   report = window.__opmExecutiveReport;
    if(!report || window.__opmExecutive.pending || report.scope!==($("dailyOpRegion").value||"all")
       || report.from!==$("dailyOpDateFrom").value || report.to!==$("dailyOpDateTo").value)return;
    const supported = report.scope === "all" || model.areas.includes(report.scope);
    const on = supported && mode === "compare";
    if (panel.dataset.dailyReview !== (on ? "compare" : "overview"))
      panel.dataset.dailyReview = on ? "compare" : "overview";
    root.hidden = !on;
    updateBar(on);
    if (!on) {
      buildJob=null;
      historyState.pause();
      readStatus(false);
      if(request){request.abort();request=null;lastRead=0;}
      closeProof();
      return;
    }
    void fetchDaily();
    const baseFacts = window.__opmExecutive.readyFacts();
    if(!baseFacts || report.input!==baseFacts.input){
      if(!window.__opmExecutive.pending)window.renderDailyRegionalData?.();
      return;
    }
    const facts = baseFacts,
      labInfo = facts.annual ? null : window.__opmGoogleAttendanceSource?.();
    const liveSource=window.__CHECKUP_EXECUTION_STATE__||facts.input.sources;
    const separate=clinicPacket&&!facts.annual?clinicPacket:null;
    const raw=Array.isArray(window.__ALL_DATA_RAW)&&window.__ALL_DATA_RAW.length?window.__ALL_DATA_RAW:null;
    const projection=(raw===facts.input.executiveSurveyRaw&&facts.input.executiveSurveyProjection)||window.OPMDailyModel.surveyEvents?.(raw);
    const executiveFacts={...facts,input:{...facts.input,sources:separate?{...liveSource,periodic:separate}:liveSource,executiveSurveyRaw:raw||undefined,executiveSurveyProjection:projection}};

    scheduleHistory(facts,executiveFacts);
    void historyState.sync();
    const town = window.__singleTown?.() ? window.__banhaQalyoubSubFilter : "";
    const from = report.from || "2026-01-01",
      to = report.to || (today() > "2026-12-31" ? "2026-12-31" : today());
    const ready = { ...report.ready, initiative: report.ready.initiative && report.ready.reference };
    if(separate)ready.periodic=true;
    else if (facts.input.sources?.periodic?.byUser === false) ready.periodic = false;
    if (extract) {
      const needsSAP = !(executiveFacts.input.sources?.periodic?.byUser && ready.periodic);
      if (needsSAP !== !!team.sap) chooseData();
    }
    if (facts.annual) {
      ready.lab = facts.ready.lab;
      ready.ours = facts.ready.ours;
      ready.periodic = !!facts.input.sources?.periodic?.byUser;
    }
    const audit = facts.annual
      ? facts.input.snapshot?.audit
      : facts.input.snapshot?.audit || (labInfo?.loaded ? labInfo.auditRows : null);
    const labCanonical=window.__opmLabExecutive?.regionalLedger?.(facts.input.snapshot?.key)||null;
    const archive=historyState.map;
    const archiveShape=archiveSignature(archive,from,to);
    const key = [
      facts,
      team,
      archiveShape,
      from,
      to,
      report.scope,
      town,
      audit,
      labInfo?.columns,
      ...Object.values(ready),separate,projection,labCanonical,
    ];
    if (!sameKey(dataKey,key)) {
      const valid=to>="2026-01-01"&&from<="2026-12-31"&&from>="2026-01-01"&&to<="2026-12-31"&&from<=to;
      function accept(result){
        buildFailed=false;current=result;dataKey=key;
        if(!current)return;
        gapPage = 0;
        issueKind = "all";
        if (!current.people.some((p) => p.id === person)) person = "";
        current.scope=key[5];
        current.from = from;
        current.to = to;
        current.town = town;
        current.label =
          key[5] === "all"
            ? town
              ? "قويسنا و" + (town === "banha" ? "بنها" : "قليوب")
              : "قويسنا وبنها وقليوب"
            : key[5] === model.areas[1] && town
              ? town === "banha"
                ? "بنها"
                : "قليوب"
              : labels[key[5]];
        if(!current.dates.includes(day))day=current.dates[0];

      }
      if(!valid){buildJob=null;accept(null);}
      else{
        // Only models built from the exact same source identities can be reused.
        for(let i=modelCache.length-1;i>=0;i--)if(modelCache[i].key[0]!==facts||modelCache[i].key[1]!==team)modelCache.splice(i,1);
        const cached=modelCache.find(x=>sameKey(x.key,key));
        if(cached){buildJob=null;accept(cached.model);}
        else{
          if(buildJob&&sameKey(buildJob.key,key)){readStatus(true);return;}
          const range=facts.lastLabRange;
          const lab=facts.annual?facts.annualRows:undefined;
          const input={facts:executiveFacts,team,ready,lab,labCanonical,audit,from,to,scope:report.scope,town,labFields:facts.annual?undefined:labInfo?.columns,archive};
          const save=result=>{
            modelCache.push({key,model:result});
            while(modelCache.length>3)modelCache.shift();
          };
          const work=(facts.events?.length||0)+(projection?.events?.length||0)+(labCanonical?.entries?.length||0)+(audit?.length||0)+(lab?.length||0)+(team.periodic?.rows?.length||0)+(team.initiative?.rows?.length||0);
          const reused=model.project?.(modelCache.at(-1)?.model,input);
          if(model.buildAsync&&work>2500){
            if(!current&&request&&!lastRead&&!Object.keys(team).length&&!firstDefer){firstDefer=true;queue();return;}
            const job=buildJob={key,sid:token,scope:report.scope,from,to,rawFrom:$("dailyOpDateFrom").value,rawTo:$("dailyOpDateTo").value};
            readStatus(true);
            const alive=()=>buildJob===job&&session()===job.sid&&active()&&visible()&&
              window.__opmExecutive.readyFacts()===facts&&team===key[1]&&(!facts.annual?clinicPacket===separate:true)&&($( "dailyOpRegion").value||"all")===job.scope&&
              $("dailyOpDateFrom").value===job.rawFrom&&$("dailyOpDateTo").value===job.rawTo;
            (reused?Promise.resolve(reused):model.buildAsync(input,alive)).then(result=>{
              if(result){result.annual27=!!facts.annual;result.town=town;}
              return prepare(result,alive);
            }).then(result=>{
              if(buildJob!==job)return;
              const validResult=result&&alive()&&archiveSignature(historyState.map,from,to)===archiveShape;
              buildJob=null;
              if(validResult){result.archive=historyState.map;save(result);accept(result);}
              queue();
            }).catch(err=>{
              if(buildJob!==job)return;
              buildJob=null;dataKey=key;buildFailed=true;
              if(current&&(current.scope!==key[5]||current.from!==from||current.to!==to||current.town!==town))current=null;
              console.error("تعذر تجهيز الموقف التنفيذي",err);queue();
            });
            return;
          }
          buildJob=null;
          const result=reused||model.build(input);save(result);accept(result);
        }
      }
    }
    if(current&&current.archive!==archive)current.archive=archive;
    if(current&&from===to)void historyState.autoPull?.(from);
    readStatus(!!current);
    bar.querySelector("[data-refresh]").disabled=!!request||!!buildJob||root.hasAttribute("inert");
    const clinicStale=!!clinicError||(!clinicPacket&&!!(liveSource?.cached||liveSource?.error));
    const labStale=!!(labReadFailed()||facts.input.snapshot?.info?.excel?.cached||labInfo?.error);
    const surveyStale=/نسخة محفوظة|تعذر|تعذّر/.test($("dualCancerStatus")?.textContent||"");
    const stale=clinicStale||labStale||surveyStale;
    if(current)current.staleMap={survey:surveyStale||network.initiative?.saved,lab:labStale,clinic:clinicStale||network.periodic?.saved};
    const sourceSaved=!!(category==="all"?(network.periodic?.saved||network.initiative?.saved):category==="clinic"?network.periodic?.saved:category==="survey"?network.initiative?.saved:false);
    const nextPaint = [current, request, day, metric, stale, lastRead,historyState.delayed,historyState.revision,person,layout,archive,clinicPacket,clinicError,clinicRead,sourceSaved,clinicStale,labStale,surveyStale,network.initiative?.saved,network.periodic?.saved];
    nextPaint.push(historyState.busy,historyState.canClear,historyState.status);
    if(sameKey(painted,nextPaint))return;
    if(current&&!showArchive&&painted&&painted[7]!==historyState.revision&&
       nextPaint.every((v,i)=>i===7||i===10||v===painted[i])&&root.querySelector(".ev-pages")&&!root.querySelector("#drProof[open]")){
      painted=nextPaint;
      switchView(current);
      return;
    }
    if(root.querySelector("#drProof[open]"))return;
    painted=nextPaint;
    renderExecutive(current,stale);
  }
  function dockExecutiveChat(on){
    const fab=$("opmChatFab"),tools=bar.querySelector(".dr-actions");
    if(!fab||!tools)return;
    if(on&&active()&&session()){
      if(fab.parentNode!==tools)tools.appendChild(fab);
    }else if(fab.parentNode===tools)document.body.appendChild(fab);
  }
  const executiveSmall=window.matchMedia("(max-width:620px)");
  function syncDateMenu(){
    const menu=panel.querySelector(".ex-date-menu"),label=menu?.querySelector("[data-ex-range]");
    const from=$("dailyOpDateFrom")?.value,to=$("dailyOpDateTo")?.value;
    if(!label)return;
    const selected=from&&to?(from===to?execDate(to):"من "+(from.slice(0,7)===to.slice(0,7)?Number(from.slice(8)):execDate(from))+" إلى "+execDate(to)):"اختر الفترة";
    if(label.textContent!==selected)label.textContent=selected;
  }
  panel.addEventListener("change",ev=>{if(ev.target.id==="dailyOpDateFrom"||ev.target.id==="dailyOpDateTo")syncDateMenu();});
  const more=document.createElement("button");
  more.type="button";more.className="ev-options";
  more.textContent="خيارات";
  more.title="اختصارات الفترة والسجل والطباعة والتصدير";
  const extraTools=panel.querySelector(".ex-secondary");
  extraTools.id="dailyRegionalTools";
  more.setAttribute("aria-controls",extraTools.id);
  more.setAttribute("aria-expanded","false");
  extraTools.before(more);
  more.addEventListener("click",()=>{
    const open=more.getAttribute("aria-expanded")!=="true";
    more.setAttribute("aria-expanded",String(open));
    panel.toggleAttribute("data-tools-open",open);
    extraTools.open=open;
    const menu=root.querySelector(".ex-day-menu");
    if(menu)menu.open=open;
  });
  function tuneExecutiveTools(){
    if(mode==="compare"){
      const opened=panel.hasAttribute("data-tools-open");
      for(const el of panel.querySelectorAll(".ex-secondary,.ex-day-menu")){
        if(el.open!==opened)el.open=opened;
        delete el.dataset.execNarrow;
      }
      return;
    }
    for(const details of panel.querySelectorAll(".ex-secondary,.ex-day-menu")){
      const narrow=executiveSmall.matches;
      if(details.dataset.execNarrow!==String(narrow)){
        details.open=!narrow;
        details.dataset.execNarrow=String(narrow);
      }
    }
  }
  executiveSmall.addEventListener("change",()=>{tuneExecutiveTools();const menu=panel.querySelector(".ex-date-menu");const compact=bar.dataset.view==="compare"&&executiveSmall.matches;if(menu){menu.open=!compact;menu.dataset.compact=String(compact);}syncDateMenu();});
  function updateBar(on) {
    tuneExecutiveTools();
    const menu=panel.querySelector(".ex-date-menu");
    const compact=!!on&&executiveSmall.matches;
    if(menu&&menu.dataset.compact!==String(compact)){menu.open=!compact;menu.dataset.compact=String(compact);}
    syncDateMenu();
    dockExecutiveChat(on);
    for(const option of $("dailyOpRegion").options){
      if(option.value!=="all"&&!model.areas.includes(option.value))option.hidden=!!on;
    }
    // Scope wording describes the two-region comparison; other dashboard scopes remain untouched.
    for(const [id,label] of [["dailyOpDateFrom","من"],["dailyOpDateTo","إلى"]]){
      const el=$(id).closest("label")?.querySelector("span");
      setText(el,on?label:label+" تاريخ");
    }
    const allOption=$("dailyOpRegion")?.querySelector('option[value="all"]');
    if(allOption){const label=on?"قويسنا وبنها وقليوب":"قويسنا وبنها وقليوب";if(allOption.textContent!==label)allOption.textContent=label;}
    bar.hidden = false;
    bar.dataset.view = on ? "compare" : "overview";
    for (const b of bar.querySelectorAll("[data-mode]"))
      b.setAttribute("aria-pressed", String(b.dataset.mode === bar.dataset.view));
    const actions = bar.querySelector(".dr-actions");
    actions.hidden = !on;
    actions.querySelector("[data-refresh]").disabled = !!request||!current||root.hasAttribute("inert");
    const time = lastRead
      ? new Date(lastRead).toLocaleTimeString("ar-EG", {
          timeZone: "Africa/Cairo",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";
    // Avoid a flashing global status on every unrelated background request.
    const label = current?"تحديث تلقائي":request?"جارٍ تجهيز البيانات…":time?"تحديث تلقائي":"";
    if (actions.querySelector("small").textContent !== label)
      actions.querySelector("small").textContent = label;
  }
  bar.addEventListener("keydown", (event) => {
    const key = event.key;
    if (!event.target.closest("[data-mode]") || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(key))
      return;
    event.preventDefault();
    const view =
      key === "Home"
        ? "overview"
        : key === "End"
          ? "compare"
          : bar.dataset.view === "compare"
            ? "overview"
            : "compare";
    const next = bar.querySelector('[data-mode="' + view + '"]');
    next.focus({ preventScroll: true });
    next.click();
  });
  function state({ diff, actual, logged, key }) {
    return diff == null
      ? ["na", "غير متاح"]
      : !actual && !logged
        ? ["na", "لا نشاط"]
        : diff === 0
          ? ["ok", "مطابق"]
          : ["fit","psa"].includes(key) ? ["less",diff<0?"غير مطابق "+n(-diff):"راجع الفرق "+n(diff)]
          : diff > 0
            ? ["less", "نقص " + n(diff)]
            : ["more", "زيادة " + n(-diff)];
  }
  function badge(m) {
    const [k, label] = m.partial ? ["more", "جزئي"] : state(m);
    return `<span class="dr-pill dr-${k}">${k !== "na" ? icon(k) : ""}${label}</span>`;
  }
  function hero(c, observations) {
    const active = observations.filter((r) => r.diff != null && (r.actual || r.logged));
    const exact = active.filter((r) => r.diff === 0).length;
    const rate = active.length ? Math.round((100 * exact) / active.length) : null;
    const covered = new Set(active.map((m) => m.key)).size;
    const metricCount = covered === 1 ? "نشاط واحد" : covered === 2 ? "نشاطان" : covered + " أنشطة";
    const period = c.from === c.to ? fmt(c.to) : fmt(c.from) + " – " + fmt(c.to);
    function side(kind, title, sign) {
      const rows = active.filter((m) => sign * m.diff > 0);
      const count = rows.length;
      const amount = new Map();
      for (const m of rows) amount.set(m.key, (amount.get(m.key) || 0) + Math.abs(m.diff));
      const peak = [...amount].sort((a, b) => b[1] - a[1])[0];
      return `<button type="button" class="dr-kpi dr-kpi-${kind}" data-issues="${kind}" >
        <span class="dr-kpi-title"><i>${icon(kind)}</i>${title}${rows.length ? icon("back") : ""}</span>
        <span class="dr-kpi-fig"><b ${proofAttr(kind, "summary")}>${active.length ? n(count) : "—"}</b><small ${proofAttr(kind, "summary")}>${rows.length ? `${rows.length === 1 ? "في مقارنة واحدة" : "في " + n(rows.length) + " مقارنة"}` : ""}</small></span>
        <span class="dr-kpi-foot">${peak ? `الأعلى · ${activityLabels[peak[0]]} <b ${proofAttr(kind, "summary")}>${n(peak[1])}</b>` : active.length ? "لا توجد فروق في هذا الاتجاه" : "لا توجد مقارنات نشطة"}</span>
      </button>`;
    }
    return `<header class="dr-hero" aria-label="ملخص المقارنة للفترة">
      <section class="dr-score">
      <div role="button" tabindex="0" ${proofAttr("rate", "summary")} class="dr-ring" style="--arc:${rate || 0}%"><b>${rate === null ? "—" : rate + "%"}</b></div>
      <div><strong>${covered === 1 ? "تطابق " + activityLabels[active[0].key] : "تطابق التسجيل"}</strong><span ${proofAttr("rate", "summary")}>${active.length ? `${n(exact)} من ${n(active.length)} مقارنة · ${metricCount}` : "لا توجد مقارنات نشطة"}</span>
      <small>${e(c.label)} · <bdi dir="ltr">${period}</bdi></small></div></section>
      ${side("less", "نقص في التسجيل", 1)}${side("more", "زيادة في التسجيل", -1)}
    </header>`;
  }
  const legend = `<span class="dr-key"><span>الفعلي</span><span>المسجّل</span></span>`;
  const sapTab = "MOH · SAP_دوري_2026_AUTO";
  const excelTab = "MOH · Excel_Sync";
  const actualInfo = {
    survey: [
      "الطب المهني · مباردة الاورام 2025 (مصدر بيانات الموقع)",
      "A · رقم SAP، I · موقف التشغيل، J · الحالة، K · تاريخ اليوم (MDY)",
      "تطابق الحالة حرفيًا: تم عمل استبيان 2026 داخل العربي. يقتصر تاريخ التنفيذ على سنة 2026 ويحسب رقم SAP مرة في يوم التنفيذ. النطاق قويسنا وبنها وقليوب فقط.",
    ],
    fit: [
      "MOH · تابة MOH",
      "موقف I وتاريخ التنفيذ J",
      "المطابق لتسجيلنا فقط لنفس يوم التسجيل والمجموعة، دون المعمل فقط.",
    ],
    psa: [
      "MOH · تابة MOH",
      "موقف O وتاريخ التنفيذ P",
      "المطابق لتسجيلنا فقط لنفس يوم التسجيل والمجموعة. طلبات PSA المنفصلة حسب المتابعة.",
    ],
    initiative: [
      "MOH · SAP_مبادرة_2026_AUTO",
      "A رقم العامل · B تاريخ الحجز Created On",
      "حجوزات المبادرات حسب تاريخ الإنشاء ومنطقة العامل في المرجع.",
    ],
    periodic: [sapTab, "C · General-Per", "الدوري مرة لكل ساب في يوم الأداء. يحدّد العمود D منطقة الحجز."],
    repeat: [sapTab, "C · Consul - Gen", "التردد مستقل عن الدوري بنفس قاعدة إزالة التكرار."],
  };
  const registeredInfo = {
    survey: [
      "المبادرات",
      "F · عمل استبيان علي الوزارة",
      "مجموع الاستبيانات الجديدة، دون الاستبيانات السابقة أو إجمالي المراجعات.",
    ],
    initiative: ["المبادرات", "M · مبادرة الأمراض المزمنة", "مجموع حجوزات المبادرة المسجلة للتمريض."],
    fit: ["Excel_Sync", "H · استلام أنبوبة FIT", "إجمالي حالات الاستلام المؤكدة في متابعة تسجيل المعمل؛ توزيع الأسماء منفصل."],
    psa: ["Excel_Sync", "I · موقف تحليل PSA", "إجمالي سحب العينات المؤكد في متابعة تسجيل المعمل؛ توزيع الأسماء منفصل."],
    p1: ["الكشف الدوري", "G · P1", "مجموع تسجيلات P1."],
    p2: ["الكشف الدوري", "H · P2", "مجموع تسجيلات P2."],
    periodic: ["الكشف الدوري", "G + H · P1 + P2", "عمل الفريق المسجّل في بندي الدوري دون التردد."],
    repeat: ["الكشف الدوري", "J · Consulation", "مجموع زيارات التردد المسجلة."],
  };
  const sapKind = (k) => ["periodic", "repeat"].includes(k);
  function describe(c, k, actual) {
    const info = actual ? actualInfo[k] : registeredInfo[k];
    if (!info) return [];
    let [book, field, formula] = info;
    const lab = k === "fit" || k === "psa";
    const src = actual
      ? sapKind(k)
        ? c.team.sap
        : null
      : lab
        ? null
        : c.team[["survey", "initiative"].includes(k) ? "initiative" : "periodic"];
    if (actual && sapKind(k)) {
      field += " · B تاريخ الأداء · D المستخدم Changed by";
      formula +=
        " الحسابات المعتمدة فقط. قويسنا WAAHM63 وARAHMA01، بنها AMABDE33، قليوب AHUSSI10. تُستبعد الحسابات الأخرى والحجوزات المتعارضة.";
    } else if (!actual) {
      book = lab ? excelTab : "الطب المهني · " + book;
      if (lab) formula += " التاريخ K ومسؤول العيادة L. المقارنة مع سجل المعمل في MOH.";
      else
        formula +=
          " التاريخ B، والمسؤول " +
          (info[0] === "المبادرات" ? "E" : "F") +
          (src?.homeOnly ? "، والتوزيع حسب مقر التمريض." : "، والمنطقة C.") +
          " تُقبل الأسماء المعتمدة عند وجود تطابق فريد فقط.";
    }
    const stamp = src?.extract
      ? "ملف خاص حتى " + fmt(src.through)
      : src?.saved
        ? "قراءة محفوظة من " + new Date(src.readAt).toLocaleTimeString("ar-EG", { timeZone: "Africa/Cairo" })
        : src?.homeOnly
          ? "متاح حتى " + fmt(src.through)
          : src?.readAt
            ? "قراءة الشيت عند " +
              new Date(src.readAt).toLocaleTimeString("ar-EG", { timeZone: "Africa/Cairo" })
            : "";
    return [book, field, formula, stamp];
  }
  const proofAttr = (key, side, date = "", region = "", id = "", detail = "") =>
    `data-proof="${e(key)}" data-side="${side}" data-when="${date}" data-area="${e(region)}" data-id="${e(id)}" data-part="${detail}" title="عرض مصدر الرقم وطريقة حسابه"`;
  const figure = (v, key, side, date = "", region = "", id = "", part = "") =>
    `<button type="button" class="dr-figure" ${proofAttr(key, side, date, region, id, part)}>${n(v)}</button>`;
  function closeProof() {
    const dialog = $("drProof");
    dialog?.close?.();
    dialog?.remove();
    if(dialog)queue();
  }
  function showSimplePerson(id,region,k,multi){
    const c=current;if(!c||!session()||!visible()||!id||!region)return;
    const keys=activityKeysFor(k),group=multi?c.ledger:[...c.days.get(day).values()];
    const row=projection(c).get(services.find(r=>r.k===k).id).people.find(r=>r.person.id===id&&r.region===region);
    if(!row)return;
    closeProof();
    const when=multi?"":day,span=multi?fmt(c.from)+" – "+fmt(c.to):fmt(day);
    const cell=(metric,label)=>{
      const v=row.values[metric];if(!v)return `<div class="dr-line"><span>${label}</span><b>—</b></div>`;
      return `<div class="dr-line"><span>${label}</span><span>${figure(v[0],metric,"logged",when,region,id,"solo")}${v[1]?` · مشترك ${figure(v[1],metric,"logged",when,region,id,"joint")}`:""}</span></div>`;
    };
    const dlg=document.createElement("dialog");dlg.id="drProof";dlg.setAttribute("aria-labelledby","drProofName");
    dlg.innerHTML=`<header><div><small>شغل الفريق</small><h2 id="drProofName">${e(row.person.name)}</h2></div><button type="button" autofocus aria-label="إغلاق">×</button></header>
      <div class="dr-proofbody"><p>${e(areaName(c,region))} · <bdi dir="ltr">${span}</bdi></p><section><h3>تفاصيل التسجيل</h3>${k==="clinicTotal"?cell("periodic","الدوري")+cell("p1","P1")+cell("p2","P2")+cell("repeat","التردد"):k==="samples"?cell("fit","استلام FIT")+cell("psa","سحب PSA"):cell("survey","استبيانات جديدة")}<p>المشترك محسوب مرة واحدة في إجمالي الفريق.</p></section></div>`;
    root.append(dlg);dlg.querySelector("header button").onclick=closeProof;
    dlg.onclick=ev=>{if(ev.target===dlg)closeProof();};dlg.onclose=()=>{dlg.remove();queue();};
    if(dlg.showModal)dlg.showModal();else dlg.setAttribute("open","");
  }
  function traceParts(c, group, k, actual, value) {
    if (!value) return "";
    const totals = new Map();
    const plus = (name, amount) => {
      if (amount > 0) totals.set(name, (totals.get(name) || 0) + amount);
    };
    if (actual && sapKind(k)) {
      const selected = new Set(group.map((r) => r.date + "|" + r.region));
      if (c.team.sap) {
        const accounts = ["WAAHM63", "ARAHMA01", "AMABDE33", "AHUSSI10"];
        for (const [date, ...v] of c.team.sap.rows) {
          accounts.forEach((login, i) => {
            const region = model.areas[i < 2 ? 0 : 1];
            if (
              !selected.has(date + "|" + region) ||
              (c.town && i >= 2 && (i === 2 ? "banha" : "qalyoub") !== c.town)
            )
              return;
            plus(login, (k === "repeat" ? 0 : v[2 * i]) + (k === "periodic" ? 0 : v[2 * i + 1]));
          });
        }
      } else if(c.personDay){
        for(const row of group)for(const source of row.clinic||[])
          if(source?.hasBookings&&!source.invalid.includes(k))plus(source.area,source[k]);
      } else {
        for (const row of c.bookings?.values() || []) {
          if (!selected.has(row.date + "|" + row.region) || row.protocol !== k)
            continue;
          if (c.town && row.region === model.areas[1] && row.town !== c.town) continue;
          plus(row.users.size === 1 ? [...row.users][0] : "أكثر من حساب لنفس الحجز", 1);
        }
      }
    } else if (!actual) {
      const names = new Map(c.people.map((x) => [x.id, x.name]));
      for (const row of group) {
        if (c.total([row], k, "counts") === null) continue;
        for (const [id, data] of row.people) plus(names.get(id), data.solo[k]);
        plus("مشترك · مرة واحدة", row.shared[k]);
      }
    } else {
      for (const row of group) plus(areaName(c, row.region), c.total([row], k, "actual"));
    }
    if (!totals.size || [...totals.values()].reduce((a, b) => a + b, 0) !== value) return "";
    return `<details class="dr-audit-split"><summary>${actual ? (sapKind(k) ? "حسب منطقة الحجز" : "حسب المنطقة") : "تسجيلات الأفراد"} · ${n(value)}</summary>
       ${[...totals]
         .sort((a, b) => b[1] - a[1])
         .map(([name, v]) => `<div class="dr-line"><bdi>${e(name)}</bdi><b>${n(v)}</b></div>`)
         .join("")}</details>`;
  }
  function showProof(el) {
    const c = current;
    if (!session() || !visible() || !c) return;
    if(el.dataset.side!=="activity-total"&&el.dataset.side!=="balance")ensureSummary(c);
    closeProof();
    const { proof: k, side, when, area, id, part } = el.dataset;
    const period = when ? fmt(when) : c.from === c.to ? fmt(c.to) : fmt(c.from) + " – " + fmt(c.to);
    const group = (when ? [...(c.days.get(when)?.values()||[])] : c.ledger).filter((r) => !area || area === r.region);
    const meta = model.measures.find((m) => m[0] === k);
    let title =
      meta?.[1] ||
      {
        p1: "P1",
        p2: "P2",
        rate: "تطابق التسجيل",
        less: "نقص في التسجيل",
        more: "زيادة في التسجيل",
        active: "التمريض النشط",
        unknown: "حجوزات غير منسوبة",
        issues: "مراجعة الفروق",
      }[k];
    const name = id ? c.people.find((p) => p.id === id)?.name : "";
    let body = "";
    if(side==="activity-total"){
      const cached=projection(c).get(services.find(r=>r.k===k)?.id),total=(!when||c.from===c.to)&&(area?cached?.regional.get(area):cached?.total)||activityPeriod(c,k,group),keys=activityKeysFor(k),source=k==="samples"?"تسجيل المعمل المطابق لتسجيلنا":k==="clinicTotal"?"حجز SAP":"تنفيذ الموقع";
      title=serviceLabel(k);
      const f=part==="details"?null:part;
      const label=k==="samples"?"FIT + PSA":k==="clinicTotal"?"الدوري + التردد":"الاستبيانات";
      const safe=(metric,side)=>c.total(group,metric,side);
      const displayMetric=metric=>({fit:"استلام FIT",psa:"سحب PSA",periodic:"الدوري",repeat:"التردد",survey:"استبيانات جديدة"}[metric]);
      const line=(metric)=>`<div class="dr-line"><span>${displayMetric(metric)}</span><span>${figure(safe(metric,"actual"),metric,"actual",when,area)} / ${figure(safe(metric,"counts"),metric,"logged",when,area)}</span></div>`;
      body=`<section><h3>${title} <b>${f?n(total[f]):""}</b></h3><p>${source} − تسجيل التمريض = الفرق</p><p>${n(total.actual)} − ${n(total.logged)} = ${n(total.diff)}</p>${total.coverage?`<p>الفرق للمقارنات المشتركة فقط: ${n(total.matchA)} − ${n(total.matchL)} = ${n(total.matchedDiff)}. آخر يوم فعلي ${fmt(total.aLast)}، آخر يوم تمريض ${fmt(total.lLast)}.</p>`:""}<p>${label} · القيم حسب الفترة والمنطقة المختارتين.</p>${keys.map(line).join("")}${k==="samples"?`<p>تسجيلنا (Excel_Sync) لكل الأسماء · ${n(total.ours)}</p>`:""}${k==="clinicTotal"?`<p>تصنيف الدوري في التمريض P1: ${n(c.total(group,"p1","counts"))} · P2: ${n(c.total(group,"p2","counts"))}</p>`:""}</section>`;
      if(total.actual==null||total.logged==null)body+="<p>المصدر غير مكتمل. لا يُحسب الفرق بالتخمين.</p>";
    }else if (side === "balance") {
      [title, body] = targetExplanation(c, when, k, part);
    } else if (side === "summary") {
      const notes = {
        rate: "نسبة التطابق = عدد المقارنات المتساوية ÷ المقارنات المتاحة النشطة × ١٠٠. تُحسب لكل يوم ومنطقة ونشاط. تُستبعد القيم الناقصة وحالات الصفر على الجانبين وصف المجموع.",
        less: "عدد المقارنات التي يزيد فيها المصدر عن تسجيل الفريق. لا تُخصم الزيادات من هذا الرقم.",
        more: "عدد المقارنات التي يزيد فيها تسجيل الفريق على المصدر، لكل يوم ومنطقة ونشاط على حدة.",
        active:
          "عدد الأسماء المختلفة التي لها تسجيل فردي أو مشترك خلال اليوم، حتى لو عمل نفس الشخص في منطقتين.",
        unknown: "سجلات SAP ذات حساب غير معتمد أو فارغ أو متعارض من العمود D. لا تدخل في إجمالي المناطق.",
        issues:
          "كل اختلاف بين العددين في يوم ومنطقة ونشاط يُعد فرقًا. تشمل الملاحظات أخطاء التسجيل والأعداد خارج قائمة التمريض.",
      };
      const split = ["less", "more"].includes(k)
        ? model.measures
            .slice(0, 6)
            .map(([key, label]) => {
              const v = c.summary.issues.reduce(
                (acc, { m }) =>
                  acc + (key === m.key && (k === "less" ? m.diff > 0 : m.diff < 0) ? Math.abs(m.diff) : 0),
                0,
              );
              return v ? `<div class="dr-line"><span>${e(label)}</span><b>${n(v)}</b></div>` : "";
            })
            .join("")
        : "";
      body = `<section><h3>${e(el.textContent.trim())}</h3><p>${notes[k]}</p>${split}</section>`;
    } else {
      const summary = c.comparison(group).find((m) => m.key === k);
      const both = side === "diff";
      const detail = (actual) => {
        const [book, field, formula, stamp] = describe(c, k, actual);
        const type = actual
          ? "actual"
          : part === "outside"
            ? "outside"
            : part === "shared"
              ? "shared"
              : "counts";
        const scope = c.coverage(group, k, type);
        const total = (metric) => {
          const z = c.coverage(group, metric, type);
          if (z.value === null || !id) return z.value;
          return group.reduce(
            (v, r) => v + (r.people.get(id)?.[part === "joint" ? "joint" : "solo"]?.[metric] || 0),
            0,
          );
        };
        const value = total(k);
        const src = actual ? (sapKind(k) ? c.team.sap : null) : c.team[meta?.[4] || "periodic"];
        let note = "";
        if (value == null) {
          if (actual && sapKind(k) && c.legacyBookings)
            note =
              "لا توجد بيانات العمود D لتحديد صاحب الحجز. استُبعد توزيع موقع العمل. استخدم ملف الاستكمال.";
          else if (src?.through && (when || c.from) > src.through)
            note = "الفترة بعد نهاية التغطية في " + fmt(src.through) + ".";
          else if (src?.homeOnly && c.town) note = "المصدر لا يفصل بنها عن قليوب. استخدم ملف الاستكمال.";
          else if (group.some((r) => r.invalid.has(k))) note = "قيمة غير رقمية في السجل. استُبعدت من الحساب.";
          else
            note = request
              ? "جارٍ قراءة المصدر."
              : "لم تتوفر بيانات هذا المصدر أو أحد أعمدته المطلوبة. جرّب التحديث.";
        } else if (scope.partial)
          note =
            "إجمالي جزئي من " +
            fmt(scope.first) +
            " حتى " +
            fmt(scope.last) +
            " ضمن البيانات المتاحة. لا يُحسب فرق لإجمالي ناقص.";
        else if (value === 0) note = "المصدر متاح ولم تُحسب حالات مطابقة داخل النطاق.";
        const parts=!actual && k==="periodic"?["p1","p2"]:[];
        const label = actual
          ? "الفعلي من الموقع"
          : part === "outside"
            ? "خارج الفريق"
            : part === "shared" || part === "joint"
              ? "المسجّل المشترك"
              : id
                ? "التسجيل الفردي"
                : "المسجّل باسم التمريض";
        const extra = parts
          .map((m) => `<span>${activityLabels[m] || m.toUpperCase()} <b>${n(total(m))}</b></span>`)
          .join("");
        return `<section class="dr-src-${actual ? "a" : "l"}">
          <h3>${label}<b>${n(value)}</b></h3>
          <strong><bdi>${e(book)}</bdi></strong><p class="dr-fields">${field
            .split(" · ")
            .map((z) => `<bdi>${e(z)}</bdi>`)
            .join(" · ")}</p>
          ${extra ? `<div class="dr-parts">${extra}</div>` : ""}<p>${e(formula)}</p>
          ${stamp ? `<small>${e(stamp)}</small>` : ""}
          ${note ? `<p class="dr-reason">${e(note)}</p>` : ""}
          ${!id && !part ? traceParts(c, group, k, actual, value) : ""}</section>`;
      };
      if (!id && meta && (!part || both) && !summary.partial && summary.diff !== null) {
        const status =
          summary.diff === null
            ? "الفرق غير محسوب لعدم اكتمال الطرفين"
            : summary.diff === 0
              ? "العددان متساويان"
              : state(summary)[1];
        body = `<div class="dr-equation"><span>الفعلي − المسجّل</span><b dir="ltr">${n(summary.actual)} − ${n(summary.logged)} = ${n(summary.diff)}</b></div><p>${status}</p>`;
      }
      if (both && summary.diff === null)
        body += "<p>لا يمكن حساب الفرق قبل اكتمال المصدرين لنفس الفترة والمنطقة.</p>";
      body += both ? detail(true) + detail(false) : detail(side === "actual");
      if (!actualInfo[k] || id || part === "shared" || part === "joint")
        body += "<p>يظهر العمل المشترك لكل مشارك، ويُحسب مرة واحدة في إجمالي الفريق.</p>";
    }
    const dlg = document.createElement("dialog");
    dlg.id = "drProof";
    dlg.setAttribute("aria-labelledby", "drProofName");
    dlg.innerHTML = `<header><div><small>مصدر الرقم</small><h2 id="drProofName">${e(title)}</h2></div><button type="button" autofocus aria-label="إغلاق">×</button></header>
    <div class="dr-proofbody"><p>${name ? e(name) + " · " : ""}${e(area ? areaName(c, area) : c.label)} · <bdi dir="ltr">${period}</bdi></p>${body}</div>`;
    root.append(dlg);
    dlg.querySelector("button").onclick = closeProof;
    dlg.onclick = (ev) => {
      if (ev.target === dlg) closeProof();
    };
    dlg.onclose = () => {dlg.remove();queue();};
    if (dlg.showModal) dlg.showModal();
    else dlg.setAttribute("open", "");
  }
  root.addEventListener(
    "click",
    (ev) => {
      const el = ev.target.closest("[data-proof]");
      if (!el) return;
      ev.preventDefault();
      ev.stopPropagation();
      showProof(el);
    },
    true,
  );
  root.addEventListener("keydown", (ev) => {
    if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches("[data-proof]:not(button)")) {
      ev.preventDefault();
      showProof(ev.target);
    } else if (ev.key === "Escape") closeProof();
  });

  function comparison(rows, issues) {
    const order = ["survey", "fit", "psa", "initiative", "periodic", "repeat"];
    return `<section class="dr-card dr-comp"><header><h3>${icon("chart")} مقارنة الأنشطة</h3><small>التحاليل هنا من تسجيلنا · المس الرقم للمصدر</small></header>
    <div class="dr-grid dr-tablehead"><span>النشاط</span><span class="dr-a">الفعلي<small>من الموقع</small></span><span class="dr-l">المسجّل<small>التمريض</small></span><span>الفرق</span></div>
    ${order
      .map((key) => {
        const m = rows.find((x) => x.key === key);
        const title=m.title;
        const cell = (v, side, info) =>
          `<button type="button" class="dr-num ${side === "actual" ? "dr-a" : "dr-l"}" ${proofAttr(key, side)} aria-label="${title} · ${side === "actual" ? "الفعلي" : "المسجل"} ${n(v)} · عرض المصدر"><b>${n(v)}</b>${info.partial ? "<small>جزئي</small>" : ""}</button>`;
        return `<div class="dr-grid dr-item " data-metric="${key}" data-chosen="${key === metric}">
        <button type="button" data-metric="${key}" data-focus="${key}" aria-pressed="${key === metric}" class="dr-activity"><i>${icon(key)}</i>${title}</button>
        ${cell(m.actual, "actual", m.a)}${cell(m.logged, "logged", m.l)}
        <button type="button" class="dr-diff" ${proofAttr(key, "diff")} aria-label="فرق ${title} وطريقة حسابه">
        ${m.diff === 0 && issues.has(key) ? '<span class="dr-pill dr-more">فروق تفصيلية</span>' : badge(m)}
        </button></div>`;
      })
      .join("")}
    <div class="dr-foot">${rows.some((r) => r.diff == null) ? "— تعني أن العدد غير متاح. " : ""}اختر اسم النشاط لعرض الرسم، أو اضغط الفرق لمراجعة الحساب.</div></section>`;
  }
  function areaName(c, region) {
    return region === model.areas[1] && c.town ? (c.town === "banha" ? "بنها" : "قليوب") : labels[region];
  }
  function detail(c, selected, byDay) {
    const group = byDay.get(day);
    const values = group.map((r) => ({
      ...c.comparison([r]).find((m) => m.key === metric),
      region: r.region,
    }));
    const days = c.dates,
      idx = days.indexOf(day),
      start = Math.max(0, Math.min(idx - 3, days.length - 7));
    const daily = days
      .slice(start, start + 7)
      .reverse()
      .map((date) => ({ ...c.comparison(byDay.get(date)).find((m) => m.key === metric), date }));
    const peak = Math.max(1, ...daily.flatMap((m) => [m.actual, m.logged]));
    const areaMax = Math.max(1, ...values.flatMap((m) => [m.actual, m.logged]));
    const available = daily.some((m) => m.logged != null || m.actual != null);
    const chart =
      days.length > 1 && available
        ? `<div class="dr-plot" dir="ltr" aria-label="تطور الأعداد خلال الأيام">
    ${daily
      .map(
        (
          m,
        ) => `<button type="button" data-day="${m.date}" data-focus="graph${m.date}" aria-pressed="${m.date === day}" aria-label="${fmt(m.date)} · الفعلي ${n(m.actual)}، المسجل ${n(m.logged)}">
    <span>${[m.actual, m.logged].map((v, i) => `<i ${proofAttr(metric, i ? "logged" : "actual", m.date)} style="height:${(100 * (v || 0)) / peak}%"><b>${n(v)}</b></i>`).join("")}</span><small>${short(m.date)}</small></button>`,
      )
      .join("")}</div>`
        : "";
    const composition = () => {
      if (metric!=="periodic") return "";
      return `<div class="dr-breakout">المسجّل <bdi>P1 · ${figure(c.total(group, "p1", "counts"), "p1", "logged", day)}</bdi> <bdi>P2 · ${figure(c.total(group, "p2", "counts"), "p2", "logged", day)}</bdi> ${metric === "combined" ? "تردد · " + figure(c.total(group, "repeat", "counts"), "repeat", "logged", day) : ""}</div>`;
    };
    const total = c.comparison(group).find((m) => m.key === metric);
    const sum = `<div class="dr-focusday"><bdi>${fmt(day)}</bdi><span>فعلي ${figure(total.actual, metric, "actual", day)}</span><span>مسجّل ${figure(total.logged, metric, "logged", day)}</span><button type="button" class="dr-diff" ${proofAttr(metric, "diff", day)}>${badge(total)}</button></div>`;
    const track = (v, title, logged, region) =>
      `<div class="dr-track ${logged ? "dr-logged" : ""}"><span>${title}</span><i><b style="width:${(100 * (v || 0)) / areaMax}%"></b></i>${figure(v, metric, logged ? "logged" : "actual", day, region)}</div>`;
    const areaRows = values
      .map(
        (m) => `<div class="dr-area">
      <div><strong>${areaName(c, m.region)}</strong><button type="button" class="dr-diff" ${proofAttr(metric, "diff", day, m.region)}>${badge(m)}</button></div>
      ${track(m.actual, "الفعلي", false, m.region)}${track(m.logged, "المسجّل", true, m.region)}
    </div>`,
      )
      .join("");
    return `<section class="dr-card dr-detail ${chart ? "is-trend" : "is-day"}">
      <header><h3>${icon(metric)}${selected.title}</h3>${legend}</header>
      ${chart}${sum}
      <div class="dr-distribution">${areaRows}</div>
      ${composition()}
      <div class="dr-foot">${total.shared ? `منه مشترك · ${figure(total.shared, metric, "logged", day, "", "", "shared")}<span> · </span>` : ""}${e(selected.hint)}</div>
    </section>`;
  }

  const activityKeys = ["survey", "periodic", "repeat", "initiative", "fit", "psa"];
  const activityLabels = {
    survey: "استبيانات",
    fit: "استلام FIT",
    psa: "سحب PSA",
    periodic: "دوري",
    repeat: "تردد",
    initiative: "مبادرة",
  };
  function staffCards(c, byDay, people) {
    const group = byDay.get(day);
    const ordered = activityKeys.includes(metric)
      ? [metric, ...activityKeys.filter((k) => k !== metric)]
      : activityKeys;
    const totals = Object.fromEntries(activityKeys.map((k) => [k, c.total(group, k, "counts")]));
    function member(r) {
      const id = e(r.person.id),
        name = e(r.person.name),
        values = r.values;
      const initials = r.person.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0])
        .join(" ");
      const lines = ordered
        .flatMap((k) => {
          const pair = values[k];
          if (!pair || !(pair[0] || pair[1])) return [];
          const [solo, shared] = pair;
          const split =
            k === "periodic"
              ? `<small><bdi ${proofAttr("p1", "logged", day, r.region, r.person.id, "solo")}>P1 ${n(values.p1?.[0])}</bdi> · <bdi ${proofAttr("p2", "logged", day, r.region, r.person.id, "solo")}>P2 ${n(values.p2?.[0])}</bdi></small>`
              : "";
          const percentage = totals[k] ? (100 * solo) / totals[k] : 0;
          return [
            `<span class="dr-entry ${k === metric ? "chosen" : ""}"><span>${activityLabels[k]}</span>
        ${solo ? `<b ${proofAttr(k, "logged", day, r.region, r.person.id, "solo")}>${n(solo)}</b>` : ""}${shared ? `<em ${proofAttr(k, "logged", day, r.region, r.person.id, "joint")}>مشترك ${n(shared)}</em>` : ""}
        ${person ? `${split}<span class="dr-personbar"><i style="width:${percentage}%"></i></span>` : ""}</span>`,
          ];
        })
        .join("");
      return `<article class="dr-member"><button type="button" data-nurse="${id}" class="dr-profile" data-focus="nurse-${id}" aria-pressed="${!!person}">
       <span class="dr-avatar">${e(initials)}</span>
       <strong>${name}${r.external ? "<small>مشاركة خارجية</small>" : ""}</strong>
       <span class="dr-entries">${lines || "لا توجد تسجيلات متاحة"}</span>
       ${icon(person ? "team" : "back")}</button></article>`;
    }
    const groups = c.regions
      .map((region) => {
        const rows = people.filter((r) => r.region === region);
        const active = rows.filter((r) => r.active),
          inactive = rows.filter((r) => !r.active);
        if (!rows.length) return "";
        const amount = c.total(
          group.filter((r) => r.region === region),
          metric,
          "counts",
        );
        return `<section class="dr-unit ${region === model.areas[0] ? "dr-q" : "dr-b"}">
      <div class="dr-unit-head"><h4><i></i>${areaName(c, region)}</h4>
      ${person ? "" : `<span><bdi>${activityLabels[metric]}</bdi> ${figure(amount, metric, "logged", day, region)}</span>`}</div>
      ${active.map(member).join("")}
      ${inactive.length ? `<div class="dr-quiet"><small>بدون تسجيل ظاهر</small>${inactive.map((r) => `<button type="button" data-nurse="${e(r.person.id)}">${e(r.person.name)}</button>`).join("")}</div>` : ""}
      </section>`;
      })
      .filter(Boolean);
    return `<div class="dr-person-board">
      ${person ? profile(c) : ""}
      <div class="dr-members ${groups.length === 1 ? "one" : ""} ${person ? "single" : ""}">${groups.join("") || `<p class="dr-empty">${request ? "جارٍ تحميل التمريض…" : person ? "لا يوجد سجل لهذا الفرد في النطاق المحدد" : "لا توجد بيانات أفراد متاحة"}</p>`}</div>
    </div>`;
  }

  function profile(c) {
    const selected = c.people.find((p) => p.id === person);
    if (!selected) return "";
    const series = c.dates.map((d) => {
      const records = [...c.days.get(d).values()];
      const activeRows = records.filter((r) => r.people.has(person));
      const hasData = records.every((r) => c.total([r], metric, "counts") !== null);
      const count = hasData ? activeRows.reduce((s, r) => s + r.people.get(person).solo[metric], 0) : null;
      const joint = hasData ? activeRows.reduce((s, r) => s + r.people.get(person).joint[metric], 0) : null;
      return { d, count, joint };
    });
    const peak = Math.max(1, ...series.map((s) => s.count || 0));
    const pos = Math.min(Math.max(0, c.dates.indexOf(day) - 3), Math.max(0, c.dates.length - 7));
    return `<section class="dr-history"><div><h3>${e(selected.name)}</h3><small>${activityLabels[metric]} · العمل الفردي</small><button type="button" data-nurse="">عرض كل التمريض</button></div>
    ${
      series.length > 1
        ? `<div class="dr-sequence" dir="ltr">${series
            .slice(pos, pos + 7)
            .reverse()
            .map(
              (s) =>
                `<button type="button" data-day="${s.d}" aria-pressed="${day === s.d}" title="فردي ${n(s.count)} · مشترك ${n(s.joint)}"><b ${proofAttr(metric, "logged", s.d, "", person, "solo")}>${n(s.count)}</b><i style="height:${((s.count || 0) * 36) / peak}px"></i><small>${short(s.d)}</small></button>`,
            )
            .join("")}</div>`
        : ""
    }</section>`;
  }
  function paintIssues() {
    const audit = root.querySelector(".dr-audit");
    if (!audit?.open || !current) return;
    const issues = current.summary.issues.filter(
      ({ m }) => issueKind === "all" || (issueKind === "less" ? m.diff > 0 : m.diff < 0),
    );
    for (const button of audit.querySelectorAll("[data-issues]"))
      button.setAttribute("aria-pressed", String(button.dataset.issues === issueKind));
    const size = 24,
      pages = Math.ceil(issues.length / size);
    gapPage = Math.max(0, Math.min(gapPage, pages - 1));
    const box = audit.querySelector(".dr-gaps");
    box.innerHTML = issues
      .slice(gapPage * size, gapPage * size + size)
      .map(
        ({ r, m }) =>
          `<button type="button" data-day="${r.date}" data-metric="${m.key}"><bdi>${fmt(r.date)}</bdi><span>${areaName(current, r.region)}</span><strong>${m.title}</strong><span ${proofAttr(m.key, "diff", r.date, r.region)}>الفعلي ${n(m.actual)} · المسجل ${n(m.logged)}</span><span ${proofAttr(m.key, "diff", r.date, r.region)}>${badge(m)}</span></button>`,
      )
      .join("");
    if (!issues.length) box.innerHTML = `<p class="dr-empty">لا يوجد فرق مسجّل في المقارنات المتاحة.</p>`;
    box.scrollTop = 0;
    audit.querySelector(".dr-paging").innerHTML =
      pages > 1
        ? `<button type="button" data-gap="-1" ${gapPage ? "" : "disabled"}>السابق</button><span>${gapPage + 1} / ${pages}</span><button type="button" data-gap="1" ${gapPage + 1 >= pages ? "disabled" : ""}>التالي</button>`
        : "";
  }
  root.addEventListener(
    "toggle",
    (ev) => {
      if (ev.target.matches(".dr-audit[open]")) paintIssues();
    },
    true,
  );

  function table(c, byDay) {
    const rows = c.individuals(day),
      idx = c.dates.indexOf(day);
    const people = rows
      .filter((r) => !person || r.person.id === person)
      .sort((a, b) => (b.values[metric]?.[0] || 0) - (a.values[metric]?.[0] || 0));
    const max = Object.fromEntries(
      fields.map((k) => [k, Math.max(1, ...rows.map((r) => r.values[k]?.[0] || 0))]),
    );
    const heading = `<tr><th>فرد التمريض</th>${cols.map((col, i) => `<th class="${fields[i] === metric ? "dr-highlight" : ""}">${col}</th>`).join("")}</tr>`;
    const joint = byDay.get(day).some((r) => fields.some((k) => r.shared[k]));
    function totalRow(title, type) {
      return `<tr><th>${title}</th>${fields.map((k, i) => `<td data-title="${cols[i]}">${figure(c.total(byDay.get(day), k, type), k, "logged", day, "", "", type === "shared" ? "shared" : "")}</td>`).join("")}</tr>`;
    }
    return `<section class="dr-card dr-persons">
    <header><h3>${icon("team")} تسجيلات الأفراد <span role="button" tabindex="0" ${proofAttr("active", "summary", day)} class="dr-count">${n(new Set(rows.filter((p) => p.active).map((p) => p.person.id)).size)} نشط</span></h3>
      <div class="dr-controls"><div class="dr-days">
      <button data-focus="older" data-day="${c.dates[idx + 1] || ""}" type="button" aria-label="اليوم الأقدم" ${idx + 1 >= c.dates.length ? "disabled" : ""}>${icon("forward")}</button>
      <select aria-label="يوم التفاصيل" data-focus="day" id="drDay">${c.dates.map((d) => `<option value="${d}" ${d === day ? "selected" : ""}>${fmt(d)}</option>`).join("")}</select>
      <button data-focus="later" data-day="${c.dates[idx - 1] || ""}" type="button" aria-label="اليوم الأحدث" ${idx === 0 ? "disabled" : ""}>${icon("back")}</button></div>
      <select id="drPerson" data-focus="person" aria-label="فرد التمريض"><option value="">كل التمريض</option>
      ${c.people.map((p) => `<option value="${e(p.id)}" ${p.id === person ? "selected" : ""}>${e(p.name)}</option>`).join("")}</select></div></header>
    <div class="dr-layout"><div class="dr-tabs" role="group" aria-label="عرض شغل الأفراد">
      <button data-layout="cards" data-focus="cards" type="button" aria-pressed="${layout === "cards"}">${icon("team")}حسب المنطقة</button>
      <button data-layout="table" data-focus="table" type="button" aria-pressed="${layout === "table"}">${icon("list")}جدول تفصيلي</button>
    </div><label>ترتيب حسب <select id="drSort" data-focus="order">${[...activityKeys].map((k) => `<option value="${k}" ${metric === k ? "selected" : ""}>${activityLabels[k]}</option>`).join("")}</select></label></div>
    ${
      layout === "cards"
        ? staffCards(c, byDay, people)
        : `<div class="dr-scroll" tabindex="0" role="region" aria-label="تفاصيل شغل التمريض">
    <table><thead>${heading}</thead>
    <tbody>${
      people
        .map(
          (
            r,
          ) => `<tr><th scope="row">${e(r.person.name)}<small>${areaName(c, r.region)}${r.external ? " · مع مشارك من خارج الفريق" : ""}</small></th>
    ${fields
      .map((k, i) => {
        const v = r.values[k];
        return `<td data-title="${cols[i]}" class="${k === metric ? "dr-highlight" : ""}">${v ? `<span tabindex="0" role="button" ${proofAttr(k, "logged", day, r.region, r.person.id, "solo")} class="dr-value ${v[0] ? "" : "dr-zero"}" style="--fraction:${(v[0] * 100) / max[k]}%">${n(v[0])}</span>${v[1] ? `<small tabindex="0" role="button" ${proofAttr(k, "logged", day, r.region, r.person.id, "joint")} class="dr-joint">مشترك ${n(v[1])}</small>` : ""}` : figure(null, k, "logged", day, r.region, r.person.id, "solo")}</td>`;
      })
      .join("")}</tr>`,
        )
        .join("") ||
      `<tr><td colspan="10">${request ? "جارٍ تحميل قائمة التمريض…" : person ? "لا يوجد سجل لهذا الفرد في النطاق المحدد" : "تعذّر تحميل قائمة التمريض"}</td></tr>`
    }</tbody>
    ${rows.length && !person ? `<tfoot>${joint ? totalRow("المشترك ضمن الإجمالي", "shared") : ""}${totalRow("إجمالي الفريق", "counts")}</tfoot>` : ""}</table></div>`
    }
    <div class="dr-foot">اختر اسمًا لعرض تفاصيله. يُحسب العمل المشترك مرة واحدة في الإجمالي.</div>
    </section>`;
  }
  function ensureSummary(c) {
    if (!c.summary) {
      const byDay = new Map(c.dates.map((d) => [d, [...c.days.get(d).values()]]));
      const rows = c.comparison(c.ledger),
        obs = [],
        issues = [],
        diffKeys = new Set();
      for (const r of c.ledger) {
        const comparisons = c.comparison([r]);
        for (const m of comparisons) {
          if (m.diff) diffKeys.add(m.key);
          if (m.diff) issues.push({ r, m });
          obs.push(m);
        }
      }
      c.summary = { byDay, rows, issues, diffKeys, header: hero(c, obs) };
    }
  }
  function content(c, stale) {
    c.stale=stale;
    // Display source-specific status next to that source's number only.
    // Never report an unrelated service's cached state as this comparison.
    c.sourceSaved=!!(category==="all"?(network.periodic?.saved||network.initiative?.saved):category==="clinic"?network.periodic?.saved:category==="survey"?network.initiative?.saved:false);
    return supplement(c);
  }
  function canUseData(c){
    return !!(c&&current===c&&active()&&visible()&&session()&&!root.hasAttribute("inert")&&
      !request&&!buildJob&&!buildFailed&&!window.__opmExecutive?.pending&&!c.stale&&
      !Object.values(c.team).some(t=>t.saved)&&!historyState.delayed&&!historyState.busy&&
      c.archive===historyState.map&&painted?.[7]===historyState.revision&&
      c.scope===($("dailyOpRegion").value||"all")&&
      (!$("dailyOpDateFrom").value||c.from===$("dailyOpDateFrom").value)&&
      (!$("dailyOpDateTo").value||c.to===$("dailyOpDateTo").value)&&
      !clinicRead&&!clinicError&&!labReadFailed());
  }
  let exporting = false;
  async function exportData() {
    const c = current;
    if (exporting) return;
    if (!canUseData(c)) {
      window.uiToast?.(c?.stale||c?.sourceSaved||historyState.delayed||buildFailed?"التصدير متوقف حتى تتأكد قراءة المصادر. حدّث البيانات.":"انتظر تحميل البيانات وحدد فترة داخل ٢٠٢٦.");
      return;
    }
    const sid = session(),
      selectedPerson = person;
    exporting = true;
    const action = $("ex143Export");
    action?.setAttribute("aria-busy", "true");
    try {
      await window.__ensureExportLibraries?.();
      if (!sid || session() !== sid || !canUseData(c)) return;
      const x = window.XLSX.utils,
        book = x.book_new();
      const add = (title, rows) => x.book_append_sheet(book, x.aoa_to_sheet(rows), title);
      const summary = [
        [
          "التاريخ",
          "المنطقة",
          "النشاط",
          "الفعلي",
          "تسجيل الفريق",
          "الفرق (الفعلي − المسجل)",
          "الحالة",
          "منه مشترك",
          "خارج الفريق أو غير منسوب",
        ],
      ];
      for (const r of c.ledger)
        for (const m of c.comparison([r]))
          summary.push([
            r.date,
            areaName(c, r.region),
            m.title,
            m.actual,
            m.logged,
            m.diff,
            m.partial?"جزئي":state(m)[1],
            m.shared,
            m.outside,
          ]);
      add("المقارنة اليومية", summary);
      // Explicit cohort reconciliation, in addition to the existing daily export.
      const labRow=(region,group)=>{
        const r=activityPeriod(c,"samples",group);
        return [c.from,c.to,region,r.actual,r.logged,r.exact&&r.diff<=0?-r.diff:null,r.coverage&&r.matchedDiff<=0?-r.matchedDiff:null,r.matches];
      };
      add("مطابقة التحاليل",[
        ["من","إلى","المنطقة","مطابق المعمل لنفس اليوم FIT + PSA","تسجيلنا FIT + PSA","غير مطابق (تسجيلنا − المطابق)","غير مطابق للنطاق المشترك فقط","عدد يوم/منطقة مشتركة"],
        labRow("الإجمالي",c.ledger),...c.regions.map(region=>labRow(areaName(c,region),c.ledger.filter(r=>r.region===region)))
      ]);
      add("كشف العيادة", [
        ["تاريخ الأداء","منطقة الحجز","إجمالي الكشف بالعيادة (أشخاص)","دوري فقط","دوري وتردد","تردد فقط","أساس تاريخ الحجز"],
        ...c.ledger.map(r=>{
          const v=c.visitTotal([r]);
          return [r.date,areaName(c,r.region),v?.count??"غير متاح",...(v?.split||[null,null,null]),c.team.sap?"من الملف":c.dateField||"B · Date Perf."];
        })
      ]);
      const staff = [["التاريخ", "المنطقة", "الاسم", "نوع العمل", ...cols]];
      let index = 0;
      for (const date of c.dates) {
        if (++index % 24 === 0) {
          await new Promise((res) => setTimeout(res, 0));
          if (sid !== session() || !canUseData(c)) return;
        }
        for (const r of c.individuals(date)) {
          if (selectedPerson && r.person.id !== selectedPerson) continue;
          for (const z of [0, 1]) {
            const counts = fields.map((k) => r.values[k]?.[z] ?? null);
            if (z && !counts.some(Boolean)) continue;
            staff.push([date, areaName(c, r.region), r.person.name, z ? "مشترك" : "فردي", ...counts]);
          }
        }
      }
      if (sid !== session() || !canUseData(c)) return;
      add("أعمال الأفراد", staff);
      add("مصادر الأرقام", [
        ["النشاط", "الطرف", "المصدر", "الأعمدة", "طريقة الحساب", "التغطية"],
        ...model.measures.flatMap(([key, name]) =>
          [true, false].map((a) => [
            name,
            a ? "الفعلي من الموقع" : "المسجّل بالتمريض",
            ...describe(c, key, a),
          ]),
        ),
      ]);
      addTargetSheets(c, add);
      add("ملاحظات", [
        [
          "أرصدة اليوم",
          "كل يوم مستقل ولا تُجمع المستهدفات عبر الأيام. يوضح وقت القراءة رصيد الموقع عند الرصد فقط.",
        ],
        [
          "التحاليل",
          "تُقارن عينات التمريض بالمطابق في المعمل لنفس اليوم والمجموعة ونوع التحليل. المعمل فقط لا يدخل المقارنة؛ الفرق السالب يمثل غير المطابق.",
        ],
        ["الفترة", c.from, c.to],
        ["النطاق", c.label],
        [
          "ملف الاستكمال",
          Object.values(c.team).some((s) => s.extract) ? "حتى " + fmt(extract.through) : "غير مستخدم",
        ],
        [
          "توزيع سجلات الطب المهني",
          Object.values(team).some((t) => t.homeOnly) ? "مقر التمريض حتى 30 نوفمبر" : "منطقة التنفيذ",
        ],
        ["المشترك", "يظهر عند كل مشارك ويُحسب مرة واحدة في المقارنة."],
        ["التسجيل", "الخلية الفارغة تعني بيانات غير متاحة."],
        ["كشف العيادة", "عدد الأشخاص مرة لكل يوم أداء. يُجمع عدد الأشخاص يومًا بيوم للفترة، والدوري والتردد قد يتداخلان. P1 وP2 تفاصيل الدوري."],
        ...c.warnings.filter(w=>c.regions.includes(w.region)).map((w)=>[w.date,labels[w.region],w.text]),
      ]);
      if (sid !== session() || !canUseData(c)) return;
      await window.__downloadReadyExcel(book, "مقارنة_التمريض_" + c.from + "_" + c.to + ".xlsx");
    } catch {
      window.uiToast?.("تعذّر تصدير المقارنة. أعد المحاولة.");
    } finally {
      exporting = false;
      action?.removeAttribute("aria-busy");
    }
  }
  $("ex143Export")?.addEventListener(
    "click",
    (ev) => {
      if (session() && panel.dataset.dailyReview === "compare") {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        void exportData();
      }
    },
    true,
  );
  for (const target of [bar, root])
    target.addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b || !session() || b.id==="opmChatFab") return;
      const data = b.dataset;
     if("sourcesToggle" in data)return;
      if (data.category || data.labkind || data.trend) {
        if (data.category) category = data.category;
        if (data.labkind) labKind = data.labkind;
        if (data.trend) trend = data.trend;
        if(current){
          switchView(current);
          if(!b.isConnected||b.closest(".ev-page[hidden]"))root.querySelector('.rv-tabs button[aria-pressed=true]')?.focus({preventScroll:true});
        }
        return;
      }
      if ("pull" in data) {
        void historyState.pull(day);
        return;
      }
      if ("arch" in data) {
        b.setAttribute("aria-expanded", String(!showArchive));
        showArchive = !showArchive;
        root.querySelector(".tg-history").hidden = !showArchive;
        renderArchive();
        return;
      }
      if ("archpage" in data) {
        archivePage += Number(data.archpage);
        renderArchive();
        return;
      }
      if ("loadtargets" in data) {
        $("tgFiles").click();
        return;
      }
      if ("cleartargets" in data) {
        historyState.clear();
        return;
      }
      if ("cutoff" in data && extract) {
        const from = $("dailyOpDateFrom"),
          to = $("dailyOpDateTo");
        if (!from.value || from.value > extract.through) from.value = "2026-01-01";
        to.value = extract.through;
        to.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      }
      if ("import" in data) {
        $("drExtract")?.click();
        return;
      }
      if ("forget" in data) {
        extract = null;
        lastProblem = "";
        redraw();
        return;
      }
      if ("jump" in data) {
       root.querySelector(".ev-page:not([hidden]) .ev-person")?.focus({preventScroll:true});
       root.querySelector(".ev-page:not([hidden]) .ev-team")?.scrollIntoView({block:"nearest"});
       return;
     }
     if (false) {
        root.querySelector(".rv-team")?.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      if (data.issues) {
        issueKind = data.issues;
        gapPage = 0;
        const audit = root.querySelector(".dr-audit");
        if (!audit) return;
        audit.open = true;
        paintIssues();
        if (!b.closest(".dr-audit")) audit.scrollIntoView({ block: "nearest" });
        return;
      }
      if ("gap" in data) {
        gapPage += Number(data.gap);
        paintIssues();
        return;
      }
      if ("simplePerson" in data && b.closest(".rv-simple")) {
        showSimplePerson(data.simplePerson,data.personRegion,data.activity,data.period==="1");
        return;
      }
      if (data.layout) layout = data.layout;
      if (data.mode) {
        if (
          data.mode === "compare" &&
          report &&
          !model.areas.includes(report.scope) &&
          report.scope !== "all"
        ) {
          $("dailyOpRegion").value = "all";
          $("dailyOpRegion").dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (mode === data.mode && panel.dataset.dailyReview === data.mode) return;
        mode = data.mode;
        panel.dataset.dailyReview=mode;
        window.renderDailyRegionalData?.();
      }
      if (data.metric) {
        metric = data.metric;
        userMetric = true;
      }
      if(data.day&&b.closest(".tg-days")){selectDay(data.day);return;}
      if (data.day) day = data.day;
      if ("refresh" in data) {
        if(buildFailed){buildFailed=false;dataKey=null;}
        void fetchDaily(true);
        historyState.checkpoint(
          window.__opmExecutive.facts(),
          true,
        );
        void historyState.sync(true);
      }
      sync();
      if ("nurse" in data) root.querySelector(".dr-persons")?.scrollIntoView({ block: "start" });
      if (data.metric && data.day) root.querySelector(".dr-detail")?.scrollIntoView({ block: "nearest" });
    });
  function selectDay(d){
    if(!/^2026-\d\d-\d\d$/.test(d||""))return;
    const from=$("dailyOpDateFrom"),to=$("dailyOpDateTo");
    day=d;from.value=to.value=d;
    to.dispatchEvent(new Event("change",{bubbles:true}));
  }
  root.addEventListener("change", (ev) => {
    if (ev.target.id === "tgFiles") {
      void historyState.load([...ev.target.files]);
      return;
    }
    if (ev.target.id === "tgDay"){selectDay(ev.target.value);return;}
    if (ev.target.id === "drExtract") {
      void importExtract(ev.target.files?.[0]);
      return;
    }
    if (ev.target.id === "drSort") {
      metric = ev.target.value;
      userMetric = true;
    }
    if (ev.target.id === "drDay") day = ev.target.value;
    if (ev.target.id === "drPerson") person = ev.target.value;
    sync();
  });
  for (const name of [
    "opmExecutiveReportRendered",
    "dashboardTabChanged",
    "dashboardRegionChanged",
    "checkupSourcesUpdated",
    "attendanceUpdated",
    "opmLabSnapshotUpdated",
    "labReviewSourceUpdated",
  ])
    document.addEventListener(name, queue);
  window.OPMSessionModules?.subscribe((ev) => {
    if (ev?.detail?.locked) {
      reset();
      token = "";
      report = null;
    } else queue();
  });
  new MutationObserver(queue).observe(document.body, {
    attributes: true,
    attributeFilter: ["data-active-tab", "data-active-initiative", "data-checkups-open"],
  });
  new MutationObserver(queue).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-el-auth-role", "class"],
  });
  window.addEventListener("online", () => {
    lastRead = 0;
    clinicReadAt=0;
    queue();
  });
  setInterval(() => {
    if (!document.hidden && active()) queue();
  }, 60000);
  queue();
})();
