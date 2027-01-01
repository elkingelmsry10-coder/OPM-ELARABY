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
  document.addEventListener("checkupSourcesUpdated",ev=>{
    const data=ev.detail;
    if(data?.loaded&&!data.cached&&!data.error)sourceTimes.set(data,Date.now());
  });
  const context27=()=>JSON.stringify([session(),window.__dashboardRegion||"all",window.__regionBasis,
    window.__singleTown?.()?window.__banhaQalyoubSubFilter:""]);
  let lastContext27="";
  function selected27(c){
    if(!c)return false;
    const end=today()>"2027-12-31"?"2027-12-31":today();
    return c.scope===($("dailyOpRegion").value||"all") &&
      (c.from||"2027-01-01")===($("dailyOpDateFrom").value||"2027-01-01") &&
      (c.to||end)===($("dailyOpDateTo").value||end);
  }
  function readStatus(enabled){
    const selected=$("dailyOpRegion").value||"all";
    const start=$("dailyOpDateFrom").value||"2027-01-01";
    const end=$("dailyOpDateTo").value||(today()>"2027-12-31"?"2027-12-31":today());
    const switching=enabled&&!!current&&(current.from!==start||current.to!==end||
      current.scope!==selected||current.town!==(window.__singleTown?.()?window.__banhaQalyoubSubFilter:""));
    const wait=enabled&&(!current||switching);
    root.toggleAttribute("data-scope-changing",!!switching);
    if(switching){
      root.setAttribute("inert","");
      root.setAttribute("aria-busy","true");
    }
    else {root.removeAttribute("inert");root.removeAttribute("aria-busy");}
    const annual=window.__CHECKUP_EXECUTION_STATE__;
    const activeRead=enabled&&!!annual?.loading,at=sourceTimes.get(annual);
    const status=wait?"جارٍ تجهيز كشف العيادة ومقارنة سجلات المناطق…":
      enabled&&buildJob?"جارٍ تحديث الأرقام · تظهر آخر قراءة سليمة":
      activeRead?(at?"تحديث حجوزات العيادة · آخر قراءة "+new Date(at).toLocaleString("ar-EG",{timeZone:"Africa/Cairo"}):"جارٍ التحقق من حجوزات العيادة…"):"";
    const info=buildFailed?"تعذّر تجهيز البيانات. "+(current?"تظهر آخر قراءة مؤكدة. ":"")+"أعد التحديث.":status;
    if(reading.textContent!==info)reading.textContent=info;
    reading.hidden=!info;
    if(wait)bar.querySelector("[data-refresh]").disabled=true;
  }
  for(const id of ["dailyOpRegion","dailyOpDateFrom","dailyOpDateTo"])
    $(id).addEventListener("change",()=>{if(current&&visible()&&session()){closeProof();readStatus(true);} queue();});
  panel.addEventListener("click",ev=>{if(ev.target.closest("[data-daily-preset]")){if(current&&visible()&&session()){closeProof();readStatus(true);}queue();}});
  const e = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const n = (v) => (v == null ? "—" : v.toLocaleString("en-US"));
  const fmt = (d) => (d ? d.split("-").reverse().join("/") : "—");
  const short = (d) => d.slice(5).split("-").reverse().join("/");
  const calendar = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  const today=()=>calendar.format(new Date());
  const cols = [
    "استبيانات",
    "FIT",
    "PSA",
    "P1",
    "P2",
    "الدوري المسجل",
    "التردد",
    "تسجيل المبادرة · M",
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
  let buildJob=null,sourceEpoch=0,firstDefer=false;
  const modelCache=[];
  const sameKey=(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]);
  const session = () =>
    document.documentElement.dataset.elAuthRole === "admin" &&
    !document.documentElement.matches(".el-auth-locked,.opm-opening") &&
    window.__opmAuthToken?.()
      ? String(window.__opmAuthSid?.() || "")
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
  window.opmExecutivePending27 = () => !!(active() && (window.__opmExecutive?.pending ||
    visible() && (historyState.busy || historyState.rebuilding || request || stock?.ctrl || buildJob || window.OPMYearReview?.pending)));
  const kinds = {
    target: "المستهدف الكلي",
    attendance: "مستهدف الحضور",
    actual: "المنفّذ",
    logged: "تسجيل التمريض",
    diff: "الفرق",
    ours: "تسجيلنا",
  };

  function titleOf(k, f) {
    if (f === "attendance" && k !== "periodic") return "حضور أولوية أولى";
    if (f === "actual")
      return ["psa", "fit"].includes(k) ? "تسجيل المعمل المطابق لتسجيلنا" : k === "survey" ? "المنفّذ" : "حجز SAP";
    return kinds[f];
  }
  function targetExplanation(c, date, k, f) {
    if(!c.days.has(date))return [serviceLabel(k)+" · "+titleOf(k,f),"<section><p>لا توجد قراءة لهذا اليوم.</p></section>"];
    const data = T.getDay(c, date),
      r = data[k],
      lab = k === "fit" || k === "psa";
    const rows = r.records || [];
    const heading = T.serviceNames[k] + " · " + titleOf(k, f);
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
      source = window.OPMYearReview ? "MOH · " + window.OPMYearReview.labSource : excelTab;
      rule = "تسجيلات التمريض المؤكدة بتاريخها وطلبها، من دون قصرها على أسماء فريق التمريض.";
    } else if (lab && f === "actual") {
      source = "MOH · تابة MOH";
      rule =
        (k === "fit" ? "FIT · موقف I وتاريخ تنفيذ J" : "PSA · موقف O وتاريخ تنفيذ P") +
        " · تُحسب مطابقة المعمل لنفس العينة والمجموعة ويوم تسجيل التمريض فقط. يستبعد المعمل فقط وغير المطابق، وتسليم العبوة وحده.";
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
        "عند التحاليل، السالب هو عدد تسجيلاتنا غير المطابقة (المطابق − تسجيلنا). في الأنشطة الأخرى الموجب يعني نقصًا في تسجيل التمريض والسالب يعني زيادة.";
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
    trend = "compare",
    expanded = false;
  // A person contributes once per Cairo performance date. The two operational comparisons
  // have independent denominators and are never summed to infer people.
  const sumKnown=(a,b)=>a==null||b==null?null:a+b;
  const serviceLabel=k=>({samples:"إجمالي العينات FIT / PSA",clinicTotal:"كشف العيادة",initiative:"المبادرة"}[k]||T.serviceNames[k]);

  // Booking and M have independent coverage. Show verified observations even
  // when the other side is missing, never a net for an incomplete range.
  function initiativePeriod(c,group){
    const a=c.coverage(group,"initiative","actual"),l=c.coverage(group,"initiative","counts");
    const unresolved=group.some(row=>c.unresolved27(row,"initiative","actual")||c.unresolved27(row,"initiative","counts"));
    const matches=group.filter(row=>c.total([row],"initiative","counts")!=null&&c.total([row],"initiative","actual")!=null).length;
    const exact=!!group.length&&matches===group.length&&!unresolved&&!a.partial&&!l.partial;
    return {actual:a.value,logged:l.value,exact,diff:exact?a.value-l.value:null,
      coverage:!exact&&(a.count>0||l.count>0),unresolved,matches,size:group.length,a,l,
      aLast:a.last,lLast:l.last,matchedDiff:null};
  }
  function* initiativePeople(c,byRegion){
    const result=[],worked=new Set();
    for(const region of c.regions){
      const byId=new Map();
      for(const row of byRegion.get(region)){
        if(c.total([row],"initiative","counts")==null)continue;
        for(const [id] of row.initiativeActors||[]){
          const pair=c.initiativeStaffPair(row,id);
          if(!pair)continue;
          const value=byId.get(id)||[null,null];
          for(const i of [0,1])if(pair[i]!=null)value[i]=(value[i]??0)+pair[i];
          byId.set(id,value);
          worked.add(id);
        }
      }
      for(const person of c.people){
        const pair=byId.get(person.id);
        if(pair)result.push({region,person,values:{initiative:pair}});
      }
      yield;
    }
    for(const person of c.people){
      const region=c.rosterRegion27?.(person);
      if(!worked.has(person.id)&&c.regions.includes(region))result.push({region,person,values:{initiative:null}});
    }
    return result;
  }
  function initiativeDetails(c,group,total,when,area){
    const line=(text,value)=>'<div class="dr-line"><span>'+text+'</span><bdi>'+value+'</bdi></div>';
    const value=(v,side)=>v==null?"غير متاح":figure(v,"initiative",side,when,area);
    const sections=[
      '<section class="dr-src-a"><h3>حجز SAP '+value(total.actual,"actual")+'</h3>',
      '<p>MOH · SAP_مبادرة_2027_AUTO</p><p>حسب حساب الحجز المعتمد وتاريخ '+e(c.initiativeDateField||"الحجز")+
      '. يُستبعد الحجز المتعارض أو غير المنسوب. الحجز وحده لا يثبت تقديم الرعاية.</p></section>',
      '<section class="dr-src-l"><h3>تسجيل التمريض '+value(total.logged,"logged")+'</h3>',
      '<p>الطب المهني · المبادرات · M</p><p>مبادرة الأمراض المزمنة حسب التاريخ B والمنطقة C والمسؤول E. الاستبيان F والمراجعات H خارج هذا العدد. المشترك يُحسب مرة واحدة في إجمالي الفريق.</p>',
      traceParts(c,group,"initiative",false,total.logged),'</section>',
      total.exact?line("فرق الأعداد · حجز SAP ناقص التمريض",n(total.diff)):
      '<p class="dr-reason">بيانات ناقصة أو غير محسومة. يظهر المتاح لكل مصدر على حدة دون احتساب الفرق.</p>',
      '<p>الفرق بين عددين لا يثبت تطابق أشخاص أو إتمام رعاية.</p>'
    ];
    if(!when){
      const dates=new Map();
      for(const r of group){if(!dates.has(r.date))dates.set(r.date,[]);dates.get(r.date).push(r);}
      sections.push('<details class="dr-audit-split"><summary>الحجز وتسجيل التمريض حسب اليوم</summary>');
      for(const [d,rows] of dates){
        const t=initiativePeriod(c,rows);
        sections.push(line(fmt(d),"حجز "+number(t.actual)+" · تمريض "+number(t.logged)+(t.coverage?" · جزئي":"")));
      }
      sections.push("</details>");
    }
    return sections.join("");
  }
  function activityPeriod(c,k,group){
    if(k==="initiative")return initiativePeriod(c,group);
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
    const visits=k==="clinicTotal"?c.visitTotal(group):null;
    const anomalous=k==="clinicTotal"&&!!(visits?.split?.[1]||visits?.conflicts||c.personConflicts(group));
    const unresolved=group.some(row=>keys.some(key=>c.unresolved27(row,key,"counts")||c.unresolved27(row,key,"actual")));
    const exact=!unresolved&&!anomalous&&matches>0&&!onlyA&&!onlyL&&!neither&&matchA===a&&matchL===l;
    const diff=exact?a-l:null;
    const coverage=!unresolved&&!anomalous&&matches>0&&!exact;
    return {actual:a,logged:l,diff,anomalous,unresolved,matchedDiff:matches&&!anomalous&&!unresolved?matchA-matchL:null,matchA,matchL,matches,exact,coverage,actualDays,loggedDays,onlyA,onlyL,neither,
      aLast:[...actualDates].sort().at(-1)||"",lLast:[...loggedDates].sort().at(-1)||"",ours:k==="samples"&&c.ready.ours?(c.annual27?l:group.reduce((n,r)=>n+r.actual.fit+r.actual.psa,0)):null,
      visits};
  }
  function activityKeysFor(k){return k==="initiative"?["initiative"]:k==="clinicTotal"?["periodic","repeat"]:k==="samples"?["fit","psa"]:["survey"];}
  function* staffProjection(c,keys,byRegion){
    if(keys[0]==="initiative")return yield* initiativePeople(c,byRegion);
    const results=[],worked=new Set(),sections=[],people=new Map(c.people.map(p=>[p.id,p]));
    const allKeys=[...keys,...(keys.includes("periodic")?["p1","p2"]:[])];
    const homeRegion=p=>c.rosterRegion27?.(p);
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
    {id:"clinic",k:"clinicTotal",target:"periodic",name:"كشف العيادة",pic:"periodic",a:"حجز SAP",l:"تسجيل التمريض",ra:"حجز SAP",rl:"التمريض",note:"الدوري والتردد",unit:"شخص / يوم",order:["actual","logged"]},
    {id:"initiative",k:"initiative",target:"initiative",name:"المبادرة",pic:"initiative",a:"حجز SAP",l:"تسجيل التمريض",ra:"حجز SAP",rl:"التمريض",note:"الأمراض المزمنة",unit:"تسجيل",order:["actual","logged"]}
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
    const multi=c.from!==c.to,clinic=r.id==="clinic",lab=r.id==="lab",initiative=r.id==="initiative",att=r.id!=="survey";
    const proof=(f,region="")=>proofAttr(r.k,"activity-total",multi?"":c.to,region,"",f);
    const hint=sourceHint(c,r,q);
    const caption=initiative?"الأمراض المزمنة":clinic?"الدوري والتردد":lab?"عينات FIT / PSA":"حسب موقف التشغيل";
    const title=clinic?"إجمالي مستهدف الدوري":"إجمالي المستهدف";
    const labels={actual:lab?"مطابق المعمل لنفس اليوم":clinic||initiative?"حجز SAP":"منفّذ الموقع",logged:lab?"تسجيل عينات التمريض":"تسجيل التمريض",diff:"الفرق"};
    function gap(row,small){
      if(initiative&&(row.actual==null||row.logged==null))return ["الفرق غير متاح","missing"];
      if(!confirmed(row))return [row.anomalous||row.unresolved?"تحتاج مراجعة":row.coverage?"تغطية جزئية":"غير متاح","missing"];
      const d=row.diff;
      if(initiative)return d===0?["فرق العدد 0","ok"]:[(d>0?"الحجز أكثر بـ ":"التمريض أكثر بـ ")+n(Math.abs(d)),"warn"];
      if(!d)return [!small&&hint==="فروق متعاكسة"?"الصافي 0":lab?(row.logged?"تطابق كامل":"0 عينات"):"لا فرق · 0",!small&&hint==="فروق متعاكسة"?"warn":"ok"];
      if(lab)return d>0?["تحتاج مراجعة","missing"]:[n(-d)+(small?" غير مطابق":" عينة غير مطابقة"),"warn"];
      return [(d>0?"نقص ":"زيادة ")+n(Math.abs(d))+(small?"":" في تسجيل التمريض"),d>0?"warn":"excess"];
    }
    function amount(row,f,region=""){
      const [txt,tone]=f==="diff"?gap(row,!!region):[number(row[f]),row[f]==null?"missing":f];
      const output=f==="diff"&&!region?e(txt).replace(/([0-9,]+)/,"<bdi>$1</bdi>"):e(txt);
      return `<button type="button" class="ev-num ev-${tone}" ${proof(f,region)} data-value="${row[f]??""}" ${clinic&&f==="actual"&&!region?"data-visit-count":""} aria-label="${e([r.name,region?areaName(c,region):"الإجمالي",labels[f],txt].join(" · "))}">${output}</button>`;
    }
    const target=part=>`<button type="button" class="ev-balance" data-balance="${r.target}" data-field="${part}" ${proofAttr(r.target,"daily4","","","",part)}>—</button>`;
    const scale=confirmed(total)?Math.max(total.actual,total.logged):0;
    function line(f){
      const v=total[f],label=labels[f];
      const chart=scale>0?`<span class="ev-axis ev-${f}" role="img" aria-label="${label} ${n(v)}" data-max="${scale}"><i style="width:${100*v/scale}%"></i></span>`:"";
      return `<div class="ev-line" data-overview-part="${f}"><span>${label}</span>${amount(total,f)}${chart}</div>`;
    }
    const heads=[...r.order.map(f=>labels[f]),"الفرق"];
    const regionTable=c.regions.length<2?"":`<div class="ev-table ev-activity-only" data-att="false" role="table" aria-label="المقارنة حسب المنطقة · ${r.name}">
      <div role="row"><span role="columnheader">المنطقة</span>${heads.map(name=>`<span role="columnheader">${name}</span>`).join("")}</div>
      ${c.regions.map(region=>{
        const cells=[...r.order,"diff"].map(f=>amount(regional.get(region),f,region));
        return `<div role="row" data-overview-region="${e(region)}"><span role="rowheader">${e(areaName(c,region))}</span>${cells.map((val,i)=>`<span role="cell" data-label="${heads[i]}">${val}</span>`).join("")}</div>`;
      }).join("")}</div>`;
    const notices=[
      total.unresolved?(initiative?"راجع الحجوزات غير المنسوبة أو التغطية أو تكرار التسجيل.":"بعض السجلات بلا منطقة مؤكدة."):"",total.anomalous?"تداخل في الحجز أو المنطقة.":"",total.visits?.partial?"الزيارات للأيام المتاحة فقط.":"",
      initiative&&total.coverage?(total.logged==null||total.actual==null?"":`تغطية الأيام والمناطق · حجز SAP ${n(total.a.count)} من ${n(total.size)} · تمريض ${n(total.l.count)} من ${n(total.size)}. الأعداد تخص المتاح فقط.`):total.coverage?`المقارنة جزئية · ${n(total.matches)} من ${n(total.matches+total.onlyA+total.onlyL+total.neither)} يوم / منطقة.`:"",
      outside?`عينات بلا مسؤول مؤكد · ${n(outside)}`:"",people.some(p=>p.joint>0)?"العمل المشترك يُحسب مرة واحدة في الإجمالي.":""
    ].filter(Boolean);
    const extra=initiative?"مصادر المبادرة":lab?"تفاصيل FIT / PSA":clinic?"تفاصيل الدوري والتردد":"تفاصيل الاستبيانات";
    const balances=`<div class="ev-balances" data-stock-fields><div data-overview-part="target"><span>${title}</span>${target("target")}</div>${att?`<div data-overview-part="attendance"><span>مستهدف الحضور</span>${target("attendance")}</div>`:""}</div>`;
    const opening=compact?`<button type="button" class="ev-heading ex-overview-detail" data-category="${r.id}" aria-label="تفاصيل ${r.name}"><span class="ev-symbol">${icon(r.pic)}</span><strong>${r.name}</strong>${icon("back")}<small>${caption}</small></button>`:
      `<header class="ev-heading">${icon(r.pic)}<strong>${r.name}</strong></header><div class="ev-stamp"><span data-reading-date></span><span data-mode-for="${r.target}"></span></div>`;
    const difference=`<div class="ev-gap" data-overview-part="diff">${amount(total,"diff")}${initiative&&!confirmed(total)||compact&&regionTable&&hint!=="فروق متعاكسة"&&confirmed(total)&&hint!=="راجع توزيع المناطق"?"":`<span>${confirmed(total)&&total.diff&&["المنطقتان","قويسنا","بنها وقليوب"].includes(hint)?"مصدر الفرق · ":""}${e(hint)}</span>`}</div>`;
    const byArea=regionTable&&compact?`<div class="ev-breaklist">${c.regions.map(region=>{
      const [txt,tone]=gap(regional.get(region),true);
      return `<div><span>${e(areaName(c,region))}</span><span class="ev-${tone}">${e(txt)}</span></div>`;
    }).join("")}</div>`:"";
    return `<article class="ev-card" data-kind="${r.id}" ${compact?`data-all-service="${r.id}"`:""}>
      <div class="ev-comparison">
        <section class="ev-stock">${opening}${balances}${compact?`<span class="ev-time" data-mode-for="${r.target}"></span>`:""}${lab?`<div data-lab-split hidden></div>`:""}</section>
        <section class="ev-main ex-execution" data-overview-region="all">
          ${compact?"":`<div class="ev-main-title"><strong>${initiative?"الحجز والتسجيل":"مقارنة النشاط"}</strong><span>${displayPeriod(c)}</span></div>`}
          <div class="ev-pair">${r.order.map(line).join("")}</div>
          <div class="ev-delta">${difference}${byArea}</div>
        </section>
      </div>
      ${compact?(regionTable?`<details class="ev-breakdown"><summary aria-label="عرض تفاصيل المناطق · ${r.name}">تفاصيل المناطق ${icon("back")}</summary>${regionTable}</details>`:""):regionTable}
      ${clinic?`<div class="ev-clinic-lines" aria-label="تفصيل كشف العيادة">${["periodic","repeat"].map((key,i)=>{const row=c.comparison(c.ledger).find(m=>m.key===key);return `<span data-clinic-type="${key}"><strong>${i?"التردد":"الدوري"}</strong> حجز ${figure(row.actual,key,"actual",multi?"":c.to)} · تمريض ${figure(row.logged,key,"logged",multi?"":c.to)}${row.partial?" · جزئي":""}</span>`;}).join("")}<small>الرصيد للدوري وحده</small></div>`:""}
      ${compact?"":`<div class="ev-context"><span>${initiative?"حجز SAP وتسجيل التمريض في العمود M. الحجز وحده لا يثبت تقديم الرعاية.":lab?"تُحتسب المطابقة لنفس يوم التسجيل والمجموعة ونوع التحليل. تُستبعد حالات المعمل فقط وتسليم الكوب.":clinic?"كل شخص يُحسب مرة في اليوم، حتى لو جمع بين الدوري والتردد.":"الفرق بين ما نفّذه الموقع حسب موقف التشغيل وما سجّله التمريض."}</span><button type="button" ${proof("details")}>${extra} ${icon("back")}</button></div>`}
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
      
      const headings=all?["استبيان","عينات","كشوف","مبادرة"]:joint?["فردي","مشترك"]:["التسجيلات"];
      const title=`<div class="ev-area"><strong>${e(areaName(c,region))}</strong>${headings.map(txt=>`<span>${txt}</span>`).join("")}</div>`;
      const rowsAvailable=all||results.get(list[0].id).regional.get(region)?.logged!=null;
      const names=(rowsAvailable?ordered:[]).map(m=>{
        if(!all){
          const x=m.values[list[0].id];
          return `<button class="ev-person${!x.joint&&x.solo===0?" ev-idle":""}" ${attributes(list[0],x)}><bdi>${e(m.person.name)}</bdi><bdi>${n(x.solo)}</bdi>${joint?`<bdi>${n(x.joint)}</bdi>`:""}</button>`;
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
    const header=all?`<div class="ev-key"><div>الخدمة والرصيد <span data-reading-date></span></div><div>مقارنة النشاط <span>${displayPeriod(c)}</span></div><div>الفرق ومصدره</div></div>`:"";
    return `<div class="ev-sheet">${header}${chosen.map(s=>serviceCard(c,s,all)).join("")}</div>${teamView(c,chosen,all)}`;
  }

  const setText=(node,text)=>{if(node&&node.textContent!==text)node.textContent=text;};

  // The ledger for activity remains independent from the chosen stock date.
  // Days with no activity can have a genuine 10:00 observation and vice versa.
  const balanceNames={lab:"التحاليل",survey:"الاستبيان",periodic:"الكشف الدوري",initiative:"المبادرة"};
  const balances=Object.keys(balanceNames);
  const balanceMessages={
    loading:"جارٍ قراءة السجل…",early:"قبل موعد الرصد",pending:"القراءة لم تكتمل",
    off:"لا رصد يوم الجمعة أو السبت",missed:"فات موعد التسجيل",missing:"لا قراءة مؤكدة",
    invalid:"تعذّر التحقق من الصف",failed:"تعذّرت قراءة السجل",scope:"متاح لكل المناطق فقط",
    future:"تاريخ لاحق لتوقيت القاهرة"
  };
  let stockDate="",stockRange="",stock=null,stockVersion=0;
  const stockCalendar=new WeakMap();
  const readDate=c=>stockDate||c.to;
  function stockDates(c){
    let rows=stockCalendar.get(c);
    if(!rows){
      rows=[];
      const start=Date.parse(c.from);
      for(let at=Date.parse(c.to);at>=start&&rows.length<365;at-=86400000)
        rows.push(new Date(at).toISOString().slice(0,10));
      stockCalendar.set(c,rows);
    }
    return rows;
  }
  function chooseStock(c,date){
    if(!c||!date||date<c.from||date>c.to)return;
    stockDate=date;
    if(c.days.has(date))day=date;
  }
  const whole=c=>c?.scope==="all"&&!c.town&&!window.__singleTown?.()&&
    (window.__dashboardRegion||"all")==="all"&&($("dailyOpRegion").value||"all")==="all"&&
    c.regions.length===model.areas.length&&model.areas.every(a=>c.regions.includes(a));
  const stockToken=c=>JSON.stringify([context27(),today(),readDate(c),whole(c)]);
  function forgetStock(resetDate){
    const previous=stock;
    stock=null;stockVersion++;
    previous?.ctrl?.abort();
    if(resetDate)stockDate=stockRange="";
  }
  function checkedStock(packet,date){
    const legacy = packet?.schema === "opm-daily4-read-v1";
    if((!legacy && packet?.schema !== "opm-daily4-read-v2")||packet.year!==2027||packet.region!=="all"||
      packet.day!==date||packet.zone!=="Africa/Cairo"||!Array.isArray(packet.rows)||packet.rows.length>4||
      packet.rows.some(row=>!balances.includes(row?.service)))throw Error("invalid daily response");
    const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=10000000;
    const hour = legacy ? "11" : "10";
    const time = value => typeof value === "string" && /^1[01]:[0-5]\d:[0-5]\d$/.test(value) &&
      value.slice(0, 2) === hour && value < hour + ":15:00";
    const off = legacy && [5, 6].includes(new Date(date + "T00:00:00Z").getUTCDay());
    return Object.fromEntries(balances.map(key=>{
      const matches=packet.rows.filter(r=>r.service===key),r=matches[0];
      const invalid=[key,{state:"invalid"}];
      if(!matches.length)return [key,{state:"missing"}];
      if(matches.length!==1||off!==(r.state==="off"))return invalid;
      if(["early","pending","off","missing","invalid","missed"].includes(r.state))return [key,{state:r.state}];
      if(r.state!=="confirmed"||!time(r.readAt)||!time(r.savedAt)||r.readAt>r.savedAt||
        r.late!==(r.savedAt>=hour+":01:00")||!count(r.total))return invalid;
      const known=r.attendance==="known",lab=key==="lab";
      if(key==="survey"?r.attendance!=="na":!known&&r.attendance!=="unavailable")return invalid;
      if(known?(!count(r.present)||r.present>r.total||!time(r.presenceAt)||r.presenceAt>r.readAt):
        (r.present!==null||r.presenceAt!==null))return invalid;
      const split=r.labs;
      if(lab?(!split||![split.fitOnly,split.psaOnly,split.both].every(count)||
        split.fitOnly+split.psaOnly+split.both!==(known?r.present:r.total)||
        split.basis!==(known?"attendance":"total")):split!==undefined)return invalid;
      return [key,{state:"confirmed",total:r.total,present:r.present,attendance:r.attendance,
        readAt:r.readAt,savedAt:r.savedAt,presenceAt:r.presenceAt,late:r.late,scheduledAt:hour+":00",
        labs:lab?{fitOnly:split.fitOnly,psaOnly:split.psaOnly,both:split.both,basis:split.basis}:null}];
    }));
  }
  function stockRow(c,key){
    if(!whole(c))return {state:"scope"};
    if(!stock||stock.key!==stockToken(c))return {state:"loading"};
    return stock.rows?.[key]||{state:stock.state};
  }
  function loadStock(c,force=false){
    if(!c||!session()||!active()||!visible()||!selected27(c)||document.hidden)return;
    if(!whole(c)){if(stock)forgetStock();return;}
    const date=readDate(c),key=stockToken(c);
    if(stock?.key===key&&(stock.ctrl||!force&&Date.now()<stock.after))return;
    forgetStock();
    const job=stock={key,state:"loading",ctrl:null,after:Infinity};
    if(date>today()){job.state="future";return;}
    if([5,6].includes(new Date(date+"T00:00:00Z").getUTCDay())){job.state="off";return;}
    const ctrl=job.ctrl=new AbortController();
    const valid=()=>job===stock&&!ctrl.signal.aborted&&current&&stockToken(current)===key&&
      selected27(current)&&active()&&visible()&&!document.hidden&&session()===token;
    // The original transport carries the authenticated session. No direct
    // sheet request, patient data, service-worker cache or persistent store.
    Promise.resolve().then(()=>window.OPM27.call("dailyBalance",{day:date,year:2027,region:"all"},ctrl.signal))
      .then(packet=>{
        if(!valid())return;
        job.rows=checkedStock(packet,date);
        job.state="ready";
      }).catch(()=>{if(valid())job.state="failed";})
      .finally(()=>{
        if(job!==stock)return;
        if(!valid()){forgetStock();queue();return;}
        job.ctrl=null;
        const complete=job.rows&&balances.every(k=>job.rows[k].state==="confirmed");
        job.after=Date.now()+(complete?300000:60000);
        stockVersion++;
        queue();
      });
  }
  const splitLabel=v=>v?.basis==="attendance"?"مستهدف الحضور":"إجمالي المستهدف";
  const stockStamp=r=>r.state!=="confirmed"?balanceMessages[r.state]:
    (r.late?"متأخر · ":"")+"قراءة "+r.readAt+(r.readAt!==r.savedAt?" · حفظ "+r.savedAt:"");
  function labBreakdown(r){
    const v=r.labs;
    if(!v)return "";
    return '<div class="ev-split-head">أشخاص حسب '+splitLabel(v)+'</div><div class="ev-split-grid">'+
      [["FIT فقط",v.fitOnly],["PSA فقط",v.psaOnly],["FIT + PSA",v.both]]
      .map(([name,count])=>'<span><bdi>'+name+'</bdi><b>'+n(count)+'</b></span>').join("")+'</div>';
  }
  function bindTargets(c,view){
    const date=readDate(c);
    if(view.stamp===date&&view.revision===stockVersion&&view.whole===whole(c))return;
    view.stamp=date;view.revision=stockVersion;view.whole=whole(c);
    for(const el of view.balances){
      const {balance,field}=el.dataset,r=stockRow(c,balance);
      const value=field==="target"?r.total:r.present;
      el.dataset.when=date;el.dataset.state=r.state;
      el.classList.toggle("ev-na",value==null);
      setText(el,value==null&&r.state!=="confirmed"?"—":number(value));
      el.title=[balanceNames[balance],field==="target"?"المستهدف":"مستهدف الحضور",execDate(date),
        r.state==="confirmed"?number(value):"",stockStamp(r)].filter(Boolean).join(" · ");
      el.setAttribute("aria-label",el.title);
    }
    for(const el of view.node.querySelectorAll("[data-reading-date]"))setText(el,execDate(date));
    for(const el of view.node.querySelectorAll("[data-mode-for]")){
      const r=stockRow(c,el.dataset.modeFor);
      el.dataset.status=r.late?"late":r.state;
      setText(el,stockStamp(r));
    }
    const split=view.node.querySelector("[data-lab-split]");
    if(split){
      const r=stockRow(c,"lab");
      split.hidden=!r.labs;
      split.innerHTML=labBreakdown(r);
    }
    for(const el of view.node.querySelectorAll("[data-stock-fields]"))el.hidden=!whole(c);
  }
  function balanceDetails(c,k,when){
    const r=stockRow(c,k),title=balanceNames[k]+" · رصيد "+execDate(when);
    if(r.state!=="confirmed"||when!==readDate(c))return [title,"<section><p>"+e(balanceMessages[r.state]||"غيّر تاريخ القراءة")+"</p></section>"];
    const rules={
      lab:"عدد الأشخاص المستحقين. من يحتاج التحليلين يُعد مرة واحدة. أعداد العينات المعروضة في النشاط لها وحدة مختلفة.",
      survey:"الاستحقاق من المصدر السنوي المعتمد عند الرصد. لا يوجد مستهدف حضور للاستبيان.",
      periodic:"الرصيد للكشف الدوري فقط. التردد مستقل عن استحقاق الدوري.",
      initiative:"الرصيد للاستحقاق السنوي للمبادرة. حجز SAP وتسجيل التمريض مصدران مستقلان عن الرصيد."
    };
    const line=(label,v)=>'<div class="dr-line"><span>'+label+'</span><bdi>'+v+'</bdi></div>';
    const body='<section class="dr-src-a"><h3>سجل 2027 · كل المناطق</h3>'+
      line("إجمالي المستهدف",number(r.total))+(k!=="survey"?line("مستهدف الحضور",number(r.present)):"")+
      (r.labs?line("أساس التقسيم",splitLabel(r.labs))+line("FIT فقط",n(r.labs.fitOnly))+
        line("PSA فقط",n(r.labs.psaOnly))+line("FIT + PSA معًا",n(r.labs.both)):"")+
      '<p>'+rules[k]+'</p><h3>توقيت القاهرة</h3>'+line("موعد الرصد",r.scheduledAt || "10:00")+
      (r.presenceAt?line("قراءة الحضور",r.presenceAt):"")+line("اكتمال قراءة الخدمة",r.readAt)+
      line("إرسال الصف للحفظ",r.savedAt)+(r.late?'<p class="dr-reason">تسجيل متأخر. الأرقام تخص وقت القراءة الموضح.</p>':"")+
      '</section>';
    return [title,body];
  }
  function exportBalances(c,add){
    if(!whole(c))return;
    const fields=["التاريخ","الخدمة","إجمالي المستهدف","مستهدف الحضور","FIT فقط","PSA فقط","FIT + PSA معًا","أساس التقسيم",
      "وقت التسجيل","وقت قراءة الخدمة","وقت قراءة الحضور","حالة الرصد","النطاق","المنطقة الزمنية"];
    const data=balances.map(k=>{
      const r=stockRow(c,k),v=r.labs,ok=r.state==="confirmed",na="—",missing="غير متاح";
      return [readDate(c),balanceNames[k],r.total??missing,k==="survey"?null:r.present??missing,
        ...(k==="lab"?(v?[v.fitOnly,v.psaOnly,v.both,splitLabel(v)]:Array(4).fill(missing)):Array(4).fill(na)),
        r.savedAt||null,r.readAt||null,r.presenceAt||null,
        ok?(r.late?"متأخر":"داخل دقيقة الموعد"):balanceMessages[r.state],"كل المناطق","Africa/Cairo"];
    });
    add("رصيد اليوم المختار",[fields,...data]);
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
      node.className="rv-simple rv-exec27 ev-page "+(all?"ev-combined":"ev-single");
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
    const absent=shown.filter(s=>s.id!=="lab"&&failedTeam27.has(s.id==="clinic"?"periodic":"initiative")).map(s=>s.name);
    setText(warning,[absent.length?"تسجيل التمريض غير متاح · "+absent.join("، "):"",
      saved.length?"قراءة غير مؤكدة · "+saved.join("، "):""].filter(Boolean).join(" | "));
    warning.hidden=!warning.textContent;
    const note=root.querySelector(".ev-note");
    const date=execDate(readDate(c)),multi=c.from!==c.to;
    const span=multi?"النشاط للفترة "+displayPeriod(c):"النشاط يوم "+execDate(c.to);
    const scope=whole(c)?"رصيد كل المناطق يوم "+date+" · الموعد 10:00 بتوقيت القاهرة":"رصيد 10:00 متاح عند اختيار كل المناطق فقط";
    setText(note.querySelector("[data-scope-title]"),scope);
    setText(note.querySelector("[data-activity-span]"),span+" · "+c.label);
    const refresh=note.querySelector("[data-balance-retry]"),loading=!!stock?.ctrl;
    refresh.hidden=!whole(c)||stock?.state==="off"||stock?.state==="future";
    refresh.disabled=loading;
    setText(refresh,loading?"جارٍ القراءة…":"تحديث الرصيد");
    note.hidden=false;
  }
  function board(c){
    const cats=[["all","المجمعة","chart"],...services.map(s=>[s.id,s.name,s.pic])];
    return `<section class="rv-board ev-board" aria-label="متابعة التنفيذ اليومي">
      <div class="ev-top"><nav class="rv-tabs" aria-label="اختر النشاط للمقارنة">${cats.map(([id,label,pic])=>`<button type="button" data-category="${id}" aria-pressed="${id===category}">${icon(pic)}${label}</button>`).join("")}</nav>
      <details class="ex-day-menu" data-exec-narrow="${executiveSmall.matches}" ${executiveSmall.matches&&!showArchive?"":"open"}><summary>السجل · <bdi data-current-day></bdi></summary><div class="rv-tools">
        <div class="tg-days"><button type="button" aria-label="اليوم الأقدم" data-day="">${icon("forward")}</button><select id="tgDay" aria-label="تاريخ يوم العمل"></select><button type="button" aria-label="اليوم الأحدث" data-day="">${icon("back")}</button></div>
        <button type="button" data-arch aria-expanded="${showArchive}">${icon("list")} الأرشيف والحضور</button></div></details></div>
      <div class="tg-history" ${showArchive ? "" : "hidden"}><div class="tg-help">
        <strong>الأرشيف الإقليمي المستقل</strong><span role="status">${e(historyState.status)}</span>
        <button type="button" data-pull ${historyState.busy ? "disabled" : ""}>حضور اليوم المحدد من Google</button>
        <button type="button" data-loadtargets ${historyState.busy ? "disabled" : ""}>استيراد الحضور أو الأرصدة</button>
        ${historyState.canClear ? `<button type="button" data-cleartargets>${historyState.busy ? "إلغاء" : "إزالة الملف"}</button>` : ""}
        <input type="file" multiple hidden id="tgFiles" accept=".xlsx,.xls,.xlsb,.csv"></div>
        <p>القراءات الإقليمية والملفات المستوردة هنا مستقلة عن رصيد 10:00، ولا تستبدل أيًا من صفوفه. اختر سحبة SAP بعناوينها من Personnel Number حتى TID. لعرض رصيد معتمد أرفق الأرصدة أو قوائم الاستحقاق المؤرخة والتغطية. الأرقام التقديرية تتغير مع بيانات المصدر. للأرصدة المعتمدة اكتب am1 في sourceVersion لتوثيق توقيت الحضور.</p><div class="tg-table"></div></div>
      <div class="ev-status" role="status" hidden></div>
      <div class="ev-note" hidden><div role="status"><strong data-scope-title></strong><span data-activity-span></span></div><button type="button" data-balance-retry>تحديث الرصيد</button></div>
      <div class="ev-pages"></div></section>`;
  }
  const dayLabels=new Map();
  function setCalendar(c){
    const pick=$("tgDay");
    const dates=stockDates(c),date=readDate(c);
    const hash=dates.join("|");
    if(hash!==pick.dataset.calendar){
      pick.dataset.calendar=hash;
      pick.innerHTML=dates.map(d=>{
        if(!dayLabels.has(d))dayLabels.set(d,execDate(d));
        return `<option value="${e(d)}">${dayLabels.get(d)}</option>`;
      }).join("");
    }
    pick.value=date;setText(root.querySelector("[data-current-day]"),execDate(date));
    const i=dates.indexOf(date);
    const shift=k=>{
      const value=new Date(Date.parse(date)+k*86400000).toISOString().slice(0,10);
      return value.slice(0,4)===date.slice(0,4)&&value<=today()?value:"";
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
      root.innerHTML='<p class="dr-alert">اختر فترة داخل ٢٠٢٧ لمراجعة المستهدف والتنفيذ.</p>';
      return;
    }
    if(!root.querySelector(".ev-board")){
      root.innerHTML=board(c)+'<div class="ev-extras"></div>'+'<details class="rv-fold"><summary></summary></details>';
    }
    tuneExecutiveTools();
    const extras=root.querySelector(".ev-extras");
    const message=content(c,stale);
    if(extras._source!==message){extras.innerHTML=message;extras._source=message;}
    const picker=$("tgDay");
    if(picker._dates!==c.dates||picker.value!==readDate(c)||picker._today!==today()){
      setCalendar(c);picker._dates=c.dates;picker._today=today();
    }
    switchView(c);
    refreshTools();
    const fold=root.querySelector(".rv-fold");
    const selection=[c,person,day,metric,layout,stale];
    if(!sameKey(fold._key,selection)){
      fold._key=selection;
      const summary=fold.querySelector("summary");
      setText(summary,"تحليل الفترة وتفاصيل الأفراد · "+(c.from===c.to?execDate(c.to):execDate(c.from)+" – "+execDate(c.to)));
      const audit=!!fold.querySelector(".dr-audit[open]");
      fold.replaceChildren(summary);
      if(fold.open){fillDetails(fold);if(audit)fold.querySelector(".dr-audit").open=true;}
    }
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

  let showArchive = false, archivePage = 0;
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
    el.innerHTML = `<div class="tg-over"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${c.dates
      .slice(archivePage * 12, archivePage * 12 + 12)
      .map((d) => {
        const data = T.getDay(c, d);
        return `<tr><th><button type="button" data-day="${d}">${fmt(d)}</button></th>${columns.map(([k, f]) => `<td><button type="button" ${proofAttr(k, "balance", d, "", "", f)}>${n(data[k][f])}</button></td>`).join("")}</tr>`;
      })
      .join(
        "",
      )}</tbody></table></div>${pages > 1 ? `<button type="button" data-archpage="-1" ${archivePage === 0 ? "disabled" : ""}>السابق</button> ${archivePage + 1} / ${pages} <button type="button" data-archpage="1" ${archivePage === pages - 1 ? "disabled" : ""}>التالي</button>` : ""}`;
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
        "تسجيلنا · "+window.OPMYearReview.labSource,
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
    add("الأرشيف الإقليمي", rows);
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
              : r[1] !== "QUSN",
        ),
    );
    add("OPM_المستهدفات_اليومية", [OPMTargetEngine.columns, ...keep]);
  }

  let latestCache;
  window.__opmDailyLastDay = (scope, facts) => {
    if (mode !== "compare" || !session() || !(scope === "all" || model.areas.includes(scope))) return "";
    facts = window.OPMYearReview?.adapt(facts) || facts;
    const key = [facts, team, scope, window.__singleTown?.() ? window.__banhaQalyoubSubFilter : "", today()];
    if (!latestCache || key.some((x, i) => x !== latestCache.key[i]))
      latestCache = { key, value: model.latest(...key) };
    return latestCache.value;
  };
  let buildFailed=false;
  function reset() {
    forgetStock(true);
    model.reset?.();buildFailed=false;
    dockExecutiveChat(false);
    window.OPMYearReview?.reset();
    historyState.reset();
    category = "all";
    labKind = "fit";
    trend = "compare";
    expanded = false;
    showArchive = false;
    archivePage = 0;
    report = latestCache = null;
    request?.abort();
    request = null;
    lastRead = 0;
    closeProof();
    failedTeam27.clear();
    team = network = {};
    extract = null;
    lastProblem = "";
    errors = [];
    day = person = "";
    layout = "cards";
    gapPage = 0;
    metric = "survey";
    mode = "compare";
    buildJob=null;modelCache.length=0;firstDefer=false;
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
  // A failed staff source is unavailable immediately. Keep the independent
  // SAP and other service feeds. Previously loaded or imported counts may
  // never slip back into the active view during an asynchronous rebuild.
  const failedTeam27=new Set();
  function forgetStaff27(key){
    failedTeam27.add(key);
    if(!team[key]&&!network[key])return;
    const live={...network};
    delete live[key];
    network=live;
    closeProof();
    buildJob=null;
    modelCache.length=0;
    dataKey=painted=latestCache=current=null;
    root.replaceChildren();
    chooseData();
    queue();
  }
  function chooseData() {
    const previous=team;team = { ...network };
    if (extract) {
      for (const key of ["periodic", "initiative"]) {
        if (!failedTeam27.has(key) && (!team[key] || team[key].homeOnly || team[key].saved)) team[key] = extract[key];
      }
      if (
        !window.__CHECKUP_EXECUTION_STATE__?.periodic?.byUser ||
        !window.__CHECKUP_EXECUTION_STATE__?.periodic?.ready
      )
        team.sap = { rows: extract.bookings, through: extract.through, extract: true };
    }
    if(Object.keys(team).length===Object.keys(previous).length&&Object.keys(team).every(k=>team[k]===previous[k]))team=previous;
  }
  function redraw() {
    chooseData();
    if (window.__dailyRegionalFollowLatest) window.renderDailyRegionalData?.();
    queue();
  }
  async function importExtract(file) {
    const sid = session();
    if (!sid || !file) return;
    try {
      if (file.size > 3000000) throw Error("size");
      const packet = model.readExtract(JSON.parse(await file.text()));
      if (sid !== session() || sid !== token) return;
      failedTeam27.clear(); // An explicit new import is a new source.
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
    if(refresh) window.OPMYearReview?.load(true);
    const ctrl = (request = new AbortController()),
      sid = token, scope27=context27();
    const tasks = ["periodic", "initiative"];
    errors = [];
    queue();
    const capabilityRead = window.OPMYearReview ? [] : Promise.resolve(window.__opmTransport52?.init?.(refresh)).catch(() => []);
    if (refresh) {
      Promise.resolve()
        .then(() => window.loadCheckupSourceSheets?.(true))
        .catch(() => {});
      Promise.resolve()
        .then(() => window.__opmRefreshGoogleAttendanceSoft?.())
        .catch(() => {});
    }
    const features = await capabilityRead;
    if (request !== ctrl || scope27!==context27() || sid !== session()) return;
    const legacy = false;
    async function read(params) {
      if (params.op === "teamDailyV1") return window.__opmGatewayAuthCall(params, 45000, ctrl.signal);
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
          book: "1OPM27_ADMIN_TEAM___________________________",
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
    const result = await Promise.allSettled(
      tasks.map((source) => (async()=>{
        let reply;
        if (legacy) reply = await prior(source);
        else {
          try {
            reply = await read({ op: "teamDailyV1", source });
            if(reply?.gw?.reasonCode==="missing_source") throw Error("roster");
            if (!features?.length && reply?.status !== "ok") throw Error("contract");
          } catch (err) {
            if (ctrl.signal.aborted || features?.length || window.OPMYearReview) throw err;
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
              /^2027-\d\d-\d\d$/.test(r[0]),
          )
        )
          throw Error("daily");
        const prev=network[source];
        if(await unchanged(prev,reply,ctrl.signal))return prev;
        return reply;
      })().catch(error=>{
        if(request===ctrl&&!ctrl.signal.aborted&&scope27===context27()&&sid===session())forgetStaff27(source);
        throw error;
      })),
    );
    if (request !== ctrl || ctrl.signal.aborted || scope27!==context27() || sid !== session()) return;
    const next = {};
    result.forEach((item, i) => {
      const key = tasks[i];
      if (item.status === "fulfilled") {
        failedTeam27.delete(key);
        next[key]=item.value===network[key]&&!item.value.saved?item.value:{...item.value};
        next[key].readAt=Date.now();next[key].saved=false;
      }
      else {
        failedTeam27.add(key);
        errors.push(["الكشف الدوري", "المبادرات"][i]+
          (item.reason?.message==="roster"?" · راجع قائمة الفريق الخاصة":""));
      }
    });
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
  function queue() {
    if (!renderFrame)
      renderFrame = requestAnimationFrame(() => {
        renderFrame = 0;
        sync();
      });
  }
  function sync() {
    const next = session();
    if (next !== token) {
      reset();
      token = next;
    }
    if(lastContext27!==context27())invalidateContext27();
    if (token && active()) historyState.start();
    if (!token || !active() || document.hidden) {
      if(stock?.ctrl||!token||!active())forgetStock();
      buildJob=null;
      dockExecutiveChat(false);
      readStatus(false);
      if(request){request.abort();request=null;lastRead=0;}
      window.OPMYearReview?.cancel?.();
      historyState.pause();
      closeProof();
      return;
    }
    // Year-wide session sources. Period selection is always local.
    if(mode==="compare" && ["all",...model.areas].includes($("dailyOpRegion").value||"all")){
      root.hidden=false;
      panel.dataset.dailyReview="compare";
      if(!current)updateBar(true);
      readStatus(true);
      window.OPMYearReview?.load();
      void fetchDaily();
    }
    if(mode==="compare"&&["dailyOpDateFrom","dailyOpDateTo"].some(id=>$(id).value&&!$(id).value.startsWith("2027-"))){
     forgetStock(true);buildJob=null;dataKey=painted=current=null;closeProof();
     root.hidden=false;root.removeAttribute("inert");reading.hidden=true;
     renderExecutive(null,false);
     return;
   }
   report = window.__opmExecutiveReport;
    if (!report || !selected27(report)) {
      if(mode==="compare"&&!selected27(current)){closeProof();root.inert=true;}
      return;
    }
    const supported = report.scope === "all" || model.areas.includes(report.scope);
    const on = supported && mode === "compare";
    if (panel.dataset.dailyReview !== (on ? "compare" : "overview"))
      panel.dataset.dailyReview = on ? "compare" : "overview";
    root.hidden = !on;
    updateBar(on);
    if (!on) {
      if(stock)forgetStock();
      buildJob=null;
      readStatus(false);
      if(request){request.abort();request=null;lastRead=0;}
      historyState.pause();
      closeProof();
      return;
    }
    const baseFacts = window.__opmExecutive.readyFacts();
    if(!baseFacts){
      if(!window.__opmExecutive.pending)window.renderDailyRegionalData?.();
      return;
    }
    const facts = window.OPMYearReview?.adapt(baseFacts) || baseFacts,
      labInfo = facts.annual ? null : window.__opmGoogleAttendanceSource?.();
    historyState.rebuild(facts);
    historyState.checkpoint(facts);
    void historyState.sync();
    const town = window.__singleTown?.() ? window.__banhaQalyoubSubFilter : "";
    const from = report.from || "2027-01-01",
      to = report.to || (today() > "2027-12-31" ? "2027-12-31" : today());
    const ready = { ...report.ready, initiative: report.ready.initiative && report.ready.reference };
    if (facts.input.sources?.periodic?.byUser === false) ready.periodic = false;
    if (extract) {
      const needsSAP = !(facts.input.sources?.periodic?.byUser && report.ready.periodic);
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
      ...Object.values(ready),
    ];
    if (!sameKey(dataKey,key)) {
      const valid=to >= "2027-01-01" && from <= "2027-12-31" && from >= "2027-01-01" && to <= "2027-12-31" && from<=to;
      function accept(result){
        buildFailed=false;current=result;dataKey=key;
        if(!current)return;
        gapPage=0;issueKind="all";
        if(!current.people.some(p=>p.id===person))person="";
        if(!userMetric){
          const list=current.comparison(current.ledger).slice(0,6);
          const options=list.filter(r=>r.diff!=null&&(r.actual||r.logged));
          metric=(options.sort((a,b)=>Math.abs(b.diff)-Math.abs(a.diff))[0]||list.find(r=>r.actual||r.logged)||list[0]).key;
        }
        current.annual27=!!facts.annual;current.scope=key[5];
        current.from=from;current.to=to;current.town=town;
        current.label=key[5]==="all"
          ? town ? "قويسنا و"+(town==="banha"?"بنها":"قليوب") : "قويسنا وبنها وقليوب"
          : key[5]===model.areas[1]&&town ? town==="banha"?"بنها":"قليوب" : labels[key[5]];
        const span=from+"|"+to;
        const changed=span!==stockRange;
        if(changed||!current.dates.includes(day))day=current.dates[0];
        if(changed||!stockDate||stockDate<from||stockDate>to)stockDate=to;
        stockRange=span;
        if(current.days.has(stockDate))day=stockDate;
      }
      if(!valid){buildJob=null;accept(null);}
      else{
        for(let i=modelCache.length-1;i>=0;i--)if(modelCache[i].key[0]!==facts||modelCache[i].key[1]!==team)modelCache.splice(i,1);
        const cached=modelCache.find(x=>sameKey(x.key,key));
        if(cached){buildJob=null;accept(cached.model);}
        else{
          if(buildJob&&sameKey(buildJob.key,key)){readStatus(true);return;}
          const range=facts.lastLabRange;
          const lab=facts.annual?facts.annualRows:range?.from===from&&range.to===to?range.rows:window.__opmLabExecutive?.compare(from,to);
          const input={facts,team,ready,lab,audit,from,to,scope:report.scope,town,labFields:facts.annual?undefined:labInfo?.columns,archive};
          const save=result=>{modelCache.push({key,model:result});while(modelCache.length>3)modelCache.shift();};
          const work=(facts.events?.length||0)+(facts.canonicalLab?.entries?.length||0)+(audit?.length||0)+(lab?.length||0)+(team.periodic?.rows?.length||0)+(team.initiative?.rows?.length||0);
          const reused=model.project?.(modelCache.at(-1)?.model,input);
          if(model.buildAsync&&work>2500){
            // A single animation-frame deferral coalesces an already in-flight team read.
            // If the read is slow, proceed with the partial data on the following frame.
            if(!current&&request&&!lastRead&&!Object.keys(team).length&&!firstDefer){firstDefer=true;queue();return;}
            const sourceFence=()=>[sourceEpoch,window.OPMYearReview?.lastGood,window.OPMYearReview?.pending,
              window.__opmReferenceRevision,window.__dataRevision,window.__CHECKUP_EXECUTION_STATE__];
            const job=buildJob={key,sid:token,scope:key[5],from,to,context:context27(),rawFrom:$("dailyOpDateFrom").value,rawTo:$("dailyOpDateTo").value,fence:sourceFence()};
            readStatus(true);
            const alive=()=>buildJob===job&&session()===job.sid&&active()&&visible()&&!document.hidden&&context27()===job.context&&
              window.__opmExecutive.readyFacts()===baseFacts&&team===key[1]&&sameKey(job.fence,sourceFence())&&
              ($("dailyOpRegion").value||"all")===job.scope&&$("dailyOpDateFrom").value===job.rawFrom&&$("dailyOpDateTo").value===job.rawTo;
            (reused?Promise.resolve(reused):model.buildAsync(input,alive)).then(result=>{
              if(result){result.annual27=!!facts.annual;result.town=town;}
              return prepare(result,alive);
            }).then(result=>{
              if(buildJob!==job)return;
              const newestArchive=historyState.map;
              const newestShape=archiveSignature(newestArchive,from,to);
              const validResult=result&&alive()&&newestShape===archiveShape&&(window.OPMYearReview?.adapt(baseFacts)||baseFacts)===facts;
              buildJob=null;
              if(validResult){result.archive=newestArchive;save(result);accept(result);}
              queue();
            }).catch(err=>{
              if(buildJob!==job)return;
              buildJob=null;dataKey=key;buildFailed=true;
              if(current&&(current.scope!==key[5]||current.from!==from||current.to!==to||current.town!==town))current=null;
              console.error("تعذر تجهيز الموقف التنفيذي",err);queue();
            });
            return;
          }
          buildJob=null;const result=reused||model.build(input);save(result);accept(result);
        }
      }
    }
    if(current&&current.archive!==archive)current.archive=archive;
    if(current&&!buildFailed)loadStock(current);
    readStatus(!!current);
    bar.querySelector("[data-refresh]").disabled=!!request||!!buildJob||root.hasAttribute("inert");
    const stale =
      facts.annualFailed ||
      facts.input.sources?.cached ||
      facts.input.sources?.error ||
      facts.input.snapshot?.info?.excel?.cached ||
      labInfo?.error;
    current && (current.staleMap={survey:!!network.initiative?.saved,initiative:!!network.initiative?.saved||!!facts.input.sources?.cached||!!facts.input.sources?.error,clinic:!!network.periodic?.saved,lab:!!facts.annualFailed});
    const nextPaint = [current, request, day, metric, stale, lastRead,historyState.delayed,historyState.revision,person,layout,archive];
    nextPaint.push(network.periodic?.saved,network.initiative?.saved,window.OPMYearReview?.pending);
    nextPaint.push(historyState.busy,historyState.canClear,historyState.status,stockDate,stockVersion);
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
    if(allOption){const label=on?"قويسنا وبنها وقليوب":"جميع المناطق";if(allOption.textContent!==label)allOption.textContent=label;}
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
    const label = request
      ? "جارٍ التحديث…"
      : errors.length
        ? "بيانات جزئية"
        : time
          ? "آخر تحديث " + time
          : "";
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
    if(key==="initiative"&&diff!=null)return diff===0?["ok","فرق العدد 0"]:[diff>0?"less":"more",(diff>0?"الحجز أكثر بـ ":"التمريض أكثر بـ ")+n(Math.abs(diff))];
    return diff == null
      ? ["na", "غير متاح"]
      : !actual && !logged
        ? ["na", "لا نشاط"]
        : diff === 0
          ? ["ok", "مطابق"]
          : ["fit","psa"].includes(key)
            ? ["less", diff<0?"غير مطابق "+n(-diff):"راجع الفرق "+n(diff)]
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
  const sapTab = "MOH · SAP_دوري_2027_AUTO";
  const excelTab = "MOH · sync excel 2027";
  const actualInfo = {
    survey: [
      "الموقع · سجل استبيانات الأورام",
      "تاريخ الاستبيان · حالة التنفيذ",
      "يُعدّ كل شخص أتمّ الاستبيان مرة في يوم التنفيذ داخل المنطقة. يُستبعد غير المنفّذ.",
    ],
    fit: [
      "MOH · تابة MOH",
      "موقف I وتاريخ التنفيذ J",
      "استلام FIT المطابق لتسجيلنا، في يوم التسجيل نفسه وللمجموعة نفسها.",
    ],
    psa: [
      "MOH · تابة MOH",
      "موقف O وتاريخ التنفيذ P",
      "سحب PSA المطابق لتسجيلنا، في يوم التسجيل نفسه وللمجموعة نفسها.",
    ],
    initiative: [
      "MOH · SAP_مبادرة_2027_AUTO",
      "حساب حجز مستقل ويوم موثّق",
      "لا يُستخدم Changed by أو اسم منفّذ المبادرة لإثبات الحجز.",
    ],
    periodic: [sapTab, "C · General-Per", "يُعدّ الساب مرة في يوم الأداء لنوع الدوري. العمود D لمنطقة الحجز."],
    repeat: [sapTab, "C · Consul - Gen", "التردد مستقل عن الدوري بنفس قاعدة إزالة التكرار."],
  };
  const registeredInfo = {
    survey: [
      "المبادرات",
      "F · عمل استبيان علي الوزارة",
      "مجموع الاستبيانات الجديدة، دون الاستبيانات السابقة أو إجمالي المراجعات.",
    ],
    initiative: ["المبادرات", "M · مبادرة الأمراض المزمنة", "تسجيلات مبادرة الأمراض المزمنة في M. الاستبيان F والمراجعات H خارج هذا العدد."],
    fit: [
      "sync excel 2027",
      "H وI · استلام أنبوبة FIT",
      "الاستلام المؤكد وفق علم الخادم دون تسليم الكوب، بما فيه غير المنسوب.",
    ],
    psa: ["sync excel 2027", "J · موقف تحليل PSA", "السحب المؤكد وفق علم الخادم، بما فيه غير المنسوب."],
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
    if(actual&&k==="initiative"){
      field+=" · "+(c.initiativeDateField||"تاريخ الحجز غير متاح");
      formula+=" الحجز لا يثبت تقديم الرعاية.";
    } else if (actual && sapKind(k)) {
      field += " · "+(c.dateField||"تاريخ غير متاح")+" · D منطقة الحجز";
      formula +=
        " تُحسب حسابات الحجز المعتمدة حسب المنطقة. تُستبعد الحسابات الأخرى والحجوزات المتعارضة.";
    } else if (!actual) {
      book = lab ? "MOH · " + window.OPMYearReview.labSource : "الطب المهني · " + book;
      if (lab) formula += " التاريخ L ومسؤول العيادة M. المقارنة مع سجل المعمل في MOH.";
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
      <div class="dr-proofbody"><p>${e(areaName(c,region))} · <bdi dir="ltr">${span}</bdi></p><section><h3>تفاصيل التسجيل</h3>${k==="clinicTotal"?cell("periodic","الدوري")+cell("p1","P1")+cell("p2","P2")+cell("repeat","التردد"):k==="samples"?cell("fit","استلام FIT")+cell("psa","سحب PSA"):k==="initiative"?cell("initiative","المبادرة · M"):cell("survey","استبيانات جديدة")}<p>المشترك محسوب مرة واحدة في إجمالي الفريق.</p></section></div>`;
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
        const accounts = ["قويسنا ١", "قويسنا ٢", "بنها", "قليوب"];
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
      } else if(c.personDay||c.dateField){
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
    if(!["activity-total","balance","daily4"].includes(el.dataset.side))ensureSummary(c);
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
    if(side==="daily4"){
      if(!whole(c)||readDate(c)!==when)return;
      [title,body]=balanceDetails(c,k,when);
    }else if(side==="activity-total"&&k==="initiative"){
      title="المبادرة · الحجز والتسجيل";
      body=initiativeDetails(c,group,initiativePeriod(c,group),when,area);
    }else if(side==="activity-total"){
      const cached=projection(c).get(services.find(r=>r.k===k)?.id),total=(!when||c.from===c.to)&&(area?cached?.regional.get(area):cached?.total)||activityPeriod(c,k,group),keys=activityKeysFor(k),source=k==="samples"?"تسجيل المعمل المطابق لتسجيلنا":k==="clinicTotal"?"حجز SAP":"تنفيذ الموقع";
      title=serviceLabel(k);
      const f=part==="details"?null:part;
      const label=k==="samples"?"FIT + PSA":k==="clinicTotal"?"الدوري + التردد":"الاستبيانات";
      const safe=(metric,side)=>c.total(group,metric,side);
      const displayMetric=metric=>({fit:"استلام FIT",psa:"سحب PSA",periodic:"الدوري",repeat:"التردد",survey:"استبيانات جديدة"}[metric]);
      const line=(metric)=>{
        const cmp=c.comparison(group).find(v=>v.key===metric);
        return `<div class="dr-line" data-proof-metric="${metric}"><span>${displayMetric(metric)}</span><span>${figure(cmp?.actual,metric,"actual",when,area)} / ${figure(cmp?.logged,metric,"logged",when,area)} · الفرق ${n(cmp?.diff)}</span></div>`;
      };
      const clinic=k==="clinicTotal",visits=total.visits;
      const union=clinic&&visits?`<div class="dr-line" data-clinic-union><span>دوري فقط / دوري وتردد / تردد فقط</span><b>${visits.split.map(n).join(" / ")}</b></div>`:"";
      const daily=clinic&&!when?`<details class="dr-audit-split"><summary>التفصيل حسب يوم الأداء</summary>${[...new Set(group.map(r=>r.date))].sort().map(d=>{const v=c.visitTotal(group.filter(r=>r.date===d));return `<div class="dr-line"><button type="button" class="dr-figure" data-proof-day="${d}">${fmt(d)}</button><b>${n(v?.count)}</b></div>`;}).join("")}</details>`:"";
      const formula=total.anomalous?`<p>التداخل أو تعارض المنطقة يجعل الفرق الإجمالي غير مؤكد؛ حُسب الشخص مرة واحدة. راجع الفرق لكل نوع على حدة.</p><p>${source}: ${n(total.actual)} · تسجيل التمريض: ${n(total.logged)}</p>`:`<p>${source} − تسجيل التمريض = الفرق</p><p>${n(total.actual)} − ${n(total.logged)} = ${n(total.diff)}</p>`;
      body=`<section><h3>${title} <b>${f?n(total[f]):""}</b></h3>${formula}${total.coverage?`<p>الفرق للمقارنات المشتركة فقط: ${n(total.matchA)} − ${n(total.matchL)} = ${n(total.matchedDiff)}. آخر يوم فعلي ${fmt(total.aLast)}، آخر يوم تمريض ${fmt(total.lLast)}.</p>`:""}<p>${label} · القيم حسب الفترة والمنطقة المختارتين.</p>${union}${keys.map(line).join("")}${k==="samples"?`<p>تسجيلنا · ${e(window.OPMYearReview.labSource)} لكل الأسماء · ${n(total.ours)}</p>`:""}${clinic?`<p>تصنيف الدوري في التمريض P1: ${n(c.total(group,"p1","counts"))} · P2: ${n(c.total(group,"p2","counts"))}</p>`:""}${daily}</section>`;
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
          if(metric==="initiative")return personM(c,group,id,part==="joint"?1:0);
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
          ? (k==="initiative"||sapKind(k)?"حجز SAP":"الفعلي من الموقع")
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
        body = `<div class="dr-equation"><span>${k==="initiative"||sapKind(k)?"حجز SAP":"الفعلي"} − المسجّل</span><b dir="ltr">${n(summary.actual)} − ${n(summary.logged)} = ${n(summary.diff)}</b></div><p>${status}</p>`;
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
    <div class="dr-proofbody"><p>${name ? e(name) + " · " : ""}${e(side==="daily4"?"كل المناطق":area ? areaName(c, area) : c.label)} · <bdi dir="ltr">${period}</bdi></p>${body}</div>`;
    root.append(dlg);
    dlg.querySelector("button").onclick = closeProof;
    dlg.onclick = (ev) => {
      if (ev.target === dlg) closeProof();
    };
    dlg.onclose = () => dlg.remove();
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
    return `<section class="dr-card dr-comp"><header><h3>${icon("chart")} مقارنة الأنشطة</h3><small>التحاليل · تسجيلنا المؤهل مقابل ما طابقه بالمعمل · المس الرقم للمصدر</small></header>
    <div class="dr-grid dr-tablehead"><span>النشاط</span><span class="dr-a">المصدر<small>تنفيذ أو حجز</small></span><span class="dr-l">المسجّل<small>التمريض</small></span><span>الفرق</span></div>
    ${order
      .map((key) => {
        const m = rows.find((x) => x.key === key);
        const title=m.title;
        const cell = (v, side, info) =>
          `<button type="button" class="dr-num ${side === "actual" ? "dr-a" : "dr-l"}" ${proofAttr(key, side)} aria-label="${title} · ${side === "actual" ? (key==="initiative"||sapKind(key)?"حجز SAP":"الفعلي") : "المسجل"} ${n(v)} · عرض المصدر"><b>${n(v)}</b>${info.partial ? "<small>جزئي</small>" : ""}</button>`;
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
        ) => `<button type="button" data-day="${m.date}" data-focus="graph${m.date}" aria-pressed="${m.date === day}" aria-label="${fmt(m.date)} · ${metric==="initiative"||sapKind(metric)?"حجز SAP":"الفعلي"} ${n(m.actual)}، المسجل ${n(m.logged)}">
    <span>${[m.actual, m.logged].map((v, i) => `<i ${proofAttr(metric, i ? "logged" : "actual", m.date)} style="height:${(100 * (v || 0)) / peak}%"><b>${n(v)}</b></i>`).join("")}</span><small>${short(m.date)}</small></button>`,
      )
      .join("")}</div>`
        : "";
    const composition = () => {
      if (metric!=="periodic") return "";
      return `<div class="dr-breakout">المسجّل <bdi>P1 · ${figure(c.total(group, "p1", "counts"), "p1", "logged", day)}</bdi> <bdi>P2 · ${figure(c.total(group, "p2", "counts"), "p2", "logged", day)}</bdi> ${metric === "combined" ? "تردد · " + figure(c.total(group, "repeat", "counts"), "repeat", "logged", day) : ""}</div>`;
    };
    const total = c.comparison(group).find((m) => m.key === metric);
    const sum = `<div class="dr-focusday"><bdi>${fmt(day)}</bdi><span>${metric==="initiative"||sapKind(metric)?"حجز SAP":"فعلي"} ${figure(total.actual, metric, "actual", day)}</span><span>مسجّل ${figure(total.logged, metric, "logged", day)}</span><button type="button" class="dr-diff" ${proofAttr(metric, "diff", day)}>${badge(total)}</button></div>`;
    const track = (v, title, logged, region) =>
      `<div class="dr-track ${logged ? "dr-logged" : ""}"><span>${title}</span><i><b style="width:${(100 * (v || 0)) / areaMax}%"></b></i>${figure(v, metric, logged ? "logged" : "actual", day, region)}</div>`;
    const areaRows = values
      .map(
        (m) => `<div class="dr-area">
      <div><strong>${areaName(c, m.region)}</strong><button type="button" class="dr-diff" ${proofAttr(metric, "diff", day, m.region)}>${badge(m)}</button></div>
      ${track(m.actual, metric==="initiative"||sapKind(metric)?"حجز SAP":"الفعلي", false, m.region)}${track(m.logged, "المسجّل", true, m.region)}
    </div>`,
      )
      .join("");
    return `<section class="dr-card dr-detail ${chart ? "is-trend" : "is-day"}">
      <header><h3>${icon(metric)}${selected.title}</h3>${metric==="initiative"||sapKind(metric)?legend.replace("الفعلي","حجز SAP"):legend}</header>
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
  // A partial set of activity sources cannot establish that somebody was idle.
  function staffIncomplete27(c, rows) {
    return !rows?.length || activityKeys.some(key=>c.total(rows,key,"counts")==null);
  }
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
          if (!pair || k!=="initiative"&&!(pair[0] || pair[1])) return [];
          const [solo, shared] = pair;
          const split =
            k === "periodic"
              ? `<small><bdi ${proofAttr("p1", "logged", day, r.region, r.person.id, "solo")}>P1 ${n(values.p1?.[0])}</bdi> · <bdi ${proofAttr("p2", "logged", day, r.region, r.person.id, "solo")}>P2 ${n(values.p2?.[0])}</bdi></small>`
              : "";
          const percentage = totals[k] ? (100 * solo) / totals[k] : 0;
          return [
            `<span class="dr-entry ${k === metric ? "chosen" : ""}"><span>${activityLabels[k]}</span>
        ${solo||k==="initiative"&&solo===0 ? `<b ${proofAttr(k, "logged", day, r.region, r.person.id, "solo")}>${n(solo)}</b>` : ""}${shared||k==="initiative"&&shared===0 ? `<em ${proofAttr(k, "logged", day, r.region, r.person.id, "joint")}>مشترك ${n(shared)}</em>` : ""}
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
        const regional = group.filter((r) => r.region === region);
        const incomplete = staffIncomplete27(c, regional);
        const amount = c.total(regional, metric, "counts");
        return `<section class="dr-unit ${region === model.areas[0] ? "dr-q" : "dr-b"}">
      <div class="dr-unit-head"><h4><i></i>${areaName(c, region)}</h4>
      ${person ? "" : `<span><bdi>${activityLabels[metric]}</bdi> ${figure(amount, metric, "logged", day, region)}</span>`}</div>
      ${active.map(member).join("")}
      ${incomplete ? `<p class="dr-empty">تسجيلات الأفراد غير مكتملة</p>` : inactive.length ? `<div class="dr-quiet"><small>بدون تسجيل ظاهر</small>${inactive.map((r) => `<button type="button" data-nurse="${e(r.person.id)}">${e(r.person.name)}</button>`).join("")}</div>` : ""}
      </section>`;
      })
      .filter(Boolean);
    return `<div class="dr-person-board">
      ${person ? profile(c) : ""}
      <div class="dr-members ${groups.length === 1 ? "one" : ""} ${person ? "single" : ""}">${groups.join("") || `<p class="dr-empty">${request ? "جارٍ تحميل التمريض…" : person ? "لا يوجد سجل لهذا الفرد في النطاق المحدد" : "لا توجد بيانات أفراد متاحة"}</p>`}</div>
    </div>`;
  }

  function personM(c,rows,id,index){
    let result=null;
    for(const r of rows){
      if(c.total([r],"initiative","counts")==null)continue;
      const value=c.initiativeStaffPair(r,id)?.[index];
      if(value!=null)result=(result??0)+value;
    }
    return result;
  }
  function profile(c) {
    const selected = c.people.find((p) => p.id === person);
    if (!selected) return "";
    const series = c.dates.map((d) => {
      const records = [...c.days.get(d).values()];
      if(metric==="initiative")return {d,count:personM(c,records,person,0),joint:personM(c,records,person,1)};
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
    <header><h3>${icon("team")} تسجيلات الأفراد ${staffIncomplete27(c,byDay.get(day))?'<span class="dr-count" data-staff-incomplete>العدد غير مكتمل</span>':`<span role="button" tabindex="0" ${proofAttr("active", "summary", day)} class="dr-count">${n(new Set(rows.filter((p) => p.active).map((p) => p.person.id)).size)} نشط</span>`}</h3>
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
  function factsMissing27(c){
    return c.ledger.some(row=>["fit","psa","survey"].some(k=>c.unresolved27(row,k,"actual")||c.unresolved27(row,k,"counts")));
  }
  function content(c, stale) {
    const notes = [];
    if (errors.length && !extract)
      notes.push(
        "تعذّر تحميل " +
          errors.join(" و") +
          (Object.values(team).some((t) => t.saved) ? " · نعرض آخر قراءة ناجحة." : "."),
      );
    c.stale = stale;
    c.sourceSaved=Object.values(c.team).some(t=>t.saved);
    const stamp=ms=>new Date(ms).toLocaleString("ar-EG",{timeZone:"Africa/Cairo",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
    for(const [key,name] of [["periodic","كشف العيادة"],["initiative","المبادرات"]]){
      const src=network[key];
      if((request||src?.saved)&&src?.readAt)notes.push(name+" · آخر قراءة سليمة "+stamp(src.readAt));
    }
    if((stale||window.OPMYearReview?.pending)&&window.OPMYearReview?.lastGood)notes.push("المعمل · آخر قراءة سليمة "+stamp(window.OPMYearReview.lastGood));
    if(historyState.delayed){
      notes.push(historyState.readAt?"الأرشيف الإقليمي · آخر قراءة سليمة "+stamp(historyState.readAt):"الأرشيف الإقليمي غير متاح حاليًا.");
    }
    if(stale)notes.push("بعض المصادر غير مكتملة أو لم تتحدث. راجع التغطية قبل اعتماد الأرقام.");

    return supplement(c)+(notes.length ? `<div class="dr-alert" role="status">${notes.map((msg) => `<div>${e(msg)}</div>`).join("")}</div>` : "");
  }
  function fillDetails(fold) {
    if(!fold || !current || fold.querySelector(".dr-main"))return;
    const c=current,stale=c.stale;
    ensureSummary(c);
    const { byDay, rows, issues, diffKeys, header } = c.summary;
    const outside = rows.slice(0, 6).filter((r) => r.outside);
    const allIssues = c.warnings.length + outside.length;
    fold.insertAdjacentHTML("beforeend",`${header}<div class="dr-main">${comparison(rows, diffKeys)}${detail(
      c,
      rows.find((r) => r.key === metric),
      byDay,
    )}</div>
    <details class="dr-card dr-audit"><summary>مراجعة الفروق <span ${proofAttr("issues", "summary")}>${issues.length ? n(issues.length) + " فرق" : ""}${allIssues ? " · " + n(allIssues) + " ملاحظة" : ""}</span></summary>
    <div class="dr-filters"><button type="button" data-issues="all">الكل</button><button type="button" data-issues="less">نقص</button><button type="button" data-issues="more">زيادة</button></div>
    <div class="dr-gaps"></div><div class="dr-paging"></div>
    <div class="dr-notes">
    ${stale ? "<p>تتضمن المقارنة أعدادًا من آخر قراءة محفوظة.</p>" : ""}
    <p>نحسب التطابق لكل نشاط له أعداد فعلية ومسجّلة متاحة في اليوم والمنطقة، ونستبعد الحالات التي يكون فيها العددان صفرًا. لا يدخل صف المجموع في الحساب. نعرض النقص والزيادة كلًّا على حدة قبل جمع الفترة.</p>
    ${c.unknown && report.scope === "all" ? `<p>حجوزات غير منسوبة خارج المقارنة · ${figure(c.unknown, "unknown", "summary")}</p>` : ""}
    ${c.warnings.map((w) => `<p>${fmt(w.date)} · ${labels[w.region] || "غير محدد"} · ${e(w.text)}</p>`).join("")}
    ${outside.map((m) => `<p>${m.title} · ${figure(m.outside, m.key, "logged", "", "", "", "outside")} خارج قائمة التمريض أو بدون اسم مطابق خلال الفترة.</p>`).join("")}
    <p>نطاق الفريق هو تمريض قويسنا وبنها. ${Object.values(team).some((t) => t.homeOnly) ? "توزيع السجلات حسب مقر التمريض." : "تُحدد المنطقة حسب مكان أداء العمل في السجل."} تُراجع الأسماء غير المحسومة خارج إجمالي الفريق.</p>
    <p>يُقارن استلام FIT وسحب PSA في ${e(window.OPMYearReview.labSource)} بسجل المعمل في MOH. تطابق الأعداد لا يؤكد تطابق هويات الحالات.</p>
    ${c.legacyBookings ? "" : `<p>الدوري والتردد حسب حساب الحجز الموثق في SAP لكل منطقة.</p>`}
    </div>
    </details>${table(c, byDay)}`);
    paintIssues();
  }
  root.addEventListener("toggle",ev=>{
    if(ev.target.matches(".rv-fold")&&ev.target.open)fillDetails(ev.target);
  },true);
  function openDetails(){
    const fold=root.querySelector(".rv-fold");
    if(fold){fold.open=true;fillDetails(fold);}
  }
  let closeAfterPrint=false;
  window.addEventListener("beforeprint",()=>{
    if(!active()||!visible()||!session())return;
    closeAfterPrint=!root.querySelector(".rv-fold")?.open;
    openDetails();
  });
  window.addEventListener("afterprint",()=>{
    const fold=root.querySelector(".rv-fold");
    if(closeAfterPrint&&fold)fold.open=false;
    closeAfterPrint=false;
  });
  function canUseData(c){
    return !!(c&&current===c&&active()&&visible()&&session()&&!root.hasAttribute("inert")&&
      !request&&!buildJob&&!buildFailed&&!window.__opmExecutive?.pending&&!c.stale&&
      !Object.values(c.team).some(t=>t.saved)&&!historyState.delayed&&!historyState.busy&&
      c.archive===historyState.map&&painted?.[7]===historyState.revision&&
      c.scope===($("dailyOpRegion").value||"all")&&
      (!$("dailyOpDateFrom").value||c.from===$("dailyOpDateFrom").value)&&
      (!$("dailyOpDateTo").value||c.to===$("dailyOpDateTo").value)&&
      !window.OPMYearReview?.pending);
  }
  let exporting = false;
  async function exportData() {
    const c = current;
    if (exporting) return;
    const exportScope=context27(),exportDay=stockDate,exportRevision=stockVersion;
    const canExport=()=>c && active() && visible() && session() && context27()===exportScope && stockDate===exportDay && stockVersion===exportRevision && !stock?.ctrl &&
      selected27(c) && current===c && canUseData(c) && !root.hasAttribute("inert") && !window.opmExecutivePending27();
    if (!canExport()) {
      window.uiToast?.(c?.stale||c?.sourceSaved||historyState.delayed||buildFailed?"التصدير متوقف حتى تتأكد قراءة المصادر. حدّث البيانات.":"انتظر تحميل البيانات وحدد فترة داخل ٢٠٢٧.");
      return;
    }
    const sid = session(),
      selectedPerson = person;
    exporting = true;
    const action = $("ex143Export");
    action?.setAttribute("aria-busy", "true");
    try {
      await window.__ensureExportLibraries?.();
      if (!canExport() || session()!==sid) return;
      const x = window.XLSX.utils,
        book = x.book_new();
      const add = (title, rows) => x.book_append_sheet(book, x.aoa_to_sheet(rows), title);
      const summary = [
        [
          "التاريخ",
          "المنطقة",
          "النشاط",
          "المصدر · تنفيذ أو حجز",
          "تسجيل الفريق",
          "الفرق (المصدر − المسجل)",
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
      exportBalances(c,add);
      add("المبادرة",[
        ["التاريخ","المنطقة","حجز SAP","تسجيل التمريض · M","الحجز ناقص التسجيل","حالة المقارنة","عمود يوم الحجز"],
        ...c.ledger.map(row=>{
          const v=initiativePeriod(c,[row]);
          return [row.date,areaName(c,row.region),v.actual,v.logged,v.diff,
            v.logged==null&&v.actual!=null?"تسجيل التمريض غير متاح":v.actual==null&&v.logged!=null?"حجز SAP غير متاح":v.exact?"تغطية متطابقة":v.unresolved?"تحتاج مراجعة":v.coverage?"جزء متاح":"غير متاح",c.initiativeDateField?"«"+c.initiativeDateField+"»":"غير متاح"];
        })
      ]);
      add("تسجيل العينات", [
        ["من","إلى","المنطقة","مطابق المعمل لنفس اليوم FIT + PSA","التمريض FIT + PSA","غير مطابق (التمريض − المطابق)","غير مطابق للتغطية المشتركة فقط","أيام المطابقة","أيام التمريض"],
        ...["all",...c.regions].filter(area=>area!=="all"||c.regions.length>1).map(area=>{
          const total=activityPeriod(c,"samples",area==="all"?c.ledger:c.ledger.filter(row=>row.region===area));
          return [c.from,c.to,area==="all"?c.label:areaName(c,area),total.actual,total.logged,total.diff==null?null:-total.diff,
            total.coverage&&total.matchedDiff!=null?-total.matchedDiff:null,total.actualDays,total.loggedDays];
        })
      ]);
      add("كشف العيادة", [
        ["تاريخ الأداء","منطقة الحجز","إجمالي الكشف بالعيادة (أشخاص)","دوري فقط","دوري وتردد","تردد فقط","عمود يوم الأداء"],
        ...c.ledger.map(r=>{
          const v=c.visitTotal([r]);
          return [r.date,areaName(c,r.region),v?.count??"غير متاح",...(v?.split||[null,null,null]),c.dateField?"«"+c.dateField+"»":"غير متاح"];
        })
      ]);
      const staff = [["التاريخ", "المنطقة", "الاسم", "نوع العمل", ...cols]];
      let index = 0;
      for (const date of c.dates) {
        if (++index % 24 === 0) {
          await new Promise((res) => setTimeout(res, 0));
          if (!canExport() || session()!==sid) return;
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
      if (!canExport() || session()!==sid) return;
      add("أعمال الأفراد", staff);
      add("مصادر الأرقام", [
        ["النشاط", "الطرف", "المصدر", "الأعمدة", "طريقة الحساب", "التغطية"],
        ...model.measures.flatMap(([key, name]) =>
          [true, false].map((a) => [
            name,
            a ? (key==="initiative"||sapKind(key)?"حجز SAP":"الفعلي من الموقع") : "المسجّل بالتمريض",
            // Keep explanatory column labels out of the site's typed-date converter.
            ...describe(c, key, a).map((value,i)=>i===1?value.replace(/(^|\s)تاريخ(?=\s|$)/g,"$1يوم"):value),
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
          "المطابق بالمعمل لنفس يوم تسجيل التمريض والمجموعة ونوع التحليل. الفرق هو المطابق ناقص التسجيل ضمن التغطية المشتركة. تُستبعد حالات المعمل فقط.",
        ],
        ["الفترة", c.from, c.to],
        ["رصيد 10:00",whole(c)?readDate(c)+" · كل المناطق · قراءة واحدة لكل خدمة":"المستهدف الكلي خارج هذا النطاق"],
        ["المبادرة","حجز SAP وتسجيل التمريض M رقمان مستقلان. الحجز وحده لا يثبت تقديم الرعاية."],
        ["أشخاص التحاليل","FIT فقط وPSA فقط والاثنان معًا فئات متنافية. عدد العينات مستقل."],
        ...(factsMissing27(c)?[["التغطية","توجد تسجيلات غير محسومة المنطقة. الأعداد المنسوبة فقط ظاهرة والفرق المتأثر محجوب."]]:[]),
        ["النطاق", c.label],
        [
          "ملف الاستكمال",
          Object.values(c.team).some((s) => s.extract) ? "حتى " + fmt(extract.through) : "غير مستخدم",
        ],
        [
          "توزيع سجلات الطب المهني",
          Object.values(team).some((t) => t.homeOnly) ? "مقر التمريض حتى 30 نوفمبر" : "منطقة التنفيذ",
        ],
        ...(failedTeam27.has("initiative")?[["التمريض","قراءة تابة المبادرات غير متاحة. لم يُستبدل تسجيل M أو F بصفر أو بعدد سابق."]]:[]),
        ...(failedTeam27.has("periodic")?[["التمريض","قراءة الكشف الدوري غير متاحة."]]:[]),
        ["المشترك", "يظهر عند كل مشارك ويُحسب مرة واحدة في المقارنة."],
        ["التسجيل", "الغياب لا يساوي صفرًا. حضور الاستبيان فارغ لأنه غير منطبق. الشرطة تعني غير منطبق في ورقة الرصيد."],
        ["كشف العيادة", "عدد الأشخاص مرة لكل يوم أداء. يُجمع عدد الأشخاص يومًا بيوم للفترة، والدوري والتردد قد يتداخلان. P1 وP2 تفاصيل الدوري."],
        ...c.warnings.map((w) => [w.date, labels[w.region] || "غير محدد", w.text]),
      ]);
      if(!canExport())return;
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
      if(data.proofDay){const selected=data.proofDay;closeProof();const picker=$("tgDay");if(picker){picker.value=selected;picker.dispatchEvent(new Event("change",{bubbles:true}));}return;}
      if ("simplePerson" in data && b.closest(".rv-simple")){showSimplePerson(data.simplePerson,data.personRegion,data.activity,data.period==="1");return;}
      if (data.category || data.labkind || data.trend || "more" in data) {
        if (data.category) category = data.category;
        if (data.labkind) labKind = data.labkind;
        if (data.trend) trend = data.trend;
        expanded = "more" in data ? !expanded : false;
        if(current){
          switchView(current);
          if(!b.isConnected||b.closest(".ev-page[hidden]"))root.querySelector('.rv-tabs button[aria-pressed=true]')?.focus({preventScroll:true});
        }
        return;
      }
      if ("pull" in data) {
        void historyState.pull(readDate(current));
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
        if (!from.value || from.value > extract.through) from.value = "2027-01-01";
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
        root.querySelector(".ex-team")?.scrollIntoView({block:"start",behavior:"auto"});
        root.querySelector("button.ex-person")?.focus({preventScroll:true});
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
      if ("nurse" in data){
        if(b.closest(".cx")){
          metric=b.dataset.activity||"periodic";
          userMetric=true;
        }
        openDetails();person=person===data.nurse?"":data.nurse;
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
      if (data.day && current && !stockDates(current).includes(data.day) && b.closest(".tg-days")) {
        const from = $("dailyOpDateFrom"),
          to = $("dailyOpDateTo");
        day = from.value = to.value = data.day;
        to.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      }
      if (data.day)chooseStock(current,data.day);
      if("balanceRetry" in data){loadStock(current,true);queue();return;}
      if ("refresh" in data) {
        loadStock(current,true);
        if(buildFailed){buildFailed=false;dataKey=null;}
        void fetchDaily(true);
        historyState.checkpoint(
          window.OPMYearReview?.adapt(window.__opmExecutive.facts()) || window.__opmExecutive.facts(),
          true,
        );
        void historyState.sync(true);
      }
      sync();
      if ("nurse" in data) root.querySelector(".dr-persons")?.scrollIntoView({ block: "start" });
      if (data.metric && data.day) root.querySelector(".dr-detail")?.scrollIntoView({ block: "nearest" });
    });
  root.addEventListener("change", (ev) => {
    if (ev.target.id === "tgFiles") {
      void historyState.load([...ev.target.files]);
      return;
    }
    if (ev.target.id === "tgDay")chooseStock(current,ev.target.value);
    if (ev.target.id === "drExtract") {
      void importExtract(ev.target.files?.[0]);
      return;
    }
    if (ev.target.id === "drSort") {
      metric = ev.target.value;
      userMetric = true;
    }
    if (ev.target.id === "drDay")chooseStock(current,ev.target.value);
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
  ])
    document.addEventListener(name,()=>{if(["checkupSourcesUpdated","attendanceUpdated","opmLabSnapshotUpdated"].includes(name))sourceEpoch++;queue();});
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
  function invalidateContext27(){
    const next=context27();
    if(next===lastContext27)return;
    lastContext27=next;
    forgetStock(true);
    closeProof();
    request?.abort();request=null;
    window.OPMYearReview?.reset();
    historyState.pause();
    failedTeam27.clear();
    lastRead=0;team={};network={};errors=[];person="";
    buildJob=null;modelCache.length=0;firstDefer=false;
    dataKey=latestCache=painted=current=null;
    root.replaceChildren();root.inert=true;
    if(session()&&active()&&visible())readStatus(true);
    queue();
  }
  document.addEventListener("dashboardRegionChanged",invalidateContext27);
  document.addEventListener("visibilitychange",queue);
  window.addEventListener("online", () => {
    forgetStock();
    if(session()&&active()&&visible()&&!document.hidden)window.OPMYearReview?.load(true);
    lastRead = 0;
    queue();
  });
  setInterval(() => {
    if (!document.hidden && active() && visible()) queue();
  }, 60000);
  queue();
})();
