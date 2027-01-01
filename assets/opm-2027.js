/* All network operations use the authenticated V14 transport. No medical cache, local records or alternate credentials. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id),
    R = window.OPM27Rules;
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const auth = () => typeof document !== "undefined" && !document.documentElement.matches(".el-auth-locked, .opm-opening, .el-auth-resuming") && window.__opmAuthSid?.();
  const role = () => document.documentElement.dataset.elAuthRole || "";
  const admin = () => role() === "admin";
  const region = () => window.__dashboardRegion || "all";
  let tick = 0,
    yearChoice = {},
    today = R.cairo(),
    lastSession = "",
    eventRead = 0;
  let chronicYears = [2026, 2027], chronicRevision = 0;
  function scopeKey(year) {
    return JSON.stringify([auth(), window.__opmAuthUser?.(), role(), tick, R.cairo(), context27(), year]);
  }
  const year = (k) =>
    k === "lab" ? yearChoice.lab || (+today.slice(0, 4) >= 2027 ? 2027 : 2026) :
      k === "chronic" ? yearChoice.chronic || 2027 : 2027;
  const blank = (k) => R.cairo() < year(k) + "-01-01";
  function yearHTML(k) {
    if (k !== "chronic") return "";
    const fmt = new Intl.NumberFormat("ar-EG", {useGrouping:false});
    return '<div class="o27 years27"><label for="chronicYearSelect27">سنة الفحص</label>' +
      '<select id="chronicYearSelect27">' + chronicYears.map(v =>
        '<option value="'+v+'"'+ (v===year(k)?' selected':'')+'>'+fmt.format(v)+'</option>').join("")+
      '</select></div>';
  }
  function setChronicYears(values) {
    if (!Array.isArray(values)) return;
    const next = [...new Set([2026, 2027, ...values.filter(y=>Number.isInteger(y)&&y>=2026&&y<=9999)])].sort((a,b)=>b-a);
    if (next.join() === chronicYears.join()) return;
    chronicYears = next;
    const host = $("chYear27");
    if (host) host.innerHTML = yearHTML("chronic");
  }
  async function call(task, p = {}, signal) {
    if (["chronic", "annual"].includes(task) && !p.region) p = {...p,region:region()};
    const session = auth(),
      epoch = tick;
    if (!session) throw Error("يلزم تسجيل الدخول إلى البوابة.");
    if (!window.OPM_GATEWAY_URL) throw Error("لم يتم إعداد رابط البوابة.");
    const packet = await window.__opmGatewayAuthCall({ op: "opm27", task, data: JSON.stringify(p) }, 90000, signal);
    if (auth() !== session || epoch !== tick) throw Error("تغيّرت الجلسة أو المنطقة. حدّث الصفحة.");
    if (packet?.status !== "ok" || !packet.data) throw Error(packet?.errors?.[0]?.message || "تعذّر التحقق من المصدر.");
    return packet.data;
  }
  window.OPM27 = Object.freeze({ year, blank, yearHTML, call, setChronicYears, chronicRevision:()=>chronicRevision, epoch: () => tick, scopeKey });
  function errorBox(el, err) {
    if (el?.isConnected) el.innerHTML = '<p class="o27-note" role="status">' + esc(err.message) + "</p>";
  }
  function table(headers, rows) {
    return (
      '<div class="o27-table" tabindex="0"><table><thead><tr>' +
      headers.map((v) => "<th>" + esc(v) + "</th>").join("") +
      "</tr></thead><tbody>" +
      rows.map((r) => "<tr>" + r.map((v) => "<td>" + esc(v) + "</td>").join("") + "</tr>").join("") +
      "</tbody></table></div>"
    );
  }
  function redrawYear(key) {
    if (key === "annual") {
      window.resetAnnual27?.();
      if (document.body.dataset.checkupsOpen === "1") window.openCheckupOperations?.();
    } else if (key === "chronic") {
      $("chYear27").innerHTML = yearHTML(key);
      $("chronicPanel").classList.toggle("blank27", blank(key));
      window.resetChronic27?.();
      if (auth() && document.body.dataset.activeInitiative === "chronic")
        window.updateChronicOnly?.()?.catch?.((err) => window.uiToast?.(err.message));
    } else if (key === "lab") labPage();
  }
  document.addEventListener("change", ev => {
    if (ev.target.id !== "chronicYearSelect27" || !auth() || nursing()) return;
    const next = Number(ev.target.value);
    if (!chronicYears.includes(next) || next === year("chronic")) return;
    yearChoice.chronic = next;
    chronicRevision++;
    redrawYear("chronic");
    $("chronicYearSelect27")?.focus({preventScroll:true});
  });
  let serviceSeq=0, serviceKind="overview", serviceRead;
  const trial=null;
  const types={injuries:"إصابات العمل",recommendations:"التوصيات الطبية",disability:"لجان العجز"};
  const sections={overview:"نظرة عامة",manager:"ملخص المدير",...types,attendance:"حضور المصانع"};
  const addLabels={injuries:"تسجيل إصابة عمل",recommendations:"تسجيل توصية طبية",disability:"تسجيل لجنة عجز"};
  const marks={
    overview:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    manager:'<path d="M3 4v16h18M6 15l4-5 4 2 7-8M16 4h5v5"/>',
    injuries:'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="M8 7V4h8v3M9 14h6m-3-3v6"/>',
    recommendations:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v4H9zM8 14l3 3 5-6"/>',
    disability:'<circle cx="12" cy="5" r="2"/><path d="M4 9h16m-8 0v5m-4 7 4-7 4 7"/>',
    attendance:'<path d="M3 21V4h4v9l7-5v5l7-5v13H3ZM7 17h1m4 0h1m4 0h1"/>'
  };
  const icon=key=>'<svg width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true">'+marks[key]+'</svg>';
  const groupText={overview:"المتابعة",injuries:"الخدمات الطبية",attendance:"التشغيل"};
  function closeService(){
    serviceSeq++;
    serviceRead?.abort();serviceRead=null;
    $("svcSide")?.remove();
    $("opmOccupational").hidden=true;
    $("opmOccupational").replaceChildren();
    $("opmOccupationalNav").setAttribute("aria-pressed","false");
    $("opmOccupationalNav").classList.remove("active");
    delete document.body.dataset.occupational;
  }
  function closeEscape(ev){
    if(ev.ctrlKey&&ev.key.toLowerCase()==="k"&&document.body.dataset.occupational&&!$("svcPopup")?.open){ev.preventDefault();$("svcSearch")?.focus();return}
    if(ev.key!=="Escape"||!document.body.dataset.occupational)return;
    if($("svcPopup")?.open||document.querySelector("dialog[open]"))return;
    if(!$("newMenu").hidden){$("newMenu").hidden=true;return}
    closeService();
  }
  document.addEventListener("keydown",closeEscape);
  async function showService(){
    if(!auth()||role()==="qc")return;
    serviceRead?.abort();
    const seq=++serviceSeq, controller=serviceRead=new AbortController();
    window.closeCheckupOperations?.();window.OPM_QNS_UI?.close?.();
    const box=$("opmOccupational"),nav=$("opmOccupationalNav");
    box.hidden=false;nav.classList.add("active");nav.setAttribute("aria-pressed","true");
    document.body.dataset.occupational="1";
    const links=Object.keys(sections).map(k=>(groupText[k]?'<small>'+groupText[k]+'</small>':'')+'<button type="button" data-service27="'+k+'">'+icon(k)+sections[k]+'</button>').join("");
    $("svcSide")?.remove();
    const side=document.createElement("nav");side.id="svcSide";side.setAttribute("aria-label","أقسام خدمات الطب المهني");
    side.innerHTML=links;
    if($("uiSidebar"))$("uiSidebar").insertBefore(side,$("dashTabs")?.parentElement===$("uiSidebar")?$("dashTabs"):null);
    box.innerHTML='<div class="svc-toolbar"><div><small>خدمات الطب المهني</small><h2 id="svcTitle"></h2></div><div class="svc-actions"><button type="button" id="svcBrief">ملخص اليوم</button><button type="button" id="svcCompare">مقارنة فترتين</button><div class="svc-add"><button id="new26" class="primary27" aria-expanded="false">＋ تسجيل جديد</button><div id="newMenu" hidden>'+Object.keys(types).map(k=>'<button data-new="'+k+'">'+icon(k)+addLabels[k]+'</button>').join("")+'</div></div><button id="svcBack">عودة</button></div></div>'+
      '<nav id="svcMobile" aria-label="أقسام خدمات الطب المهني">'+links.replaceAll("data-service27","data-go27")+'</nav>'+
      '<div class="o27-tools svc-filters"><label class="svc-search">البحث عن عامل<input type="search" id="svcSearch" placeholder="ابحث بالاسم أو رقم الساب"></label><label>السنة<select id="svcYear"></select></label><label>الموقع<select id="svcSite"></select></label><button id="svcFilters">تصفية</button><button id="svcRefresh">تحديث البيانات</button></div>'+
      '<div class="o27-tools" id="svcPeriod" hidden><label>من<input type="date" id="svcFrom"></label><label>إلى<input type="date" id="svcTo"></label><label>المبنى<select id="svcBuilding"></select></label><button id="svcReset">مسح التصفية</button></div>'+
      '<div class="svc-errors" id="svcErrors"></div><div id="svcView" aria-live="polite">جارٍ التحقق من صلاحية المنطقة…</div><dialog class="o27-pop" id="svcPopup" aria-labelledby="svcHeading"></dialog>';
    const popup=$("svcPopup"),view=$("svcView"),menu=$("newMenu");
    function menuState(on){menu.hidden=!on;$("new26").setAttribute("aria-expanded",String(on))}
    $("new26").onclick=()=>menuState(menu.hidden);
    $("svcBack").onclick=closeService;
    $("svcSearch").onkeydown=e=>{if(e.key==="Escape"){$("svcSearch").value="";$("svcSearch").dispatchEvent(new Event("input"));}};
    $("svcRefresh").onclick=()=>showService();
    $("svcFilters").onclick=()=>{$("svcPeriod").hidden=!$("svcPeriod").hidden};
    const navButtons=[...side.querySelectorAll("button"),...box.querySelectorAll("[data-go27]")];
    const navKey=b=>b.dataset.service27||b.dataset.go27;
    let limit=30,filter="",loaded=false,records=[],focus="",summaries=[],broken=[];
    const valid=()=>auth()&&seq===serviceSeq&&view.isConnected;
    const peopleBySap=new Map((window.__REFERENCE_WORKFORCE__||[]).map(x=>[String(x.sap),x]));
    const person=sap=>peopleBySap.get(String(sap))||{};
    const accessible=x=>trial && trial.allowed(x.workplace,region());
    const opts=(a,first)=>'<option value="">'+first+'</option>'+[...new Set(a.filter(Boolean))].sort().map(t=>'<option>'+esc(t)+'</option>').join("");
    function navigate(k){
      serviceKind=k;filter="";plot5="";facet5="";limit=30;focus="";menuState(false);
      $("svcTitle").textContent=sections[k];
      navButtons.forEach(b=>b.setAttribute("aria-pressed",String(navKey(b)===k)));
      if(loaded)draw();
    }
    navButtons.forEach(b=>b.onclick=()=>navigate(navKey(b)));

    for(const id of ["new26","svcBrief","svcCompare"]) $(id).disabled=true;
    function openPanel(title,html){
      popup.innerHTML='<header><h2 id="svcHeading">'+esc(title)+'</h2><button type="button" id="svcDismiss" aria-label="إغلاق">×</button></header>'+html;
      $("svcDismiss").onclick=()=>popup.close();
      if(!popup.open)popup.showModal();
      popup.scrollTop=0;
    }
    popup.onclose=()=>popup.replaceChildren();
    $("svcBrief").onclick=()=>{
      const rows=records.filter(r=>r.cells[0]===R.cairo()&&(!$("svcSite").value||r.cells[1]===$("svcSite").value));
      openPanel("ملخص اليوم · "+R.cairo(),'<div class="svc-bio">'+Object.keys(types).map(k=>"<p>"+types[k]+" · "+(broken.includes(k)?"غير متاح":rows.filter(r=>r.key===k).length)+"</p>").join("")+'</div>'+rows.map(r=>"<p>"+esc(r.cells[3])+" · "+types[r.key]+" · "+esc(r.cells[1])+"</p>").join(""));
    };
    $("svcCompare").onclick=()=>{
      const day=R.cairo(),last=day.slice(0,8)+"01",end=new Date(Date.parse(last+"T00:00:00Z")-86400000).toISOString().slice(0,10);
      openPanel("مقارنة فترتين",'<p>بحسب الموقع المحدد ونطاق الحساب</p><div class="svc-comparison">'+[[end.slice(0,8)+"01",end],[last,day]].map(([a,b],i)=>'<article><h3>'+(i?"الفترة الثانية":"الفترة الأولى")+'</h3><label>من<input type="date" value="'+a+'"></label><label>إلى<input type="date" value="'+b+'" max="'+day+'"></label><div class="svc-counts"></div></article>').join("")+'</div>');
      for(const slot of popup.querySelectorAll("article")){
        const [a,b]=slot.querySelectorAll("input");
        const paint=()=>{
          const current=records.filter(r=>r.cells[0]>=a.value&&r.cells[0]<=b.value&&(!$("svcSite").value||r.cells[1]===$("svcSite").value));
          slot.querySelector(".svc-counts").innerHTML=!a.value||!b.value||a.value>b.value||b.value>day?"راجع الفترة الزمنية":Object.keys(types).map(k=>"<p>"+types[k]+"<output>"+(broken.includes(k)?"—":current.filter(r=>r.key===k).length)+"</output></p>").join("");
        };
        a.oninput=b.oninput=paint;paint();
      }
    };
    const value=(r,i)=>r.cells[i]||"—";
    const rowIndex=r=>records.indexOf(r);
    function profile(r){
      const worker=person(r.cells[2]),events=records.filter(x=>x.cells[2]===r.cells[2]&&x.cells[2]||x===r);
      openPanel(r.cells[3]||r.cells[2],'<div class="svc-bio"><b>البيانات الوظيفية</b><p>'+[r.cells[2],r.cells[1],worker.job,worker.department,worker.building].filter(Boolean).map(esc).join(" · ")+'</p></div><h3>السجل الزمني الكامل</h3>'+events.map(x=>'<details '+(x===r?'open':'')+'><summary>'+icon(x.key)+' '+types[x.key]+' · '+esc(x.cells[0])+'</summary><dl>'+x.cells.map((t,i)=>t?'<div><dt>'+esc(x.headers[i])+'</dt><dd>'+esc(t)+'</dd></div>':"").join("")+'</dl><button data-edit="'+rowIndex(x)+'">تعديل ومتابعة</button>'+(x.key==="recommendations"?'<button data-refer="'+rowIndex(x)+'">إحالة للجنة العجز</button>':"")+'</details>').join(""));
    }
    function form(key,prior,referral){
      menuState(false);
      const blank=trial?.schema(key)||summaries.find(s=>s.key===key)?.headers;
      const headers=prior?.headers||blank;
      const edit=!!prior;
      const title=edit?"تعديل ومتابعة · "+types[key]:addLabels[key];
      if(!headers){openPanel(title,'<p class="o27-note">التسجيل مقفل حتى اعتماد تبويب الخدمة وصلاحيات الحفظ.</p>');return}
      const values=prior?.cells.slice()||headers.map(()=>"");
      if(!edit){values[0]=R.cairo();if(referral){values[1]=referral.cells[1];values[2]=referral.cells[2];values[3]=referral.cells[3];values[4]=referral.cells[4];values[7]=referral.cells[5]}}
      const sites=[...new Set((trial?trial.roster.filter(accessible).map(r=>r.workplace):records.map(r=>r.cells[1])))];
      const order=[0,2,3,1,4,...headers.slice(6).map((_,i)=>i+6),5];
      const labels={injuries:["بيانات الإصابة","تفاصيل الإصابة والإجراءات","التصنيف النهائي"],recommendations:["بيانات التوصية","الإحالة والعيادة","تقييم اللياقة للعمل"],disability:["بيانات العرض","قرار اللجنة والمتابعة","النتيجة النهائية"]}[key];
      const field=i=>{
        const options=i===1?sites:key==="injuries"&&[5,headers.indexOf("التصنيف الاولي")].includes(i)?["بسيطة","متوسطة","شديدة","خطيرة","جسيمة"]:null;
        const priorValues=[...new Set(records.filter(x=>x.key===key).map(x=>x.cells[i]).filter(v=>v&&v.length<=70))].slice(0,60);
        const suggest=(!options&&[4,5,6].includes(i)&&priorValues.length)?'<datalist id="m5Opt'+i+'">'+priorValues.map(x=>'<option value="'+esc(x)+'"></option>').join("")+'</datalist>':"";
        const attr=(suggest?'list="m5Opt'+i+'" ':'')+' name="f'+i+'" '+([0,1,2,3,4].includes(i)?"required":"");
        const title=i===1?"الموقع":i===2?"رقم الساب":headers[i];
        const t=i===0?'date':title.includes("وقت")?'time':'text';
        return '<label>'+esc(title)+(options?'<select '+attr+'>'+opts([...options,values[i]],"اختر من القائمة")+'</select>':'<input '+attr+' type="'+t+'" value="'+esc(values[i])+'" '+(i===0?'max="'+R.cairo()+'"':i===2?'inputmode="numeric" list="svcPeople"':i===3?'readonly placeholder="يُملأ تلقائيًا من الساب"':'maxlength="180"')+'>')+suggest+'</label>';
      };
      const groups=key==="injuries"?[order.slice(0,4),order.slice(4,-1).filter(i=>i<15),order.slice(4,-1).filter(i=>i>=15&&i<=18),order.slice(4,-1).filter(i=>i>=19),[5]]:[order.slice(0,4),order.slice(4,-1),[5]];
      if(key==="injuries")labels.splice(2,0,"توقيتات الاستجابة","الطوارئ والتحويل للمستشفى");
      const fields=groups.map((g,i)=>!g.length?"":'<fieldset><legend>'+labels[i]+'</legend><div class="svc-fields">'+g.map(field).join("")+'</div></fieldset>').join("");
      openPanel(title,'<form id="svcEntry" autocomplete="off"><fieldset class="svc-lock" '+(!trial?'disabled':'')+'>'+fields+'</fieldset><datalist id="svcPeople">'+(trial?trial.roster.filter(accessible).map(x=>'<option value="'+esc(x.sap)+'">'+esc(x.name)+'</option>').join(""):"")+'</datalist><footer><p id="svcNote" role="status">'+(trial?"اختر سابًا تجريبيًا من القائمة. تبقى التعديلات في هذه الجلسة فقط.":"حفظ الخدمات وتعديلها مقفلان حتى اعتماد تبويبات الكتابة وصلاحياتها ومعرّف السجل.")+'</p><button class="primary27" '+(!trial?'disabled':'')+'>'+(edit?"حفظ التعديل":"حفظ التسجيل")+'</button></footer></form>');
      const f=$("svcEntry"),v=i=>f.elements["f"+i];
      for(const i of order)if(v(i)?.tagName==="SELECT")v(i).value=values[i]||"";
      if(!trial)return;
      const lookup=()=>trial.roster.filter(accessible).find(x=>String(x.sap)===v(2).value.trim());
      v(2).oninput=()=>{const emp=lookup();v(3).value=emp?.name||"";v(1).value=emp?.workplace||""};
      f.onsubmit=e=>{
        e.preventDefault();
        if(!valid())return;
        const warn=t=>$("svcNote").textContent=t;
        const who=lookup();
        if(!who||who.name!==v(3).value||!sites.includes(v(1).value))return warn("اختر سابًا تجريبيًا ومنطقة متاحة للحساب.");
        const cells=headers.map((_,i)=>v(i).value.trim());
        if(!cells[4]||cells[0]>R.cairo())return warn("راجع التاريخ وسبب التسجيل.");
        if(records.some(x=>x!==prior&&x.key===key&&x.cells[2]===cells[2]&&x.cells[0]===cells[0]))return warn("يوجد سجل لنفس الساب والخدمة والتاريخ.");
        trial.save(key,prior,cells);
        popup.close();serviceKind=key;
        showService().then(()=>{if($("svcErrors"))$("svcErrors").textContent="حُفظت المحاكاة محليًا. ستُمسح عند إعادة فتح الملف."});
      };
    }
    menu.querySelectorAll("button").forEach(b=>b.onclick=()=>form(b.dataset.new));
    popup.onclick=e=>{
      const b=e.target.closest("button");if(!b)return;
      if(b.hasAttribute("data-edit")){const r=records[+b.dataset.edit];form(r.key,r)}
      if(b.hasAttribute("data-refer"))form("disability",null,records[+b.dataset.refer]);
    };
    function inView(r){
      const v=r.cells,who=person(v[2]),q=R.norm($("svcSearch").value);
      return v[0].startsWith($("svcYear").value)&&v[0]>=$("svcFrom").value&&v[0]<=($("svcTo").value||"9999")&&
        (!$("svcSite").value||v[1]===$("svcSite").value)&&(!$("svcBuilding").value||who.building===$("svcBuilding").value)&&(!q||R.norm(v.join(" ")).includes(q));
    }
    const kpi=(name,n,h,key)=>'<button class="svc-kpi" data-view="'+key+'"><span>'+esc(name)+'</span><strong>'+n+'</strong><small>'+esc(h)+'</small></button>';
    function stats(rows,label,read,go){
      const map=new Map();rows.forEach(r=>{const k=read(r)||"غير محدد";map.set(k,(map.get(k)||0)+1)});
      const pairs=[...map].sort((a,b)=>b[1]-a[1]).slice(0,5);
      return '<section class="svc-block"><h3>'+label+'</h3>'+pairs.map(([v,n])=>'<button class="svc-bar" data-focus="'+esc(go)+'" data-tag="'+esc(v)+'"><span>'+esc(v)+'</span><i><em style="width:'+Math.round(n*100/(pairs[0]?.[1]||1))+'%"></em></i><b>'+n+'</b></button>').join("")+(rows.length?"":"<p>لا توجد سجلات مطابقة</p>")+'</section>';
    }
    const colors5=["#087e74","#467cb4","#e4a447","#8866ac","#d3655f","#79949d"];
    const month5="يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر".split(" ");
    const tagged=(r,by)=>{
      const v=r.cells,who=person(v[2]),byField=re=>v[r.headers.findIndex(x=>re.test(x))];
      return String(({service:types[r.key],month:v[0]?.slice(0,7),building:who.building||v[1],place:v[1],department:who.department,
        cause:r.key==="injuries"?byField(/سبب الاصابة|سبب الإصابة/):v[4],member:v[6],kind:v[4],result:v[5],clinic:byField(/العيادة/),shift:byField(/الوردية/),advice:v[6]})[by]||"غير محدد").trim()||"غير محدد";
    };
    const labels5={service:"الخدمات",month:"الشهر",building:"المصنع",place:"الموقع",department:"الإدارة",cause:"السبب",member:"موضع الإصابة",kind:"نوع الإصابة",result:"النتيجة",clinic:"العيادة",shift:"الوردية",advice:"التوصية المطلوبة"};
    const choices5={injuries:["result","cause","member","kind","shift","building","place"],recommendations:["result","cause","clinic","advice","building","place"],disability:["result","cause","clinic","building","place"]};
    const needs5=r=>!r.cells[5]||/متابعة|بانتظار|انتظار|استكمال|شديدة|خطيرة|جسيمة|غير مناسب|إحالة|قيد|إعادة عرض/.test(r.cells[5]);
    let facet5="",plot5="",style5="analysis",grain5="month";
    const pairs5=(rows,fn)=>{
      const map=new Map();
      for(const r of rows){const name=fn(r);map.set(name,(map.get(name)||0)+1)}
      return [...map].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"ar"));
    };
    const empty5='<p class="m5-empty">لا توجد سجلات تطابق هذا الاختيار.</p>';
    function timePlot5(rows){
      const short=grain5==="day",times=pairs5(rows,r=>r.cells[0].slice(0,short?10:7)).sort(([a],[b])=>a.localeCompare(b));
      if(!times.length)return "";
      const span=short?14:12, latest=$("svcTo").value||rows[0].cells[0];
      let last=$("svcYear").value&&$("svcYear").value!==R.cairo().slice(0,4)&&!$("svcTo").value?$("svcYear").value+"-12-31":latest;
      const counts=new Map(times),base=new Date(last.slice(0,short?10:7)+(short?"":"-01")+"T12:00Z");
      let series=[];
      for(let i=span-1;i>=0;i--){
        const d=new Date(base);
        if(short)d.setUTCDate(d.getUTCDate()-i);else d.setUTCMonth(d.getUTCMonth()-i);
        let date=d.toISOString().slice(0,short?10:7);
        if(($("svcYear").value&&!date.startsWith($("svcYear").value))||date<$("svcFrom").value.slice(0,short?10:7))continue;
        series.push([date,counts.get(date)||0]);
      }
      if(!series.length)return "";
      const max=Math.max(1,...series.map(p=>p[1])),top=Math.max(2,Math.ceil(max/2)*2);
      const pts=series.map(([_,n],i)=>[30+(i+.5)*538/series.length,160-132*n/top]);
      const line=pts.map(p=>p.join(",")).join(" ");
      const caption=short?"يوم":"شهر";
      return '<section class="svc-block m5-trend"><header><h3>التوزيع الزمني</h3><div class="m5-tabs">'+["month","day"].map((x,i)=>'<button data-grain="'+x+'" aria-pressed="'+(x===grain5)+'">'+(i?"يومي":"شهري")+'</button>').join("")+'</div></header>'+
      '<small>آخر '+series.length+' '+(short?"يومًا":"شهرًا")+' حتى '+esc(last)+' · اضغط على نقطة لعرض سجلاتها</small>'+
      '<div class="m5-trend-box" dir="ltr"><svg viewBox="0 0 580 180" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="m5fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#0b9788" stop-opacity=".28"/><stop offset="1" stop-color="#0b9788" stop-opacity=".01"/></linearGradient></defs>'+
      [0,1,2].map(n=>'<path d="M30 '+(160-n*66)+'H574" stroke="currentColor" opacity=".13" stroke-dasharray="4 4"/><text x="22" y="'+(165-n*66)+'" text-anchor="end" font-size="13" fill="currentColor">'+(n*top/2)+'</text>').join("")+
      '<polygon points="'+pts[0][0]+',160 '+line+' '+pts.at(-1)[0]+',160" fill="url(#m5fill)"/><polyline points="'+line+'" fill="none" stroke="#0a8b7b" stroke-width="3.3" stroke-linejoin="round"/></svg>'+
      series.map(([date,n],i)=>{
        const month=month5[+date.slice(5,7)-1],label=short?date.slice(-2):series.length>6?date.slice(5,7):month;
        return '<button title="'+date+' · '+n+'" aria-label="'+date+' · '+n+'" data-focus="'+grain5+'" data-tag="'+date+'" '+(!n?"disabled":"")+' style="left:'+pts[i][0]/5.8+'%;width:'+92/series.length+'%"><i style="top:'+pts[i][1]/1.8+'%"><b>'+n+'</b></i><span>'+label+'</span></button>';
      }).join("")+'</div></section>';
    }
    function ring5(rows,dim,key){
      const list=pairs5(rows,r=>tagged(r,dim)),pairs=list.length>5?[...list.slice(0,4),["أخرى",list.slice(4).reduce((n,p)=>n+p[1],0)]]:list;
      let cursor=0;
      const arcs=pairs.map(([x,n],i)=>{
        const amount=n*100/rows.length,offset=cursor;cursor+=amount;
        return '<circle class="m5-segment" '+(i===4&&list.length>5?'data-expand5="1"':'data-tag="'+esc(x)+'" data-focus="'+dim+'"')+' cx="70" cy="70" r="56" fill="none" stroke="'+colors5[i]+'" stroke-width="18" pathLength="100" stroke-dasharray="'+Math.max(amount-(pairs.length>1 ? .7 : 0),.08)+' 100" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 70 70)"><title>'+esc(x)+' · '+n+'</title></circle>';
      }).join("");
      return '<section class="svc-block m5-ring"><header><h3>'+(key==="injuries"&&dim==="result"?"التصنيف النهائي":key==="recommendations"&&dim==="result"?"تقييم اللياقة للعمل":key==="disability"&&dim==="result"?"قرارات اللجنة":'حسب '+labels5[dim])+'</h3><select id="m5Dim" aria-label="تحليل حسب">'+(choices5[key]||["service","place","building","department"]).map(k=>'<option value="'+k+'" '+(k===dim?"selected":"")+'>'+labels5[k]+'</option>').join("")+'</select></header>'+
        '<div class="m5-donut"><div><svg viewBox="0 0 140 140">'+arcs+'</svg><strong>'+rows.length+'<small>سجل</small></strong></div><div>'+
        pairs.map(([label,n],i)=>'<button class="m5-category" '+(i===4&&list.length>5?'data-expand5="1"':'data-tag="'+esc(label)+'" data-focus="'+dim+'"')+'><i style="background:'+colors5[i]+'"></i><span>'+esc(label)+'</span><b>'+n+'</b><small>'+Math.round(n*100/rows.length)+'%</small></button>').join("")+'</div></div>'+
        (list.length>5?'<details id="m5More"><summary>كل الفئات · '+list.length+'</summary>'+list.map(([v,n])=>'<button data-focus="'+dim+'" data-tag="'+esc(v)+'">'+esc(v)+' · '+n+'</button>').join("")+'</details>':'')+'</section>';
    }
    function deep5(rows,key){
      if(!types[key]&&key!=="manager")return "";
      const base=key==="manager"?rows.filter(x=>x.key==="injuries"):rows;
      if(key==="injuries"||key==="manager"){
        const ref=new Map();
        for(const x of peopleBySap.values()){
          if(!x.building||!x.sap||($("svcSite").value&&x.workplace!==$("svcSite").value)||($("svcBuilding").value&&x.building!==$("svcBuilding").value))continue;
          if(!ref.has(x.building))ref.set(x.building,new Set());
          ref.get(x.building).add(String(x.sap));
        }
        const byUnit=pairs5(base.filter(x=>person(x.cells[2]).building),r=>tagged(r,"building"))
          .map(([name,n])=>({name,n,size:ref.get(name)?.size})).filter(v=>v.size).map(v=>({...v,rate:Math.round(v.n*10000/v.size)/10})).sort((a,b)=>b.rate-a.rate).slice(0,5);
        const clock=v=>/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v)?Number(v.slice(0,2))*60+Number(v.slice(3)):null;
        const spans=base.flatMap(x=>{
          const start=clock(x.cells[x.headers.findIndex(h=>h.includes("وقت الابلاغ"))]),end=clock(x.cells[x.headers.findIndex(h=>h.includes("وقت الوصول لموقع"))]);
          return start!==null&&end!==null&&end>=start?[end-start]:[];
        }).sort((a,b)=>a-b);
        const mid=spans.length?(spans[Math.floor((spans.length-1)/2)]+spans[Math.floor(spans.length/2)])/2:null;
        return '<details class="svc-block m5-more"><summary>معدل الإصابات حسب المصنع وزمن الاستجابة</summary><p>إصابات الفترة لكل ألف من العمالة المرجعية الحالية بالمصنع. قد يتأثر المعدل بصغر عدد العاملين.</p>'+
        (byUnit.length&&!$("svcSearch").value?byUnit.map(v=>'<button class="svc-bar" data-focus="factoryInjury" data-tag="'+esc(v.name)+'"><span>'+esc(v.name)+' · '+v.n+' من '+v.size+'</span><i><em style="width:'+Math.round(100*v.rate/byUnit[0].rate)+'%"></em></i><b>'+v.rate+'</b></button>').join(""):'<p>يلزم توافر بيانات المصنع والعمالة وإزالة البحث الفردي.</p>')+
        '<p>'+(mid==null?"زمن الاستجابة غير متاح.":"الوسيط من الإبلاغ إلى الوصول للموقع "+mid+" دقيقة · "+spans.length+" إصابة بتوقيتين صالحين في اليوم نفسه.")+'</p></details>';
      }
      const monitored=base.filter(needs5),linked=key==="recommendations"?base.filter(r=>r.cells[2]&&records.some(x=>x.key==="disability"&&x.cells[2]===r.cells[2]&&x.cells[0]>=r.cells[0])):[];
      return '<details class="svc-block m5-more"><summary>'+(key==="recommendations"?"متابعة الإحالة والعرض على اللجنة":"القرارات المعلّقة حسب مدة الانتظار")+'</summary><div class="m5-facets">'+
        ["حتى ٣٠ يومًا","٣١ إلى ٩٠ يومًا","أكثر من ٩٠ يومًا"].map((age,i)=>'<button data-focus="age5" data-tag="'+age+'">'+age+' · '+monitored.filter(x=>age5(x)===age).length+'</button>').join("")+
        (key==="recommendations"&&!broken.includes("disability")?'<button data-focus="linked5" data-tag="عرض لاحق">لديهم عرض في تاريخ التوصية أو بعده · '+linked.length+'</button>':'')+'</div><small>الانتظار محسوب من تاريخ السجل إلى اليوم للحالات المعلّمة للمتابعة.'+(key==="recommendations"?" الربط بالساب والتاريخ داخل نطاق الحساب ولا يثبت أن التوصية هي سبب العرض.":"")+'</small></details>';
    }
    function age5(x){
      const days=(Date.parse(R.cairo())-Date.parse(x.cells[0]))/86400000;
      return days<0?"":days<=30?"حتى ٣٠ يومًا":days<=90?"٣١ إلى ٩٠ يومًا":"أكثر من ٩٠ يومًا";
    }
    function matches5(r,key){
      if(!focus)return true;
      if(focus==="age5")return needs5(r)&&age5(r)===filter;
      if(focus==="linked5")return r.cells[2]&&records.some(x=>x.key==="disability"&&x.cells[2]===r.cells[2]&&x.cells[0]>=r.cells[0]);
      if(focus==="factoryInjury")return r.key==="injuries"&&person(r.cells[2]).building===filter;
      if(focus==="review")return needs5(r);
      if(focus==="important")return important(r,key);
      if(focus==="day")return r.cells[0]===filter;
      return tagged(r,focus)===filter;
    }

    function additional5(rows,key){
      const active=key==="injuries"?["cause","member"]:key==="recommendations"?["cause","clinic"]:key==="disability"?["cause","place"]:["building","place"];
      return '<details class="svc-block m5-more"><summary>تفاصيل التوزيع · '+active.map(x=>labels5[x]).join(" و")+'</summary><div class="svc-split">'+active.map(x=>stats(rows,"الأكثر تكرارًا حسب "+labels5[x],r=>tagged(r,x),x)).join("")+'</div></details>';
    }
    function controls5(rows,key){
      const reasons=pairs5(rows,r=>tagged(r,"cause"));
      const label=key==="injuries"?"سبب الإصابة":key==="recommendations"?"سبب الإحالة":"سبب العرض";
      return '<div class="m5-facets"><div class="m5-tabs">'+["analysis","records"].map((x,i)=>'<button data-format="'+x+'" aria-pressed="'+(x===style5)+'">'+(i?"السجلات":"التحليل")+'</button>').join("")+'</div>'+
      (types[key]?'<select id="m5Reason" aria-label="'+label+'"><option value="">كل الأسباب · '+label+'</option>'+reasons.map(([name,n])=>'<option value="'+esc(name)+'" '+(facet5===name?"selected":"")+'>'+esc(name)+' ('+n+')</option>').join("")+'</select>':'')+
      '<button type="button" id="m5Report">تقرير الفترة</button></div>';
    }
    function report5(rows,key){
      const bySite=pairs5(rows,r=>tagged(r,"place")), grouped=pairs5(rows,r=>tagged(r,types[key]?"cause":"service"));
      let csv=[["القسم",sections[key]],["سجلات",rows.length],["للمتابعة",rows.filter(needs5).length],["الموقع","العدد"],...bySite,["التصنيف","العدد"],...grouped];
      const period=(rows.at(-1)?.cells[0]||"—")+" إلى "+(rows[0]?.cells[0]||"—");
      csv.splice(1,0,["تواريخ السجلات",period],["السبب",facet5||"الكل"],["التحديد",filter||({review:"متابعة",important:"ذات أولوية"})[focus]||"الكل"]);
      const content=[sections[key],period,"السجلات "+rows.length+" · للمتابعة "+rows.filter(needs5).length,...bySite.map(([n,v])=>n+" · "+v)].join("\n");
      openPanel("تقرير الفترة · "+sections[key],'<div class="svc-bio" style="white-space:pre-line">'+esc(content)+'</div>'+table([types[key]?"السبب":"الخدمة","عدد السجلات"],grouped)+'<div class="m5-facets"><button id="m5Copy">نسخ ملخص المواقع</button><button id="m5Get">تنزيل إحصائيات Excel</button><button id="m5Print">طباعة التقرير</button></div><p id="m5Note">يطبّق التقرير فلاتر الصفحة والتحديد الحالي.</p>');
      $("m5Get").onclick=async()=>{
        try{
          const X=window.XLSX;
          if(!X)throw Error("مكوّن Excel غير جاهز");
          const wb=X.utils.book_new();
          X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(csv),"تقرير الفترة");
          X.writeFile(wb,"OPM-"+key+"-"+R.cairo()+".xlsx");
        }catch(e){$("m5Note").textContent="تعذّر إنشاء ملف الإحصائيات. راجع جاهزية Excel."}
      };
      $("m5Copy").onclick=async()=>{try{await navigator.clipboard.writeText(content);$("m5Note").textContent="تم نسخ الملخص."}catch(e){$("m5Note").textContent="النسخ غير متاح في هذا المتصفح. حدّد الملخص يدويًا."}};
      $("m5Print").onclick=()=>window.print();
    }
    view.onchange=e=>{
      if(e.target.id==="m5Reason"){facet5=e.target.value;focus="";limit=30}
      else if(e.target.id==="m5Dim")plot5=e.target.value;
      else return;
      filter="";focus="";draw();
    };
    function draw(){
      if(!valid())return;
      const key=serviceKind,all=records.filter(inView);
      const base=all.filter(r=>!types[key]||r.key===key);
      if(facet5&&!base.some(r=>tagged(r,"cause")===facet5))facet5="";
      const scoped=base.filter(r=>!facet5||tagged(r,"cause")===facet5);
      const rows=scoped,people=new Set(rows.map(r=>r.cells[2]).filter(Boolean)).size;
      const attention=rows.filter(needs5);
      const total=key=>all.filter(r=>r.key===key).length;
      const shown=rows.filter(r=>matches5(r,key));
      let out="";

      if(key==="attendance"){
        const staff=trial?trial.roster.filter(accessible).filter(x=>!$("svcSite").value||x.workplace===$("svcSite").value):[];
        const present=staff.filter(x=>window.__ATTENDANCE_STATE__?.ids.has(x.sap));
        const units=[...new Set(present.map(x=>x.building))];
        view.innerHTML=trial?'<section class="svc-block"><h3>المصانع العاملة اليوم · '+R.cairo()+'</h3><p>'+units.length+' مبنى · '+present.length+' حاضرًا من '+staff.length+'</p><div class="svc-chips">'+units.map(u=>'<span>'+esc(u)+' · '+present.filter(x=>x.building===u).length+'</span>').join("")+'</div><h3>التقرير اليومي الجاهز</h3><p>'+esc(units.join("، "))+'</p><button id="svcPrint">طباعة</button></section>':'<p class="o27-note">تقرير حضور المصانع مقفل حتى اعتماد مصدر حضور المصانع ونطاقه. حضور الأفراد متاح في لوحة البوابة.</p>';
        if($("svcPrint"))$("svcPrint").onclick=()=>window.print();
        return;
      }
      out=controls5(base,key);
      if(!types[key]){
        out+='<div class="svc-kpis">'+Object.keys(types).map(t=>kpi(types[t],broken.includes(t)?"—":total(t),"عرض السجلات",t)).join("")+kpi("العاملون المستفيدون",people,"أرقام ساب مميزة","all")+'</div>';
        if(key==="manager")out+='<section class="svc-block svc-report"><h3>الخلاصة التنفيذية</h3><p>في نطاق التصفية الحالي '+rows.length+' سجلًا تخص '+people+' من العاملين. '+attention.length+' سجلًا بها قرار معلّق أو علامة تستحق المتابعة.</p><button data-view="review">يحتاج قرارًا أو متابعة</button> <button id="svcPrint">طباعة الملخص</button></section>';
      }else{
        const labels={injuries:["إجمالي الإصابات","شديدة فأعلى","مواضع الإصابة","التصنيف النهائي"],recommendations:["إجمالي التوصيات","العمل غير مناسب","أسباب الإحالة للعيادة","تقييم اللياقة للعمل"],disability:["إجمالي العروض","بانتظار القرار","أسباب العرض","نتيجة العرض النهائية"]}[key];
        const special=rows.filter(r=>important(r,key)).length;
        out+='<div class="svc-kpis">'+kpi(labels[0],rows.length,"كل السجلات","all")+kpi(labels[1],special,"عرض الحالات","important")+kpi("العاملون",people,"دون تكرار","all")+kpi("للمتابعة",attention.length,"عرض السجلات","review")+'</div>';
      }
      if(style5==="analysis"&&rows.length){
        out+='<div class="svc-split m5-main">'+timePlot5(rows)+ring5(rows,plot5||(types[key]?"result":"service"),key)+'</div>'+additional5(rows,key)+deep5(rows,key);
      }
      const list=shown.slice(0,limit);
      view.innerHTML=out+'<section class="svc-block" id="svcList"><header><h3>'+(key==="overview"?"أحدث السجلات":"السجلات")+' · '+shown.length+'</h3>'+(types[key]?'<button data-add="'+key+'">'+addLabels[key]+'</button>':'')+(focus?'<button data-view="all">مسح التحديد '+esc(filter)+'</button>':'')+'</header>'+
        list.map(r=>'<details><summary><strong>'+esc(value(r,3))+'</strong><small>'+esc(value(r,2))+' · '+esc(value(r,1))+'</small><span>'+types[r.key]+'</span><time>'+esc(r.cells[0])+'</time><b>'+esc(value(r,5))+'</b></summary><div class="svc-record"><p>'+esc(value(r,4))+' · '+esc(value(r,6))+'</p><button data-profile="'+rowIndex(r)+'">السجل الزمني الكامل</button><button data-edit="'+rowIndex(r)+'">تعديل ومتابعة</button></div></details>').join("")+
        (shown.length>limit?'<button data-view="more">عرض المزيد</button>':"")+(shown.length?"":"<p>لا توجد سجلات مطابقة.</p>")+'</section>';
      if($("svcPrint"))$("svcPrint").onclick=()=>window.print();
      if($("m5Report"))$("m5Report").onclick=()=>report5(shown,key);
    }
    function important(r,key){
      const result=r.cells[5]||"";
      return key==="injuries"?/شديدة|خطيرة|جسيمة/.test(result):key==="recommendations"?/غير مناسب/.test(result):needs5(r);
    }
    view.onclick=e=>{
      const b=e.target.closest("button,.m5-segment");if(!b)return;
      const d=b.dataset;
      if(d.expand5){$("m5More").open=true;return}
      if(d.format||d.grain){
        if(d.format)style5=d.format;
        if(d.grain)grain5=d.grain;
        focus="";filter="";draw();return;
      }
      if(d.profile!=null)return profile(records[+d.profile]);
      if(d.edit!=null){const r=records[+d.edit];return form(r.key,r)}
      if(d.add)return form(d.add);
      if(d.focus){focus=d.focus;filter=d.tag;limit=30}
      else if(d.view==="more")limit+=30;
      else if(types[d.view]){navigate(d.view);return}
      else if(d.view){focus=d.view==="all"?"":d.view;filter="";limit=30}
      else return;
      draw();$("svcList")?.scrollIntoView({block:"nearest"});
    };
    navigate(serviceKind);
    await Promise.all(Object.keys(types).map(async key=>{
      try{
        const res=await call("services",{region:region(),kind:key},controller.signal);
        if(!valid())return;
        summaries.push({key,headers:res.headers});
        for(const cells of res.rows)records.push({key,headers:res.headers,cells});
      }catch(err){broken.push(key);if(valid())$("svcErrors").append(document.createTextNode(types[key]+" · "+err.message+" "))}
    }));
    if(!valid())return;
    for(const id of ["new26","svcBrief","svcCompare"]) $(id).disabled=false;
    loaded=true;records.sort((a,b)=>b.cells[0].localeCompare(a.cells[0]));
    $("svcYear").innerHTML=opts(records.map(r=>r.cells[0].slice(0,4)),"كل السنوات");
    $("svcSite").innerHTML=opts(records.map(r=>r.cells[1]),"كل المواقع المصرّح بها");
    $("svcBuilding").innerHTML=opts(records.map(r=>person(r.cells[2]).building),"كل المباني");
    for(const k of Object.keys(types))for(const b of navButtons.filter(x=>navKey(x)===k)){
      const count=document.createElement("small");
      count.className="m5-count";count.textContent=broken.includes(k)?"—":records.filter(r=>r.key===k).length;
      b.append(count);
    }
    const inputs=["svcYear","svcSite","svcBuilding","svcSearch","svcFrom","svcTo"];
    inputs.forEach(k=>$(k).oninput=()=>{facet5="";focus="";filter="";limit=30;draw()});
    $("svcReset").onclick=()=>{inputs.forEach(k=>$(k).value="");facet5="";focus="";filter="";draw()};
    draw();
  }
  $("opmOccupationalNav").onclick=()=>{serviceKind="overview";showService()};
  document.addEventListener("click",e=>{
    if(!document.body.dataset.occupational)return;
    if(e.target.closest("[data-initiative],#ckuBtn,#opmJourneyNav,[data-dashboard-tab],[data-mob-tab]"))closeService();
    else if(!e.target.closest(".svc-add")&&$("newMenu")){$("newMenu").hidden=true;$("new26").setAttribute("aria-expanded","false")}
  },true);

  let labSeq = 0,
    labTool,
    labEventsAt = 0;
  let pendingEvents,eventsStamp27="";
  function orderReadNotice27(phase) {
    const panel=$("overviewPanel"), anchor=panel?.querySelector(".overview-analysis");
    if(!panel || !anchor)return;
    let notice=$("opmOrderReadNotice27");
    if(!phase || !auth() || nursing()) {notice?.remove();return;}
    if(!notice){
      notice=document.createElement("p");notice.id="opmOrderReadNotice27";
      notice.className="o27-note";notice.setAttribute("role","status");
      anchor.before(notice);
    }
    notice.textContent=phase==="loading"
      ? "جارٍ التحقق من تسجيلات المعمل. الأرقام المرتبطة بالتسجيل لم تُؤكد بعد."
      : phase === "stale" ? "تظهر آخر قراءة مؤكدة لتسجيلات المعمل في هذا النطاق · تعذّر التحقق الجديد."
      : "تعذّر تأكيد تسجيلات المعمل. أرقام التسجيل والنتائج المرتبطة به غير مؤكدة؛ أعد التحديث.";
  }
  const orderEventFields = ["type","key","sap","nid","date","year","source",
    "registered","conflict","requestDate","requestYear","resultDate","hasResult","disposition"];
  function unchangedOrderEvents(events) {
    if (events === eventsStamp27) return true;
    if (!Array.isArray(eventsStamp27) || events.length !== eventsStamp27.length) return false;
    for (let i = 0; i < events.length; i++) {
      const before = eventsStamp27[i], after = events[i];
      if (!before || !after || orderEventFields.some(field => before[field] !== after[field])) return false;
    }
    return true;
  }
  function installEvents(events) {
    orderReadNotice27("");
    if (R.loaded && unchangedOrderEvents(events)) { labEventsAt = Date.now(); return; }
    eventsStamp27 = events;
    R.updateEvents(events);
    labEventsAt = Date.now();
    window.__LAB_HANDOVER_REVISION__ = (Number(window.__LAB_HANDOVER_REVISION__) || 0) + 1;
    document.dispatchEvent(new CustomEvent("opm27OrdersUpdated"));
    window.__OPM_QNS_V9_API__?.refresh();
  }
  function readEvents(force = false) {
    // The active lab view already returns the same cross-year verified events.
    if(document.body.dataset.activeTab==="dailyLab")return Promise.resolve();
    const day = R.cairo();
    if (!auth() || (!force && Date.now() - labEventsAt < 90000)) return;
    const scope = region(), key = JSON.stringify([tick, scope, day]);
    // A verified receipt invalidates any read already in flight.
    if (!force && pendingEvents?.key === key) return pendingEvents.promise;
    const seq = ++eventRead;
    pendingEvents?.controller.abort();
    const controller=new AbortController();
    if(!R.loaded)orderReadNotice27("loading");
    const promise = call("events", { region: scope },controller.signal).then(res => {
      if (res.incomplete || !Array.isArray(res.events)) throw Error("تعذّر تأكيد سجل المعمل.");
      if (seq === eventRead) installEvents(res.events);
    }).catch(() => {
      if (seq === eventRead) {
        labEventsAt = Date.now();
        orderReadNotice27(R.loaded ? "stale" : "failed");
        document.dispatchEvent(new CustomEvent("opm27OrdersUpdated"));
      }
    }).finally(() => {
      if (pendingEvents?.promise === promise) pendingEvents = null;
    });
    pendingEvents = { key, promise, controller };
    return promise;
  }
  window.__opmRefreshOrderEvents27=()=>{
    if(!auth() || nursing())return Promise.resolve(false);
    const key=JSON.stringify([tick,region(),R.cairo()]);
    if(pendingEvents?.key===key)return pendingEvents.promise;
    return readEvents(true);
  };
  let labQuery=0,labRead=null,labReadKey="";
  // Deliberately in-memory only: one selected scope, maximum two verified year packets.
  const labCache27 = new Map();
  const labCacheKey27 = scopeKey;
  const clearLabCache27=()=>labCache27.clear();
  function cachedLab27(key) {
    return auth() ? labCache27.get(key) : undefined;
  }
  function cacheableLab27(packet){
    return packet?.available===true&&packet.labAvailable===true&&(packet.comparisonComplete ?? (!packet.incomplete && packet.eventsComplete))===true&&
      Array.isArray(packet.rows)&&Array.isArray(packet.labs)&&Array.isArray(packet.headers)&&
      Array.isArray(packet.rowFlags)&&packet.rows.length===packet.rowFlags.length;
  }
  function rememberLab27(key,packet,checkedAt){
    if(!cacheableLab27(packet))return;
    labCache27.set(key,{packet,checkedAt});
    while(labCache27.size>2)labCache27.delete(labCache27.keys().next().value);
  }
  const shownTime27=value=>new Date(value).toLocaleTimeString("ar-EG",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit"});
  window.addEventListener("pagehide",clearLabCache27);
  function stopComparison(invalidate=false) {
    ++labQuery;
    labRead?.abort();
    labRead=null;labReadKey="";
    $("orderPath27")?.replaceChildren();
    window.__labYearFeed?.leave();
    if(invalidate)window.__labYearFeed?.invalidate();
  }
  // The qc account already supplies the nursing role and its site in the signed session.
  function nursing() { return role()==="qc"; }
  function labCollector() { return role()==="quesna" && region()==="قويسنا"; }
  const handoffLabs = [["borg","معمل البرج"],["mokhtabar","معمل المختبر"]];
  const handoffLabOptions = () => handoffLabs.map(([value,name])=>'<option value="'+value+'">'+name+'</option>').join("");
  const handoffLabName = key => handoffLabs.find(([value])=>value===key)?.[1] || "—";
  const handoffDate = day => {
    if (!/^2027-\d\d-\d\d$/.test(day) || day>R.cairo()) return false;
    const parsed = new Date(day+"T12:00:00Z");
    return !isNaN(parsed) && parsed.toISOString().slice(0,10)===day;
  };
  async function fileDigest(bytes) {
    return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)), n=>n.toString(16).padStart(2,"0")).join("");
  }
  function toBase64(bytes) {
    const parts=[];
    for (let offset=0; offset<bytes.length; offset+=16384) {
      parts.push(String.fromCharCode(...bytes.subarray(offset,offset+16384)));
    }
    return btoa(parts.join(""));
  }
  function fileFromDelivery(packet, expected) {
    const receipt=packet.receipt;
    if (!receipt || receipt.id!==expected.id || receipt.digest!==expected.digest || receipt.day!==expected.day)
      throw Error("الملف لا يطابق النسخة المحددة. حدّث القائمة.");
    const bytes=Uint8Array.from(atob(packet.base64),letter=>letter.charCodeAt(0));
    if (bytes.length!==receipt.bytes) throw Error("تنزيل الملف غير مكتمل.");
    return {bytes,file:new File([bytes],receipt.name,{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})};
  }
  let refreshNursingDay;
  // The server authorizes each review and change. This view accepts no name or site.
  window.OPMNurseAdmin27 = (container, refresh) => {
    if (!admin() || !auth() || !container) return;
    const launch = document.createElement("button");
    launch.type = "button";
    launch.id = "manageNurses27";
    launch.className = "opm-pres-mini";
    launch.textContent = "حسابات التمريض والمعمل الشخصية";
    container.prepend(launch);
    launch.onclick = () => {
      const owner=auth();
      if (!owner || !admin() || $("personalNurse27")) return;
      const dialog=document.createElement("dialog");
      dialog.id="personalNurse27";
      dialog.dir="rtl";
      dialog.setAttribute("aria-labelledby","personalNurseTitle27");
      dialog.innerHTML='<form autocomplete="off"><h2 id="personalNurseTitle27">حساب التمريض أو المعمل</h2>' +
        '<p>راجع بيانات الموظف المعتمدة قبل التفعيل. رقم SAP هو اسم المستخدم فقط.</p>' +
        '<fieldset><label>رقم SAP<input name="sap" inputmode="numeric" maxlength="16" dir="ltr" required></label>' +
        '<label>العملية<select name="action"><option value="activate">تفعيل حساب جديد</option>' +
        '<option value="reset">تغيير كلمة المرور وإعادة التفعيل</option><option value="disable">إيقاف الحساب</option></select></label>' +
        '<section hidden><strong></strong><label>كلمة مرور مستقلة للموظف<input name="pass" dir="ltr" type="password" autocomplete="new-password" minlength="14" maxlength="256" placeholder="14 حرفًا على الأقل"></label>' +
        '<label>تأكيد كلمة المرور الجديدة<input name="repeat" type="password" dir="ltr" autocomplete="new-password"></label>' +
        '<label>كلمة مرورك كمسؤول<input name="confirm" type="password" dir="ltr" autocomplete="current-password"></label></section></fieldset>' +
        '<p aria-live="polite" role="status"></p><div><button type="submit">مراجعة الهوية</button><button type="button">إغلاق</button></div></form>';
      const form=dialog.querySelector("form"), fields=form.elements, panel=form.querySelector("section");
      const status=form.querySelector('[role="status"]'), submit=form.querySelector('[type="submit"]');
      const valid=()=>dialog.isConnected && admin() && owner===auth();
      const wipe=()=>{fields.pass.value=fields.repeat.value=fields.confirm.value="";};
      let review=null, busy=false;
      function reset(){
        review=null;
        panel.hidden=true;
        wipe();
        submit.textContent="مراجعة الهوية";
        status.textContent="";
      }
      fields.sap.oninput=fields.action.onchange=reset;
      dialog.onclose=()=>{wipe();dialog.remove();};
      form.querySelector('button[type="button"]').onclick=()=>dialog.close();
      form.onsubmit=async (event)=>{
        event.preventDefault();
        if (!valid() || busy) return;
        const action=fields.action.value, stop=action==="disable";
        const params={op:"nurseAccount",action:review?action:"review",sap:fields.sap.value.trim(),forDisable:stop?"1":"0"};
        if (review) {
          if (!stop && (!fields.pass.value || fields.pass.value!==fields.repeat.value)) {
            status.textContent="راجع تطابق كلمتي المرور.";return;
          }
          if (!fields.confirm.value) {status.textContent="أدخل كلمة مرور المسؤول للتأكيد.";return;}
          Object.assign(params,{review:review.review,password:fields.confirm.value,newPassword:stop?"":fields.pass.value});
          wipe();
        }
        busy=true;fields[0].disabled=submit.disabled=true;
        status.textContent=review?"جارٍ التحقق والحفظ…":"جارٍ مراجعة المصدر…";
        try {
          const reply=await window.__opmGatewayAuthCall(params,30000);
          if (!valid()) return;
          if (reply?.status!=="ok") throw Error(reply?.errors?.[0]?.message||"تعذّر تأكيد العملية.");
          if (!review) {
            const data=reply.review;
            if (!data?.review || !data.name || !data.region) throw Error("بيانات الاعتماد غير مكتملة.");
            if (data.existing===(action==="activate")) throw Error(data.existing?"الحساب موجود. اختر تغيير كلمة المرور.":"لا يوجد حساب سابق.");
            review=data;panel.hidden=false;
            panel.querySelector("strong").textContent=data.name+" · "+data.region+
              (data.role==="collector" ? " · مسؤول التجميع · "+data.account : " · تمريض");
            for(const input of [fields.pass,fields.repeat]){input.disabled=stop;input.closest("label").hidden=stop;}
            status.textContent=data.role==="collector" && !stop
              ? "تأكد أن حساب قويسنا يخص الموظف نفسه وحده. سيتوقف الدخول القديم وتبقى الإيصالات مرتبطة بالحساب."
              : "طابق الاسم الكامل والدور والمنطقة قبل التأكيد.";
            submit.textContent=stop?"تأكيد الإيقاف":action==="reset"?"تأكيد التغيير":"تأكيد التفعيل";
            (stop?fields.confirm:fields.pass).focus();
          } else {
            if(reply.action!==action || !reply.at) throw Error("لم يتأكد الحفظ. راجع حالة الحساب.");
            reset();fields.sap.value="";status.textContent=stop?"تم إيقاف الحساب.":"تم توثيق الحساب وحفظ التغيير.";
            refresh();
          }
        } catch (error) {
          if(valid()){
            reset();
            status.textContent=error?.name==="TypeError" || error?.name==="AbortError" ?
              "انقطع الاتصال. راجع حالة الحساب قبل إعادة المحاولة." : error.message;
          }
        } finally {
          busy=false;fields[0].disabled=submit.disabled=false;
        }
      };
      document.body.append(dialog);
      dialog.showModal();
    };
  };
  function nursingPage() {
    refreshNursingDay = null;
    $("opmNursingHandoff")?.remove();
    if (!auth() || !nursing()) return;

    const host = document.createElement("section");
    host.id = "opmNursingHandoff";
    host.className = "o27";
    host.dir = "rtl";
    host.innerHTML =
      '<header class="handoff-head"><div><small>تمريض قويسنا</small><h1>تسليم شيت المعمل</h1><p>اختر المعمل وأرفق الشيت. يُرسل باسم حسابك.</p></div>' +
      '<button type="button" id="handoffSignout">خروج</button>' + '</header>' +
      '<div class="handoff-date"><span>تاريخ اليوم</span><output id="handoffDay" aria-live="polite"><bdi>—</bdi></output></div>' +
      '<form id="handoffForm"><fieldset disabled id="handoffFields"><legend class="handoff-sr">بيانات التسليم</legend>' +
      '<div class="handoff-fields">' +
      '<label>المرسل<output id="handoffNurse" aria-describedby="handoffNurseNote" aria-live="polite">جارٍ التحقق…</output><small id="handoffNurseNote"></small></label>' +
      '<label>المعمل<select id="handoffLab" required aria-describedby="handoffLabNote"><option value="">اختر المعمل</option>' + handoffLabOptions() + '</select><small id="handoffLabNote"></small></label>' +
      '<div class="n5-attach"><label for="handoffFile" id="n5Drop"><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 15v5h16v-5M12 16V3m-6 6 6-6 6 6"/></svg><b id="n5Title">اسحب الشيت هنا أو اضغط لاختياره</b><span id="n5Desc">XLSX · حتى ٤ ميجابايت</span></label>' +
      '<input id="handoffFile" class="handoff-sr" type="file" accept=".xlsx" aria-describedby="handoffFileNote"><div class="handoff-file-note"><small id="handoffFileNote" aria-live="polite">أرفق شيت المعمل.</small><button type="button" hidden id="n5Clear">إزالة الملف</button></div>' +
      (window.OPMPreview?.nursingSample ? '<button id="handoffSample" type="button">استخدام شيت المثال</button>' : '') +
      '</div></div><div class="handoff-submit"><button id="handoffSend" class="primary27" disabled type="submit">إرسال لقويسنا</button></div></fieldset>' +
      '<div class="n5-progress"><span id="n5Stage"></span><bdi id="n5Percent"></bdi><progress hidden id="n5Meter" max="100" aria-label="تقدم نقل الشيت وحفظه"></progress></div>' +
      '<output id="handoffStatus" role="status" aria-live="polite"></output></form>' +
      '<details class="handoff-history" id="handoffHistoryPanel"><summary>تسليماتي <span id="handoffHistoryCount"></span></summary><button id="handoffRefresh" type="button">تحديث</button><div id="handoffHistory" aria-live="polite"></div></details>';
    document.querySelector("main.wrap").prepend(host);
    if ($("handoffSignout")) $("handoffSignout").onclick = () => $("el-auth-logout")?.click();

    const session = auth(), valid = () => host.isConnected && auth() === session && nursing();
    const fields = $("handoffFields"), nurse = $("handoffNurse"), lab = $("handoffLab"), dayLabel = $("handoffDay").firstElementChild;
    const file = $("handoffFile"), send = $("handoffSend"), status = $("handoffStatus"), list = $("handoffHistory");
    const drop = $("n5Drop"), meter = $("n5Meter"), percent = $("n5Percent"), stage = $("n5Stage");
    let identity = null, attached = null, checking = false, sending = false, statePending = false;
    let serverDay = "", observedDay = "", selection = 0, request;
    let fileMessage = "أرفق شيت المعمل.";

    function progress(value, description) {
      if (!valid()) return;
      meter.hidden = value == null;
      if (value == null) meter.removeAttribute("value");
      else meter.value = value;
      percent.textContent = value == null ? "" : value + "%";
      stage.textContent = description;
    }
    const selectedNurse = () => identity;
    const ready = () => valid() && !statePending && !checking && !sending && observedDay === R.cairo() &&
      /^2027-/.test(serverDay) && selectedNurse() && handoffLabs.some(([value]) => value === lab.value) &&
      attached?.file === file.files[0] && Boolean(attached);
    function controls() {
      if (!valid()) return;
      fields.disabled = !serverDay || sending;
      $("handoffRefresh").disabled = statePending || sending;
      nurse.textContent = identity?.name || (statePending?"جارٍ التحقق…":"الاسم غير متاح");
      $("handoffNurseNote").textContent = identity?.region || (statePending?"":"يلزم توثيق حسابك أولًا.");
      $("handoffLabNote").textContent = lab.value ? "" : "اختر المعمل.";
      $("handoffFileNote").textContent = fileMessage;
      send.disabled = !ready();
      send.textContent = sending ? "جارٍ التسليم…" : "إرسال إلى قويسنا" + (selectedNurse() ? " باسم " + selectedNurse().name : "");
      if ($("handoffSample")) $("handoffSample").hidden = Boolean(attached) || checking || sending;
    }
    function showStatus(message, saved = false) {
      status.classList.toggle("is-saved", saved);
      status.textContent = message;
    }
    async function history(lookupId) {
      if (statePending) return null;
      statePending = true;
      observedDay = R.cairo();
      controls();
      try {
        const data = await call("nursingState", lookupId ? { requestId: lookupId } : {});
        if (!valid()) return null;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data.day || "")) throw Error("تعذّر تأكيد تاريخ القاهرة من البوابة.");
        if (serverDay !== data.day) request = null;
        serverDay = data.day;
        dayLabel.textContent = serverDay;
        if (typeof data.sender?.name !== "string" || !data.sender.name.trim() || data.sender.region !== "قويسنا")
          throw Error("لم يتأكد اسم المرسل أو نطاق حسابك.");
        identity = Object.freeze({name:data.sender.name,region:data.sender.region});
        $("handoffHistoryCount").textContent = data.rows.length ? "("+data.rows.length+")" : "";
        list.innerHTML = data.rows.length ? data.rows.map(row =>
          '<article class="handoff-receipt"><strong>' + esc(handoffLabName(row.lab)) + '</strong><bdi>' + esc(row.day) +
          '</bdi><span>' + esc(row.name) + '</span><span>' + esc(row.nurse) + ' · نسخة ' + esc(row.revision) +
          '</span><code dir="ltr">' + esc(row.id) + '</code></article>').join("") : '<p>لسه مفيش تسليمات محفوظة لهذا الحساب.</p>';
        if (!/^2027-/.test(serverDay) && !lookupId) showStatus("تسليم شيتات ٢٠٢٧ متاح خلال سنة العمل ٢٠٢٧ بتوقيت القاهرة.");
        return data;
      } catch (error) {
        if (valid()) {
          serverDay = "";
          identity = null;
          dayLabel.textContent = "—";
          list.textContent = error.message;
          $("handoffHistoryPanel").open = true;
          if (!lookupId) showStatus(error.message + " اضغط «تحديث» لإعادة التحقق.");
        }
        return null;
      } finally {
        statePending = false;
        controls();
      }
    }
    refreshNursingDay = () => {
      if (!sending && observedDay !== R.cairo()) void history();
    };
    $("handoffRefresh").onclick = () => {
      showStatus("");
      void history();
    };

    function clearFile() {
      file.value = "";
      file.dispatchEvent(new Event("change", { bubbles: true }));
    }
    drop.ondragover = event => { event.preventDefault(); if (!fields.disabled) drop.classList.add("over"); };
    drop.ondragleave = () => drop.classList.remove("over");
    drop.ondrop = event => {
      event.preventDefault();
      drop.classList.remove("over");
      if (fields.disabled) return;
      file.files = event.dataTransfer.files;
      file.dispatchEvent(new Event("change", { bubbles: true }));
    };
    $("n5Clear").onclick = () => { if (!sending) clearFile(); };
    $("handoffForm").addEventListener("input", event => {
      if (event.target === file) return;
      request = null;
      showStatus("");
      progress(null, "");
      controls();
    });
    file.onchange = async () => {
      if (fields.disabled) return;
      const generation = ++selection, selected = file.files[0];
      $("n5Title").textContent = selected?.name || "اسحب الشيت هنا أو اضغط لاختياره";
      $("n5Desc").textContent = selected ? Math.ceil(selected.size / 1024) + " KB · جارٍ الفحص" : "XLSX · حتى ٤ ميجابايت";
      $("n5Clear").hidden = !selected;
      drop.classList.remove("passed", "failed");
      progress(null, "");
      attached = request = null;
      showStatus("");
      checking = Boolean(selected);
      fileMessage = selected ? "جارٍ قراءة وفحص ملف Excel…" : "أرفق شيت المعمل.";
      controls();
      if (!selected) return;
      let engine;
      try {
        if (file.files.length !== 1) throw Error("اختر ملفًا واحدًا فقط.");
        if (!/\.xlsx$/i.test(selected.name) || !selected.size || selected.size > OPMHandoffRules.maxBytes)
          throw Error("اختر ملف XLSX صالحًا حتى ٤ ميجابايت.");
        const bytes = new Uint8Array(await selected.arrayBuffer());
        OPMHandoffRules.verifyZip(bytes);
        engine = (await factory()).create();
        const report = await engine.execute("inspectHandoff", { buffer: bytes.buffer, name: selected.name, includeDate: false });
        const hash = await fileDigest(bytes);
        if (!valid() || generation !== selection) return;
        if (!report.records) throw Error("الملف بلا صفوف معمل قابلة للقراءة.");
        attached = { file: selected, bytes, hash };
        drop.classList.add("passed");
        $("n5Desc").textContent = "✓ " + report.records + " صف · " + Math.ceil(selected.size / 1024) + " KB";
        fileMessage = "تم فحص الملف.";
      } catch (error) {
        if (valid() && generation === selection) fileMessage = error.message;
      } finally {
        engine?.dispose();
        if (valid() && generation === selection) {
          if (!attached) {
            drop.classList.add("failed");
            $("n5Desc").textContent = "تعذّر الفحص · اختر شيتًا آخر";
          }
          checking = false;
          controls();
        }
      }
    };
    if ($("handoffSample")) $("handoffSample").onclick = () => {
      const transfer = new DataTransfer();
      transfer.items.add(window.OPMPreview.nursingSample("dated"));
      file.files = transfer.files;
      file.dispatchEvent(new Event("change", { bubbles: true }));
    };

    async function transmit(payload, item) {
      const total = item.bytes.length, count = Math.max(2, Math.ceil(total / 393216)), size = Math.ceil(total / count);
      let loaded = 0;
      for (let index = 0; index < count; index++) {
        if (!valid()) throw Error("تغيّر الحساب.");
        const part = item.bytes.subarray(index * size, Math.min((index + 1) * size, total));
        const res = await call("nursingChunk", { ...payload, total, count, index, piece: toBase64(part) });
        if (res.bytes !== part.length || res.index !== index) throw Error("لم يتأكد استلام الجزء.");
        loaded += res.bytes;
        progress(Math.min(99, Math.floor(100 * loaded / total)),
          loaded === total ? "جارٍ تأكيد الحفظ…" : "استُلم " + loaded.toLocaleString("en-US") + " من " + total.toLocaleString("en-US") + " بايت");
      }
      if (!valid()) throw Error("تغيّر الحساب.");
      return call("nursingSubmit", { ...payload, staged: true, total, count });
    }
    $("handoffForm").onsubmit = async event => {
      event.preventDefault();
      if (!ready()) { controls(); refreshNursingDay(); return; }
      const item = attached, sender = selectedNurse();
      request = request || crypto.randomUUID();
      const payload = { lab: lab.value, day: serverDay, name: item.file.name, digest: item.hash, requestId: request };
      function confirm(result) {
        const receipt = result?.receipt;
        if (!receipt?.id || receipt.day !== payload.day || receipt.lab !== payload.lab ||
            receipt.digest !== payload.digest || receipt.bytes !== item.bytes.length || receipt.nurse !== sender.name) return false;
        progress(100, (result.current === false ? "إيصال سابق باسم " : "تم الحفظ باسم ") + receipt.nurse);
        showStatus(result.current === false ? "هذا الملف له إيصال سابق. أحدث نسخة محفوظة بالفعل. " : "اتسلّم الملف · إيصال ", true);
        status.append(Object.assign(document.createElement("code"), { dir: "ltr", textContent: receipt.id }));
        return true;
      }
      sending = true;
      controls();
      progress(0, "جارٍ نقل الشيت…");
      showStatus("في انتظار تأكيد الحفظ.");
      try {
        const result = await transmit(payload, item);
        if (!valid()) return;
        if (!confirm(result)) throw Error("لم يصل إيصال مطابق.");
        await history();
      } catch (error) {
        if (!valid()) return;
        const recovered = await history(payload.requestId);
        if (!valid() || confirm(recovered)) return;
        progress(null, "لم يتأكد التسليم");
        const changed = serverDay && serverDay !== payload.day;
        showStatus(changed ? "تغيّر تاريخ القاهرة. راجع اليوم المعروض ثم اضغط إرسال مرة أخرى." :
          error.message + " تحقّق من «تسليماتي» أو أعد نفس المحاولة.");
      } finally {
        sending = false;
        controls();
        if (valid()) refreshNursingDay();
      }
    };
    void history();
  }


  let noticeTimer=0,noticeRequest=0,inbox=null;
  async function checkInbox(mark=false){
    const btn=$("lab27Start");
    if(!auth()||!labCollector()||!btn||year("lab")!==2027)return;
    const req=++noticeRequest;
    try{
      const data=await call(mark?"nursingSeen":"nursingInbox",{region:region(),through:mark?inbox?.through:""});
      if(req!==noticeRequest||!btn.isConnected)return;
      inbox=data;
      const count=data.unread||0;
      for(const id of ["n5Badge","n5Count","n5Nav"]){
        const tag=$(id);
        if(!tag)continue;
        tag.hidden=!count;tag.textContent=count+" جديد";
      }
      if($("n5Seen")){
        $("n5Seen").hidden=!count;
        $("n5Days").innerHTML=Object.keys(data.days).sort().reverse().map(day=>'<button type="button" data-n5day="'+esc(day)+'"><bdi>'+esc(day)+'</bdi> · '+data.days[day]+' جديد</button>').join("");
        for(const label of document.querySelectorAll("#labNursingList [data-saved]"))label.hidden=label.dataset.saved<=data.cursor;
        document.querySelector("#labNursingList")?.dispatchEvent(new Event("lab-inbox-count"));
      }
    }catch(e){if(mark&&$("labNursingNote"))$("labNursingNote").textContent=e.message;}
  }
  function startNotices(){
    clearInterval(noticeTimer);noticeRequest++;inbox=null;$("n5Nav")?.remove();
    if(!labCollector()||!auth()||!$("lab27Start"))return;
    const nav=document.querySelector('#dashTabs [data-dashboard-tab="dailyLab"],#dashTabs [data-tab="dailyLab"],[data-dashboard-tab="dailyLab"]');
    if(nav)nav.insertAdjacentHTML("beforeend",'<span id="n5Nav" hidden class="n5-badge"></span>');
    checkInbox();
    noticeTimer=setInterval(()=>{if(!document.hidden)checkInbox()},60000);
  }

  let retireCollector;
  function labPage() {
    stopComparison(true);
    retireCollector?.();
    if(nursing())return;
    const seq=++labSeq, host=$("lab27"), on=year("lab")===2027;
    $("dailyLabPanel").classList.toggle("labYear27",on);
    host.innerHTML='<div class="opm-lab-work-year"><label for="opmLabWorkYear">سنة العرض</label><select id="opmLabWorkYear"><option value="2026">٢٠٢٦</option><option value="2027">٢٠٢٧</option></select>'+
      (on?'<button type="button" id="lab27Start" class="opm-lab-tools-entry" aria-haspopup="dialog" aria-controls="lab27Work"><svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.7" fill="none"><rect x="7" y="7" width="13" height="13" rx="2"/><path d="M16 7V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1m3-4h7m-7 4h7"/></svg> تجميع الشيتات <span id="n5Badge" class="n5-badge" hidden></span></button>':'')+'</div><div id="labNotice" role="status" hidden></div><div id="orderPath27"></div>';
    $("opmLabWorkYear").value=String(year("lab"));
    $("opmLabWorkYear").onchange=ev=>{const next=Number(ev.target.value);if(next!==year("lab")){yearChoice.lab=next;labPage()}};
    if(on){
      host.insertAdjacentHTML("beforeend",'<dialog class="opm-ls-overlay lab-v14-tool" id="lab27Work" aria-label="تجميع الشيتات"></dialog>');
      const work=$("lab27Work");
      $("lab27Start").onclick=()=>{
        if(!$("lab27Form"))uploadForm(seq);
        work.showModal();checkInbox();
        loadCollector27().catch(()=>{});
      };
    }
    startNotices();
    if(document.body.dataset.activeTab==="dailyLab")comparison(seq);
  }
  // Cross-year evidence stays out of uploads and annual totals.
  function mountContinuity(packet,valid){
    const host=$("orderPath27");
    if(!host)return;
    host.replaceChildren();
    if(!Array.isArray(packet.events)||packet.eventsComplete!==true || !R.loaded){
      host.textContent="متابعة الطلبات غير مكتملة · تعذّر تأكيد المصادر. راجع سجل ٢٠٢٦ أو أعد التحميل.";
      return;
    }
    const layer=document.createElement("details");
    layer.innerHTML='<summary>متابعة الطلبات بين السنتين <small>تسجيلات ديسمبر ونتائج يناير والطلبات المفتوحة</small></summary>'+
      '<div class="flowPanel"><p>نعرض الطلب في سنة فتحه. متابعة النتيجة لا تُنشئ رفعة جديدة. المقارنة بالأسفل تخص سنة العمل المختارة فقط.</p>'+
      '<div class="flowTools"><select aria-label="سنة الطلب" id="orderYear27"><option value="2026">طلبات ٢٠٢٦</option><option value="2027">طلبات ٢٠٢٧</option><option value="">كل السنوات</option></select>'+
      '<select id="orderState27" aria-label="حالة المتابعة"><option value="">كل الحالات</option><option value="waiting">مسجّل بانتظار النتيجة</option><option value="open">متبقي للتسجيل</option><option value="review">غير محسوم</option><option value="result">ظهرت النتيجة</option></select>'+
      '<input type="search" id="orderQuery27" aria-label="بحث الطلبات" placeholder="بحث بالطلب أو الساب أو الاسم"></div>'+
      '<div id="flowRows27" role="status"></div><footer><button id="flowPrev27" type="button">السابق</button><span id="flowCount27"></span><button type="button" id="flowNext27">التالي</button></footer></div>';
    host.append(layer);
    const status=$("flowRows27"),search=$("orderQuery27"),yearFilter=$("orderYear27"),stateFilter=$("orderState27");
    const alive=()=>valid()&&layer.isConnected;
    let records,page=0,busy=false;
    const batch=20,names={waiting:"مسجّل بانتظار النتيجة",open:"متبقي للتسجيل",review:"غير محسوم",result:"ظهرت النتيجة"};
    function render(){
      if(!records || !alive())return;
      const q=R.norm(search.value);
      const matches=records.filter(r=>(!yearFilter.value||String(r.year)===yearFilter.value)&&
        (!stateFilter.value||stateFilter.value===r.state)&&(!q||r.text.includes(q)));
      const pos=page*batch;
      status.innerHTML=matches.length?matches.slice(pos,pos+batch).map(r=>
        '<article class="flowRow"><div><b>'+esc(r.name||r.sap||"هوية للمراجعة")+'</b> · <bdi>'+esc(r.type)+'</bdi><small>'+esc(r.key||"بدون معرّف طلب")+'</small></div>'+
        '<div>الطلب<small>'+esc(r.request||"—")+'</small></div><div>تسجيلنا<small>'+esc(r.team||"—")+'</small></div>'+
        '<div>المعمل<small>'+esc(r.lab||"—")+'</small></div><div>النتيجة<small>'+esc(r.result||"—")+'</small></div>'+
        '<strong data-flow="'+r.state+'">'+names[r.state]+'</strong></article>').join(""):'لا توجد طلبات تطابق الاختيار.';
      $("flowCount27").textContent=matches.length?(pos+1)+" – "+Math.min(pos+batch,matches.length)+" / "+matches.length:"";
      $("flowPrev27").disabled=!page;$("flowNext27").disabled=pos+batch>=matches.length;
    }
    $("flowNext27").onclick=()=>{page++;render();};
    $("flowPrev27").onclick=()=>{page--;render();};
    for(const el of [search,yearFilter,stateFilter])el.oninput=()=>{page=0;render();};
    layer.ontoggle=async()=>{
      if(!layer.open||busy||records)return;
      status.textContent="جارٍ مطابقة الطلبات…";
      const api=window.__opmTargetV44,groups=api?.index().groups;
      if(!groups?.length){status.textContent="لم يكتمل تحميل الطلبات. أعد فتح المتابعة بعد تحميل البيانات.";return;}
      busy=true;
      const out=[],index=new Map(),seen=new Set(),rev=R.revision;
      const put=r=>{r.text=R.norm([r.name,r.sap,r.type,r.key,r.request].join(" "));out.push(r)};
      const signature=e=>JSON.stringify([e.type,e.key || "",e.key ? "" : (e.sap || e.nid || "")]);
      const pause=()=>window.scheduler?.yield?.()||new Promise(r=>setTimeout(r,0));
      let n=0;
      try{
        for(const ev of packet.events){
          const id=signature(ev);
          if(!index.has(id))index.set(id,[]);
          index.get(id).push(ev);
        }
        for(const group of groups){
          if(++n%150===0){await pause();if(!alive()||!layer.open)return;}
          const owner=group.rows.find(row=>window.__opmRegionMatches?.(row)!==false&&window.__townMatches?.(row)!==false);
          if(!owner)continue;
          for(const type of ["FIT","PSA"])for(const x of api.orders(owner,type)){
            if(x.closed && x.code!=="order_registered")continue;
            const req=x.req||R.request(x.row,type);
            if(req.year>+today.slice(0,4))continue;
            const r={type,key:req.key,request:req.date||req.year,year:req.year,name:owner.name,sap:req.sap,
              state:x.code==="order_registered"?"waiting":x.code==="order_open"?"open":"review"};
            if(r.state==="review"){
              // Unresolved evidence stays attached to the review, without
              // counting it as a second order or closing the original.
              for(const ev of index.get(signature(req))||[]){
                if(R.sameOwner(req,ev) && (!ev.requestYear || !req.year || ev.requestYear===req.year)
                  && (!req.year || !ev.year || ev.year>=req.year) && (!req.date || !ev.date || ev.date>=req.date))seen.add(ev);
              }
            }
            if(x.code==="order_registered"){
              for(const ev of index.get(signature(req))||[]){
                if(!R.match(req,[ev]).closed)continue;
                seen.add(ev);
                const side=ev.source==="MOH"?"lab":"team";
                if(!r[side]||ev.date<r[side])r[side]=ev.date;
                if(ev.hasResult){r.result=ev.resultDate||"متاحة دون تاريخ";r.state="result";}
              }
            }
            put(r);
          }
        }
        // An archive entry can outlive the employee request in the input.
        // Keep such evidence visible without fabricating another order.
        const extra=new Map();
        for(const ev of [...packet.events,...(packet.review||[])]){
          if(seen.has(ev))continue;
          const year=ev.requestYear||ev.year||Number(ev.date?.slice(0,4));
          const sig=JSON.stringify([ev.type,ev.key,ev.sap,ev.nid,year,ev.key?"":ev.date]);
          const r=extra.get(sig)||{type:ev.type,key:ev.key,sap:ev.sap,year,request:ev.requestDate,
            state:ev.key&&!ev.conflict&&ev.registered?"waiting":"review"};
          if(ev.registered){
            r[ev.source==="MOH"?"lab":"team"]=ev.date;
            if(ev.hasResult){r.result=ev.resultDate||"متاحة دون تاريخ";if(r.state!=="review")r.state="result";}
          }
          if(ev.conflict||ev.reason)r.state="review";
          extra.set(sig,r);
        }
        for(const r of extra.values())put(r);
        if(!alive()||R.revision!==rev||api.index().groups!==groups){status.textContent="تغيّر المصدر، أعد التحقق.";return;}
        records=out;
        render();
      }catch{status.textContent="لم تكتمل المطابقة. أعد التحقق من مصادر المعمل.";}
      finally{busy=false;}
    };
  }

  async function comparison(seq,reset=true){
    const yr=year("lab"),key=labCacheKey27(yr),requestKey=JSON.stringify([seq,key]);
    if(labRead&&labReadKey===requestKey)return false;
    labRead?.abort();
    const controller=labRead=new AbortController();labReadKey=requestKey;
    pendingEvents?.controller.abort();pendingEvents=null;eventRead++;
    let timeoutHit=false;
    const deadline=setTimeout(()=>{timeoutHit=true;controller.abort();},45000);
    const request=++labQuery,panel=$("dailyLabPanel"),notice=$("labNotice");
    const valid=()=>auth() && seq===labSeq && request===labQuery && labCacheKey27(yr)===key && document.body.dataset.activeTab==="dailyLab" && !!notice?.isConnected;
    if(nursing() || !valid()){clearTimeout(deadline);if(labRead===controller){labRead=null;labReadKey="";}return false;}
    const previous = cachedLab27(key);
    const haveRecentEvents = R.loaded && Date.now() - labEventsAt < 90000;
    const otherYear = yr === 2027 ? 2026 : 2027, otherKey = labCacheKey27(otherYear);
    let shown=false,feed=window.__labYearFeed;
    $("orderPath27")?.replaceChildren();
    panel.classList.add("labPairPending");
    notice.hidden=false;notice.textContent="جارٍ التحقق من تسجيلنا وتسجيل المعمل…";
    function validatePacket(packet,year){
      if(packet?.year!==year || !["sync excel","sync excel 2027"].includes(packet.source) || (year===2026 && packet.source!=="sync excel"))
        throw Error("تعذّر التحقق من مصدر سنة العرض.");
      if(packet.available===false||packet.labAvailable===false ||
        (year===2027 && packet.source==="sync excel" && packet.emergency!==true))
        throw Error("مصدر السنة غير متاح أو لم يُعتمد بديل الطوارئ.");
    }
    async function display(packet,doReset,checkedAt,stale){
      validatePacket(packet,yr);
      const label=panel.querySelector(":scope > .muted");
      if(label)label.textContent="تاريخ تسجيلنا في "+(packet.source==="sync excel 2027"?"Excel_Sync_2027":"Excel_Sync")+" هو مرجع المقارنة. يظهر تاريخ المعمل لكل تحليل مطابق.";
      for(let attempt=0;attempt<2;attempt++){
        try{if(!await feed.show(packet,doReset,valid,{checkedAt,stale}) || !valid())return false;break;}
        catch(e){if(attempt===0&&valid()&&/تغيّر.*المطابقة/.test(e.message))continue;throw e;}
      }
      panel.classList.remove("labPairPending");
      return true;
    }
    try{
      // Reserve the annual panel immediately. This prevents the legacy
      // renderer and duplicate source refresh from doing expensive work while
      // the authorized annual request is still in flight.
      if(feed&&window.__mohLab?.yearView)await feed.begin(yr,()=>comparison(seq,false),valid);
      const network = call("labView", {
        year: yr, region: region(), compact: true, includeEvents: !haveRecentEvents,
        warmOther: window.__OPM_LAB_WARM_OTHER__ === true && admin() && !cachedLab27(otherKey)
      }, controller.signal)
        .then(packet=>({packet,checkedAt:Date.now()}),error=>({error}));
      if(!window.__labYearFeed || !window.__mohLab?.yearView){
        await new Promise(resolve=>{
          const signal=controller.signal;
          const end=()=>{clearTimeout(timer);document.removeEventListener("labModulesReady27",ready);signal.removeEventListener("abort",end);resolve();};
          const ready=()=>{if(window.__labYearFeed && window.__mohLab?.yearView)end();};
          const timer=setTimeout(end,4000);
          document.addEventListener("labModulesReady27",ready);signal.addEventListener("abort",end,{once:true});ready();
        });
      }
      if(!valid())return false;
      feed=window.__labYearFeed;
      if(!feed||!window.__mohLab?.yearView)throw Error("تعذّر تجهيز المقارنة.");
      if(!feed.active&&!await feed.begin(yr,()=>comparison(seq,false),valid))return false;
      if(previous){
        shown=await display(previous.packet,reset,previous.checkedAt,true);
        if(!valid())return false;
        if(shown){notice.textContent="آخر قراءة مؤكدة: "+shownTime27(previous.checkedAt)+" · جارٍ التحديث في الخلفية…";}
      }
      const response=await network;
      if(!valid())return false;
      if(timeoutHit)throw Error("استغرقت قراءة المعمل وقتًا طويلًا. أعد المحاولة.");
      if(response.error)throw response.error;
      const packet=response.packet,checkedAt=response.checkedAt;
      validatePacket(packet,yr);
      // Strip optional sibling payload before caching each independent year.
      const {otherYearView,...primary}=packet;
      if(admin()&&otherYearView){
        try{
          const sibling={...otherYearView,events:primary.events,eventsComplete:primary.eventsComplete,
            review:primary.review,labAvailable:primary.labAvailable,emergency:primary.emergency,headers:primary.headers};
          validatePacket(sibling,otherYear);
          rememberLab27(otherKey,sibling,checkedAt);
        }catch{}
      }
      if (primary.comparisonComplete === false || (primary.comparisonComplete == null && primary.incomplete))
        throw Error("لم تكتمل قراءة مصدري المقارنة لهذه السنة.");
      if (!await display(primary, shown ? false : reset, checkedAt, false)) return false;
      rememberLab27(key, primary, checkedAt);
      if(primary.eventsComplete!==undefined){
        eventRead++;pendingEvents?.controller.abort();pendingEvents=null;
        if(primary.eventsComplete===true&&Array.isArray(primary.events))installEvents(primary.events);
        else { labEventsAt=0; orderReadNotice27(R.loaded ? "stale" : "failed"); }
      }
      mountContinuity(primary,valid);
      const dateReview = Number(primary.workDateReview || 0);
      notice.hidden = !dateReview;
      notice.textContent = dateReview ? dateReview.toLocaleString("ar-EG") + " سجلات تسجيل تحتاج تاريخ عمل مؤكدًا قبل نسبتها إلى سنة." : "";
      return true;
    }catch(e){
      if(valid()){
        if(timeoutHit)e=Error("استغرقت قراءة المعمل وقتًا طويلًا. أعد المحاولة.");
        if(!shown)window.__labYearFeed?.fail(e.message);
        labEventsAt = 0;
        orderReadNotice27(R.loaded ? "stale" : "failed");
        document.dispatchEvent(new CustomEvent("opm27OrdersUpdated"));
        const retry=document.createElement("button");retry.textContent="إعادة المحاولة";retry.onclick=()=>comparison(seq,false);
        notice.replaceChildren(document.createTextNode((shown?"آخر قراءة مؤكدة: "+shownTime27(previous.checkedAt)+" · لم يكتمل التحديث الجديد. ":"")+e.message+" "),retry);
      }
      return false;
    }finally{
      clearTimeout(deadline);
      if(labRead===controller){labRead=null;labReadKey="";}
    }
  }

  function factory() {
    if (window.OPM27LabEngine) return Promise.resolve(window.OPM27LabEngine);
    return (
      labTool ||
      (labTool = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "assets/opm-lab-sheets.js?v=9310376aa52d";
        script.onload = () => resolve(window.OPM27LabEngine);
        script.onerror = () => {
          labTool = null;
          reject(Error("تعذّر تجهيز قارئ Excel المحلي."));
        };
        document.head.append(script);
      }))
    );
  }

  // Separate, lazy collector. The 2027 nursing inspector and route configuration stay intact.
  let collectorAsset27;
  function loadCollector27(){
    if(window.OPM27V20Collector)return Promise.resolve(window.OPM27V20Collector);
    if(collectorAsset27)return collectorAsset27;
    collectorAsset27=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="assets/opm-collector-27.js?v=158e94e95c8c";
      const failed=()=>{script.remove();collectorAsset27=null;reject(Error("تعذّر تحميل أداة المعمل."));};
      script.onload=()=>window.OPM27V20Collector?resolve(window.OPM27V20Collector):failed();
      script.onerror=failed;
      document.head.append(script);
    });
    return collectorAsset27;
  }
  function uploadForm(seq) {
    if(nursing())return;
    const work = $("lab27Work");
    const iconsLab = ['<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6h10M17 6v9l-7.5 13A4 4 0 0 0 13 34h14a4 4 0 0 0 3.5-6L23 15V6"/><path d="M12.5 25h15" stroke-opacity=".5"/><circle cx="17" cy="29" r="1.4" fill="currentColor" stroke="none"/><circle cx="23" cy="28" r="1.8" fill="currentColor" stroke="none"/></svg>', '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="13" y="6" width="14" height="28" rx="7"/><path d="M13 21h14" stroke-opacity=".55"/><path d="M17 13h6M17 17h4"/><circle cx="20" cy="27" r="2.2" fill="currentColor" stroke="none"/></svg>'];
    const labCards = [["borg","معمل البرج","borg"],["mokhtabar","معمل المختبر","mokh"]];
    const cards = labCards.map(([key,title,theme],i)=>`<section class="opm-ls-drop is-${theme}" id="labCard-${key}" data-lab-card="${key}">
      <div class="opm-ls-drop-top"><span><i></i><b>${title}</b> <em id="labCount-${key}"></em></span><button class="opm-ls-pick is-${theme}" type="button" id="labBrowse-${key}">+ اختر ملفات</button><input id="labFile-${key}" type="file" multiple accept=".xlsx,.xlsm,.xls,.xlsb,.csv" hidden></div>
      <div class="opm-ls-empty"><span class="opm-ls-drop-art is-${theme}" aria-hidden="true">${iconsLab[i]}</span><b>اسحب شيتات المعمل هنا</b></div>
      <div id="labLocal-${key}" class="opm-ls-flist"></div>
      <details class="lab-card-inbox" id="labInbox-${key}" hidden>
        <summary><span>وارد التمريض</span><span class="lab-inbox-count" id="labQueueCount-${key}" aria-live="polite">—</span></summary>
        <div id="labDeliveries-${key}"></div></details>
      </section>`).join("");
    work.innerHTML = `<section id="lab27Form" class="opm-ls-shell">
      <header class="opm-ls-head"><div class="opm-ls-head-r"><button type="button" id="labClose27" class="opm-ls-back" title="إغلاق" aria-label="العودة للموقع">×</button>
      <div class="opm-ls-title"><span class="opm-ls-ico" aria-hidden="true">${iconsLab[0]}</span><div><h2>تجميع شيتات المعامل</h2><small>ملفات الجهاز ووارد التمريض في نفس المكان</small></div></div></div>
      <div class="opm-ls-head-l"><button type="button" id="labReset27" class="opm-ls-ghost is-danger">مسح اختيار الملفات</button></div></header>
      <div class="opm-ls-main">
      <div class="ls-route" id="routeLab27" aria-label="مراحل التجميع">
        <span class="current" aria-current="step">اختيار الملفات</span><i></i><span>مراجعة ودمج</span><i></i><span>معاينة وتصدير</span>
      </div><section class="opm-ls-card"><div class="opm-ls-sec-hd"><div><span class="opm-ls-num">1</span><h3>ملفات المعامل</h3></div></div>
      <div id="labNursingList" class="opm-ls-drop-grid">${cards}</div>
      <div id="labNursingQueue" hidden><div id="n5Days"></div><div class="lab-queue-controls"><button id="labNursingRefresh" type="button">تحديث الوارد</button><button id="n5Seen" type="button" hidden>تحديد كمقروء</button><button id="n5Select" type="button" hidden>تحديد الكل</button><b id="n5Chosen"></b></div><p id="labNursingNote" aria-live="polite"></p></div>
      </section><section class="opm-ls-card"><div class="opm-ls-run-row"><div class="opm-ls-sec-hd"><div><span class="opm-ls-num">2</span><h3>تجهيز الشيتات</h3></div></div>
      <div class="opm-ls-run-ctrl"><label class="opm-ls-date-box">تاريخ العمل<input type="date" min="2027-01-01" max="2027-12-31" id="labDay27"></label>
      ${admin()?'<label>موقع العمل<select id="labSite27"><option value="قويسنا">قويسنا</option><option value="بنها">بنها</option></select></label>':""}
      <button type="button" id="labPreview27" class="opm-ls-primary">تجهيز الشيتات</button></div></div></section>
      <div id="labFeedback27" class="o27-tools"><progress id="labProgress27" hidden max="100"></progress><output id="labStatus27" aria-live="polite"></output></div>
      <section id="labResults27" class="opm-ls-card" hidden><div class="opm-ls-sec-hd"><div><span class="opm-ls-num">3</span><h3>النسخ الجاهزة</h3></div></div>
      <div class="opm-ls-exp-grid"><div class="opm-ls-exp-box"><h4>النسخة الأصلية بدون شروط</h4><p>الرفع إلى سجل 2027 الآمن؛ تُعرض البيانات بنفس الشكل القديم في <bdi>Excel_Sync_2027</bdi>.</p><div class="lab-queue-controls"><button id="labSend27" type="button" class="opm-ls-primary" disabled>رفع النسخة الأصلية</button><button id="labDownload27" type="button" hidden>تنزيل الأصلية</button></div></div>
      <div class="opm-ls-exp-box is-sky"><h4>نسخ الطباعة بالشروط</h4><details class="lab-print-menu" id="labPrintMenu27" hidden><summary>طباعة</summary><div class="lab-queue-controls"><button id="labPrintBorg27" type="button" hidden>البرج</button><button id="labPrintMokh27" type="button" hidden>المختبر</button><button id="labPrint27" type="button" hidden>المجمع والمعملين</button></div></details></div></div>
      <details class="lab-review-details" id="labReviewMenu27"><summary>معاينة الصفوف <b id="labRowsNum27"></b></summary><div id="labReview27"></div></details></section>
      <details class="lab-receipt-details" id="labReceiptMenu27" hidden><summary>تفاصيل الإيصال</summary><div class="lab-queue-controls"><button id="labVerify27" type="button">تحقّق من الإيصال</button><output id="labReceiptNote27"></output></div></details>
      ${admin()?`<details id="labManage27"><summary>إدارة دفعة بالإيصال</summary><div class="o27-tools"><label>رقم الإيصال<input id="labTicket27" dir="ltr" autocomplete="off"></label><button id="labInspect27">عرض السجل</button></div><div id="labHistory27"></div><div id="labActions27" hidden><div class="o27-tools"><label>سبب الإجراء<input id="labReason27" maxlength="300" minlength="3"></label><button id="labReplace27">استبدال بالنسخة المعاينة</button><button id="labCancel27">إلغاء الدفعة</button><label>النسخة السابقة<select id="labPrior27" dir="ltr"></select></label><button id="labRestore27">استرجاع النسخة</button></div></div></details>`:""}
      </div></section>`;
    const day=$("labDay27"),status=$("labStatus27"),preview=$("labPreview27"),send=$("labSend27"),
      verify=$("labVerify27"),progress=$("labProgress27"),review=$("labReview27"),close=$("labClose27"),
      printed=["labPrint27","labPrintBorg27","labPrintMokh27"].map($);
    const manual=new Map(labCards.map(([key])=>[key,[]]));
    const manualInputs=labCards.map(([key])=>$("labFile-"+key));
    const owner = auth(), scope = region(), engines = new Set();
    let retired = false, reviewPanel=null, pendingMap=null, preparingRead=null;
    function clearPanel27(){reviewPanel?.dispose();reviewPanel=null;}
    function phase27(stage){
      work.querySelectorAll("#routeLab27 span").forEach((e,i)=>{
        e.classList.toggle("complete",i<stage);e.classList.toggle("current",i===stage);
        if(i===stage)e.setAttribute("aria-current","step");else e.removeAttribute("aria-current");
      });
    }
    const active = () => !retired && seq === labSeq && owner && owner === auth() &&
      scope === region() && !nursing() && work.isConnected;
    function startEngine(api) {
      const engine = api.createCollector();
      engines.add(engine);
      return engine;
    }
    function finishEngine(engine) {
      if (engines.delete(engine)) engine.dispose();
    }
    // Load only the local reader on explicit file selection. Never read the
    // selected files, contact storage or start preparing a batch in advance.
    let primed=null;
    function dropReader(){
      const previous=primed;
      primed=null;previous?.engine?.dispose();
    }
    function preheatReader(){
      if (busy || !active() || !work.open || primed || !window.Worker || location.protocol==="file:")return;
      const slot=primed={engine:null};
      loadCollector27().then(api=>{
        if(!active() || !work.open || primed!==slot)return;
        slot.engine=api.createCollector();
        return slot.engine.execute("warmInput",{});
      }).catch(()=>{if(primed===slot)dropReader();});
    }
    function inputEngine(api){
      const engine=primed?.engine;
      primed=null;
      if(!engine)return startEngine(api);
      engines.add(engine);return engine;
    }
    // Closing the dialog keeps the current draft. Only a new selection or a
    // scope/year/session change can discard its local worker or output.
    retireCollector = () => {
      dropReader();
      preparingRead?.abort();preparingRead=null;
      clearPanel27();
      retired = true;
      retireCollector = null;
      engines.forEach(finishEngine);
    };
    const tell = (text) => {
      status.textContent = text;
      if (/الإيصال|إيصال/.test(text)) {
        $("labReceiptMenu27").hidden=false;
        $("labReceiptNote27").textContent=text;
      }
    };
    const storageKey = "opm27:lastReceipt:" + auth();
    let batch = null,
      busy = false,
      last = null;
    try {
      last = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    } catch {}
    if(window.OPMPreview)last=null;
    day.value = last?.day || (/^2027/.test(R.cairo()) ? R.cairo() : "");
    if (last) tell("آخر محاولة · " + last.id + " — تحقّق من الحفظ قبل التكرار.");
    function lock(v, preparing = false) {
      busy = v;
      $("labNursingQueue").inert=v;
      printed.forEach(b=>b.disabled=v);
      $("labNursingList").inert=v;
      review.inert=v;
      $("labReset27").disabled=v;
      if($("labManage27"))$("labManage27").inert=v;
      if (siteSelect) siteSelect.disabled = v;
      [day, verify, ...manualInputs].forEach((e) => (e.disabled = v));
      close.disabled = v && !preparing;
      countSelected();
      send.disabled = true;
      progress.hidden = !v;
      progress.max=100;
      progress.removeAttribute("value");
    }
    function invalidate() {
      clearPanel27();phase27(0);
      engines.forEach(finishEngine);
      batch = null;
      send.disabled = true;
      printed.forEach(b=>{b.hidden=true;b.onclick=null});
      $("labResults27").hidden=true;
      $("labPrintMenu27").open=false;
      $("labReviewMenu27").open=false;
      $("labReceiptNote27").textContent="";
      $("labReceiptMenu27").hidden=!last;
      if(!last)$("labReceiptMenu27").open=false;
      $("labDownload27").hidden=true;
      $("labDownload27").onclick=null;
      review.replaceChildren();
      progress.hidden = true;
      tell("");
    }
    // Navigation can cancel an unfinished preview, never an upload. Keep
    // file handles and any already-completed draft when the dialog closes.
    function stopPreparing(){
      if(!preparingRead || !active())return;
      preparingRead.abort();
      preparingRead=null;
      invalidate();
      lock(false);
      tell("توقف التجهيز. الملفات ما زالت محددة ويمكن تجهيزها من جديد.");
    }
    close.onclick = () => {
      if (!close.disabled) {stopPreparing();work.close();}
    };
    work.onclose=()=>{if(!work.open){dropReader();stopPreparing();}};
    const siteSelect = $("labSite27");
    if (siteSelect) {
      siteSelect.value = region()==="بنها_قليوب"?"بنها":region()==="قويسنا"?"قويسنا":window.OPM_LAB_SHEETS.getOperatingSite();
      siteSelect.onchange = invalidate;
    }
    function showManual(){
      for (const [key,files] of manual) {
        const cards=files.map((f,i)=>{
          const row=document.createElement("div"), name=document.createElement("span"), del=document.createElement("button");
          row.className="lab-manual-file";name.textContent=f.name;del.type="button";del.textContent="إزالة";
          del.onclick=()=>{if(!busy){files.splice(i,1);invalidate();showManual();}};
          row.append(name,del);return row;
        });
        $("labLocal-"+key).replaceChildren(...cards);
        $("labCount-"+key).textContent=files.length?"("+files.length+" من الجهاز)":"";
      }
      countSelected();
    }
    function addManual(key,files){
      if(busy||!files.length)return;
      const list=manual.get(key);
      for(const f of files)if(!list.some(x=>x.name===f.name&&x.size===f.size&&x.lastModified===f.lastModified))list.push(f);
      invalidate();showManual();
    }
    for (const [key] of labCards) {
      const input=$("labFile-"+key),card=$("labCard-"+key);
      $("labBrowse-"+key).onclick=()=>input.click();
      input.onchange=()=>{addManual(key,[...input.files]);input.value="";};
      card.ondragover=e=>{e.preventDefault();if(!busy)card.classList.add("is-over")};
      card.ondragleave=()=>card.classList.remove("is-over");
      card.ondrop=e=>{e.preventDefault();card.classList.remove("is-over");addManual(key,[...(e.dataTransfer?.files||[])]);};
    }
    $("labReset27").onclick=()=>{
      for(const files of manual.values())files.length=0;
      for(const check of nurseList.querySelectorAll("input:checked"))check.checked=false;
      invalidate();showManual();
    };
    const nurseQueue=$("labNursingQueue"),nurseList=$("labNursingList"),nurseMessage=$("labNursingNote");
    let deliveries=[], listSequence=0,inboxReady=false;
    function inboxLayout(){
      $("labNursingQueue").hidden=!inboxReady||!labCards.some(([key])=>$("labInbox-"+key).open);
    }
    for(const [key] of labCards)$("labInbox-"+key).addEventListener("toggle",inboxLayout);
    nurseList.addEventListener("lab-inbox-count",()=>countSelected());
    const selectedDeliveries=()=>[...nurseList.querySelectorAll("input:checked")].map(input=>deliveries.find(row=>row.id===input.value)).filter(Boolean);
    async function refreshDeliveries() {
      if (!labCollector() || !active()) return;
      const generation=++listSequence, workDay=day.value;
      deliveries=[];
      labCards.forEach(([key])=>$("labDeliveries-"+key).replaceChildren());countSelected();
      if(!handoffDate(workDay)){
        nurseMessage.textContent="اختر تاريخ العمل لعرض أحدث التسليمات.";
        return;
      }
      nurseMessage.textContent="جارٍ عرض تسليمات هذا اليوم…";
      try {
        const result=await call("nursingCollectList",{day:workDay,region:region()});
        if (!active() || generation!==listSequence) return;
        deliveries=result.rows.filter(row=>manual.has(row.lab));
        for (const item of deliveries) {
          const label=document.createElement("label");
          const choice=document.createElement("input");
          choice.type="checkbox";
          choice.name="labNursingSource";
          choice.value=item.id;
          const text=document.createElement("span");
          text.textContent=handoffLabName(item.lab)+" · "+item.nurse+" · "+item.name+" · نسخة "+item.revision;
          text.innerHTML='<b>'+esc(item.nurse)+'</b> · '+esc(handoffLabName(item.lab))+'<small>'+esc(item.name)+' · نسخة '+esc(item.revision)+' · '+Math.ceil(item.bytes/1024)+' KB</small>';
          const tag=document.createElement("span");tag.className="n5-badge";tag.textContent="جديد";tag.dataset.saved=item.saved;tag.hidden=!inbox||item.saved<=inbox.cursor;
          const time=document.createElement("time");
          time.textContent=new Intl.DateTimeFormat("ar-EG",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"}).format(new Date(item.saved));
          time.title="وقت استلام الشيت بتوقيت القاهرة";
          label.append(choice,text,time,tag);
          $("labDeliveries-"+item.lab).append(label);
        }
        for(const [key] of labCards)if(!$("labDeliveries-"+key).children.length){
          const quiet=document.createElement("small");quiet.textContent="مفيش تسليمات للمعمل ده في اليوم ده."; $("labDeliveries-"+key).append(quiet);
        }
        countSelected();nurseMessage.textContent=deliveries.length?"حدّد الملفات التي تريد ضمّها إلى التجميع.":"لسه مفيش تسليمات مطابقة لهذا اليوم.";
      } catch(error) {
        if(active() && generation===listSequence)nurseMessage.textContent=error.message;
      }
    }
    $("n5Seen").onclick=()=>checkInbox(true);
    $("n5Days").onclick=e=>{
      const b=e.target.closest("[data-n5day]");if(!b||busy)return;
      day.value=b.dataset.n5day;invalidate();refreshDeliveries();
    };
    function countSelected(){
      const count=selectedDeliveries().length;
      $("n5Select").hidden=!deliveries.length;
      $("n5Select").textContent=count&&count===deliveries.length?"إلغاء تحديد الكل":"تحديد الكل";
      $("n5Chosen").textContent=count?"المحدد "+count+" من "+deliveries.length:"";
      for(const [key] of labCards){
        const items=deliveries.filter(row=>row.lab===key),
          selected=$("labDeliveries-"+key).querySelectorAll("input:checked").length,
          unread=items.filter(item=>!inbox||item.saved>inbox.cursor).length,
          badge=$("labQueueCount-"+key);
        badge.textContent=[unread?unread+" جديد":items.length?items.length+" ملف":"مفيش ملفات",selected?selected+" محدد":""].filter(Boolean).join(" · ");
        badge.classList.toggle("has-new",unread>0);
      }
      preview.disabled=busy||(!count&&[...manual.values()].every(files=>!files.length));
      if(!busy) {
        if(preview.disabled)dropReader();
        else if(!batch)preheatReader();
      }
    }
    $("n5Select").onclick=()=>{
      const all=selectedDeliveries().length===deliveries.length;
      for(const el of nurseList.querySelectorAll("input"))el.checked=!all;
      invalidate();countSelected();
    };
    nurseList.onchange=()=>{invalidate();countSelected()};
    $("labNursingRefresh").onclick=()=>{invalidate();refreshDeliveries();checkInbox();};
    if(labCollector()) call("nursingCollectorState",{region:region()}).then(state=>{
      if(active()&&state.ready){inboxReady=true;inboxLayout();labCards.forEach(([key])=>$("labInbox-"+key).hidden=false);if(inbox?.unread&&!last&&[...manual.values()].every(files=>!files.length))day.value=inbox.latestDay;refreshDeliveries();checkInbox();}
    }).catch(()=>{});
    day.oninput=()=>{invalidate();if(inboxReady)refreshDeliveries();};
    showManual();
    async function filesForMerge(files, labs, chosen, signal) {
      const sources=[], seen=new Set(), combined=[];
      for (const item of chosen) {
        if(!active()||signal.aborted)throw Error("cancelled");
        const packet=await call("nursingCollectFile",{id:item.id,digest:item.digest,day:day.value,region:region()},signal);
        const data=fileFromDelivery(packet,item);
        if (await fileDigest(data.bytes)!==item.digest) throw Error("بصمة ملف التسليم لا تطابق الإيصال.");
        sources.push({id:item.id,digest:item.digest});
        const key=item.lab+"|"+item.digest;
        if (!seen.has(key)) combined.push({file:data.file,lab:item.lab});
        seen.add(key);
      }
      for (let index=0; index<files.length; index++) {
        if(signal.aborted)throw Error("cancelled");
        if (!chosen.length || !seen.has(labs[index]+"|"+await fileDigest(await files[index].arrayBuffer())))
          combined.push({file:files[index],lab:labs[index]});
      }
      return {sources,combined};
    }

    const ticket=$("labTicket27"), reason=$("labReason27"), actions=$("labActions27");
    const labels={upload:"رفع",replaceBatch:"تصحيح",cancelBatch:"إلغاء",restoreBatch:"استرجاع"};
    let inspection=null;
    if(ticket && last)ticket.value=last.id;
    work.oncancel=e=>{if(close.disabled)e.preventDefault();else stopPreparing()};
    function clearAudit(){
      inspection=null;
      if(!ticket)return;
      actions.hidden=true;
      $("labHistory27").replaceChildren();
    }
    function confirmed(receipt,expected,current=true){
      if(!receipt || receipt.source!=="sync excel 2027" || receipt.day!==expected.day || receipt.id!==expected.id ||
         receipt.action!==expected.action || receipt.digest!==expected.hash || receipt.count!==expected.count ||
         (receipt.prior||"")!==(expected.prior||"") || (receipt.target||"")!==(expected.target||""))
        throw Error("تعذر مطابقة الإيصال. تحقّق قبل أي إعادة.");
      lock(false);
      if(ticket)ticket.value=receipt.id;
      clearAudit();
      progress.hidden=false;
      progress.value=100;
      tell("١٠٠٪ · "+(window.OPMPreview?"اكتملت محاكاة الحفظ محليًا":"تأكد حفظ Google")+" · "+labels[receipt.action]+" · "+receipt.count+" صف · "+receipt.source+" · الإيصال "+receipt.id+(current?"":" · إصدار سابق"));
      window.OPMYearReview?.reset();
      window.__labYearFeed?.invalidate();
      clearLabCache27();
      eventsStamp27="";R.updateEvents([],false);labEventsAt=0;
      if(document.body.dataset.activeTab==="dailyLab")comparison(seq,true);else readEvents(true);
    }
    async function check(pending,signal){
      const attempt=pending || batch || (last?.day===day.value ? last:null);
      const state=await call("receipt",{day:attempt?.day||day.value,id:attempt?.id||""},signal);
      if(!active() || signal?.aborted)return;
      if(!state.verified)throw Error("الحفظ غير محسوم. يلزم التحقق من الإيصال قبل الإعادة.");
      if(state.receipt){
        if(!attempt)throw Error("تحقّق من رقم الإيصال.");
        return confirmed(state.receipt,attempt,state.active);
      }
      lock(false);
      if(pending && pending.action!=="upload"){
        tell("لم يتأكد تنفيذ الإجراء. راجع سجل الإيصال قبل أي إعادة.");
        clearAudit();return;
      }
      const stateReceipt=state.existing;
      if(stateReceipt){
        if(ticket)ticket.value=stateReceipt.id;
        tell("سبق حفظ هذا اليوم · "+stateReceipt.id+" · التعديل من إدارة الدفعة بالإيصال فقط.");
        return;
      }
      if(!batch)return tell("لا يوجد إيصال مطابق لهذا اليوم. اختر الملفات للمعاينة.");
      if(day.value>R.cairo())return tell("المعاينة فقط حتى تاريخ العمل.");
      if(!state.ready)return tell("الحفظ مقفل حتى اعتماد الوجهة، أو أثناء تفعيل مصدر الطوارئ.");
      send.disabled=false;
      tell(batch.failed?"لم يظهر إيصال بعد التحقق. يمكنك الإعادة بالإيصال نفسه.":"النسخة الأصلية جاهزة للرفع.");
    }
    verify.onclick=async()=>{
      if(busy)return;
      lock(true);tell("جارٍ التحقق من الإيصال…");
      try{await check(last?.day===day.value && (!batch || last.id===batch.id || last.action!=="upload")?last:null)}
      catch(e){if(active()){lock(false);tell(e.message)}}
    };

    preview.onclick = async () => {
      if (busy || !active()) return;
      const columnMap=pendingMap||{};pendingMap=null;
      invalidate();
      let engine;
      const filePairs=[...manual].flatMap(([lab,files])=>files.map(file=>({file,lab})));
      const files=filePairs.map(x=>x.file), labs=filePairs.map(x=>x.lab), chosen=selectedDeliveries();
      if (!day.value.startsWith("2027-") || (!files.length && !chosen.length) || labs.some((x) => !x))
        return tell("اختر تاريخ عمل في ٢٠٢٧ وحدّد المعمل لكل ملف.");
      const controller=preparingRead=new AbortController();
      const currentRead=()=>active() && !controller.signal.aborted && controller===preparingRead;
      lock(true, true);phase27(1);
      tell("تجهيز النسخة الأصلية…");
      try {
        const api = await loadCollector27();
        if(!currentRead())return;
        engine = inputEngine(api);
        const {combined,sources}=await filesForMerge(files,labs,chosen,controller.signal);
        if(!currentRead())return;
        const input=[];
        for (let i=0;i<combined.length;i++) {
          const item=combined[i];
          tell("تجهيز الملف " + (i + 1) + " من " + combined.length);
          await engine.execute("import", { fileId: i, name: item.file.name, file:item.file });
          if(!currentRead())return;
          input.push({ id: i, name: item.file.name, lab:item.lab });
          progress.setAttribute("aria-label","تجهيز الملفات");
          if(i+1<combined.length){progress.max=combined.length;progress.value=i+1;}else progress.removeAttribute("value");
          tell("تمت قراءة "+(i+1)+" من "+combined.length+" ملفات");
        }
        progress.removeAttribute("value");progress.max=100;progress.setAttribute("aria-label","انتظار التحقق");
        const site = siteSelect?.value || window.OPM_LAB_SHEETS.getOperatingSite();
        if (!site || (admin() && region() !== "all" && (region() === "قويسنا") !== (site === "قويسنا")))
          throw Error("حدّد نطاق العمل قبل تجهيز الملف.");
        const result = await engine.execute("prepare27", { files: input, dateIso: day.value, site, colMap: columnMap });
        if (!active()) return;
        const previewEngine=engine;
        reviewPanel=api.mountReview(review,previewEngine,result,active,map=>{
          if(!active()||busy||preview.disabled)return;
          pendingMap=map;preview.click();
        });
        engine=null; // retained by the scoped engines Set until invalidate/retire
        $("labResults27").hidden=false;
        $("labReviewMenu27").open=true;
        $("labRowsNum27").textContent="("+result.count+")";
        phase27(2);
        if (!result.count || result.diagnostics.some((t) => !t.rows || t.usedSheets < t.sheets))
          throw Error("بعض الأوراق لم تُقرأ. راجع الرؤوس وأعد اختيار الملفات حتى تكتمل النسخة.");
        batch = {action:"upload", original:result.original, sources, day:day.value,
          id:crypto.randomUUID(), count:result.count, hash:result.hash};

        const download = $("labDownload27"), sourceDay = day.value;
        const total = result.borgCount + result.mokhCount;
        $("labPrintMenu27").hidden = !total;

        async function exportCurrent(button, kind) {
          if (!active() || button.disabled || button.hidden || !batch) return;
          const expected = batch, original = kind === "orig27";
          const current = () => active() && batch === expected && !button.hidden;
          button.disabled = true;
          const output = startEngine(api);
          try {
            // Check the live handoff revision before printing, as in the original tool.
            if (!original && expected.sources.length)
              await call("nursingCollectCheck", {nursingSources:expected.sources, day:sourceDay, region:scope});
            if (!current()) return;
            const bytes = await output.execute("export", {kind, dateIso:sourceDay, site, snapshot:result, forceLab:reviewPanel?.forceLab||"auto"});
            if (!current()) return;
            const url = URL.createObjectURL(new Blob([bytes], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
            const link = document.createElement("a");
            link.href = url;
            link.download = (window.OPMPreview ? "OPM-DEMO-" : "OPM-") + sourceDay +
              (original ? "-Original.xlsx" : "-Print-" + kind + ".xlsx");
            document.body.append(link);link.click();link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 5000);
          } catch (error) {
            if (current()) tell(original ? "تعذر تنزيل النسخة المجمعة. لم تتغير حالة الرفع." : error.message);
          } finally {
            finishEngine(output);
            if (current()) button.disabled = false;
          }
        }
        const variants = [["both",total],["borg",result.borgCount],["mokh",result.mokhCount]];
        printed.forEach((print,i) => {
          const [kind,count] = variants[i];
          print.hidden = !count;
          print.onclick = () => exportCurrent(print, kind);
        });
        download.hidden = false;
        download.disabled = false;
        download.onclick = () => exportCurrent(download, "orig27");
        tell("جارٍ التحقق من جاهزية الوجهة والإيصال…");
        await check(null,controller.signal);
      } catch (e) {
        if (!currentRead()) return;
        lock(false);
        tell(e.message || "تعذّرت معاينة الملف.");
      } finally {
        if(engine && currentRead())phase27(0);
        if(controller===preparingRead)preparingRead=null;
        finishEngine(engine);
      }
    };
    async function submit(action="upload",prior="",target=null){
      if(!active()||busy)return;
      const data=action==="upload"||action==="replaceBatch";
      if(data && !batch)return tell("اختر الملفات واعرض النسخة المجمّعة أولًا.");
      const descriptor=action==="upload"?batch:inspection?.current;
      if(!descriptor || (action==="replaceBatch" && batch.day!==descriptor.day))return tell("يلزم تاريخ العمل نفسه والإيصال الساري.");
      const why=prior?reason.value.trim():"";
      if(prior && (why.length<3 || !window.confirm(labels[action]+" دفعة "+descriptor.day+" المرتبطة بالإيصال "+prior+"؟")))
        return tell("لم يتم إجراء تغيير. تأكّد من السبب والإيصال.");
      const id=prior?crypto.randomUUID():batch.id;
      const attempt={id,action,day:descriptor.day,prior,target:target?.id||"",hash:data?batch.hash:target?.digest||"",count:data?batch.count:target?.count||0};
      last=attempt;
      $("labReceiptMenu27").hidden=false;
      try{if(!window.OPMPreview)sessionStorage.setItem(storageKey,JSON.stringify(last))}catch{}
      lock(true);
      tell("جارٍ إرسال "+(data?attempt.count+" صفًا":"الإجراء")+" وانتظار تأكيد الحفظ…");
      try{
        // Materialize the original, never a print projection, only for this upload.
        const expected=batch;
        const rows=data ? JSON.parse(await expected.original.text()) : null;
        if(!active() || batch!==expected)return;
        const result=await call(action,{id,day:attempt.day,prior,target:attempt.target,reason:why,region:scope,
          ...(data?{rows,variant:"original",nursingSources:expected.sources}:{})});
        if(!active())return;
        if(result.replay && result.receipt?.id!==id)throw Error("سبق رفع النسخة.");
        confirmed(result.receipt,attempt,result.active);
      }catch(e){
        if(!active())return;
        if(batch)batch.failed=true;
        tell("جارٍ التحقق من الإيصال قبل أي إعادة…");
        try{
          await check(attempt);
          if(active() && progress.value!==100 && e.message)tell(e.message+" · "+status.textContent);
        }catch(err){
          if(!active())return;
          lock(false);clearAudit();
          tell("تعذر تأكيد الحفظ. تحقّق من الإيصال "+id+" قبل الإعادة. "+err.message);
        }
      }
    }
    send.onclick=()=>submit();
    if(ticket){
      ticket.oninput=clearAudit;
      $("labInspect27").onclick=async()=>{
        if(busy)return;
        clearAudit();lock(true);
        try{
          const res=await call("batchHistory",{id:ticket.value.trim()});
          if(!active())return;
          inspection=res;
          const head=res.current;
          ticket.value=head.id;
          const options=res.history.filter(h=>h.count && h.digest!==head.digest);
          $("labPrior27").replaceChildren(...options.reverse().map(h=>new Option(h.id,h.id)));
          $("labHistory27").innerHTML=table(["الإجراء","الإيصال","يوم العمل","الحساب","المنفذ","الصفوف","السبب","وقت القاهرة"],
            res.history.map(h=>[labels[h.action]+(h.id===head.id?" · الحالي":""),h.id,h.day,h.owner,h.actor,h.count,h.reason||"—",new Date(h.stamp).toLocaleString("ar-EG",{timeZone:"Africa/Cairo"})]));
          actions.hidden=!res.ready;
          $("labCancel27").hidden=!head.count;
          $("labRestore27").hidden=$("labPrior27").parentElement.hidden=!options.length;
          tell(res.ready?"راجع سجل الدفعة واكتب سبب الإجراء.":"العرض فقط. الكتابة مقفلة.");
        }catch(e){if(active())tell(e.message)}
        finally{if(active())lock(false)}
      };
      $("labReplace27").onclick=()=>submit("replaceBatch",inspection.current.id);
      $("labCancel27").onclick=()=>submit("cancelBatch",inspection.current.id);
      $("labRestore27").onclick=()=>submit("restoreBatch",inspection.current.id,inspection.history.find(h=>h.id===$("labPrior27").value));
    }
  }

  // Initialize once, after the authenticated shell paints and its region is
  // known. DOM class changes during login are not additional logins.
  const context27 = () => JSON.stringify([region(), window.__regionBasis, window.__banhaQalyoubSubFilter]);
  let lastContext27 = "";
  function session() {
    const id = auth() || "", key = JSON.stringify([id, window.__opmAuthUser?.(), role()]);
    if (lastSession === key) return;
    lastSession = key;
    clearLabCache27();
    window.clearChronicSnapshots27?.();
    window.clearAnnualSnapshots27?.();
    lastContext27 = id ? context27() : "";
    tick++;
    clearInterval(noticeTimer);noticeRequest++;inbox=null;$("n5Nav")?.remove();
    nursingPage();
    yearChoice = {};
    chronicYears = [2027, 2026];
    chronicRevision++;
    retireCollector?.();
    labSeq++;
    stopComparison(true);
    pendingEvents?.controller.abort();
    pendingEvents=null;
    eventRead++;
    labEventsAt = 0;
    eventsStamp27="";R.updateEvents([], false);
    orderReadNotice27("");
    closeService();
    $("opmOccupationalNav").hidden = !id || role() === "qc";
    if (!id) {
      ["lab27", "chYear27"].forEach((k) => $(k).replaceChildren());
      window.resetAnnual27?.();
      window.resetChronic27?.();
      return;
    }
    if(nursing()){
      ["lab27","chYear27"].forEach(k=>$(k)?.replaceChildren());
      window.resetAnnual27?.();window.resetChronic27?.();
      return;
    }
    $("chYear27").innerHTML = yearHTML("chronic");
    $("chronicPanel").classList.toggle("blank27", blank("chronic"));
    labPage();
    readEvents();
  }
  document.addEventListener("elAuthStateChanged", session);
  function scopeChanged27(){
    if (!auth() || nursing() || lastSession!==JSON.stringify([auth(), window.__opmAuthUser?.(), role()])) return;
    const next=context27();
    if(next===lastContext27)return;
    lastContext27=next;
    clearLabCache27();
    window.OPMYearReview?.reset();
    tick++;
    pendingEvents?.controller.abort();
    pendingEvents=null;
    eventRead++;
    eventsStamp27="";R.updateEvents([], false);
    labEventsAt = 0;
    labPage();
    readEvents();
    // Switching region invalidates the pending initial read. Request the new
    // scope only if the chronic panel still needs its first usable snapshot.
    window.clearChronicSnapshots27?.();
    window.clearAnnualSnapshots27?.();
    window.resetAnnual27?.();
    if (document.body.dataset.checkupsOpen === "1") window.openCheckupOperations?.();
    chronicRevision++;
    if ($("chYear27")) $("chYear27").innerHTML = yearHTML("chronic");
    window.resetChronic27?.();
    if (document.body.dataset.activeInitiative === "chronic")
      window.updateChronicOnly?.()?.catch?.(error => window.uiToast?.(error.message));
    if (document.body.dataset.occupational) showService();
  }
  document.addEventListener("dashboardRegionChanged",scopeChanged27);
  // Some early/empty-source router paths update region without emitting the
  // event. Observe the same authorized router result; never grant a region.
  function installLabScopeGuard27(){
    const route=window.setDashboardRegion;
    if(typeof route!=="function"||route.__opmLabScopeGuard27)return;
    const wrapped=function(...args){const value=route.apply(this,args);scopeChanged27();return value;};
    wrapped.__opmLabScopeGuard27=true;
    window.setDashboardRegion=wrapped;
  }
  installLabScopeGuard27();
  document.addEventListener("opmPrimaryReady27",installLabScopeGuard27);
  document.addEventListener("click",ev=>{
    if(ev.target.closest?.("[data-region], [data-town], [data-subregion]"))queueMicrotask(scopeChanged27);
  },true);
  let dailyModule;
  function loadRegionalDaily() {
    if (!auth() || nursing() || document.body.dataset.activeTab !== "regionalDaily" || dailyModule) return;
    const path = $("opmDailyScript27")?.dataset.src, stylePath = $("opmDailyStyle27")?.dataset.src;
    if (!path || !stylePath) return;
    const asset = document.createElement("script");
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = stylePath;
    const panel = $("dailyRegionalOperationsPanel");
    const status = document.createElement("p");
    status.className = "o27-note";
    status.setAttribute("role", "status");
    status.textContent = "جارٍ تجهيز أدوات المتابعة الإقليمية…";
    panel?.prepend(status);
    dailyModule = asset;
    asset.src = path;
    let received = 0;
    const ready = () => { if (++received === 2) status.remove(); };
    css.onload = asset.onload = ready;
    const failed = () => {
      dailyModule = null;
      asset.remove();
      css.remove();
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "إعادة تحميل أدوات المتابعة";
      retry.onclick = () => { status.remove(); loadRegionalDaily(); };
      status.replaceChildren(retry);
    };
    asset.onerror = css.onerror = failed;
    document.head.append(css, asset);
  }
  document.addEventListener("dashboardTabChanged", loadRegionalDaily);
  document.addEventListener("opmPrimaryReady27", loadRegionalDaily);
  document.addEventListener("dashboardTabChanged", () => {
    if (!auth() || nursing()) return;
    if(document.body.dataset.activeTab==="dailyLab")comparison(labSeq);
    else stopComparison()
    if (document.body.dataset.activeTab === "tests") readEvents();
  });
  function clock() {
    session();
    if (!auth()) return;
    scopeChanged27();
    if (nursing()) {
      refreshNursingDay?.();
      return;
    }
    const next = R.cairo();
    if (next !== today) {
      if(next.slice(0,4)!==today.slice(0,4))delete yearChoice.lab;
      today = next;
      clearLabCache27();
      window.OPMYearReview?.reset();
      redrawYear("annual");
      redrawYear("chronic");
      labPage();
      readEvents(true);
    } else if (["overview","tests","regionalDaily"].includes(document.body.dataset.activeTab)) readEvents();
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) clock();
  });
  window.addEventListener("pageshow", clock);
  setInterval(clock, 15000);
  session();
  if (!window.OPM_GATEWAY_URL) {
    const form = $("el-auth-form"),
      hint = document.createElement("p");
    hint.textContent = "يلزم إعداد رابط البوابة قبل تسجيل الدخول.";
    hint.className = "o27-note";
    hint.setAttribute("role", "status");
    if (form) {
      form.prepend(hint);
      form.querySelectorAll("input,button").forEach((control) => (control.disabled = true));
    }
  }
})();
