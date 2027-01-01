/* OPM startup. Components execute in their original order. */

/* opm-js-bundle-06-v71.js */
try {
  /* opm-v52-block-037-603a941b2739.js */
  !(function () {
    function e(e) {
      return String(e ?? "").replace(
        /[&<>"']/g,
        (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e],
      );
    }
    Object.entries({
      survey: ["1) العمالة والاستبيانات", "📊 إحصائيات نتائج الاستبيانات", "الإجمالي العام", "الأداء حسب موقع العمل"],
      tests: ["FIT", "PSA"],
      clinical: ["متابعة الفحوصات"],
      dailyLab: ["موقف المعمل اليومي"],
      details: ["لوحة المتابعة التفاعلية للحالات", "الحالات والأسماء"],
    }).forEach(([e, t]) =>
      t.forEach((t) => {
        const n = (function (e) {
          return [...document.querySelectorAll("main.wrap .panel h2")].find((t) => t.textContent.trim() === e)?.closest(".panel");
        })(t);
        n && (n.classList.add("tab-pane"), (n.dataset.dashboardPane = e));
      }),
    );
    let n = "",
      o = 1;
    function a(e) {
      return String(e?.date || "").slice(0, 10);
    }
    function s(e) {
      const t = $("surveyProdDate")?.value || "",
        n = $("surveyProdEmpStatus")?.value || "",
        o = DATA.filter((e) => done(e) && (!n || String(e.empStatus || "") === n));
      return "day" === e
        ? t
          ? o.filter((e) => a(e) === t)
          : []
        : "month" === e
          ? t
            ? o.filter((e) => a(e).slice(0, 7) === t.slice(0, 7))
            : []
          : o;
    }
    function i() {
      const t = $("surveyProdPeople"),
        r = $("surveyProdPeopleMeta"),
        l = $("surveyProdPeopleTitle"),
        d = $("surveyProdClearPeople");
      if (!t) return;
      if (((t.closest(".survey-people-box").hidden = !n), !n))
        return (
          (o = 1),
          (t.innerHTML = ""),
          (r.textContent = "اضغط على أي رقم بالأعلى لعرض الأشخاص."),
          void (d.style.display = "none")
        );
      const c = s(n),
        v = window.__orgFilters.apply("survey-production", c),
        u = $("surveyProdDate")?.value || "",
        p = $("surveyProdEmpStatus")?.value || "",
        w = "day" === n ? "اليوم/التاريخ المحدد" : "month" === n ? "الشهر" : "الإجمالي منذ البداية",
        y = Math.max(1, Math.ceil(v.length / 80));
      o = Math.min(Math.max(1, o), y);
      const g = 80 * (o - 1),
        m = v.slice(g, g + 80);
      ((l.textContent = "الأشخاص — " + w),
        (r.textContent = `${v.length.toLocaleString("en-US")} شخص${p ? " • " + p : ""}${u ? " • " + u : ""}`),
        (d.style.display = "inline-block"),
        (t.innerHTML = `<table><thead><tr><th>الاسم</th><th>رقم التليفون</th><th>نشاط</th><th>SAP</th><th>الرقم القومي</th><th>مكان العمل</th><th>موقف التشغيل</th><th>التاريخ</th><th>الوظيفة</th><th>الحالة</th></tr></thead><tbody>${m.map((t) => `<tr><td>${e(t.name || "—")}</td><td>${e(t.phone || "—")}</td><td>${e(__activityOf(t) || "—")}</td><td>${e(t.sap || "—")}</td><td>${e(t.nid || "—")}</td><td>${e(t.workplace || "—")}</td><td>${e(t.empStatus || "—")}</td><td>${e(a(t) || "—")}</td><td>${e(t.jobAr || t.job || "—")}</td><td>${e(t.status || "—")}</td></tr>`).join("")}</tbody></table>${y > 1 ? `<div class="survey-fast-pager"><button ${1 === o ? "disabled" : ""} onclick="window.surveyProdPage(-1)">السابق</button><span>صفحة ${o} من ${y}</span><button ${o === y ? "disabled" : ""} onclick="window.surveyProdPage(1)">التالي</button></div>` : ""}`));
      const h = t.querySelector("table");
      h &&
        ((h.__exportRows = v),
        window.__orgFilters.bind(
          "survey-production",
          h,
          () => s(n),
          () => {
            ((o = 1), i());
          },
        ));
    }
    function r(e, t, n) {
      let o = 0,
        s = 0;
      for (const i of e) {
        const e = a(i);
        (t && e === t && o++, n && e.slice(0, 7) === n && s++);
      }
      return { day: o, month: s, total: e.length };
    }
    function l() {
      const e = Object.fromEntries(
        new Intl.DateTimeFormat("en", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" })
          .formatToParts(new Date())
          .map((e) => [e.type, e.value]),
      );
      return e.year + "-" + e.month + "-" + e.day;
    }
    let surveySelectInputs;
    function syncSurveyStatusOptions() {
      const select = $("surveyProdEmpStatus");
      if (!select) return;
      const regional = (window.__dashboardRegion || "all") !== "all";
      const label = select.closest("label");
      if (label) label.style.display = regional ? "none" : "";
      select.disabled = regional;
      if (regional) {
        select.value = "";
        return;
      }
      const signature = [DATA, window.__dataRevision || 0, window.__opmScopedRevision || 0, window.__opmReferenceRevision || 0];
      if (surveySelectInputs?.every((value, index) => value === signature[index])) return;
      surveySelectInputs = signature;
      const previous = select.value;
      const options = [...new Set(DATA.map((row) => String(row.empStatus || "").trim()).filter(Boolean))].sort((first, second) =>
        first.localeCompare(second, "ar"),
      );
      select.replaceChildren(new Option("الكل", ""), ...options.map((value) => new Option(value, value)));
      if (options.includes(previous)) select.value = previous;
    }
    function d() {
      const e = $("surveyProdKpis");
      if (!e || "undefined" == typeof DATA) return;
      if (
        "survey" !== document.body?.dataset.activeTab ||
        "1" === document.body.dataset.checkupsOpen ||
        "chronic" === document.body.dataset.activeInitiative ||
        document.hidden
      )
        return;
      v();
      if (window.__OPM_SURVEY_TREE_V2__) {
        window.__OPM_SURVEY_TREE_V2__.refresh();
        return;
      }
      if (window.__opmSurveyUsesDetailedView?.()) return;
      syncSurveyStatusOptions();
      const t = $("surveyProdDate");
      if (t && !t.value) {
        let latest = "";
        for (const row of DATA) {
          const day = a(row);
          if (day > latest) latest = day;
        }
        t.value = latest || l();
      }
      const o = $("surveyProdDate")?.value || "",
        s = $("surveyProdEmpStatus")?.value || "",
        u = o.slice(0, 7),
        p = r(
          DATA.filter((e) => done(e) && (!s || String(e.empStatus || "") === s)),
          o,
          u,
        ),
        w = DATA.filter((e) => !s || String(e.empStatus || "") === s),
        y = w.length ? (p.total / w.length) * 100 : 0;
      let g = `<section class="sv147-pulse" aria-label="التغطية الإجمالية للاستبيانات"><div><span class="sv147-kicker">نبض الاستبيانات</span><h3>${w.length ? "تغطية الاستبيانات في النطاق الحالي" : "تبدأ الصورة مع وصول البيانات"}</h3><p>${w.length ? `${p.total.toLocaleString("en-US")} منفّذ من ${w.length.toLocaleString("en-US")} موظف في النطاق الحالي` : "بانتظار بيانات النطاق الحالي"}</p></div><div class="sv147-progress"><strong>${w.length ? y.toFixed(1) + "%" : "—"}</strong><span>التغطية الإجمالية</span><i aria-hidden="true"><em style="width:${Math.min(100, y)}%"></em></i></div></section>`;
      const m = o
        ? new Date(o + "T12:00:00Z").toLocaleDateString("ar-EG", { day: "numeric", month: "long", timeZone: "Africa/Cairo" })
        : "التاريخ المحدد";
      g += [
        ["التاريخ المحدد", p.day, "day", m],
        ["الشهر المحدد", p.month, "month", o.slice(0, 7)],
        ["الإجمالي منذ البداية", p.total, "total", "في النطاق الحالي"],
      ]
        .map(
          ([e, t, o, a], s) =>
            `<button type="button" class="survey-prod-kpi sv147-kpi${n === o ? " active" : ""}" aria-pressed="${n === o}" data-survey-prod-mode="${o}"><span class="sv147-kpi-head"><span>${e}</span><small>${["يومي", "شهري", "تراكمي"][s]}</small></span><div class="num">${t.toLocaleString("en-US")}</div><div class="label">${a}</div><div class="hint">عرض الأشخاص <span aria-hidden="true">←</span></div></button>`,
        )
        .join("");
      const h = [],
        b = new Date(o + "T12:00:00Z");
      let f = "";
      if (Number.isFinite(+b)) {
        const e = new Map();
        for (const t of DATA.filter((e) => done(e) && (!s || String(e.empStatus || "") === s))) {
          const n = a(t);
          e.set(n, (e.get(n) || 0) + 1);
        }
        for (const [t, n] of [...e]
          .filter(([e, t]) => /^\d{4}-\d{2}-\d{2}$/.test(e) && e <= o && t > 0)
          .sort((e, t) => t[0].localeCompare(e[0]))
          .slice(0, 7))
          h.push({ date: t, count: n });
        Math.max(1, ...h.map((e) => e.count));
        const t = h.reduce((e, t) => e + t.count, 0);
        if (((f = window.__opmSurveyTrend(h, o, n)), h.length)) {
          const e = h.reduce((e, t) => (t.count > e.count ? t : e));
          f += `<div class="sv147-trend-note"><span>متوسط يوم التنفيذ <b>${(t / h.length).toLocaleString("en-US", { maximumFractionDigits: 1 })}</b></span><span>أعلى تنفيذ <b>${e.count.toLocaleString("en-US")}</b><small dir="ltr">${e.date.slice(8)}/${e.date.slice(5, 7)}</small></span></div>`;
        }
      }
      let S = "";
      if ("all" === (window.__dashboardRegion || "all")) {
        const e = (
          Array.isArray(window.__ALL_DATA_MASTER) && window.__ALL_DATA_MASTER.length ? window.__ALL_DATA_MASTER : DATA
        ).filter((e) => done(e) && (!s || String(e.empStatus || "") === s));
        S = `<section class="sv147-regions" aria-label="إنتاج المناطق"><header><b>إنتاج المناطق</b><small>نفس التاريخ وموقف التشغيل</small></header><div class="sv147-region-labels"><span>المنطقة</span><span>اليوم</span><span>الشهر</span><span>الإجمالي</span></div>${[
          ["قويسنا", "قويسنا"],
          ["بنها_قليوب", "بنها + قليوب"],
          ["other", "باقي المواقع"],
        ]
          .map(([t, n]) => {
            const a = r(
              e.filter((e) => window.__regionOf(e) === t),
              o,
              u,
            );
            return `<div class="sv147-region"><strong>${n}</strong><b>${a.day.toLocaleString("en-US")}</b><b>${a.month.toLocaleString("en-US")}</b><b>${a.total.toLocaleString("en-US")}</b></div>`;
          })
          .join("")}<p>أعداد الاستبيانات المنفّذة بكل منطقة.</p></section>`;
      }
      ((g += `<div class="sv147-analysis${S ? "" : " single"}"><div class="sv147-trend">${f}</div>${S}</div>`),
        (e.innerHTML = g),
        e.querySelectorAll("[data-survey-prod-mode]").forEach(
          (e) =>
            (e.onclick = () => {
              ((n = e.dataset.surveyProdMode), d());
            }),
        ),
        e.querySelectorAll("[data-survey-day]").forEach(
          (e) =>
            (e.onclick = () => {
              (($("surveyProdDate").value = e.dataset.surveyDay), c(e.dataset.surveyDay));
            }),
        ),
        i());
    }
    function c(e) {
      (($("surveyProdDate").value = e), (n = "day"), (o = 1), d());
    }
    function v() {
      const e = $("surveyProdDate"),
        t = $("surveyProdEmpStatus"),
        a = $("surveyProdToday"),
        s = $("surveyProdClearPeople");
      if (!e || e.dataset.surveyBound) return;
      e.dataset.surveyBound = "1";
      e.oninput = e.onchange = () => {
        if (e.validity.valid) { o = 1; d(); }
      };
      if (t) t.onchange = () => { n = ""; o = 1; d(); };
      if (a) a.onclick = () => { e.value = l(); n = "day"; o = 1; d(); };
      if (s) s.onclick = () => { n = ""; o = 1; i(); d(); };
    }
    ((window.renderSurveyProduction = d),
      (window.bindSurveyProduction = v),
      (window.clearSurveyProdPeople = function () {
        ((n = ""), (o = 1), i());
      }),
      (window.surveyProdPage = function (e) {
        ((o = Math.max(1, o + Number(e || 0))), i());
      }));
    window.setSurveyTotalMode =
      window.toggleSurveyTotalsBarsMenu =
      window.surveyTotalsPage =
      window.renderSurveyTotals =
        function () {};
    // One visible overview owns one incremental job. Both panels are committed
    // together. A changed revision, date, filter or account invalidates all work.
    let lastOverview = null, pendingOverview = null;
    const overviewActive = () => document.body?.dataset.activeTab === "overview" &&
      document.body?.dataset.activeInitiative !== "chronic" && document.body?.dataset.checkupsOpen !== "1" &&
      !!window.opmClinicalScope27?.();
    function overviewKey(t,n) {
      return [DATA, DATA.length, DATA[0], DATA[DATA.length-1], window.__ALL_DATA_RAW,
        window.__ALL_DATA_MASTER, window.__REFERENCE_WORKFORCE__, window.__opmScopedRevision || 0,
        window.__dataRevision || 0, window.__opmReferenceRevision || 0, window.__analysisSemantic,
        window.OPM27Rules?.revision, window.__labYearFeed?.analysisRevision?.(),
        [...(window.__V50_TEST__?.state?.grades || [])].sort().join(","),
        window.__opmReopenUnloggedLab ? 1 : 0, window.__opmAuthSid?.(), window.__dashboardRegion,
        window.__banhaQalyoubSubFilter, window.__regionBasis, window.__opmDate?.today?.(),
        window.__opmGoogleAttendanceSource?.()?.events, window.__opmLabCommitted?.key?.(), t, n];
    }
    const sameOverview = (a,b) => !!b && a.every((v,i)=>v===b[i]);
    const yieldOverview = () => globalThis.scheduler?.yield?.() || new Promise(resolve=>setTimeout(resolve,0));
    function setOverviewBusy(e,t,n,busy) {
      if (busy) e.setAttribute("aria-busy","true");
      else e.removeAttribute("aria-busy");
      t.inert=n.inert=busy;
    }
    let warmGroups27=0, overviewFrame27=0;
    async function paintOverview(job) {
      const {e,t,n,key} = job;
      const current = () => pendingOverview===job && overviewActive() && sameOverview(key,overviewKey(t,n));
      try {
        if(!current()) return;
        // A partially advanced generator invalidates the previous DOM.
        lastOverview=null;
        const steps=overviewSteps(e,t,n);
        let start=performance.now();
        while(!steps.next().done) {
          if (performance.now()-start<7) continue;
          await yieldOverview();
          if (!current()) return;
          start=performance.now();
        }
        lastOverview=key;
        setOverviewBusy(e,t,n,false);
        if(DATA.length>1500 && window.requestIdleCallback && window.__V50_TEST__?.prepareGroups){
          if(warmGroups27)cancelIdleCallback(warmGroups27);
          warmGroups27=requestIdleCallback(()=>{
            warmGroups27=0;
            const needed=()=>lastOverview===key && !document.hidden && overviewActive() && sameOverview(key,overviewKey(t,n));
            if(needed()) window.__V50_TEST__.prepareGroups(needed).catch(()=>{});
          });
        }
      } catch (error) {
        if (pendingOverview===job) {
          lastOverview=null;
          t.textContent="تعذّر تجهيز الملخص. أعد فتح الصفحة للمحاولة.";
          n.replaceChildren();
          setOverviewBusy(e,t,n,false);
          console.error("Overview calculation", error?.name);
        }
      } finally {
        if(pendingOverview===job) {
          pendingOverview=null;
          if(overviewActive() && (!sameOverview(key,overviewKey(t,n)) || job.retry))
            window.__opmRenderOverview();
        }
      }
    }
    window.__opmRenderOverview=function () {
      if(typeof DATA==="undefined" || !overviewActive())return;
      const e=document.getElementById("overviewPanel"), t=e?.querySelector(".simple-main"), n=e?.querySelector(".overview-analysis");
      if(!t||!n)return;
      const key=overviewKey(t,n);
      if(sameOverview(key,lastOverview) && t.querySelector("#overviewGrid")){
        pendingOverview=null;
        if(e.hasAttribute("aria-busy"))setOverviewBusy(e,t,n,false);
        return;
      }
      if(sameOverview(key,pendingOverview?.key))return;
      const job=pendingOverview={e,t,n,key};
      setOverviewBusy(e,t,n,true);
      if(!overviewFrame27)overviewFrame27=requestAnimationFrame(()=>{
        overviewFrame27=0;
        if(pendingOverview)void paintOverview(pendingOverview);
      });
    };
    document.addEventListener("elAuthStateChanged",event=>{
      if(event.detail?.locked) {
        if(overviewFrame27)cancelAnimationFrame(overviewFrame27);
        if(warmGroups27)cancelIdleCallback(warmGroups27);
        overviewFrame27=warmGroups27=0;
        lastOverview=pendingOverview=null;
        const panel=document.getElementById("overviewPanel");
        if(panel){
          panel.removeAttribute("aria-busy");
          panel.querySelectorAll(".simple-main,.overview-analysis").forEach(item=>{item.replaceChildren();item.inert=false;});
        }
      } else if(event.detail?.role!=="qc")window.__opmRenderOverview();
    });
    function* overviewSteps(e,t,n) {
      const a = (e) => Number(e || 0).toLocaleString("en-US"), s = DATA,
        l = {surveyOpen:0,deferred:0,deferredLabs:0},
        d = ["FIT","PSA"].map(type=>({type,total:0,done:0,requiredRows:[],resultRows:[],pendingRows:[]}));
      const grades=window.__V50_TEST__?.state?.grades, totals={
        tgtTests:0,tgtFit:0,tgtPsa:0,inProgTests:0,exclTests:0,review:0,reportedOnly:0,
        tgtPeople:0,exclPeople:0,inProgPeople:0};
      let requiredCount=0,resultCount=0,waitingCount=0;
      let r=0, examined=0;
      for(const person of s) {
        if(done(person))r++;
        else {
          if(isSurveyOpen(person))l.surveyOpen++;
          if(isDeferredLabs(person))l.deferredLabs++;
          else if(isDeferred(person))l.deferred++;
        }
        let required=false,result=false,waiting=false,excluded=false,processing=false,pending=false;
        const api=window.__opmTargetV44, owner=api?.owner(person);
        for(const block of d) {
          const type=block.type;
          for(const order of api?.orders(person,type,owner)||[]){
            const row=order.row;
            required=true;block.total++;
            const recorded=!!order.resultDate || window.__analysisSemantic?.resultBy(type,row);
            if(recorded){result=true;block.done++;}
            else waiting=true;
            const blocked=OPM27Rules.blocked(row,grades,row.org||row.org_depth||"غير محدد") ||
              order.closed&&order.code!=="order_registered";
            if(blocked){
              if(!recorded){totals.exclTests++;excluded=true;}
            }else if(order.code==="order_registered"){
              if(!recorded){totals.inProgTests++;processing=true;}
            }else{
              pending=true;totals.tgtTests++;
              if(recorded)totals.reportedOnly++;
              if(type==="FIT")totals.tgtFit++;else totals.tgtPsa++;
              if(order.code==="order_review" || order.code==="identity_review")totals.review++;
            }
          }
        }
        if(required)requiredCount++;
        if(result)resultCount++;
        if(waiting)waitingCount++;
        if(excluded)totals.exclPeople++;
        if(processing)totals.inProgPeople++;
        if(pending)totals.tgtPeople++;
        if(++examined%128===0)yield;
      }
      const
        c = d.reduce((e, t) => e + t.total, 0),
        v = d.reduce((e, t) => e + t.done, 0),
        u = (e, t, n, o) =>
          `<${o ? 'button type="button"' : 'div role="img"'} class="v112-overview-gauge" ${o} aria-label="${n}: ${t}%"><span class="simple-progress-big" id="${e}" style="--ex-progress:${3.6 * t}deg">${t}%</span><span>${n}</span></${o ? "button" : "div"}>`,
        w = (e, t, n, o = "") =>
          `<button type="button" class="v112-overview-row ${o}" data-overview-survey="${e}"><span>${t}</span><b>${a(n)}</b></button>`,
        y = e.querySelector(".simple-main"),
        g = e.querySelector(".overview-analysis"),
        h = requiredCount, b = resultCount, f = waitingCount;
      const $ = d[0], S = d[1], A = Math.max(0, c-v), T=c?Math.round(v/c*100):0, _=totals;
      const _dTot = Math.max(1, c),
        _R = 46,
        _C = 2 * Math.PI * _R,
        _segs = [
          { k: "ظهرت النتيجة", v: v, col: "#2dd4bf" },
          { k: "قيد التنفيذ بالمعمل", v: _.inProgTests, col: "#f59e0b" },
          { k: "المتبقي للتسجيل دون نتيجة", v: _.tgtTests - _.reportedOnly, col: "#38bdf8" },
          { k: "مستبعد (قيادات/وزارة/رافض)", v: _.exclTests, col: "#64748b" },
        ].filter((x) => x.v > 0);
      let _acc = 0;
      const _arcs = _segs
        .map((x) => {
          const len = (x.v / _dTot) * _C,
            gap = _segs.length > 1 ? 2.2 : 0,
            draw = Math.max(0, len - gap),
            off = -_acc,
            p = Math.round((x.v / _dTot) * 100);
          _acc += len;
          return `<circle class="ov-seg" cx="60" cy="60" r="${_R}" fill="none" stroke="${x.col}" stroke-width="11" stroke-dasharray="${draw.toFixed(1)} ${_C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"><title>${x.k}: ${a(x.v)} تحليل (${p}%)</title></circle>`;
        })
        .join("");
      if (
        ((y.innerHTML = `<div class="v112-overview-head"><b>استبيانات العاملين</b><span>موقف الاستبيانات ضمن النطاق الحالي</span></div><div class="v112-overview-body">${u("overviewProgressText", s.length ? Math.round((r / s.length) * 100) : 0, "إنجاز الاستبيانات", 'data-overview-survey="surveyDone"')}<div class="simple-stats" id="overviewGrid">${w("all", "إجمالي العمالة", s.length)}${w("surveyDone", "تم الاستبيان", r, "good")}${w("surveyPending", "متبقي", s.length-r, "warn")}</div></div><section class="v112-overview-breakdown" aria-label="تفاصيل المتبقي من الاستبيانات"><strong>تفاصيل المتبقي</strong><div>${[
          ["surveyOpen", "الخدمة مفتوحة"],
          ["deferred", "مؤجل"],
          ["deferredLabs", "مؤجل وله تحاليل"],
        ]
          .map(([e, t]) => `<button type="button" data-overview-survey="${e}"><span>${t}</span><b>${a(l[e])}</b></button>`)
          .join("")}</div></section>`),
        !document.getElementById("opm-ovsym2-css"))
      ) {
        const e = document.createElement("style");
        ((e.id = "opm-ovsym2-css"),
          (e.textContent =
            '\n#overviewPanel .simple-main,#overviewPanel .overview-analysis{display:flex!important;flex-direction:column!important;height:100%!important}\n#overviewPanel .v112-overview-head{min-height:46px!important;box-sizing:border-box!important}\n#overviewPanel .v112-overview-body{flex:1 1 auto!important;align-items:center!important;min-height:178px!important}\n#overviewPanel .v112-overview-row{min-height:52px!important;height:52px!important;padding:6px 14px!important;box-sizing:border-box!important}\n#overviewPanel .v112-overview-row>span{display:flex!important;flex-direction:column!important;gap:2px!important;line-height:1.25!important}\n#overviewPanel .v112-overview-breakdown,#overviewPanel .ov-lab-bd{margin-top:auto!important;border-top:1px solid var(--border,rgba(148,163,184,.18))!important;padding-top:12px!important;min-height:92px!important;box-sizing:border-box!important}\n.ov-row-sub{font-size:10.5px!important;font-weight:600!important;color:#64748b!important;margin:0!important;white-space:nowrap!important}\nhtml[data-theme="dark"] .ov-row-sub{color:#94a3b8!important}\n.ov-svg-ring{position:relative;width:110px;height:110px;display:grid;place-items:center;flex-shrink:0}\n.ov-svg-ring svg{width:110px;height:110px;transform:rotate(-90deg);display:block;overflow:visible}\n.ov-svg-ring circle.ov-seg{transition:stroke-width .18s ease,opacity .18s ease;cursor:pointer}\n.ov-svg-ring circle.ov-seg:hover{stroke-width:13}\n.ov-svg-ring b{position:absolute;font-size:26px;font-weight:800;color:var(--ink,#0f172a);font-variant-numeric:tabular-nums;line-height:1;pointer-events:none}\nhtml[data-theme="dark"] .ov-svg-ring b{color:#f8fafc}\n.ov-sym2-head{display:flex!important;align-items:baseline!important;justify-content:space-between!important;gap:8px;margin-bottom:9px!important}\n.ov-sym2-head b{font-size:12px!important;font-weight:800!important;color:var(--ink-2,#334155)!important;background:none!important;padding:0!important;margin:0!important}\n.ov-sym2-head span{font-size:11px!important;font-weight:600!important;color:#64748b!important;background:none!important;padding:0!important}\nhtml[data-theme="dark"] .ov-sym2-head b{color:#e2e8f0!important}\nhtml[data-theme="dark"] .ov-sym2-head span{color:#94a3b8!important}\n.ov-sym2-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;align-items:stretch!important;gap:8px!important}\n.ov-lab-bd .ov-sym2-pill{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:center!important;gap:3px!important;min-height:54px!important;padding:8px 10px!important;border-radius:10px!important;border:1px solid var(--border,rgba(15,23,42,.1))!important;background:var(--surface-2,rgba(248,250,252,.85))!important;color:inherit!important;font-family:inherit!important;cursor:pointer!important;text-align:right!important;min-width:0!important;overflow:hidden!important;box-sizing:border-box!important;transition:border-color .14s,background .14s}\nhtml[data-theme="dark"] .ov-lab-bd .ov-sym2-pill{background:rgba(15,23,42,.52)!important;border-color:#1e2d42!important}\n.ov-lab-bd .ov-sym2-pill:hover{border-color:var(--pc,#38bdf8)!important}\n.ov-lab-bd .ov-sym2-pill.is-target{background:rgba(2,132,199,.08)!important;border-color:rgba(2,132,199,.32)!important}\nhtml[data-theme="dark"] .ov-lab-bd .ov-sym2-pill.is-target{background:rgba(56,189,248,.12)!important;border-color:rgba(56,189,248,.38)!important}\n.ov-sym2-top{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;width:100%!important;min-width:0!important}\n.ov-sym2-k{display:inline-flex!important;align-items:center!important;gap:5px!important;font-size:11.5px!important;font-weight:800!important;color:var(--ink-2,#334155)!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}\nhtml[data-theme="dark"] .ov-sym2-k{color:#e2e8f0!important}\n.ov-sym2-dot{width:7px;height:7px;border-radius:50%;background:var(--pc,#38bdf8);flex-shrink:0;display:inline-block}\n.ov-sym2-v{font-size:14.5px!important;font-weight:900!important;color:var(--pc,#0284c7)!important;font-variant-numeric:tabular-nums!important;white-space:nowrap!important;flex-shrink:0!important;line-height:1.1!important}\nhtml[data-theme="dark"] .ov-sym2-v{color:var(--pc-d,var(--pc,#38bdf8))!important}\n.ov-sym2-s{font-size:10px!important;font-weight:600!important;color:#64748b!important;line-height:1.3!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}\nhtml[data-theme="dark"] .ov-sym2-s{color:#94a3b8!important}\n@media(max-width:768px){#overviewPanel .v112-overview-row{height:auto!important}#overviewPanel .v112-overview-body{min-height:0!important}.ov-sym2-grid{grid-template-columns:1fr!important}.ov-sym2-s{white-space:normal!important}}'),
          document.head.appendChild(e));
      }
      ((g.innerHTML = `<div class="v112-overview-head"><b>التحاليل</b><span>المطلوب والنتائج وصافي المتبقي للتسجيل</span></div>\n<div class="v112-overview-body">\n  <button type="button" class="v112-overview-gauge" data-overview-analysis="FIT" data-overview-mode="done" aria-label="نتائج مسجّلة: ${T}%"><span class="ov-svg-ring" id="overviewTestsPct"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${_R}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="11"/>${_arcs}</svg><b>${T}%</b></span><span>نتائج مسجّلة</span></button>\n  <div class="simple-stats">\n    <button type="button" class="v112-overview-row" data-overview-analysis="FIT" data-overview-mode="all">\n      <span>المطلوب <small class="ov-row-sub">${a(h)} شخص · FIT <span id="overviewFitTotal">${a($.total)}</span> · PSA <span id="overviewPsaTotal">${a(S.total)}</span></small></span>\n      <b id="overviewTestsTotal">${a(c)}</b>\n    </button>\n    <button type="button" class="v112-overview-row good" data-overview-analysis="FIT" data-overview-mode="done">\n      <span>ظهرت النتيجة <small class="ov-row-sub">${a(b)} شخص · FIT ${a($.done)} · PSA ${a(S.done)}</small></span>\n      <b id="overviewTestsResults">${a(v)}</b>\n    </button>\n    <button type="button" class="v112-overview-row warn" data-overview-analysis="" data-overview-target="1">\n      <span>بلا نتيجة <small class="ov-row-sub">${a(f)} شخص · متبقي للتسجيل ${a(_.tgtPeople)} شخص</small></span>\n      <b id="overviewTestsRemaining">${a(A)}</b>\n    </button>\n  </div>\n</div>\n<section class="ov-lab-bd" aria-label="تفاصيل المتبقي للوصول للمستهدف الفعلي">\n  <div class="ov-sym2-head"><b>حالة التسجيل</b><span>${!OPM27Rules.loaded?"لم يكتمل التحقق من التسجيل":_.review?a(_.review)+" غير محسوم":"حسب الطلب"}</span></div>\n  <div class="ov-sym2-grid">\n    <button type="button" class="ov-sym2-pill" style="--pc:#d97706;--pc-d:#fbbf24" data-overview-analysis="" data-overview-target="1" title="قيد التنفيذ بالمعمل: ${a(_.inProgTests)} تحليل (${a(_.inProgPeople)} شخص بانتظار النتيجة)">\n      <span class="ov-sym2-top"><span class="ov-sym2-k"><i class="ov-sym2-dot"></i>قيد التنفيذ</span><span class="ov-sym2-v">${a(_.inProgTests)}</span></span>\n      <span class="ov-sym2-s">${a(_.inProgPeople)} شخص · بانتظار المعمل</span>\n    </button>\n    <button type="button" class="ov-sym2-pill" style="--pc:#64748b;--pc-d:#94a3b8" data-overview-analysis="" data-overview-target="1" title="مستبعد (قيادات / وزارة / رافض): ${a(_.exclTests)} تحليل (${a(_.exclPeople)} شخص)">\n      <span class="ov-sym2-top"><span class="ov-sym2-k"><i class="ov-sym2-dot"></i>مستبعد</span><span class="ov-sym2-v">${a(_.exclTests)}</span></span>\n      <span class="ov-sym2-s">${a(_.exclPeople)} شخص · قيادات/وزارة/رافض</span>\n    </button>\n    <button type="button" class="ov-sym2-pill is-target" style="--pc:#0284c7;--pc-d:#38bdf8" data-overview-analysis="" data-overview-target="1" title="المتبقي للتسجيل: ${a(_.tgtPeople)} شخص (${a(_.tgtTests)} تحليل · FIT ${a(_.tgtFit)} · PSA ${a(_.tgtPsa)})">\n      <span class="ov-sym2-top"><span class="ov-sym2-k"><i class="ov-sym2-dot"></i>المتبقي للتسجيل</span><span class="ov-sym2-v">${a(_.tgtPeople)}</span></span>\n      <span class="ov-sym2-s">${a(_.tgtTests)} تحليل · FIT ${a(_.tgtFit)} / PSA ${a(_.tgtPsa)}</span>\n    </button>\n  </div>\n</section>`),
        e.dataset.overviewLinked ||
          ((e.dataset.overviewLinked = "1"),
          e.addEventListener("click", (e) => {
            const t = e.target.closest("[data-overview-survey]");
            if (t)
              return (
                window.openDashboardTab("survey"),
                window.clearSiteReport?.(),
                window.__setSurveyWorkspace?.("sites"),
                window.selectSiteReport?.("", t.dataset.overviewSurvey),
                void document.getElementById("siteDetail")?.scrollIntoView({ block: "start", behavior: "instant" })
              );
            const n = e.target.closest("[data-overview-analysis]");
            if (!n) return;
            window.openDashboardTab("tests");
            const o = n.dataset.overviewAnalysis;
            if (!o) return;
            const a = window.__analysisView91.state[o];
            (Object.assign(a, { key: n.dataset.overviewMode, q: "", site: "", page: 1, progressYear: "all", focusPerson: null }),
              window.__orgFilters.clear("analysis:" + o),
              window.__setAnalysisWorkspace(o),
              window.__openAnalysisTable?.(o));
          })));
    }
    const w = window.render;
    window.render = function () {
      const e = w.apply(this, arguments);
      return ("overview" === document.body.dataset.activeTab && window.__opmRenderOverview(), e);
    };
  })(); /* opm-v52-survey-sites-interactive-bars-v90-834e79960513.js */
  (() => {
    "use strict";
    const e = (t) => document.getElementById(t),
      t =
        window.__escapeHTML ||
        ((t) =>
          String(t ?? "").replace(
            /[&<>"']/g,
            (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t],
          )),
      s = (t) => Number(t || 0).toLocaleString("en-US"),
      a = (t) => String(t.workplace || "").trim() || "غير محدد",
      i = [
        ["all", "الجميع"],
        ["surveyDone", "منفذ"],
        ["surveyPending", "متبقي"],
        ["surveyOpen", "الخدمة مفتوحة"],
        ["deferred", "مؤجل فقط"],
        ["deferredLabs", "مؤجل وله تحاليل"],
      ];
    let o = "",
      n = "",
      r = 1,
      l = 0,
      d = 0;
    const c = (t, i) =>
      "surveyDone" === i
        ? done(t)
        : "surveyPending" === i
          ? !done(t)
          : "surveyOpen" === i
            ? isSurveyOpen(t)
            : "deferred" === i
              ? !done(t) && isDeferred(t) && !isDeferredLabs(t)
              : "deferredLabs" !== i || (!done(t) && isDeferredLabs(t));
    function u() {
      return "undefined" != typeof DATA && Array.isArray(DATA) ? DATA : [];
    }
    function v() {
      return "undefined" == typeof state ? "all" : state;
    }
    function p(t, i = "all") {
      ((window.selectedSite = t || ""), (state = i), (r = 1), w());
    }
    function b() {
      const i = new Map();
      for (const t of u()) {
        const o = a(t);
        i.has(o) || i.set(o, { total: 0, done: 0 });
        const n = i.get(o);
        (n.total++, done(t) && n.done++);
      }
      const o = [...i].sort((t, i) => i[1].total - t[1].total).filter(([t]) => t.toLowerCase().includes(n)),
        r = Math.max(1, Math.ceil(o.length / 4));
      ((l = Math.min(l, r - 1)),
        (e("sites").innerHTML =
          `<button type="button" class="sv98-location ${window.selectedSite ? "" : "active"}" data-site="" aria-pressed="${!window.selectedSite}"><span>كل المواقع</span><b>${s(u().length)}</b></button>` +
          o
            .slice(4 * l, 4 * l + 4)
            .map(
              ([i, o]) =>
                `<button type="button" class="sv98-location ${window.selectedSite === i ? "active" : ""}" data-site="${t(i)}" aria-pressed="${window.selectedSite === i}"><span>${t(i)}<small>${s(o.done)} منفذ من ${s(o.total)}</small></span><b>${o.total ? ((o.done / o.total) * 100).toFixed(0) : 0}%</b><i><em style="width:${o.total ? (o.done / o.total) * 100 : 0}%"></em></i></button>`,
            )
            .join("") +
          (o.length ? "" : '<p class="muted">لا توجد مواقع مطابقة.</p>')),
        e("sites")
          .querySelectorAll("[data-site]")
          .forEach((t) => (t.onclick = () => p(t.dataset.site))),
        (e("sv98LocationPager").innerHTML =
          r > 1
            ? `<button type="button" id="sv98SitePrev" ${0 === l ? "disabled" : ""} aria-label="المواقع السابقة">›</button><small>${l + 1} / ${r}</small><button type="button" id="sv98SiteNext" ${l === r - 1 ? "disabled" : ""} aria-label="المواقع التالية">‹</button>`
            : ""),
        r > 1 &&
          ((e("sv98SitePrev").onclick = () => {
            (l--, b());
          }),
          (e("sv98SiteNext").onclick = () => {
            (l++, b());
          })));
    }
    function y() {
      const o = window.__orgFilters.apply(
          "survey-sites",
          u().filter((t) => !window.selectedSite || a(t) === window.selectedSite),
        ),
        n = Object.fromEntries(i.map(([t]) => [t, o.filter((i) => c(i, t)).length])),
        l = o.length ? (n.surveyDone / o.length) * 100 : 0,
        d = [
          ["surveyDone", "منفذ", n.surveyDone, "done"],
          ["surveyPending", "متبقي", n.surveyPending, "pending"],
        ],
        h = 2 * Math.PI * 55;
      ((e("sv98Summary").innerHTML =
        `<div class="sv111-summary-top"><div><span class="sv111-eyebrow">نتائج الاستبيانات</span><h3>${t(window.selectedSite || "كل المواقع")}</h3><p>${s(o.length)} موظف ضمن النطاق الحالي · المتبقي ${o.length ? ((n.surveyPending / o.length) * 100).toFixed(1) + "%" : "—"}</p></div><span class="sv147-scope-badge">تغطية النطاق</span></div><div class="sv111-chart"><button type="button" class="sv111-donut" data-sv90-mode="surveyDone" aria-label="عرض منفذي الاستبيان: ${s(n.surveyDone)}"><svg viewBox="0 0 140 140" aria-hidden="true"><circle class="sv111-donut-guide" cx="70" cy="70" r="65"/><circle class="sv111-donut-track" cx="70" cy="70" r="55"/><circle class="sv111-donut-value" cx="70" cy="70" r="55" stroke-dasharray="${h}" stroke-dashoffset="${h * (1 - l / 100)}"/></svg><span><b>${l.toFixed(1)}<small>%</small></b><em>نسبة الإنجاز</em></span></button><div class="sv111-bars"><button type="button" class="sv111-total ${"all" === v() ? "active" : ""}" data-sv90-mode="all" aria-pressed="${"all" === v()}"><span>إجمالي العمالة</span><b>${s(o.length)}</b></button>${d.map(([t, i, n, r]) => `<button type="button" class="sv111-bar ${r} ${v() === t ? "active" : ""}" data-sv90-mode="${t}" aria-pressed="${v() === t}"><span>${i}<b>${s(n)}</b></span><i><em style="width:${o.length ? (n / o.length) * 100 : 0}%"></em></i></button>`).join("")}</div></div><section class="sv110-breakdown" aria-label="تفاصيل المتبقي"><div class="sv112-breakdown-head">تفاصيل المتبقي <span>${s(n.surveyPending)} موظف</span></div><div class="sv98-secondary">${i
          .slice(3)
          .map(
            ([t, i]) =>
              `<button type="button" data-sv90-mode="${t}" class="${v() === t ? "active" : ""}" aria-pressed="${v() === t}">${i}<b>${s(n[t])}</b><span class="sv147-breakdown-meter" aria-hidden="true"><i style="width:${n.surveyPending ? (n[t] / n.surveyPending) * 100 : 0}%"></i></span><small>${n.surveyPending ? ((n[t] / n.surveyPending) * 100).toFixed(0) + "%" : "—"} من المتبقي</small></button>`,
          )
          .join("")}</div></section>`),
        e("sv98Summary")
          .querySelectorAll("[data-sv90-mode]")
          .forEach(
            (t) =>
              (t.onclick = () => {
                ((state = t.dataset.sv90Mode), (r = 1), y(), m());
              }),
          ));
    }
    function m() {
      if (!e("sv98Workspace")) return;
      (e("siteDetail").classList.add("active"), (e("siteDetail").hidden = !1));
      const t = o.trim().toLowerCase(),
        n = u().filter(
          (i) =>
            (!window.selectedSite || a(i) === window.selectedSite) &&
            c(i, v()) &&
            (!t ||
              [
                i.name,
                i.sap,
                i.nid,
                i.phone,
                i.workplace,
                i.jobAr || i.job,
                i.status,
                i.required,
                i.fitResult || i.fitStatus,
                i.psaResult || i.psaStatus,
                geoValue(i, 1),
                geoValue(i, 0),
              ]
                .join(" ")
                .toLowerCase()
                .includes(t)),
        ),
        l = window.__orgFilters.apply("survey-sites", n),
        d = Math.max(1, Math.ceil(l.length / 60));
      ((r = Math.max(1, Math.min(r, d))),
        (e("sv98TableTitle").textContent =
          (window.selectedSite || "كل المواقع") + " · " + (i.find(([t]) => t === v()) || i[0])[1]),
        (e("sv98MatchCount").textContent = s(l.length) + " موظف مطابق"),
        (e("siteDetailTable").innerHTML =
          `<div class="table-wrap" tabindex="0" aria-label="أسماء الاستبيانات"><table data-excel-ready="1" data-export-title="الاستبيانات"><thead><tr>${["الاسم", "رقم التليفون", "نشاط", "SAP", "الرقم القومي", "الموقع", "قرية السكن", "مركز السكن", "موقف التشغيل", "الوظيفة", "الدرجة الوظيفية", "الحالة", "المطلوب", "FIT", "PSA"].map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${
            l
              .slice(60 * (r - 1), 60 * r)
              .map(siteRow)
              .join("") || '<tr><td colspan="15" class="sv98-empty">لا توجد أسماء مطابقة للفلاتر.</td></tr>'
          }</tbody></table></div><div class="survey-fast-pager"><button type="button" id="sv90PrevPage" ${1 === r ? "disabled" : ""}>السابق</button><span>صفحة ${s(r)} من ${s(d)}</span><button type="button" id="sv90NextPage" ${r === d ? "disabled" : ""}>التالي</button></div>`),
        (e("siteDetailTable").querySelector("table").__exportRows = l),
        window.__orgFilters.bind(
          "survey-sites",
          e("siteDetailTable").querySelector("table"),
          () => n,
          () => {
            ((r = 1), y(), m());
          },
          () => e("sv98Export").click(),
        ),
        (e("sv90PrevPage").onclick = () => {
          (r--, m());
        }),
        (e("sv90NextPage").onclick = () => {
          (r++, m());
        }),
        (e("sv98Export").disabled = !l.length));
    }
    function w() {
      (!(function () {
        const t = e("siteDetail")?.closest(".panel");
        if (!t) return;
        ((t.id = "surveySitePanel"), t.classList.add("sv98-panel"));
        const i = t.querySelector("h2");
        i && (i.textContent = "نتائج الاستبيانات حسب الموقع");
        const h = t.querySelector(":scope>.muted");
        if ((h && (h.textContent = "اختر موقعًا ثم حالة الاستبيان لعرض الأسماء."), !e("sv98Workspace"))) {
          (t.querySelector(".survey-toolbar")?.remove(), e("sv90CommandBar")?.remove());
          const i = document.createElement("div");
          ((i.id = "sv98Workspace"),
            (i.innerHTML =
              '<aside class="sv98-locations" aria-label="مواقع العمل"><label for="surveySiteSearch">مواقع العمل</label><input id="surveySiteSearch" type="search" placeholder="ابحث عن موقع…" autocomplete="off"><div id="sv98LocationList"></div><div id="sv98LocationPager"></div></aside><section class="sv98-summary" aria-label="ملخص الموقع"><div id="sv98Summary"></div></section>'));
          const h = e("sites");
          (h.replaceWith(i),
            i.querySelector("#sv98LocationList").append(h),
            (h.className = "sv98-site-list"),
            (e("surveySiteSearch").oninput = (t) => {
              ((n = t.target.value.trim().toLowerCase()), (l = 0), clearTimeout(d), (d = setTimeout(b, 160)));
            }));
          const S = e("siteDetail");
          (S.classList.add("active"),
            S.querySelector(".site-detail-head")?.classList.add("survey-hidden"),
            e("siteDetailCards")?.classList.add("survey-hidden"));
          let f = S.querySelector(".survey-v2-head");
          (f || ((f = document.createElement("div")), (f.className = "survey-v2-head"), S.prepend(f)),
            (f.innerHTML =
              '<div class="sv98-table-title"><strong id="sv98TableTitle"></strong><span id="sv98MatchCount" role="status"></span></div><div class="sv98-table-tools"><label class="sv98-search"><span>بحث سريع</span><input id="siteDetailSearchBox" type="search" placeholder="الاسم، SAP، الرقم القومي…" autocomplete="off"></label><button id="sv98Export" type="button">↓ تصدير Excel</button><button id="sv98Reset" type="button">مسح الفلاتر</button></div>'),
            (e("siteDetailSearchBox").oninput = (t) => {
              ((o = t.target.value), (r = 1), clearTimeout(d), (d = setTimeout(m, 160)));
            }),
            (e("sv98Reset").onclick = () => window.clearSiteReport()),
            (e("sv98Export").onclick = () => {
              const t = e("siteDetailTable").querySelector("table");
              if (!t?.__exportRows?.length) return window.uiToast?.("لا توجد أسماء للتصدير");
              window.exportAnyTableToExcel?.(t, "الاستبيانات");
            }));
        }
        const S = [...document.querySelectorAll("main.wrap .panel")].find(
          (t) => "1) العمالة والاستبيانات" === t.querySelector("h2")?.textContent.trim(),
        );
        S?.classList.add("survey-hidden");
        const f = e("surveyTotalsGrid")?.closest(".panel");
        f && f !== t && ((f.id = "surveyGeneralPanel"), f.classList.add("survey-hidden"));
        const g = e("surveyProdKpis")?.closest(".panel");
        if (g) {
          ((g.id = "surveyProductionPanel"), t.nextElementSibling !== g && t.after(g));
          const i = g.querySelector("h2");
          i && (i.textContent = "نتائج الاستبيانات");
        }
        const $ = e("opmJobLevels");
        if ($ && !e("sv110Levels")) {
          const t = document.createElement("details");
          ((t.id = "sv110Levels"),
            (t.className = "sv110-level-details"),
            (t.innerHTML = "<summary>إنجاز المستويات الوظيفية</summary>"),
            e("siteDetail").before(t),
            t.append($));
        }
        if (!e("surveyWorkspaceNav")) {
          const i = document.createElement("section");
          ((i.id = "surveyWorkspaceNav"),
            (i.className = "panel tab-pane"),
            (i.dataset.dashboardPane = "survey"),
            i.classList.toggle("active", t.classList.contains("active")),
            (i.innerHTML =
              '<div><strong>الاستبيانات</strong><small>اختر طريقة المتابعة</small></div><div class="v110-tabs" role="tablist" aria-label="طرق متابعة الاستبيانات"><button type="button" id="surveyProductionTab" role="tab" data-survey-workspace="production" aria-controls="surveyProductionPanel" aria-selected="true">نتائج الاستبيانات</button><button type="button" id="surveySitesTab" role="tab" data-survey-workspace="sites" aria-controls="surveySitePanel" aria-selected="false" tabindex="-1">حسب الموقع</button></div>'),
            t.before(i),
            i.addEventListener("click", (t) => {
              const i = t.target.closest("[data-survey-workspace]");
              i && window.__setSurveyWorkspace?.(i.dataset.surveyWorkspace);
            }),
            i.addEventListener("keydown", (t) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(t.key) || !t.target.matches("[data-survey-workspace]"))
                return;
              t.preventDefault();
              const o =
                "Home" === t.key
                  ? "production"
                  : "End" === t.key
                    ? "sites"
                    : "sites" === t.target.dataset.surveyWorkspace
                      ? "production"
                      : "sites";
              (window.__setSurveyWorkspace?.(o), i.querySelector(`[data-survey-workspace="${o}"]`).focus());
            }));
        }
      })(),
        e("sv98Workspace") &&
          "survey" === document.body.dataset.activeTab &&
          "sites" === document.documentElement.dataset.surveyWorkspace &&
          (b(), y(), m()));
    }
    ((window.__surveyModeMatches = c),
      (window.renderSiteDetail = m),
      (window.__opmRenderSiteControls = w),
      (window.selectSiteReport = p),
      (window.clearSiteReport = () => {
        (window.__orgFilters.clear("survey-sites"),
          (o = ""),
          (n = ""),
          (r = 1),
          (l = 0),
          (window.selectedSite = ""),
          (state = "all"),
          e("surveySiteSearch") && (e("surveySiteSearch").value = ""),
          e("siteDetailSearchBox") && (e("siteDetailSearchBox").value = ""),
          w());
      }));
    const h = window.render;
    ((window.render = function () {
      const t = h?.apply(this, arguments);
      return (w(), t);
    }),
      w());
  })(); /* opm-v52-block-039-4ac99fc60da1.js */
  !(function () {
    "use strict";
    const e = (e) => document.getElementById(e),
      t = (e) => String(e ?? "").trim(),
      n = (e) => t(e).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]),
      s = (e) => {
        const n = t(e);
        return !(
          !n ||
          /^(?:null|undefined|none|n\/?a|لا\s*يوجد|لم\s*تظهر\s*النتيجة|لم\s*يبدأ|تم\s*سحب\s*PSA|المريض\s*(?:استلم|سلم)\s*الكب)$/i.test(
            n,
          ) ||
          /^(?:—|-|not\s*(?:done|needed|available)|pending|لا يوجد(?: تحليل)?(?: مطلوب)?|لم\s*(?:يتم|ينفذ|تنفذ|تظهر)|لسه\s*منفذش|مطلوب|قيد\s*التنفيذ|جار(?:ي|ى)?)$/i.test(
            n,
          )
        );
      },
      a = /(?:^|[^a-z])FIT(?:$|[^a-z])/i,
      o = /(?:^|[^a-z])PSA(?:$|[^a-z])/i,
      i = (e, n) => {
        const s = t(n.required);
        return ("FIT" === e ? a : "PSA" === e ? o : new RegExp("(?:^|[^a-z])" + e + "(?:$|[^a-z])", "i")).test(s);
      },
      r = (e, t) => {
        const n = "FIT" === e ? t.fitResult : t.psaResult;
        return s(n) && (!window.isBadLabResult || !window.isBadLabResult(n));
      };
    function l(e) {
      const n = t((e.labStatus || "") + " " + (e.fitStatus || ""))
        .replace(/[\u064B-\u065F\u0670\u0640\u200E\u200F\u061C\u200B\uFEFF]/g, "")
        .replace(/[أإآ]/g, "ا");
      return /(?:^|[\s،,؛;])(?:المريض\s*)?سلم\s*(?:الك(?:ا|و)?ب|(?:ال)?عين[ةه])(?=$|[\s،,؛;.])/i.test(n)
        ? "returned"
        : /(?:المريض\s*)?استلم\s*الك(?:ا)?ب/i.test(n)
          ? "received"
          : "";
    }
    function d(e, t) {
      return "FIT" === e
        ? "returned" === l(t)
          ? "قيد التنفيذ • سلّم الكاب/العينة"
          : "قيد التنفيذ • استلم الكاب"
        : "قيد التنفيذ";
    }
    const c = (e, n) => {
        if (r(e, n) || /^(?:done|تم التنفيذ|تم التنفيذ وظهرت نتيجة|منفذ)$/i.test(t("FIT" === e ? n.fitStatus : n.psaStatus)))
          return !1;
        const s = t(n.labStatus) + " " + t(n.fitStatus) + " " + t(n.psaStatus);
        return "FIT" === e ? !!l(n) : /تم\s*سحب\s*PSA|سحب\s*PSA/i.test(s);
      },
      u = (e, n) => t("FIT" === e ? n.scope : n.prostate);
    function p(e, n) {
      const s = window.__labLedger?.startDate(n, e);
      if (s) return s;
      const a =
        "FIT" === e
          ? ["fitStartDate", "fitSampleDate", "تاريخ بدء FIT", "تاريخ سحب FIT"]
          : ["psaStartDate", "psaSampleDate", "تاريخ بدء PSA", "تاريخ سحب PSA"];
      for (const e of a.concat(["labStartDate", "sampleDate", "تاريخ بدء التحليل", "تاريخ السحب"]))
        if (null != n[e] && "" !== t(n[e])) return n[e];
      return "";
    }
    const w = new Intl.DateTimeFormat("en", { timeZone: "Africa/Cairo", year: "numeric" });
    function _(e, n) {
      const s = p(e, n);
      if (s instanceof Date) return Number.isFinite(s.getTime()) ? Number(w.format(s)) : 0;
      let a = t(s)
        .replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e)))
        .replace(/[۰-۹]/g, (e) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(e)));
      if (/^\d+(?:\.\d+)?$/.test(a) && Number(a) > 2e4 && Number(a) < 1e5)
        return new Date(Date.UTC(1899, 11, 30) + 864e5 * Math.floor(Number(a))).getUTCFullYear();
      let o,
        i,
        r,
        l = a.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:$|[T\s])/);
      if (l) ((o = +l[1]), (i = +l[2]), (r = +l[3]));
      else {
        if (((l = a.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})(?:$|[T\s])/)), !l)) return 0;
        if (((o = +l[3]), (r = +l[1]), (i = +l[2]), i > 12 && r <= 12)) {
          const e = r;
          ((r = i), (i = e));
        }
      }
      const d = new Date(Date.UTC(o, i - 1, r));
      return o >= 1900 && o <= 2100 && d.getUTCFullYear() === o && d.getUTCMonth() === i - 1 && d.getUTCDate() === r ? o : 0;
    }
    function m(e, t) {
      return "all" === t || ("unknown" === t ? !e : "older" === t ? e > 0 && e < 2026 : e === Number(t));
    }
    const f = {
      FIT: { key: "execAll", q: "", site: "", page: 1, progressYear: "all" },
      PSA: { key: "execAll", q: "", site: "", page: 1, progressYear: "all" },
    };
    function g(e) {
      const t = window.__opmLabOutcome.numeric(e.fitResult);
      return !!t && ["=", ">=", ">"].includes(t.operator) && t.value >= 117;
    }
    function h(e, n) {
      return r(e, n) || /^(?:done|تم التنفيذ|تم التنفيذ وظهرت نتيجة|منفذ)$/i.test(t("FIT" === e ? n.fitStatus : n.psaStatus));
    }
    function y(e, t) {
      return h(e, t) && "suspect" === window.__opmLabOutcome.classify(e, t).status;
    }
    function v(e, t) {
      return r(e, t) && "normal" === window.__opmLabOutcome.classify(e, t).status;
    }
    const S = {};
    function b(e, n, s) {
      const a = window.__opmTargetV44,
        o = s ? null : a?.groupFor?.(n),
        i = o?.rows || [n],
        r = s || a?.decision?.(n, e, i) || {},
        l = t(n.org || n.org_depth) || "غير محدد",
        d = window.__V50_TEST__?.state?.grades;
      return OPM27Rules.blocked(n, d, l)
        ? { code: "grade", label: "درجة وظيفية مستبعدة" }
        : "ministry_fit" === r.code
          ? { code: "ministry", label: "فرق الوزارة · FIT" }
          : "refused" === r.state
            ? { code: "refused", label: "رفض التحليل" }
            : null;
    }
    const T = new Map(),
      A = new Map();
    let $ = null,
      R = null,
      x = 0;
    function k() {
      const e = window.__opmGoogleAttendanceSource?.() || {},
        t = [
          window.__dataRevision || 0,
          window.__opmScopedRevision || 0,
          window.__opmReferenceRevision || 0,
          window.__dashboardRegion || "all",
          window.__banhaQalyoubSubFilter || "all",
          window.__otherRegionSiteFilter || "all",
          window.__regionBasis || "workplace",
          DATA.length,
        ].join("|"),
        n = [
          t,
          window.__LAB_HANDOVER_REVISION__ || 0,
          window.__opmLabCommitted?.key?.() || "",
          e.loaded ? 1 : 0,
          e.changedAt || "",
          JSON.stringify([...(window.__V50_TEST__?.state?.grades || [])].sort()),
          window.__opmReopenUnloggedLab ? 1 : 0,
        ].join("|");
      return { source: DATA, key: n, identity: t, events: e.events, first: DATA[0], last: DATA[DATA.length - 1] };
    }
    function F(e, t, n = !1) {
      return (
        !!e &&
        e.source === t.source &&
        e.first === t.first &&
        e.last === t.last &&
        (n ? e.identity === t.identity : e.key === t.key && e.events === t.events)
      );
    }
    function* L(e) {
      const n = new Map();
      let s = 0,
        a = 0;
      for (const o of e) {
        const e = window.__opmTargetV44?.groupFor?.(o),
          i =
            e?.key ||
            (t(o.sap)
              ? "sap:" + window.__opmNormalizeId(o.sap)
              : t(o.nid)
                ? "nid:" + window.__opmNormalizeId(o.nid)
                : "row:" + s++);
        (n.has(i) || n.set(i, []), n.get(i).push(o), ++a % 64 == 0 && (yield));
      }
      return n;
    }
    function* C(e, t) {
      const n = Object.fromEntries(
        [
          "all",
          "original",
          "excluded",
          "excludedGrade",
          "excludedMinistry",
          "excludedRefused",
          "awaitingResult",
          "done",
          "completed",
          "inprogress",
          "execAll",
          "execNormal",
          "execSuspect",
          "execUnclassified",
          "resultNormal",
          "resultSuspect",
          "resultUnclassified",
          "fitCupReceived",
          "fitSampleReturned",
          "pending",
          "result",
          "follow",
          "highfit",
          "psaProstate",
        ].map((e) => [e, []]),
      );
      if (!F($, t, !0))
        for (F(R?.inputs, t, !0) || (R = { inputs: t, iterator: L(t.source) }); !F($, t, !0); ) {
          const e = R.iterator.next();
          e.done ? (($ = { ...t, people: e.value }), (R = null)) : yield;
        }
      const a = $.people;
      let o = 0;
      const d = { grade: "excludedGrade", ministry: "excludedMinistry", refused: "excludedRefused" };
      for (const t of a.values()) {
        ++o % 64 == 0 && (yield);
        for(const v of window.__opmTargetV44.orders(t[0],e)){
        const a=v.row, y={...a},S=b(e,y,v);
        y.__orderId=v.req?.key||"";
        y.__orderDay=v.req?.date||String(v.req?.year||"");
        y.__analysisStartYear=v.req?.year||0;
        if ((n.original.push(y), S)) {
          ((y.__analysisExclusion = S.label), n.excluded.push(y), n[d[S.code]].push(y));
          continue;
        }
        n.all.push(y);
        const registered=v.code==="order_registered", matchedResult=!!v.resultDate,
          hasResult=matchedResult || r(e,y), review=["identity_review","order_review"].includes(v.code);
        const status=window.__opmLabOutcome.classify(e,y).status,
          outcome=status==="normal"?"Normal":status==="suspect"?"Suspect":"Unclassified";
        if(hasResult){
          n.done.push(y);n.result.push(y);n["result"+outcome].push(y);
        }else n.awaitingResult.push(y);
        if(registered){
          n.execAll.push(y);n["exec"+outcome].push(y);
          if(!hasResult){n.inprogress.push(y);n.completed.push(y);}
        }else n.pending.push(y);
        y.__analysisStage=hasResult?"result":registered?"started":"pending";
        y.__analysisReview=[review?v.label:registered?(hasResult?"ظهرت النتيجة":"مسجّل بانتظار النتيجة"):
          (hasResult?"ظهرت نتيجة · التسجيل غير مؤكّد":"متبقي للتسجيل"),y.__orderId,y.__orderDay].filter(Boolean).join(" · ");
        if(s(u(e,y)))n.follow.push(y);
        if(g(y))n.highfit.push(y);
        if(r("PSA",y)&&s(y.prostate))n.psaProstate.push(y);
        if(e==="FIT" && !hasResult){
          if(registered)n.fitSampleReturned.push(y);
          else if(l(y)==="received")n.fitCupReceived.push(y);
        }
        }
      }
      var w;
      return { ...t, buckets: n, years: new Map() };
    }
    function D(e) {
      return new Promise((t) => {
        e && window.requestIdleCallback
          ? window.requestIdleCallback(t, { timeout: 120 })
          : window.scheduler?.yield
            ? window.scheduler.yield().then(t, t)
            : setTimeout(t, 0);
      });
    }
    function P(e) {
      const t = k(),
        n = T.get(e),
        s = A.get(e);
      if (F(n, t)) return Promise.resolve(!0);
      if (F(s?.inputs, t)) return s.promise;
      const a = C(e, t),
        o = { inputs: t };
      return (
        A.set(e, o),
        (o.promise = (async () => {
          let n;
          for (;;) {
            if (!V() || A.get(e) !== o || !F(t, k())) return !1;
            if (F(T.get(e), t)) return !0;
            const s = document.documentElement.dataset.analysisWorkspace === e,
              i = performance.now() + (s ? 10 : 5);
            do {
              if (((n = a.next()), n.done)) return (T.set(e, n.value), !0);
            } while (performance.now() < i);
            await D(!s);
          }
        })().finally(() => {
          A.get(e) === o && A.delete(e);
        })),
        o.promise
      );
    }
    function E() {
      (clearTimeout(x),
        "tests" === document.body?.dataset?.activeTab &&
          V() &&
          "undefined" != typeof DATA &&
          DATA.length &&
          (x = setTimeout(async () => {
            if ("tests" !== document.body?.dataset?.activeTab || !V()) return;
            const e = document.documentElement.dataset.analysisWorkspace;
            for (const t of "PSA" === e ? ["PSA", "FIT"] : ["FIT", "PSA"]) {
              if ("tests" !== document.body?.dataset?.activeTab || !V()) return;
              try {
                if (!(await P(t))) return;
              } catch (e) {
                return void console.warn("Analysis precomputation", e?.name);
              }
            }
          }, 900)));
    }
    function I(e, n, s, a, o) {
      "PSA" === e && ["fitCupReceived", "fitSampleReturned"].includes(n) && (n = "all");
      const i = f[e],
        r = t(s).toLowerCase(),
        l = t(a),
        d = (function (e) {
          const t = k(),
            n = T.get(e);
          if (F(n, t)) return n;
          const s = C(e, t);
          let a;
          do {
            a = s.next();
          } while (!a.done);
          return (T.set(e, a.value), a.value);
        })(e),
        c = i.progressYear || "all",
        p = (function (e, t) {
          if ("all" === t) return e.buckets;
          if (!e.years.has(t)) {
            const n = { ...e.buckets };
            for (const e of Object.keys(n)) n[e]=n[e].filter(row=>m(row.__analysisStartYear,t));
            e.years.set(t, n);
          }
          return e.years.get(t);
        })(d, c),
        w = window.__orgFilters,
        _ = "analysis:" + e,
        g = !o && Object.values(w.state(_)).some((e) => e.size > 0);
      if (!(r || l || i.focusPerson || g)) return p[n] || p.all;
      const h = JSON.stringify([c, r, l, i.focusPerson?.sap, i.focusPerson?.nid, !!o, o ? 0 : w.revision?.(_) || 0]),
        y = e + (o ? ":raw" : ":org");
      let v = S[y];
      if (v?.ledger !== d || v.stamp !== h) {
        let n = p.original.filter(
          (n) =>
            (!l || t(n.workplace) === l) &&
            (!i.focusPerson || window.__opmIdentityMatch(n, i.focusPerson)) &&
            (!r ||
              [
                n.name,
                n.sap,
                n.nid,
                n.workplace,
                n.jobAr,
                n.job,
                n.lab,
                n.required,
                n.fitResult,
                n.psaResult,
                n.fitStatus,
                n.psaStatus,
                n.labStatus,
                u(e, n),
                geoValue(n, 1),
                geoValue(n, 0),
              ]
                .map(t)
                .join(" ")
                .toLowerCase()
                .includes(r)),
        );
        (g && (n = w.apply(_, n)), (v = S[y] = { ledger: d, stamp: h, allowed: new Set(n), rows: {} }));
      }
      const b = Object.hasOwn(p, n) ? n : "all";
      return (v.rows[b] ??= p[b].filter((e) => v.allowed.has(e)));
    }
    function M(e, t) {
      return t.__analysisReview
        ? t.__analysisReview
        : "result" === t.__analysisStage
          ? y(e, t)
            ? "ظهرت النتيجة (اشتباه)"
            : v(e, t)
              ? "ظهرت النتيجة (سليم)"
              : "ظهرت النتيجة (غير مصنفة)"
          : "completed" === t.__analysisStage
            ? "تم التنفيذ"
            : "started" === t.__analysisStage
              ? d(e, t)
              : "pending" === t.__analysisStage
                ? "لم يبدأ"
                : r(e, t)
                  ? "ظهرت النتيجة"
                  : h(e, t)
                    ? "تم التنفيذ"
                    : c(e, t)
                      ? d(e, t)
                      : "لم يبدأ";
    }
    function q(e, t) {
      const s = f[e].key,
        a = (e) => Number(e || 0).toLocaleString("en-US"),
        o = (e, t) => (t ? (100 * e) / t : 0),
        i = o(t.execTotal, t.req),
        r = 2 * Math.PI * 58,
        l = (e) =>
          `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${{ all: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="m12 12 9-9M17 3h4v4"/>', done: '<path d="M9 3h6M10 3v7L4 20h16l-6-10V3M7 15h10"/>', pending: '<path d="m8 4 12 8-12 8Z"/>', follow: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 3h6v4H9zM9 13l2 2 4-4"/>', execAll: '<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>' }[e] || '<path d="M9 3h6M10 3v7L4 20h16l-6-10V3M7 15h10"/>'}</svg>`,
        d = (t, n, o, i = "", r = "") =>
          `<button type="button" class="v111-stat opm186-stat ${i} ${s === t ? "active" : ""}" data-analysis-card="${e}" data-key="${t}" aria-pressed="${s === t}"><span class="opm186-stat-name">${l(t)}<span>${n}</span></span><b>${a(o)}</b>${r ? `<small>${r}</small>` : ""}</button>`,
        c = [
          ["resultNormal", "سليم", I(e, "resultNormal", f[e].q, f[e].site).length, "normal"],
          ["resultSuspect", "اشتباه", I(e, "resultSuspect", f[e].q, f[e].site).length, "suspect"],
          ["resultUnclassified", "تحتاج مراجعة", I(e, "resultUnclassified", f[e].q, f[e].site).length, "unknown"],
        ],
        u = `<article class="opm186-stat opm188-result-card ${["done", "resultNormal", "resultSuspect", "resultUnclassified"].includes(s) ? "active" : ""}" aria-label="ظهرت النتيجة وتفاصيلها"><button type="button" class="opm188-result-total" data-analysis-card="${e}" data-key="done" aria-pressed="${"done" === s}"><span class="opm186-stat-name">${l("done")}<span>ظهرت النتيجة</span></span><b>${a(t.done)}</b></button><details class="opm189-result-rule"><summary>قاعدة التقييم</summary><p>${n(window.__opmLabOutcome.ruleText(e))}</p></details><div class="opm188-result-breakdown" role="group" aria-label="تفاصيل النتائج المسجلة">${c
          .filter(([e, t, n]) => "resultUnclassified" !== e || n > 0)
          .map(
            ([n, i, r, l]) =>
              `<button type="button" class="${l}" data-analysis-card="${e}" data-key="${n}" aria-pressed="${s === n}" title="${i}: ${a(r)} · ${o(r, t.done).toFixed(1)}% من النتائج"><span><i aria-hidden="true"></i>${i}</span><b>${a(r)}</b></button>`,
          )
          .join("")}</div></article>`;
      return `<div class="v91-exec v111-analysis opm186-analysis" aria-label="مؤشرات ${e}">\n  <div class="opm-analysis-period-line"><button type="button" data-analysis-card="${e}" data-key="inprogress" aria-pressed="${"inprogress" === s}"><span>قيد التنفيذ</span><bdi>${a(t.inProgress)}</bdi></button><small>حسب سنة الطلب الأصلية</small></div>\n  <div class="opm186-kpis">${d("all", "صافي المطلوب", t.req, "required", "بعد استبعادات الشروط")}${u}${d("pending", "متبقي للتسجيل", t.pending, "pending")}${d("follow", "متابعة", t.follow, "follow", "قد تتداخل مع حالات التنفيذ")}<button type="button" class="v111-gauge opm186-gauge ${"execAll" === s ? "active" : ""}" data-analysis-card="${e}" data-key="execAll" aria-pressed="${"execAll" === s}"><span class="v111-gauge-copy">${l("execAll")}<small>إجمالي التسجيل</small><b>${a(t.execTotal)}</b><em>يشمل قيد التنفيذ</em></span><span class="v111-gauge-plot"><svg viewBox="0 0 148 148" aria-hidden="true"><circle class="v111-gauge-track" cx="74" cy="74" r="58"/><circle class="v111-gauge-value" cx="74" cy="74" r="58" stroke-dasharray="${r}" stroke-dashoffset="${r * (1 - i / 100)}"/></svg><span><strong>${i.toFixed(1)}<small>%</small></strong><em>من صافي المطلوب</em></span></span></button></div></div>`;
    }
    window.__queueAnalysisWarmup = E;
    let O = null;
    function N() {
      const e = window.__dataRevision || 0;
      return (
        (O && O.rows === DATA && O.rev === e && O.length === DATA.length) ||
          (O = {
            rows: DATA,
            rev: e,
            length: DATA.length,
            values: [...new Set(DATA.map((e) => t(e.workplace)).filter(Boolean))].sort((e, t) => e.localeCompare(t, "ar")),
          }),
        O.values
      );
    }
    function U(s) {
      try {
        "function" == typeof updateTestsSummaryFast
          ? updateTestsSummaryFast()
          : "function" == typeof window.updateTestsSummaryFast && window.updateTestsSummaryFast();
      } catch (s) {}
      const a = e("FIT" === s ? "fit" : "psa");
      if (!a || "undefined" == typeof DATA) return;
      const o = f[s],
        i = e(`${s.toLowerCase()}ProgressYear`);
      clearTimeout(o.searchTimer);
      const r = e(`${s.toLowerCase()}DataSearch`),
        l = document.activeElement === r,
        d = l ? r.selectionStart : null;
      l && (o.q = r.value);
      const p = (o.paint || 0) + 1;
      ((o.paint = p),
        i &&
          ((i.value = o.progressYear || "all"),
          (i.onchange = () => {
            ((o.progressYear = i.value),
              (o.key = "FIT" === s && ["fitCupReceived", "fitSampleReturned"].includes(o.key) ? o.key : "inprogress"),
              (o.page = 1),
              U(s));
          })));
      const w = (e) => I(s, e, o.q, o.site).length,
        _ = {
          req: w("all"),
          done: w("done"),
          completed: w("completed"),
          inProgress: w("inprogress"),
          pending: w("pending"),
          follow: w("follow"),
          cupReceived: "FIT" === s ? w("fitCupReceived") : 0,
          sampleReturned: "FIT" === s ? w("fitSampleReturned") : 0,
          execNormal: w("execNormal"),
          execSuspect: w("execSuspect"),
          execUnclassified: w("execUnclassified"),
          execTotal: w("execAll"),
        };
      a.innerHTML = `<div class="analysis-dashboard v91-analysis-dashboard">${q(s, _)}\n      <div class="analysis-data">\n        <div class="analysis-data-head"><div><div class="analysis-data-title">${s} — ${"awaitingResult" === o.key ? "تفاصيل المتبقي — لم تظهر نتيجة" : "البيانات"}</div><div class="analysis-data-count" id="${s.toLowerCase()}DataCount"></div></div></div>\n        <div class="analysis-tools"><input id="${s.toLowerCase()}DataSearch" placeholder="بحث بالاسم أو SAP أو الموقع"><select id="${s.toLowerCase()}SiteFilter"><option value="">كل المواقع</option></select><button type="button" id="${s.toLowerCase()}DataReset">إعادة ضبط</button></div>\n        <div class="analysis-table-wrap"><table class="analysis-table"><thead><tr><th>الاسم</th><th>رقم التليفون</th><th>نشاط</th><th>القسم</th><th>المدير</th><th>SAP</th><th>الرقم القومي</th><th>الموقع</th><th>قرية السكن</th><th>مركز السكن</th><th>موقف التشغيل</th><th>الوظيفة</th><th>الدرجة الوظيفية</th><th>المطلوب</th><th title="التاريخ من آخر خانة في نفس صف الخدمة بالبيانات الخام">تاريخ فتح الخدمة</th><th>حالة ${s}</th><th>النتيجة</th><th>المعمل</th><th>متابعة</th><th>سبب الاستبعاد</th></tr></thead><tbody id="${s.toLowerCase()}DataRows"></tbody></table></div>\n        <div class="analysis-pager" id="${s.toLowerCase()}Pager"></div>\n      </div></div>`;
      const m = N(),
        g = e(`${s.toLowerCase()}SiteFilter`),
        h = e(`${s.toLowerCase()}DataSearch`),
        y = e(`${s.toLowerCase()}DataReset`);
      ((g.innerHTML = '<option value="">كل المواقع</option>' + m.map((e) => `<option value="${n(e)}">${n(e)}</option>`).join("")),
        (g.value = o.site),
        (h.value = o.q));
      const v = (a = !0) => {
        const i = t(h.value),
          r = t(g.value);
        ((o.q = i), (o.site = r));
        const l = e(s.toLowerCase()).querySelector(".analysis-data-title");
        l &&
          (l.textContent =
            s + ("awaitingResult" === o.key ? " — لم تظهر نتيجة" : "inprogress" === o.key ? " — قيد التنفيذ" : " — البيانات"));
        const d = e(s.toLowerCase()).querySelector(".v91-exec");
        if (a && d) {
          const e = {
            req: "all",
            done: "done",
            completed: "completed",
            inProgress: "inprogress",
            pending: "pending",
            follow: "follow",
            cupReceived: "fitCupReceived",
            sampleReturned: "fitSampleReturned",
            execNormal: "execNormal",
            execSuspect: "execSuspect",
            execUnclassified: "execUnclassified",
            execTotal: "execAll",
          };
          for (const [t, n] of Object.entries(e))
            _[t] = "PSA" === s && ["cupReceived", "sampleReturned"].includes(t) ? 0 : I(s, n, i.toLowerCase(), r).length;
          ((d.outerHTML = q(s, _)), S());
        }
        const p = I(s, o.key, i.toLowerCase(), r),
          w = Math.max(1, Math.ceil(p.length / 50));
        o.page = Math.min(Math.max(1, o.page), w);
        const m = Math.min(50 * o.page, p.length),
          f = p.slice(0, m);
        ((e(`${s.toLowerCase()}DataCount`).textContent = p.length
          ? `عرض ${m.toLocaleString("en-US")} من ${p.length.toLocaleString("en-US")}`
          : "لا توجد بيانات"),
          (e(`${s.toLowerCase()}DataRows`).innerHTML =
            f
              .map((e) => {
                const a = t("FIT" === s ? e.fitResult : e.psaResult),
                  o = M(s, e),
                  i = u(s, e);
                return `<tr><td>${n(e.name) || "—"}</td><td>${n(e.phone) || "—"}</td><td>${n(__activityOf(e) || "—")}</td><td>${n(window.__opmReferenceOrg(e).section) || "—"}</td><td>${n(window.__opmReferenceOrg(e).manager) || "—"}</td><td>${n(e.sap) || "—"}</td><td>${n(e.nid) || "—"}</td><td>${n(e.workplace) || "—"}</td><td>${n(geoValue(e, 1))}</td><td>${n(geoValue(e, 0))}</td><td>${n(e.empStatus) || "—"}</td><td>${n(e.jobAr || e.job) || "—"}</td><td>${n(e.org || e.org_depth) || "—"}</td><td>${n(e.required) || "—"}</td><td>${n(window.__surveyDateText(e, s))}</td><td><span class="status-pill ${a ? "done" : c(s, e) ? "result" : "pending"}">${o}</span></td><td><span class="status-pill ${a ? "result" : ""}">${n(a) || "—"}</span><small class="opm189-result-reason">${n(window.__opmLabOutcome.classify(s, e).reason)}</small></td><td>${n(e.lab) || "—"}${e.sap || e.nid ? ` <button type="button" class="secondary" data-opm-lab-sap="${n(e.sap || "")}" data-opm-lab-nid="${n(e.nid || "")}" data-opm-lab-type="${s}">موقف المعمل</button>` : ""}</td><td>${n(i) || "—"}</td><td>${n(e.__analysisExclusion) || "—"}</td></tr>`;
              })
              .join("") || '<tr><td colspan="20" class="analysis-empty">لا توجد بيانات مطابقة.</td></tr>'));
        const y = e(`${s.toLowerCase()}Pager`);
        p.length > m
          ? ((y.innerHTML = '<button type="button" class="analysis-more" data-more>عرض المزيد</button>'),
            y.querySelector("[data-more]")?.addEventListener("click", () => {
              (o.page++, v());
            }))
          : (y.innerHTML = "");
      };
      function S() {
        a.querySelectorAll("[data-analysis-card]").forEach((e) => {
          e.onclick = (t) => {
            t.stopPropagation();
            const n = document.activeElement === e;
            ((o.key = e.dataset.key),
              (o.page = 1),
              clearTimeout(o.searchTimer),
              v(),
              n && a.querySelector('button[data-key="' + o.key + '"]')?.focus({ preventScroll: !0 }),
              requestAnimationFrame(() => {
                window.__openAnalysisTable?.(s);
              }));
          };
        });
      }
      (window.__orgFilters.bind(
        "analysis:" + s,
        a.querySelector("table"),
        () => I(s, o.key, t(o.q).toLowerCase(), t(o.site), !0),
        () => {
          ((o.page = 1), U(s));
        },
        () => window.__analysisExport(s),
      ),
        (h.oninput = () => {
          ((o.q = h.value),
            (o.focusPerson = null),
            (o.page = 1),
            clearTimeout(o.searchTimer),
            (o.searchTimer = setTimeout(() => {
              o.paint === p && v();
            }, 180)));
        }),
        (g.onchange = () => {
          ((o.page = 1), v());
        }),
        (y.onclick = () => {
          (window.__orgFilters.clear("analysis:" + s),
            (o.key = "execAll"),
            (o.focusPerson = null),
            (o.q = ""),
            (o.site = ""),
            (o.page = 1),
            (o.progressYear = "all"),
            U(s));
        }),
        S(),
        v(!1),
        l &&
          requestAnimationFrame(() => {
            o.paint === p &&
              (h.closest("details")?.setAttribute("open", ""),
              h.focus({ preventScroll: !0 }),
              h.setSelectionRange(Math.min(d ?? h.value.length, h.value.length), Math.min(d ?? h.value.length, h.value.length)));
          }));
    }
    ((window.__analysisExport = async function (e) {
      if (await window.__opmPrepareAnalysisExport?.())
        try {
          if ("undefined" == typeof XLSX)
            return void (window.uiToast || console.warn)("أداة Excel لم تكتمل في التحميل، حاول مرة أخرى.");
          const n = f[e] || { key: "all", q: "", site: "" },
            s = I(e, n.key, t(n.q || ""), t(n.site || ""));
          if (!s.length) return void (window.uiToast || console.warn)("لا توجد بيانات مطابقة للتصدير.");
          const a = s.map(function (n) {
              const s = t("FIT" === e ? n.fitResult : n.psaResult),
                a = M(e, n);
              return {
                المبنى: window.__orgFilters.value(n, "building"),
                الإدارة: window.__orgFilters.value(n, "department"),
                القسم: window.__opmReferenceOrg(n).section,
                المدير: window.__opmReferenceOrg(n).manager,
                المجموعة: window.__orgFilters.value(n, "group"),
                الاسم: n.name || "",
                "رقم التليفون": n.phone || "",
                نشاط: window.__activityOf(n) || "",
                SAP: n.sap || "",
                "الرقم القومي": n.nid || "",
                الموقع: n.workplace || "",
                "قرية السكن": geoValue(n, 1) || "",
                "مركز السكن": geoValue(n, 0) || "",
                "موقف التشغيل": n.empStatus || "",
                الوظيفة: n.jobAr || n.job || "",
                "الدرجة الوظيفية": n.org || n.org_depth || "",
                المطلوب: n.required || "",
                "تاريخ فتح الخدمة": window.__surveyDateText(n, e),
                "تاريخ بدء التحليل أو السحب": p(e, n) || "",
                ["حالة " + e]: a,
                النتيجة: s || "",
                المعمل: n.lab || "",
                متابعة: u(e, n) || "",
                "سبب الاستبعاد": n.__analysisExclusion || "",
              };
            }),
            o = XLSX.utils.aoa_to_sheet(
              [Object.keys(a[0])].concat(
                a.map(function (e) {
                  return Object.keys(a[0]).map(function (t) {
                    return e[t] || "";
                  });
                }),
              ),
            ),
            i = Object.keys(a[0]).map(function (e) {
              let t = e.length;
              for (let n = 0; n < a.length; n++) t = Math.max(t, String(a[n][e] || "").length);
              return { wch: Math.min(45, Math.max(12, t + 4)) };
            });
          ((o["!cols"] = i), window.__prepareExcelSheet(o, a));
          const r = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(r, o, e);
          const l = new Date(),
            d = (e) => ("0" + e).slice(-2),
            c = l.getFullYear() + d(l.getMonth() + 1) + d(l.getDate()) + "_" + d(l.getHours()) + d(l.getMinutes());
          window.__downloadReadyExcel(r, "تحليل_" + e + "_كامل_" + s.length + "_" + c + ".xlsx");
        } catch (e) {
          (console.error("Analysis Excel export failed:", e),
            (window.uiToast || console.warn)("تعذر تصدير الجدول حاليًا. البيانات الأصلية لم تتأثر."));
        }
    }),
      (window.__exportCombinedTests = async function () {
        if (await window.__opmPrepareAnalysisExport?.())
          try {
            if ("undefined" == typeof XLSX)
              return void (window.uiToast || console.warn)("أداة Excel لم تكتمل في التحميل، حاول مرة أخرى.");
            if (!("undefined" != typeof DATA && Array.isArray(DATA) ? DATA : []).length)
              return void (window.uiToast || console.warn)("لا توجد بيانات تحاليل متاحة للتصدير.");
            const e = window.__testsAudit.model(),
              n = new Map(e.people.map((e, t) => [t, e.items])),
              s = (e, n) => {
                for (let s = 0; s < e.length; s++) {
                  const a = n(e[s]);
                  if (t(a)) return a;
                }
                return "";
              },
              a = (e, n) => {
                const s = [];
                return (
                  e.forEach((e) => {
                    const a = t(n(e));
                    a && !s.includes(a) && s.push(a);
                  }),
                  s.join(" | ")
                );
              },
              o = (e, t) => "pending" === window.__testsAudit.classify(e, t),
              i = [];
            let r = 0,
              l = 0,
              d = 0;
            if (
              (n.forEach((e) => {
                const t = o(e, "FIT"),
                  n = o(e, "PSA");
                if (!t && !n) return;
                (t && r++, n && l++, t && n && d++);
                const c = t && n ? "FIT + PSA" : t ? "FIT" : "PSA";
                i.push({
                  المبنى: s(e, (e) => window.__orgFilters.value(e, "building")) || "",
                  الإدارة: s(e, (e) => window.__orgFilters.value(e, "department")) || "",
                  المجموعة: s(e, (e) => window.__orgFilters.value(e, "group")) || "",
                  الاسم: s(e, (e) => e.name) || "",
                  "رقم التليفون": s(e, (e) => e.phone) || "",
                  نشاط: s(e, (e) => window.__activityOf(e)) || "",
                  SAP: s(e, (e) => e.sap) || "",
                  "الرقم القومي": s(e, (e) => e.nid) || "",
                  الموقع: s(e, (e) => e.workplace) || "",
                  "مكان السكن": s(e, (e) => geoValue(e, 1)) || "",
                  المركز: s(e, (e) => geoValue(e, 0)) || "",
                  "موقف التشغيل": s(e, (e) => e.empStatus) || "",
                  الوظيفة: s(e, (e) => e.jobAr || e.job) || "",
                  "الدرجة الوظيفية": s(e, (e) => e.org || e.org_depth) || "",
                  "التحاليل المطلوب بدءها": c,
                  "حالة الخدمة": "لم يبدأ",
                  المعمل: a(e, (e) => e.lab),
                  "موقف جهة التحليل": a(e, (e) => e.labStatus),
                });
              }),
              !i.length)
            )
              return void (window.uiToast || console.warn)("لا توجد حالات حالتها «لم يبدأ» في FIT أو PSA حاليًا.");
            i.sort(
              (e, t) =>
                String(e["الموقع"] || "").localeCompare(String(t["الموقع"] || ""), "ar") ||
                String(e["الاسم"] || "").localeCompare(String(t["الاسم"] || ""), "ar"),
            );
            const c = XLSX.utils.book_new(),
              u = [
                ["ملخص الخدمات التي لم تبدأ فقط"],
                ["البند", "العدد"],
                ["إجمالي الأشخاص بدون تكرار", i.length],
                ["FIT لم يبدأ", r],
                ["PSA لم يبدأ", l],
                ["FIT + PSA لم يبدأا لنفس الشخص", d],
                ["إجمالي الخدمات المطلوب بدءها", r + l],
              ],
              p = XLSX.utils.aoa_to_sheet(u);
            (window.__prepareExcelSheet(p, u),
              (p["!cols"] = [{ wch: 38 }, { wch: 16 }]),
              XLSX.utils.book_append_sheet(c, p, "الملخص"),
              window.__testsAudit.appendSheets(c));
            const w = Object.keys(i[0]),
              _ = [w].concat(i.map((e) => w.map((t) => e[t] || ""))),
              m = XLSX.utils.aoa_to_sheet(_);
            ((m["!cols"] = w.map((e) => {
              let t = String(e).length;
              for (let n = 0; n < i.length; n++) t = Math.max(t, String(i[n][e] || "").length);
              return { wch: Math.min(45, Math.max(12, t + 3)) };
            })),
              window.__prepareExcelSheet(m, _),
              XLSX.utils.book_append_sheet(c, m, "لم_يبدأ_FIT_PSA"));
            const f = new Date(),
              g = (e) => ("0" + e).slice(-2),
              h = f.getFullYear() + g(f.getMonth() + 1) + g(f.getDate()) + "_" + g(f.getHours()) + g(f.getMinutes());
            window.__downloadReadyExcel(c, "لم_يبدأ_FIT_PSA_بدون_تكرار_" + i.length + "_شخص_" + h + ".xlsx");
          } catch (e) {
            (console.error("Not-started FIT/PSA export failed:", e),
              (window.uiToast || console.warn)("تعذر تصدير الحالات التي لم تبدأ حاليًا. البيانات الأصلية لم تتأثر."));
          }
      }),
      (window.__openAnalysisPerson = function (e, n) {
        if (!f[n]) return !1;
        const s = t(e.sap || e.nid);
        return (
          !!s &&
          ((f[n].focusPerson = { sap: e.sap, nid: e.nid }),
          (f[n].q = s),
          (f[n].site = ""),
          (f[n].key = "all"),
          (f[n].page = 1),
          window.__orgFilters.clear("analysis:" + n),
          window.openDashboardTab("tests"),
          window.__setAnalysisWorkspace?.(n),
          window.__scheduleTestsRender(!0),
          !0)
        );
      }),
      (window.__analysisView91 = {
        rows: I,
        state: f,
        prepare: P,
        normal: v,
        suspect: y,
        unclassified: function (e, t) {
          return h(e, t) && !v(e, t) && !y(e, t);
        },
      }),
      (window.renderAnalysisPage = U),
      (window.__analysisSemantic = {
        meaningful: s,
        resultBy: r,
        requiredBy: i,
        routeBy: (e, n) => {
          const a = "FIT" === e ? n.fitResult : n.psaResult,
            o = "FIT" === e ? n.fitStatus : n.psaStatus;
          return i(e, n) || s(a) || (/FIT|PSA/i.test(t(o)) && new RegExp(e, "i").test(t(o)));
        },
        startedBy: c,
        fitCupStage: l,
        analysisStartYear: _,
      }));
    for (const e of ["mohLabUpdated", "labHandoverUpdated", "opmLabSnapshotUpdated", "referenceWorkforceUpdated"])
      document.addEventListener(e, () => {
        (X(), V() && window.__scheduleTestsRender());
      });
    document.addEventListener("elAuthStateChanged", (e) => {
      if (e.detail?.locked) {
        (Y.clear(), T.clear(), A.clear(), ($ = null), (R = null), clearTimeout(x));
        for (const e of Object.keys(S)) delete S[e];
      }
    });
    const j = window.render;
    const analysisOwner27=()=>JSON.stringify([window.__opmAuthSid?.(),window.__dashboardRegion,
      window.__regionBasis,window.__banhaQalyoubSubFilter,window.__opmReferenceRevision,window.__dataRevision]);
    function V() {
      return (
        !document.hidden &&
        !!window.opmClinicalScope27?.() &&
        "tests" === document.body.dataset.activeTab &&
        "chronic" !== document.body.dataset.activeInitiative &&
        "1" !== document.body.dataset.checkupsOpen
      );
    }
    function X() {
      ((window.__testsRenderDirty = !0), (window.__testsRenderRevision = (window.__testsRenderRevision || 0) + 1));
    }
    const Y = new Map();
    function B(e) {
      const t = "undefined" != typeof DATA ? DATA : [];
      return [
        t,
        analysisOwner27(),
        t.length,
        t[0],
        t[t.length - 1],
        window.__testsRenderRevision || 0,
        window.__dataRevision || 0,
        window.__LAB_HANDOVER_REVISION__ || 0,
        window.__dashboardRegion || "all",
        window.__banhaQalyoubSubFilter || "all",
        window.__opmReferenceRevision || 0,
        JSON.stringify([...(window.__V50_TEST__?.state?.grades || [])].sort()),
        window.__orgFilters?.revision?.("analysis:" + e) || 0,
        f[e].progressYear,
        T.get(e),
      ];
    }
    if (
      ((window.__markTestsDirty = X),
      (window.__testsRenderDirty = !0),
      (window.__testsRenderRevision = window.__testsRenderRevision || 0),
      (window.__scheduleTestsRender = function (t) {
        (t && X(),
          V() &&
            !window.__testsRenderQueued &&
            ((window.__testsRenderQueued = !0),
            requestAnimationFrame(() =>
              requestAnimationFrame(async () => {
                if (((window.__testsRenderQueued = !1), !V())) return;
                const t = document.documentElement.dataset.analysisWorkspace || "attendance";
                if ("attendance" === t) return (window.renderCombinedAttendance?.(), void E());
                const n = e(t.toLowerCase());
                n &&
                  !n.firstElementChild &&
                  (n.innerHTML = '<p class="opm-analysis-load" role="status">جارٍ تجهيز مؤشرات <bdi>' + t + "</bdi>…</p>");
                const owner27=analysisOwner27();
                try {
                  const prepared=await P(t);
                  if(owner27!==analysisOwner27()){
                    if(V())window.__scheduleTestsRender(true);
                    return;
                  }
                  if (!prepared || !V() || document.documentElement.dataset.analysisWorkspace !== t) return;
                } catch (e) {
                  if(!V()||owner27!==analysisOwner27()||document.documentElement.dataset.analysisWorkspace!==t)return;
                  return (
                    console.error("Analysis preparation", { name: e?.name }),
                    n?.querySelector(".opm-analysis-load") &&
                      (n.innerHTML =
                        '<p class="opm-analysis-load" role="status">تعذّر تجهيز مؤشرات التحليل <button type="button">إعادة المحاولة</button></p>'),
                    void n
                      ?.querySelector(".opm-analysis-load button")
                      ?.addEventListener("click", () => window.__scheduleTestsRender(!0), { once: !0 })
                  );
                }
                E();
                const s = B(t),
                  a = Y.get(t),
                  o = document.getElementById(t.toLowerCase());
                if (!(o?.firstElementChild && a && s.every((e, t) => e === a[t])))
                  try {
                    (window.__OPM_PERF__.run("tests-" + t.toLowerCase(), () => U(t)),
                      Y.set(t, s),
                      (window.__testsRenderDirty = !1));
                  } catch (t) {
                    (console.error("Analysis render", t), window.uiToast?.("تعذر إكمال عرض التحليل؛ حاول مرة أخرى."));
                  }
              }),
            )));
      }),
      document.addEventListener("dataUpdated", function () {
        try {
          window.__analysisStatsCache = null;
        } catch (e) {}
        (X(), V() && window.__scheduleTestsRender(), E());
      }),
      document.addEventListener("attendanceUpdated", function () {
        (X(), V() && window.__scheduleTestsRender(), E());
      }),
      "function" == typeof j && !j.__analysisCanonical)
    ) {
      const e = function () {
        const e = j.apply(this, arguments);
        try {
          window.__analysisStatsCache = null;
        } catch (e) {}
        return (V() && window.__scheduleTestsRender(), e);
      };
      ((e.__analysisCanonical = !0), (window.render = e));
    }
    (document.addEventListener("visibilitychange", () => {
      V() && window.__scheduleTestsRender();
    }),
      document.addEventListener(
        "DOMContentLoaded",
        function () {
          (V() && window.__scheduleTestsRender(!0), E());
        },
        { once: !0 },
      ),
      (window.renderAnalysisPage = function (e) {
        if ((e || "FIT") === document.documentElement.dataset.analysisWorkspace) return window.__scheduleTestsRender();
      }),
      (function () {
        var e = window.openDashboardTab;
        "function" != typeof e ||
          e.__analysisLazy ||
          ((window.openDashboardTab = function (t) {
            var n = e.apply(this, arguments);
            return ("tests" === t && "function" == typeof window.__scheduleTestsRender && window.__scheduleTestsRender(), n);
          }),
          (window.openDashboardTab.__analysisLazy = !0),
          (window.showTab = window.openDashboardTab));
      })());
  })(); /* opm-v52-data-sources-config-d8b9bc62c2fe.js */
  ((window.CHRONIC_API_URL = window.CHRONIC_API_URL || window.OPM_CONFIG.chronic),
    (window.OPM_GATEWAY_URL = window.OPM_GATEWAY_URL || window.OPM_CONFIG.gateway)); /* opm-chronic-values-v57-60cc8c306352.js */
  (() => {
    "use strict";
    const e = (e) =>
        String(e ?? "")
          .normalize("NFKC")
          .replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e)))
          .replace(/[۰-۹]/g, (e) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(e)))
          .replace(/[\u200e\u200f\ufeff]/g, "")
          .trim(),
      t = (t) =>
        e(t)
          .toLowerCase()
          .replace(/[أإآ]/g, "ا")
          .replace(/ى/g, "ي")
          .replace(/[^\p{L}\p{N}]/gu, ""),
      r = new Set(
        [
          "creatinine",
          "creat",
          "serum creatinine",
          "كرياتينين",
          "الكرياتينين",
          "hba",
          "hba1c",
          "السكر التراكمي",
          "egfr",
          "gfr",
          "hdl",
          "ldl",
          "tg",
          "tc",
          "cholesterol",
          "cholesterol (TC)",
          "total cholesterol",
          "triglycerides",
          "سكر عشوائي",
          "السكر العشوائي",
          "random blood sugar",
          "rbs",
          "الضغط الانقباضي",
          "الضغط الانبساطي",
          "systolic",
          "diastolic",
          "urea",
          "uric acid",
        ].map(t),
      );
    function s(e) {
      return r.has(t(e));
    }
    function n(t) {
      if ("[object Date]" === Object.prototype.toString.call(t)) return !0;
      const r = e(t);
      return (
        /^Date\s*\(/i.test(r) ||
        /^\d{4}[-/.]\d{1,2}[-/.]\d{1,2}(?:[T\s]|$)/.test(r) ||
        /^\d{1,2}[-/.]\d{1,2}[-/.]\d{4}(?:[T\s]|$)/.test(r) ||
        /^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s/i.test(r)
      );
    }
    function a(t, r) {
      const a = s(r) && n(t);
      return {
        invalid: a,
        value: a ? "" : t,
        raw: t,
        message: a ? "ورد تاريخ في عمود " + String(r) + " بدل قراءة تحليل: " + e(t) + " · راجع القيمة في المصدر." : "",
      };
    }
    window.__opmChronicValues = Object.freeze({
      isMeasurement: s,
      isDate: n,
      number: function (t) {
        if (n(t)) return NaN;
        let r = e(t).replace(/٫/g, ".").replace(/٬/g, ",");
        r = /^[<>≤≥]?\s*[-+]?\d+,\d{1,2}(?:\s*(?:%|mg\/dl|mmol\/l|mmhg))?$/i.test(r)
          ? r.replace(",", ".")
          : r.replace(/,(?=\d{3}(?:\D|$))/g, "");
        const s = r.match(
          /^[<>≤≥]?\s*([-+]?\d+(?:\.\d+)?(?:e[-+]?\d+)?)\s*(?:%|mg\s*\/\s*d[lL]|mmol\s*\/\s*[lL]|mg\s*\/\s*[lL]|mmhg)?$/i,
        );
        return s && Number.isFinite(Number(s[1])) ? Number(s[1]) : NaN;
      },
      inspect: a,
      exportData: function (e, t) {
        let r = !1;
        const s = t.map((t) => {
          const s = [];
          return {
            values: t.map((t, n) => {
              const i = a(t, e[n]);
              return (i.invalid && ((r = !0), s.push(i.message)), i.value);
            }),
            notes: s,
          };
        });
        return [r ? [...e, "مراجعة قيم المصدر"] : [...e], ...s.map(({ values: e, notes: t }) => (r ? [...e, t.join(" | ")] : e))];
      },
    });
  })(); /* opm-v52-chronic-independent-source-7b420e6a359e.js */
  !(function () {
    "use strict";
    const t = "1OPM27_SCOPED_CHRONIC_______________________",
      e = "https://docs.google.com/spreadsheets/d/" + t + "/edit",
      r = { sourceId: t, url: e, loaded: !1, loading: !1, checkedAt: "", count: null, error: "" };
    let n = null,
      o = "";
    const a = (t) =>
        String(t ?? "")
          .normalize("NFKC")
          .replace(/[\u200e\u200f\ufeffـ]/g, "")
          .replace(/[أإآ]/g, "ا")
          .replace(/ى/g, "ي")
          .replace(/[\s_]+/g, " ")
          .trim()
          .toLowerCase(),
      i = {
        sap: ["sap", "الساب", "ساب", "رقم الساب", "كود الموظف"],
        الاسم: ["الاسم", "اسم", "اسم الموظف", "اسم العامل", "name"],
        التاريخ: ["التاريخ", "تاريخ الزيارة", "تاريخ الكشف", "date", "visit date"],
        اليوزر: ["اليوزر", "user", "username"],
        الموقع: ["الموقع", "مكان العمل", "موقع العمل", "workplace", "work place"],
        "مريض سكر": ["مريض سكر", "diabetes"],
        "مريض ضغط": ["مريض ضغط", "hypertension"],
        "مريض قلب": ["مريض قلب", "heart disease"],
        "سكر عشوائي": ["سكر عشوائي", "السكر العشوائي", "random blood sugar", "rbs"],
        "الضغط الانقباضي": ["الضغط الانقباضي", "ضغط انقباضي", "systolic"],
        "الضغط الانبساطي": ["الضغط الانبساطي", "ضغط انبساطي", "diastolic"],
        gender: ["gender", "النوع", "الجنس"],
        age: ["age", "العمر", "السن"],
        mobile: ["mobile", "الموبايل", "رقم التليفون", "الهاتف"],
        nationalId: ["nationalId", "national id", "nid", "الرقم القومي", "رقم قومي"],
        org_depth: ["org_depth", "org depth", "الدرجة الوظيفية"],
        hba: ["hba", "hba1c", "السكر التراكمي"],
        egfr: ["egfr", "eGFR"],
      },
      s = ["sap", "الاسم", "التاريخ", "مريض سكر", "مريض ضغط", "مريض قلب", "سكر عشوائي", "الضغط الانقباضي", "الضغط الانبساطي"];
    function c(t) {
      const e = t
          .map((t) => String(t.label ?? "").trim())
          .map((t) => Object.keys(i).find((e) => i[e].some((e) => a(e) === a(t))) || t),
        r = s.filter((t) => !e.includes(t));
      if (r.length) throw new Error("الشيت الجديد يحتاج مراجعة أسماء الأعمدة: " + r.join("، "));
      for (const t of Object.keys(i))
        if (e.filter((e) => e === t).length > 1) throw new Error("اسم عمود مكرر في مصدر المزمنة: " + t);
      return e;
    }
    function d(e = !1) {
      return window
        .__opmReadGviz(
          "https://docs.google.com/spreadsheets/d/" +
            t +
            "/gviz/tq?headers=1&tq=" +
            encodeURIComponent(e ? "select * limit 0" : "select *"),
          { priority: 5 },
        )
        .then((r) =>
          (function (e, r) {
            if ("error" === e?.status) {
              const t = (e.errors || []).map((t) => t.reason || "").join(" ");
              if (/access|denied|auth/i.test(t))
                throw new Error("لا توجد صلاحية قراءة لشيت الأمراض المزمنة الجديد. تحقق من حساب Google المصرح له بالملف.");
              throw new Error(
                "تعذر قراءة شيت الأمراض المزمنة الجديد: " +
                  ((e.errors || []).map((t) => t.message || t.reason).join("، ") || "استجابة غير صالحة"),
              );
            }
            if (!e?.table || !Array.isArray(e.table.cols) || !Array.isArray(e.table.rows))
              throw new Error("استجابة شيت الأمراض المزمنة الجديد غير صالحة");
            const n = c(e.table.cols);
            if (r) return { headers: n };
            const a = e.gw?.hash || "";
            if (a && a === o && window.chronicHasRows?.())
              return {
                unchanged: !0,
                count: window.chronicRowCount(),
                checkedAt: new Date().toISOString(),
                updatedAt: e.gw?.changedAt || "",
                dataFingerprint: a,
                sourceId: t,
                directHash: a,
              };
            const i = e.table.rows
              .map((t) =>
                n.map((e, r) =>
                  "التاريخ" === e
                    ? (function (t) {
                        if (!t) return "";
                        const e = t.v;
                        if (e instanceof Date && !isNaN(e))
                          return (
                            e.getFullYear() +
                            "-" +
                            String(e.getMonth() + 1).padStart(2, "0") +
                            "-" +
                            String(e.getDate()).padStart(2, "0")
                          );
                        const r = String(e ?? "").match(/^Date\((\d{4}),(\d{1,2}),(\d{1,2})(?:,.*)?\)$/);
                        return r
                          ? r[1] + "-" + String(+r[2] + 1).padStart(2, "0") + "-" + String(+r[3]).padStart(2, "0")
                          : (e ?? t.f ?? "");
                      })(t.c?.[r])
                    : (t.c?.[r]?.v ?? ""),
                ),
              )
              .filter((t) => t.some((t) => String(t ?? "").trim()));
            if (!i.length) throw new Error("المصدر الجديد لم يرجع سجلات؛ لم يتم استبدال آخر نسخة سليمة.");
            return {
              headers: n,
              rows: i,
              checkedAt: new Date().toISOString(),
              updatedAt: e.gw?.changedAt || "",
              dataFingerprint: a,
              directHash: a,
              sourceId: t,
            };
          })(r, e),
        );
    }
    function u(t, n) {
      const o = document.getElementById("chronicSourceStatus");
      o &&
        (n || t) &&
        (o.textContent = n
          ? window.chronicHasRows?.()
            ? "تعذر التحديث · معروض آخر سحب ناجح من المصدر الجديد"
            : "المصدر الجديد لم يتصل بعد"
          : t);
      const a = document.getElementById("chronicStatusDot");
      a && (a.classList.toggle("error", !!n), a.classList.toggle("ok", !n && r.loaded));
      let i = document.getElementById("chronicSourceNotice");
      if (!i) {
        const t = document.getElementById("chronicPanel");
        if (!t) return;
        ((i = document.createElement("div")),
          (i.id = "chronicSourceNotice"),
          (i.className = "chronic-source-notice"),
          i.setAttribute("role", "status"));
        const r = document.createElement("span"),
          n = document.createElement("a");
        ((n.href = e),
          (n.target = "_blank"),
          (n.rel = "noopener noreferrer"),
          (n.textContent = "فتح الشيت"),
          i.append(r, n),
          t.prepend(i));
      }
      ((i.hidden = !n), (i.querySelector("span").textContent = n ? t : ""));
    }
    function h() {
      return (u("جاري قراءة شيت الأمراض المزمنة مباشرة…", !1), d());
    }
    const l = "dashboard_chronic_api_state_v1",
      w = () => String(window.CHRONIC_API_URL || "").trim();
    function g() {
      try {
        return JSON.parse(localStorage.getItem(l) || "null") || {};
      } catch (t) {
        return {};
      }
    }
    function m(t, e) {
      const r = w();
      return window.__opmReadApiJSON(r + (r.includes("?") ? "&" : "?") + t, e || 9e4).then((t) => {
        if (!t || !1 === t.ok) throw Error("خدمة الأمراض المزمنة: " + (t?.error || "استجابة غير صالحة"));
        return t;
      });
    }
    async function p(t, e) {
      let r;
      for (let n = 1; n <= (e || 3); n++)
        try {
          return await m(t);
        } catch (t) {
          ((r = t), n < (e || 3) && (await new Promise((t) => setTimeout(t, 500 * n))));
        }
      throw r;
    }
    function f(t) {
      return t.map((t) => {
        const e = a(t);
        return Object.keys(i).find((t) => i[t].some((t) => a(t) === e)) || String(t);
      });
    }
    async function y() {
      const t = await p("meta=1", 2);
      return (
        (r.mode = "api"),
        {
          initiative: "chronic",
          version: String(t.version || ""),
          dataFingerprint: String(t.dataFingerprint || ""),
          updatedAt: t.updatedAt || "",
          updatedAtFormatted: t.updatedAtFormatted || "",
          totalRows: null != t.totalRows ? Number(t.totalRows) : null,
          chunkCount: Number(t.chunkCount) || 1,
          chunkRows: Number(t.chunkRows) || 4e3,
          headers: t.headers || null,
          quality: t.quality || null,
          sourceAhead: !!t.sourceAhead,
          syncPending: !!t.syncPending,
          syncError: t.syncError || "",
          syncStatusNotice: t.syncStatusNotice || "",
          checkedAt: t.lastCheckAt || new Date().toISOString(),
          directSource: !1,
        }
      );
    }
    async function S(e) {
      let n = await y();
      if (n.sourceAhead && !n.syncPending)
        try {
          (await m("forceSync=1", 9e4), (n = await y()));
        } catch (t) {
          console.warn("forceSync الأمراض المزمنة", t);
        }
      r.quality = n.quality;
      const o = g();
      if (
        (n.dataFingerprint && o.dataFingerprint
          ? n.dataFingerprint === o.dataFingerprint
          : o.version && o.version === n.version) &&
        window.chronicHasRows?.() &&
        Number(window.chronicRowCount?.()) === Number(n.totalRows)
      )
        return {
          unchanged: !0,
          version: n.version,
          updatedAt: n.updatedAt,
          checkedAt: new Date().toISOString(),
          count: n.totalRows,
          syncPending: !!n.syncPending,
          syncError: n.syncError || "",
        };
      for (let e = 1; e <= 2; e++) {
        const r = Math.max(1, n.chunkCount),
          o = new Array(r);
        let a = 0,
          i = null,
          c = !1;
        const d = async () => {
          for (; a < r && !c; ) {
            const t = a++,
              e = await p("chunk=" + t + "&snapshot=" + encodeURIComponent(n.version), 3);
            if (String(e.version) !== n.version) return void (c = !0);
            if (!Array.isArray(e.rows)) throw new Error("قطعة غير صالحة من خدمة الأمراض المزمنة");
            if (Number(e.chunk) !== t || Number(e.totalRows) !== Number(n.totalRows) || Number(e.chunkCount) !== r)
              throw new Error("بيان قطعة المزمنة غير متطابق.");
            if (i && JSON.stringify(i) !== JSON.stringify(e.headers)) throw new Error("أعمدة قطع المزمنة مختلفة.");
            if (!Array.isArray(e.headers) || e.rows.some((t) => !Array.isArray(t) || t.length !== e.headers.length))
              throw new Error("صف مزمنة غير مطابق للأعمدة.");
            if (n.headers && JSON.stringify(n.headers) !== JSON.stringify(e.headers))
              throw new Error("أعمدة المزمنة لا تطابق بيان النسخة.");
            if (e.rows.length !== Math.max(0, Math.min(n.chunkRows, Number(n.totalRows) - t * n.chunkRows)))
              throw new Error("قطعة المزمنة غير مكتملة.");
            ((o[t] = e.rows), e.headers && (i = e.headers));
          }
        };
        if ((await Promise.all(Array.from({ length: Math.min(3, r) }, d)), c)) {
          if (1 === e) {
            const t = await y();
            ((n.version = t.version),
              (n.chunkCount = t.chunkCount),
              (n.chunkRows = t.chunkRows),
              (n.headers = t.headers),
              (n.totalRows = t.totalRows),
              (n.updatedAt = t.updatedAt));
            continue;
          }
          throw new Error("تغيّرت بيانات الشيت أثناء التحميل؛ أعد المحاولة بعد لحظات.");
        }
        const u = [].concat(...o);
        if (null != n.totalRows && u.length !== n.totalRows)
          throw new Error(
            "عدد السجلات المستلمة (" + u.length + ") لا يطابق المصدر (" + n.totalRows + "). تم الإبقاء على آخر نسخة سليمة.",
          );
        if (!u.length) throw new Error("المصدر الجديد لم يرجع سجلات؛ لم يتم استبدال آخر نسخة سليمة.");
        const h = f(i || n.headers || []),
          l = s.filter((t) => !h.includes(t));
        if (l.length) throw new Error("الشيت الجديد يحتاج مراجعة أسماء الأعمدة: " + l.join("، "));
        return {
          headers: h,
          rows: u,
          checkedAt: new Date().toISOString(),
          updatedAt: n.updatedAt,
          version: n.version,
          dataFingerprint: String(n.dataFingerprint || ""),
          syncPending: !!n.syncPending,
          syncError: n.syncError || "",
          sourceId: t,
        };
      }
    }
    function A(t) {
      const e = g();
      t && (t.syncPending || t.sourceAhead)
        ? u(
            t.syncError ? "تعذر إكمال التحديث · آخر نسخة سليمة محفوظة" : "جارٍ تجهيز تحديث المصدر · آخر نسخة سليمة محفوظة",
            !!t.syncError,
          )
        : t &&
          t.version &&
          e.version === t.version &&
          window.chronicHasRows?.() &&
          u("متصل • " + Number(window.chronicRowCount?.() || 0).toLocaleString("en-US") + " سجل • مطابق لآخر نسخة في المصدر", !1);
    }
    window.__chronicSheet = {
      id: t,
      url: e,
      state: r,
      load: async function ({signal}={}) {
        const yr = OPM27.year("chronic"),
          epoch = OPM27.epoch(), revision=OPM27.chronicRevision();
        const packet = await OPM27.call("chronic", { year: yr }, signal);
        if(signal?.aborted)throw new DOMException("تم تغيير نطاق العرض","AbortError");
        if (yr !== OPM27.year("chronic") || epoch !== OPM27.epoch() || revision !== OPM27.chronicRevision()) throw Error("تغير نطاق العرض");
        OPM27.setChronicYears(packet.years);
        const headers = packet.blank ? packet.headers : c(packet.headers.map((label) => ({ label })));
        const data = {
          headers,
          rows: packet.rows,
          checkedAt: new Date().toISOString(),
          count: packet.rows.length,
          year: yr,
          epoch, revision,
          blank: packet.blank,
        };
        r.loaded = true;
        r.checkedAt = data.checkedAt;
        r.count = data.count;
        r.error = "";
        return data;
      },
      meta: async function () {
        return { initiative: "chronic", updatedAt: "", totalRows: null, checkedAt: new Date().toISOString() };
      },
      commit: function (t) {
        if ((t?.directHash && (o = t.directHash), t && t.version))
          try {
            localStorage.setItem(
              l,
              JSON.stringify({
                version: t.version,
                dataFingerprint: String(t.dataFingerprint || ""),
                updatedAt: t.updatedAt || "",
                count: t.unchanged ? t.count : t.rows.length,
                savedAt: new Date().toISOString(),
              }),
            );
          } catch (t) {}
      },
      saved: g,
      apiUrl: w,
    };
  })(); /* opm-v52-block-042-b36607f57f39.js */
  !(function () {
    window.SHEET_API_URL = window.SHEET_API_URL || window.OPM_CONFIG.oncology;
    var t = null,
      e = { cancer: null, chronic: null },
      n = null,
      r = null,
      a = !1,
      o = { cancer: !1, chronic: !1 },
      i = !1,
      c = null,
      s = 0,
      d = { cancer: null, chronic: null },
      u = { cancer: null, chronic: null },
      l = "",
      h = "";
    try {
      ((h = localStorage.getItem("dashboard_last_successful_sync_at") || ""),
        (l = localStorage.getItem("dashboard_last_server_check_at") || ""));
    } catch (t) {}
    function w(t, e, n) {
      var r = document.getElementById(t);
      if (r) {
        r.className = "dual-status " + (n || "");
        var a = r.querySelector(".dual-check"),
          o = r.querySelector(".dual-label");
        (o && (o.textContent = e), (r.title = String(e || "")), a && (a.textContent = "ok" === n ? "✓" : ""));
      }
    }
    function g(t) {
      if (!t) return "—";
      try {
        return new Date(t).toLocaleString("ar-EG", { timeZone: "Africa/Cairo" });
      } catch (e) {
        return String(t);
      }
    }
    function f(t) {
      var n = e[t] && e[t].updatedAt,
        r = u[t];
      try {
        var a =
            "cancer" === t
              ? "dashboard_cancer_meta_v2"
              : "dashboard_chronic_meta_v2_1OPM27_SCOPED_CHRONIC_______________________",
          o = JSON.parse(localStorage.getItem(a) || "null");
        o &&
          (!n && o.updatedAt && (n = o.updatedAt),
          "cancer" === t && null != o.rawCount
            ? (r = Number(o.rawCount))
            : null == r && null != o.count && (r = Number(o.count)));
      } catch (t) {}
      return {
        updatedAt: n || "",
        count: r,
        dataFingerprint: String(
          e[t]?.dataFingerprint ||
            ("chronic" === t ? window.__chronicSheet?.saved?.().dataFingerprint : "") ||
            o?.dataFingerprint ||
            "",
        ),
        version: "cancer" === t ? I("oncology") : window.__chronicSheet?.saved?.().version || (o && o.version) || "",
      };
    }
    function p(e, n) {
      var r = document.getElementById("dualUpdateNotice"),
        a = document.getElementById("dualRefreshBtn");
      (r &&
        ((r.className = ""),
        (r.dataset.state = e || ""),
        "available" === e
          ? ((r.className = "visible"), (r.textContent = n || "يوجد تحديث جديد في مصدر البيانات"))
          : "up-to-date" === e
            ? ((r.className = "visible up-to-date"), (r.textContent = n || "البيانات محدثة"))
            : "checking" === e
              ? ((r.className = "visible"), (r.textContent = n || "جاري فحص التحديثات…"))
              : "server-note" === e
                ? ((r.className = "visible"), (r.textContent = n || ""))
                : (r.textContent = "")),
        r && (r.title = r.textContent || ""),
        a &&
          (a.classList.remove("update-only"),
          a.classList.add("always-show"),
          (a.style.display = "inline-flex"),
          t || ((a.disabled = !1), (a.textContent = o.cancer || o.chronic ? "تحديث البيانات" : "↻ تحديث"))));
    }
    async function y(t) {
      if ("chronic" === t) return window.__chronicSheet.meta();
      var e = await N(C("initiative=" + encodeURIComponent(t) + "&meta=1"), 12e4);
      if (!e || !1 === e.ok) throw new Error((e && e.error) || "فشل meta");
      return {
        updatedAt: e.updatedAt || "",
        updatedAtFormatted: e.updatedAtFormatted || "",
        syncStatusNotice: e.syncStatusNotice || "",
        totalRows: null != e.totalRows ? Number(e.totalRows) : null,
        version: String(e.version || e.dataFingerprint || ""),
        dataFingerprint: String(e.dataFingerprint || ""),
        sourceAhead: !!e.sourceAhead,
        syncPending: !!e.syncPending,
        syncError: e.syncError || "",
        initiative: e.initiative || t,
        checkedAt: e.lastCheckAt || e.builtAt || new Date().toISOString(),
      };
    }
    const m = { cancer: "", chronic: "" };
    let v = 0,
      A = 0,
      S = 0;
    function _(e) {
      return !1 === navigator.onLine
        ? (p("server-note", "بدون اتصال · آخر بيانات سليمة محفوظة"), Promise.resolve(null))
        : (Date.now() < A && !e?.showChecking) || t
          ? Promise.resolve(null)
          : c ||
            (c = (async function (e) {
              if (((e = e || {}), !t))
                try {
                  e.showChecking && p("checking");
                  var n = await Promise.allSettled([y("oncology"), y("chronic")]),
                    r = "fulfilled" === n[0].status ? n[0].value : null,
                    a = "fulfilled" === n[1].status ? n[1].value : null;
                  if (
                    (r || w("dualCancerStatus", "الأورام · تعذر الاتصال", "error"),
                    a || w("dualChronicStatus", "المزمنة · تعذر الاتصال", "error"),
                    !r && !a)
                  )
                    throw new Error("تعذر الاتصال بمصدري البيانات.");
                  ((v = r && a ? 0 : Math.min(v + 1, 4)),
                    (A = Date.now() + (v ? Math.min(18e4, 15e3 * 2 ** v) : 15e3)),
                    r && (d.cancer = r),
                    a && (d.chronic = a));
                  var c = f("cancer"),
                    u = f("chronic");
                  const F = (t, e, n) => {
                    if (!t) return !1;
                    const r = e.dataFingerprint || m[n];
                    return t.dataFingerprint && r
                      ? t.dataFingerprint !== r
                      : t.version && t.version === e.version
                        ? (t.dataFingerprint && (m[n] = t.dataFingerprint), !1)
                        : t.version
                          ? !e.version || t.version !== e.version
                          : !!(
                              (function (t, e) {
                                if (!t) return !1;
                                if (!e) return !0;
                                try {
                                  var n = Date.parse(t),
                                    r = Date.parse(e);
                                  return !isNaN(n) && (!!isNaN(r) || n > r + 500);
                                } catch (n) {
                                  return String(t) !== String(e);
                                }
                              })(t.updatedAt, e.updatedAt) ||
                              (null != t.totalRows && null != e.count && Number(t.totalRows) !== Number(e.count))
                            );
                  };
                  (r && (o.cancer = (!!r.sourceAhead && !r.syncPending) || F(r, c, "cancer")),
                    a && (o.chronic = (!!a.sourceAhead && !a.syncPending) || F(a, u, "chronic")),
                    (l = new Date().toISOString()));
                  try {
                    localStorage.setItem("dashboard_last_server_check_at", l);
                  } catch (t) {}
                  if ((T = document.getElementById("dualRefreshTime"))) {
                    var h =
                        (r && (r.updatedAtFormatted || g(r.updatedAt))) || (a && (a.updatedAtFormatted || g(a.updatedAt))) || "",
                      S = g(l);
                    ((T.textContent = (r && a ? "آخر اتصال ناجح: " : "آخر اتصال جزئي: ") + S),
                      (T.title = "تم الاتصال بالخادم بنجاح الآن" + (h ? " — آخر تغيير فعلي في الصفوف: " + h : "") + "."));
                  }
                  var _ = o.cancer || o.chronic,
                    E = document.getElementById("dualRefreshBar");
                  if ((E && (_ ? E.classList.add("has-pending") : E.classList.remove("has-pending")), _)) {
                    var C = [];
                    (o.cancer && C.push("الأورام"), o.chronic && C.push("المزمنة"));
                    var b =
                      (o.cancer && r && (r.updatedAtFormatted || g(r.updatedAt))) ||
                      (o.chronic && a && (a.updatedAtFormatted || g(a.updatedAt))) ||
                      "";
                    (p("available", "تحديث جديد متاح (" + C.join(" + ") + ")" + (b ? " — " + b : "")),
                      r && o.cancer && w("dualCancerStatus", "الأورام • تحديث جديد", "update-available"),
                      a && o.chronic && w("dualChronicStatus", "المزمنة • تحديث جديد", "update-available"));
                    var R = Math.max(s, (o.cancer && U) || 0, (o.chronic && q) || 0);
                    (i || e.applyNow) &&
                      Date.now() >= R &&
                      !t &&
                      ((i = !1),
                      p("available", "جارٍ تطبيق التحديث تلقائيًا…"),
                      e.applyNow
                        ? await z({ reason: "auto-pending" })
                        : setTimeout(() => z({ reason: "auto-pending" }).catch(console.warn), 600));
                  } else {
                    var D =
                      (r && (r.updatedAtFormatted || g(r.updatedAt))) ||
                      (a && (a.updatedAtFormatted || g(a.updatedAt))) ||
                      g(c.updatedAt || u.updatedAt);
                    ((r && r.syncStatusNotice) || (a && a.syncStatusNotice),
                      r && w("dualCancerStatus", "الأورام • متصل", "ok"),
                      a && w("dualChronicStatus", "المزمنة • متصل", "ok"),
                      a &&
                        o.chronic &&
                        (a.syncPending || a.sourceAhead) &&
                        w(
                          "dualChronicStatus",
                          a.syncError ? "المزمنة · تعذر إكمال التحديث" : "المزمنة · جارٍ تجهيز التحديث",
                          a.syncError ? "error" : "loading",
                        ),
                      r && o.cancer && (r.syncPending || r.sourceAhead)
                        ? (w(
                            "dualCancerStatus",
                            r.syncError ? "الأورام · تعذر إكمال التحديث" : "الأورام · جارٍ تجهيز التحديث",
                            r.syncError ? "error" : "loading",
                          ),
                          p(
                            "server-note",
                            r.syncError
                              ? "تعذر إكمال تحديث الأورام · آخر نسخة سليمة محفوظة"
                              : "الشيت اتغيّر · جارٍ تجهيز بيانات الأورام الجديدة",
                          ))
                        : a && o.chronic && (a.syncPending || a.sourceAhead)
                          ? p(
                              "server-note",
                              a.syncError
                                ? "تعذر إكمال تحديث المزمنة · آخر نسخة سليمة محفوظة"
                                : "الشيت اتغيّر · جارٍ تجهيز بيانات المزمنة الجديدة",
                            )
                          : p(
                              "server-note",
                              r && a
                                ? a.version
                                  ? "المصدران متاحان · البيانات مطابقة لآخر نسخة في المصدرين"
                                  : "المصدران متاحان · اضغط تحديث لسحب أحدث بيانات المزمنة"
                                : "اتصال جزئي · آخر نسخة ناجحة محفوظة للمصدر الآخر",
                            ));
                    var N = document.getElementById("dualUpdateNotice");
                    N && (N.title = D ? "آخر تغيير فعلي في الصفوف: " + D : "تم التحقق من المصدر بنجاح.");
                  }
                  var k = [];
                  (r &&
                    o.cancer &&
                    (r.syncPending || r.sourceAhead) &&
                    (w(
                      "dualCancerStatus",
                      r.syncError ? "الأورام · تعذر إكمال التحديث" : "الأورام · جارٍ تجهيز التحديث",
                      r.syncError ? "error" : "loading",
                    ),
                    k.push("الأورام")),
                    a &&
                      o.chronic &&
                      (a.syncPending || a.sourceAhead) &&
                      (w(
                        "dualChronicStatus",
                        a.syncError ? "المزمنة · تعذر إكمال التحديث" : "المزمنة · جارٍ تجهيز التحديث",
                        a.syncError ? "error" : "loading",
                      ),
                      k.push("المزمنة")));
                  var L = document.getElementById("dualUpdateNotice");
                  return (
                    k.length &&
                      L &&
                      !L.textContent.includes("آخر نسخة سليمة") &&
                      (L.textContent += " · " + k.join(" + ") + ": آخر نسخة سليمة محفوظة لحين اكتمال التحديث"),
                    { pending: o, remote: d }
                  );
                } catch (t) {
                  var T;
                  return (
                    (v = Math.min(v + 1, 4)),
                    (A = Date.now() + Math.min(18e4, 15e3 * 2 ** v)),
                    console.warn("فحص التحديثات:", t),
                    p("server-note", "تعذر الاتصال · البيانات السابقة محفوظة"),
                    (T = document.getElementById("dualRefreshTime")) &&
                      (T.textContent = l ? "آخر اتصال ناجح سابق: " + g(l) : "لم يصل تأكيد اتصال ناجح بالمصدر بعد"),
                    null
                  );
                }
            })(e).finally(function () {
              c = null;
            }));
    }
    function E() {
      (n && clearInterval(n),
        r && clearTimeout(r),
        (n = setInterval(
          function () {
            "visible" !== document.visibilityState ||
              document.documentElement.classList.contains("el-auth-locked") ||
              !1 === navigator.onLine ||
              window.OPM_QURAN?.isOpen?.() ||
              _();
          },
          /^(slow-2g|2g)$/.test(navigator.connection?.effectiveType || "") || navigator.connection?.saveData ? 12e4 : 6e4,
        )),
        (r = setTimeout(function () {
          ((r = null),
            document.hidden ||
              document.documentElement.classList.contains("el-auth-locked") ||
              !1 === navigator.onLine ||
              ((i = !0), _({ showChecking: !1 })));
        }, 15e3)),
        a ||
          ((a = !0),
          document.addEventListener("visibilitychange", function () {
            "visible" !== document.visibilityState ||
              document.documentElement.classList.contains("el-auth-locked") ||
              ((i = !0), _());
          })));
    }
    function C(t) {
      var e = window.SHEET_API_URL,
        n = [
          "nocache=1",
          "cachebust=1",
          "_t=" + Date.now(),
          "_r=" + Math.random().toString(36).slice(2, 10),
          "v=" + encodeURIComponent(String(window.__DASH_BUILD || "20260916")),
        ].join("&");
      return e + (e.indexOf("?") > -1 ? "&" : "?") + t + "&" + n;
    }
    function b(t) {
      return new Promise(function (e) {
        setTimeout(e, t);
      });
    }
    (window.addEventListener("online", function () {
      (clearTimeout(S),
        (S = setTimeout(() => {
          if (document.hidden || document.documentElement.classList.contains("el-auth-locked") || !1 === navigator.onLine) return;
          ((A = 0), (i = !0), _({ showChecking: !0 }));
          const t = window.__ATTENDANCE_STATE__;
          !t?.loaded && window.loadAttendanceFromSheet?.(!1)?.catch?.(() => {});
        }, 1800)));
    }),
      window.addEventListener("offline", () => {
        (clearTimeout(S), p("server-note", "بدون اتصال · آخر بيانات سليمة محفوظة"));
      }),
      document.addEventListener("elAuthStateChanged", function (t) {
        t.detail &&
          !t.detail.locked &&
          window.__ROCKET_BOOT_CACHE__ &&
          ((i = !0),
          setTimeout(() => {
            document.documentElement.classList.contains("el-auth-locked") || _();
          }, 2200));
      }),
      (window.checkForDataUpdates = _),
      (window.startUpdateMonitor = E));
    var R = null;
    async function D() {
      return (
        R ||
        ((R = (async function () {
          var t = await N(C("forceSync=1&initiative=oncology"), 12e4);
          if (!t || !1 === t.ok) throw new Error((t && t.error) || "فشل مزامنة المصدر");
          return !0;
        })().finally(function () {
          R = null;
        })).catch(function () {}),
        R)
      );
    }
    function N(t, e) {
      return window.__opmReadApiJSON(t, e);
    }
    async function k(t, e, n) {
      e = e ?? 2;
      for (var r = null, a = 1; a <= e; a++)
        try {
          if (!1 === navigator.onLine) throw new Error("بدون اتصال · آخر بيانات سليمة محفوظة");
          return await N(t, n || 9e4);
        } catch (t) {
          ((r = t),
            console.warn("محاولة " + a + "/" + e + " فشلت:", t && t.message),
            !1 !== navigator.onLine && a < e && (await b(1800 * 2 ** (a - 1) + 500 * Math.random())));
        }
      throw r || new Error("فشل السحب");
    }
    function L(t) {
      return window.__opmDate.parse(t, "dmy");
    }
    function T(t) {
      if (!t || "object" != typeof t) return t;
      (window.__captureSurveyDate(t),
        (function () {
          var e,
            n,
            r,
            a,
            o = [
              "تاريخ الاستبيان",
              "date",
              "التاريخ",
              "تاريخ الظهور",
              "تاريخ ظهور الفحص",
              "تاريخ الفحص",
              "Survey Date",
              "surveyDate",
              "survey_date",
            ];
          for (e = 0; e < o.length; e++)
            if (null != t[(n = o[e])] && "" !== t[n]) {
              if ((a = L(t[n])) && /^\d{4}-\d{2}-\d{2}/.test(String(a))) return void (t.date = String(a).slice(0, 10));
              if (a) return void (t.date = a);
            }
          try {
            var i = Object.keys(t);
            for (e = 0; e < i.length; e++)
              if (
                ((n = i[e]),
                /تاريخ|date/i.test(n) &&
                  (!/نتيجة|result|تنفيذ|exec|start|سحب|sample/i.test(n) || /استبيان|ظهور|فحص/i.test(n)) &&
                  null != (r = t[n]) &&
                  "" !== r &&
                  (a = L(r)) &&
                  /^\d{4}-\d{2}-\d{2}/.test(String(a)))
              )
                return void (t.date = String(a).slice(0, 10));
          } catch (t) {}
        })(),
        t.date && (t.date = L(t.date)),
        t.sampleDate ? (t.sampleDate = L(t.sampleDate)) : t["تاريخ السحب"] && (t.sampleDate = L(t["تاريخ السحب"])),
        t.labStartDate
          ? (t.labStartDate = L(t.labStartDate))
          : (t["تاريخ بدء التحليل"] || t["تاريخ التنفيذ"]) && (t.labStartDate = L(t["تاريخ بدء التحليل"] || t["تاريخ التنفيذ"])),
        null == t.status && (t.status = ""));
      try {
        var e = "";
        if (
          (null != t.org_depth && "" !== String(t.org_depth).trim()
            ? (e = String(t.org_depth).trim())
            : null != t.orgDepth && "" !== String(t.orgDepth).trim()
              ? (e = String(t.orgDepth).trim())
              : null != t["الدرجة الوظيفية"] && "" !== String(t["الدرجة الوظيفية"]).trim()
                ? (e = String(t["الدرجة الوظيفية"]).trim())
                : null != t["المستوى الوظيفي"] &&
                  "" !== String(t["المستوى الوظيفي"]).trim() &&
                  (e = String(t["المستوى الوظيفي"]).trim()),
          e)
        ) {
          t.org_depth = e;
          var n = null != t.org ? String(t.org).trim() : "";
          (n && /^N-\d+/i.test(n)) || (t.org = e);
        } else null == t.org && (t.org = "");
      } catch (t) {}
      return t;
    }
    function* F(t) {
      if (Array.isArray(t)) {
        yield* t;
        return;
      }
      if (!t || "object" != typeof t) return null;
      if (!1 === t.ok) throw new Error(t.error || "فشل سحب بيانات الأورام");
      var e = t.rows || t.data || null;
      if (!Array.isArray(e)) return null;
      if (!e.length) return [];
      if (Array.isArray(t.headers) && t.headers.length && Array.isArray(e[0])) {
        for (
          var n = t.headers.map(function (t) {
              return String(t || "").trim();
            }),
            r = {
              الاسم: "name",
              "رقم التليفون": "phone",
              الهاتف: "phone",
              التليفون: "phone",
              SAP: "sap",
              "الرقم القومي": "nid",
              الموقع: "workplace",
              "مكان العمل": "workplace",
              "Work place": "workplace",
              نشاط: "activity",
              الوظيفة: "jobAr",
              "موقف التشغيل": "empStatus",
              الحالة: "status",
              المطلوب: "required",
              المعمل: "lab",
              "جهة التحليل": "lab",
              "موقف جهة التحليل": "labStatus",
              "نتيجة FIT": "fitResult",
              FIT: "fitResult",
              "نتيجة PSA": "psaResult",
              PSA: "psaResult",
              "منظار/متابعة": "scope",
              "الإجراء المسجل": "scope",
              "تأكيد أورام بروستاتا": "prostate",
              "عنق رحم": "cervix",
              "أشعة الرئة": "lung",
              "الإقلاع عن التدخين": "smoking",
              ملاحظات: "note",
              "بيان - توضيحي": "clarification",
              "بيان-توضيحي": "clarification",
              "بيان توضيحي": "clarification",
              "بيان -توضيحي": "clarification",
              "بيان- توضيحي": "clarification",
              التاريخ: "date",
              "تاريخ الاستبيان": "date",
              "تاريخ فتح الخدمة": "date",
              "تاريخ الظهور": "date",
              "تاريخ ظهور الفحص": "date",
              "قرية السكن": "residence",
              "مكان السكن": "residence",
              "مركز السكن": "center",
              المركز: "center",
              "تاريخ السحب": "sampleDate",
              "المستوى الوظيفي": "org",
              "الدرجة الوظيفية": "org_depth",
            },
            a = n.findIndex((t) => /^(?:serviceOpenDate|تاريخ فتح الخدمة|AY|surveyDateAY)$/i.test(t)),
            clarification = n.findIndex((h) => /بيان.*توضيح/.test(h)),
            i = 0;
          i < e.length;
          i++
        ) {
          for (var c = e[i] || [], s = Object.create(null), d = 0; d < n.length; d++) {
            var u = n[d],
              l = null == c[d] ? "" : c[d];
            s[u] = l;
            var h = r[u];
            !h || (null != s[h] && "" !== s[h]) || (s[h] = l);
          }
          (a >= 0 && (s.__serviceRowLastDate = c[a] ?? ""),
            null == s.clarification && clarification >= 0 && (s.clarification = c[clarification] ?? ""));
          yield s;
        }
        return;
      }
      yield* e;
    }
    var P = { oncology: "dash_ver_oncology_v22", chronic: "dash_ver_chronic_v22" };
    function I(t) {
      try {
        return localStorage.getItem(P[t] || "dash_ver_" + t) || "";
      } catch (t) {
        return "";
      }
    }
    function O(t, e) {
      try {
        e && localStorage.setItem(P[t] || "dash_ver_" + t, String(e));
      } catch (t) {}
    }
    async function B(initiative, pageSize, progress) {
      const pages = [];
      let totalRows = 0,
        updatedAt = null,
        notice = "",
        loaded = 0,
        emptyPages = 0;
      async function readPage(page) {
        const reply = await k(C("initiative=" + initiative + "&paged=1&page=" + page + "&pageSize=" + pageSize));
        if (!reply || reply.ok === false) throw Error(reply?.error || "فشل الصفحة " + page);
        if (!Array.isArray(reply.rows)) throw Error("استجابة بدون صفوف — صفحة " + page);
        const first = pages[0];
        if (first) {
          const version = String(first.version || first.dataFingerprint || "");
          const next = String(reply.version || reply.dataFingerprint || "");
          if (
            (version && next && version !== next) ||
            (first.totalRows != null && reply.totalRows != null && Number(first.totalRows) !== Number(reply.totalRows)) ||
            (Array.isArray(first.headers) &&
              Array.isArray(reply.headers) &&
              JSON.stringify(first.headers) !== JSON.stringify(reply.headers))
          ) {
            throw Error("تغيّر المصدر أثناء قراءة الصفحات؛ تم الإبقاء على آخر نسخة سليمة.");
          }
        }
        if (Array.isArray(reply.headers) && reply.rows.some((row) => !Array.isArray(row) || row.length > reply.headers.length))
          throw Error("وصلت صفحة بيانات غير مكتملة.");
        return reply;
      }
      function append(reply) {
        pages.push(reply);
        if (reply.totalRows) totalRows = Number(reply.totalRows) || totalRows;
        if (reply.updatedAt) updatedAt = reply.updatedAt;
        if (reply.syncStatusNotice && !notice) notice = String(reply.syncStatusNotice);
        loaded += reply.rows.length;
        emptyPages = reply.rows.length ? 0 : emptyPages + 1;
        progress?.(pages.length, totalRows ? Math.ceil(totalRows / pageSize) : pages.length, loaded, totalRows);
      }
      const first = await readPage(1);
      append(first);
      const version = String(first.version || first.dataFingerprint || "");
      const pageCount = Math.ceil(totalRows / pageSize);
      // Only batch a versioned snapshot with an exact, agreed page size.
      if (first.hasMore && version && first.rows.length === pageSize && pageCount > 1 && pageCount <= 80) {
        for (let offset = 2; offset <= pageCount; offset += 3) {
          const batch = await Promise.all(
            Array.from({ length: Math.min(3, pageCount - offset + 1) }, (_, index) => readPage(offset + index)),
          );
          const consistent = batch.every((reply, index) => {
            const page = offset + index;
            const expected = Math.min(pageSize, totalRows - (page - 1) * pageSize);
            return (
              String(reply.version || reply.dataFingerprint || "") === version &&
              Number(reply.totalRows) === totalRows &&
              reply.rows.length === expected &&
              Boolean(reply.hasMore) === page < pageCount
            );
          });
          if (!consistent) break;
          batch.forEach(append);
        }
      }
      for (let page = pages.length + 1; page <= 80 && pages[pages.length - 1].hasMore && emptyPages < 2; page++)
        append(await readPage(page));
      if (totalRows > 0 && loaded !== totalRows)
        throw Error(
          "حماية سلامة البيانات: المتوقع " + totalRows + " صفًا وتم استلام " + loaded + " فقط. تم الإبقاء على النسخة السابقة.",
        );
      return {
        pages,
        version,
        dataFingerprint: String(first.dataFingerprint || ""),
        totalRows,
        updatedAt,
        syncStatusNotice: notice,
        got: loaded,
        pageSize,
      };
    }
    async function x() {
      const sourceSession=window.__opmAuthSid?.(), sourceUrl=window.SHEET_API_URL;
      const assertOwner=()=>{
        if(!sourceSession || !window.opmClinicalScope27() || sourceSession!==window.__opmAuthSid?.() || sourceUrl!==window.SHEET_API_URL)
          throw Error("تغيّرت الجلسة أثناء التحميل.");
      };
      assertOwner();
      var t = await (async function (t, e, n) {
        var r = I(t),
          a = await k(C("initiative=" + t + "&meta=1" + (r ? "&ver=" + encodeURIComponent(r) : "")), 2, 12e4);
        if (!a || !1 === a.ok) throw new Error((a && a.error) || "فشل فحص البيانات");
        if (a.sourceAhead && !a.syncPending)
          try {
            if (
              (n && n(0, 0, 0, Number(a.totalRows) || 0),
              await D(),
              !(a = await k(C("initiative=" + encodeURIComponent(t) + "&meta=1"), 2, 12e4)) || !1 === a.ok)
            )
              throw new Error((a && a.error) || "فشل بعد المزامنة");
          } catch (t) {
            console.warn("forceSync:", t);
          }
        var o = String(a.version || a.dataFingerprint || ""),
          i = Array.isArray(window.__ALL_DATA_MASTER) && window.__ALL_DATA_MASTER.length > 0;
        const c = f("cancer").dataFingerprint;
        if ((a.sourceAhead || a.syncPending) && i) throw Error("مصدر الأورام يجهّز نسخة جديدة؛ آخر نسخة مكتملة معروضة.");
        if (i && (a.dataFingerprint && c ? a.dataFingerprint === c : o && r && o === r))
          return (
            n && n(1, 0, a.totalRows || 0, a.totalRows || 0),
            {
              unchanged: !0,
              updatedAt: a.updatedAt || "",
              version: o,
              dataFingerprint: String(a.dataFingerprint || ""),
              totalRows: Number(a.totalRows) || 0,
              syncStatusNotice: a.syncStatusNotice || "لا تغيير في البيانات",
              syncPending: !!a.syncPending,
              pages: [],
            }
          );
        var s = Number(a.chunkCount) || 0;
        if (!s)
          return await (async function (t, e, n) {
            var r = [2500, Math.min(2e3, 2500), 1e3, 500];
            r = r.filter(function (t, e, n) {
              return t > 0 && n.indexOf(t) === e;
            });
            for (var a = null, o = 0; o < r.length; o++) {
              var i = r[o];
              try {
                return await B(t, i, n);
              } catch (t) {
                ((a = t),
                  console.warn("فشل السحب بحجم " + i + " — تجربة حجم أصغر", t && t.message),
                  n && n(0, 0, 0, 0, "تحويل لحجم أصغر…"),
                  await b(500));
              }
            }
            throw a || new Error("فشل سحب " + t);
          })(t, 0, n);
        for (var d = Number(a.totalRows) || 0, u = 0, l = 0, h = [], w = 0; w < s; w++)
          !(function (e) {
            h.push(async function () {
              var r = await k(C("initiative=" + t + "&chunk=" + e + "&snapshot=" + encodeURIComponent(o)));
              if (!r || !1 === r.ok || !Array.isArray(r.rows)) throw new Error((r && r.error) || "فشل الجزء " + e);
              if (o && String(r.version || r.dataFingerprint || "") !== o)
                throw new Error(
                  "تغيّرت نسخة المصدر أثناء التحميل. تم الإبقاء على النسخة السابقة؛ أعد التحديث للحصول على نسخة موحدة.",
                );
              if (Number(r.chunk) !== e || Number(r.chunkCount) !== s || Number(r.totalRows) !== d)
                throw new Error("بيان القطعة لا يطابق النسخة المطلوبة.");
              if (
                !Array.isArray(r.headers) ||
                JSON.stringify(r.headers) !== JSON.stringify(a.headers) ||
                r.rows.some((t) => !Array.isArray(t) || t.length !== a.headers.length)
              )
                throw new Error("أعمدة قطعة البيانات غير متطابقة.");
              const i = Math.max(0, Math.min(Number(a.chunkRows), d - e * Number(a.chunkRows)));
              if (r.rows.length !== i) throw new Error("قطعة غير مكتملة. تم الإبقاء على آخر نسخة سليمة.");
              return (u++, (l += r.rows.length), n && n(u, 0, l, d), r);
            });
          })(w);
        var g = await (async function (t) {
          var e = new Array(t.length),
            n = 0;
          async function r() {
            for (;;) {
              var r = n++;
              if (r >= t.length) return;
              e[r] = await t[r]();
            }
          }
          for (var a = [], o = 0; o < Math.min(3, t.length); o++) a.push(r());
          return (await Promise.all(a), e);
        })(h);
        if (d > 0 && l !== d)
          throw new Error(
            "حماية سلامة البيانات: المتوقع " + d + " صفًا وتم استلام " + l + " فقط. تم الإبقاء على النسخة السابقة.",
          );
        return {
          pages: g,
          dataFingerprint: String(g[0]?.dataFingerprint || a.dataFingerprint || ""),
          totalRows: d,
          updatedAt: a.updatedAt || (g[0] && g[0].updatedAt) || "",
          version: o,
          syncStatusNotice: a.syncStatusNotice || "",
          syncPending: !!a.syncPending,
          got: l,
          pageSize: Number(a.chunkRows) || 2500,
        };
      })("oncology", 0, function (t, e, n, r) {
        try {
          var a = r ? Math.min(99, Math.round((n / r) * 100)) : t;
          w(
            "dualCancerStatus",
            "الأورام… " + n.toLocaleString("en-US") + (r ? "/" + r.toLocaleString("en-US") : "") + " (" + a + "%)",
            "loading",
          );
        } catch (t) {}
      });
      assertOwner();
      if (t && t.unchanged) {
        (O("oncology", t.version),
          (e.cancer = {
            updatedAt: t.updatedAt || (e.cancer && e.cancer.updatedAt) || "",
            notice: "لا تغيير",
            dataFingerprint: String(t.dataFingerprint || ""),
            syncPending: !!t.syncPending,
          }));
        var n =
            Array.isArray(window.__ALL_DATA_RAW) && window.__ALL_DATA_RAW.length
              ? window.__ALL_DATA_RAW.length
              : f("cancer").count,
          r =
            Array.isArray(window.__ALL_DATA_MASTER) && window.__ALL_DATA_MASTER.length
              ? window.__ALL_DATA_MASTER.length
              : "undefined" != typeof DATA && Array.isArray(DATA)
                ? DATA.length
                : 0;
        return ((u.cancer = null != n ? Number(n) : r), r);
      }
      var a = [],
        o = [],
        i = Object.create(null),
        c = Object.create(null),
        s = null,
        d = performance.now() + 8;
      function l(t) {
        if (!t) return !1;
        for (var e = ["scope", "prostate", "cervix", "lung", "smoking"], n = 0; n < e.length; n++) {
          var r = t[e[n]];
          if (null != r && "" !== String(r).trim()) return !0;
        }
        return !1;
      }
      function h(t) {
        if (!t) return "";
        var e =
          null != t.date && "" !== t.date
            ? t.date
            : null != t["التاريخ"] && "" !== t["التاريخ"]
              ? t["التاريخ"]
              : t["تاريخ الاستبيان"] || "";
        return null == e || "" === e ? "" : String(e).trim().slice(0, 10);
      }
      function g(t, e) {
        var n = l(t),
          r = l(e);
        if (r && !n) return e;
        if (n && !r) return t;
        var a = h(t),
          o = h(e);
        return o && (!a || o > a) ? e : a && !o ? t : r && o ? e : t;
      }
      for (var p = 0; p < t.pages.length; p++) {
        var y = t.pages[p];
        if (y) {
          s = y;
          let orderFields=null;
          for (var S of F(y)) {
            const originalOrder = S;
            "function" == typeof mapRow && (S = mapRow(S));
            if(!orderFields || !Array.isArray(y.headers)){
              orderFields=Object.keys(originalOrder).filter(k=>/request|referral|معرف الطلب|معرّف الفحص|رقم الطلب|رقم الإحالة|رقم طلب|رقم إحالة|تاريخ الطلب|تاريخ طلب|تاريخ الإحالة|تاريخ إحالة|سنة طلب|سنة الطلب|تاريخ فتح الخدمة|serviceOpenDate|targetYear|requiredYear|requiredDate|analysisYear|سنة الاستحقاق|__serviceRowLastDate/i.test(k));
            }
            for(const field of orderFields)S[field]=originalOrder[field];
            var _ = h((S = T(S)));
            (_ && (S.date = _),
              a.push(Object.assign({}, S)),
              "function" == typeof window.sanitizeLabRow && window.sanitizeLabRow(S),
              !(31 & a.length) && performance.now() >= d && (await b(0), (d = performance.now() + 8)));
            var E = String((S && (S.sap || S.SAP)) || "").trim(),
              R = String((S && (S.nid || S.nationalId || S["الرقم القومي"])) || "")
                .replace(/\D/g, "")
                .trim(),
              N = -1;
            if ((E && null != i[E] ? (N = i[E]) : R && null != c[R] && (N = c[R]), N >= 0)) {
              var L = g(o[N], S);
              ((o[N] = L), E && (i[E] = N), R && (c[R] = N));
            } else {
              var P = o.length;
              (o.push(S), E && (i[E] = P), R && (c[R] = P));
            }
          }
        }
      }
      if (!a.length) throw new Error("بيانات الأورام الخام فارغة");
      if (Number(t.got) > 0 && a.length !== Number(t.got))
        throw new Error(
          "حماية سلامة البيانات: تم استلام " +
            Number(t.got) +
            " صفًا ولم يمر للتحقق إلا " +
            a.length +
            " صفًا. تم الإبقاء على النسخة السابقة.",
        );
      if (!o.length) throw new Error("بيانات الأورام فارغة");
      if ("undefined" == typeof DATA || !Array.isArray(DATA)) throw new Error("DATA غير جاهزة");
      try {
        "function" == typeof window.__ensureActivityRows && window.__ensureActivityRows(o);
      } catch (t) {
        console.warn("activity join:", t);
      }
      if (!((s && s.updatedAt) || t.updatedAt)) throw new Error("استجابة الأورام لا تحتوي updatedAt من الخادم");
      assertOwner();
      const x = window.__ALL_DATA_MASTER;
      ((window.__ALL_DATA_RAW = a), (window.__ALL_DATA_MASTER = o));
      try {
        window.__opmTrackClinicalHighResults?.(x, o);
      } catch (t) {}
      if (((DATA.length = 0), "function" == typeof window.applyDashboardRegion)) window.applyDashboardRegion();
      else {
        for (var M = 0; M < o.length; M++) DATA.push(o[M]);
        try {
          "function" == typeof window.render && window.render();
        } catch (t) {}
      }
      var U = s && s.updatedAt ? s.updatedAt : t.updatedAt || "";
      if (!U) throw new Error("استجابة الأورام لا تحتوي updatedAt من الخادم");
      try {
        "function" == typeof window.saveCancerSnapshot && (await window.saveCancerSnapshot(U, t.version, t.dataFingerprint || s?.dataFingerprint));
      } catch (t) {
        console.warn("حفظ محلي للأورام:", t);
      }
      assertOwner();
      try {
        (document.dispatchEvent(
          new CustomEvent("dataUpdated", { detail: { source: "cancer", count: o.length, rawCount: a.length, updatedAt: U } }),
        ),
          "function" == typeof window.__markTestsDirty && window.__markTestsDirty(),
          window.__RADICAL_NAV_V1__ || "function" != typeof window.render || window.render());
      } catch (t) {}
      try {
        localStorage.setItem(
          "dashboard_cancer_meta_v2",
          JSON.stringify({
            updatedAt: U,
            savedAt: new Date().toISOString(),
            count: a.length,
            rawCount: a.length,
            uniqueCount: o.length,
            version: t.version || "",
            dataFingerprint: String(t.dataFingerprint || s?.dataFingerprint || ""),
          }),
        );
      } catch (t) {}
      (O("oncology", t.version),
        (t.dataFingerprint || s?.dataFingerprint) && (m.cancer = String(t.dataFingerprint || s.dataFingerprint)));
      try {
        var j = new Date(U).toLocaleString("ar-EG"),
          H = document.getElementById("dualRefreshTime");
        (H && H.setAttribute("data-cancer-updated", j), "function" == typeof setStamp && setStamp("آخر تحديث للأورام: " + j));
      } catch (t) {}
      return (
        (e.cancer = {
          updatedAt: U,
          dataFingerprint: String(t.dataFingerprint || s?.dataFingerprint || ""),
          notice: t.syncStatusNotice || "",
          syncPending: !!t.syncPending,
        }),
        (u.cancer = a.length),
        o.length
      );
    }
    window.__getLocalVersion = I;
    let restoreReady = Promise.resolve();
    var M = null,
      U = 0;
    function j() {
      if(!window.opmClinicalScope27())return Promise.resolve(0);
      return (
        M ||
        (Date.now() < U
          ? Promise.reject(new Error("مصدر الأورام في فترة تهدئة قصيرة بعد فشل اتصال سابق. تم الإبقاء على آخر نسخة سليمة."))
          : ((M = restoreReady
              .catch(() => {})
              .then(x)
              .then(
                function (t) {
                  return ((U = 0), t);
                },
                function (t) {
                  throw ((U = Date.now() + 8e3), t);
                },
              )
              .finally(function () {
                M = null;
              })).catch(function () {}),
            M))
      );
    }
    async function H(current, signal) {
      const t = await window.__chronicSheet.load({ force: !1, signal });
      if (!current()) return 0;
      if (
        (!t.unchanged &&
          window.chronicHasRows?.() &&
          Array.isArray(t.rows) &&
          JSON.stringify(t.headers) === JSON.stringify(window.chronicGetHeaders?.()) &&
          (await window.chronicRowsMatch?.(t.rows)) &&
          ((t.unchanged = !0), (t.count = window.chronicRowCount())),
        t.unchanged)
      )
        return !current() ? 0 : (
          window.__chronicSheet.commit?.(t),
          (e.chronic = {
            updatedAt: t.updatedAt || "",
            dataFingerprint: String(t.dataFingerprint || ""),
            retrievedAt: t.checkedAt,
            syncPending: !!t.syncPending,
            notice: "لا تغيير في بيانات الأمراض المزمنة",
          }),
          (u.chronic = t.count),
          (o.chronic = !1),
          t.count
        );
      if ("function" != typeof window.chronicApplyFreshData) throw new Error("واجهة الأمراض المزمنة لم تجهز بعد");
      if (!current() || t.year !== OPM27.year("chronic") || t.epoch !== OPM27.epoch() || t.revision !== OPM27.chronicRevision()) return 0;
      const n = window.chronicApplyFreshData(t.headers, t.rows, t.checkedAt);
      if (window.__chronicSnapshotPromise) await window.__chronicSnapshotPromise;
      if (!current()) return 0;
      return (
        window.__chronicSheet.commit && window.__chronicSheet.commit(t),
        document.dispatchEvent(
          new CustomEvent("chronicDataUpdated", {
            detail: {
              source: "chronic",
              count: n,
              updatedAt: t.updatedAt || "",
              retrievedAt: t.checkedAt,
              version: t.version || "",
            },
          }),
        ),
        (e.chronic = {
          updatedAt: t.updatedAt || "",
          dataFingerprint: String(t.dataFingerprint || ""),
          retrievedAt: t.checkedAt,
          syncPending: !!t.syncPending,
          notice: t.version ? "سحب من خدمة الأمراض المزمنة" : "سحب مباشر من الشيت",
        }),
        (u.chronic = n),
        n
      );
    }
    // A slow response, or the short cooldown from a failed read, belongs
    // only to the session, region and year that initiated it.
    let chronicRequest, retryScope, q = 0;
    const chronicScope = () => JSON.stringify([
      window.__opmAuthSid?.(), OPM27.epoch(), OPM27.chronicRevision(), OPM27.year("chronic"),
      window.__dashboardRegion, window.__banhaQalyoubSubFilter,
    ]);
    function Y() {
      if (!window.__opmAuthSid?.() || document.documentElement.dataset.elAuthRole === "qc")
        return Promise.resolve(0);
      const scope = chronicScope();
      if (chronicRequest?.scope === scope) return chronicRequest.promise;
      if (scope !== retryScope) q = 0;
      if (Date.now() < q)
        return Promise.reject(new Error("مصدر المزمنة في فترة تهدئة قصيرة بعد فشل اتصال سابق. تم الإبقاء على آخر نسخة سليمة."));
      chronicRequest?.controller.abort();
      const request = { scope, controller:new AbortController() };
      chronicRequest = request;
      const current = () => request === chronicRequest && scope === chronicScope();
      request.promise = restoreReady.catch(() => {}).then(() => current() ? H(current,request.controller.signal) : 0)
        .then(count => {
          if (current()) q = 0;
          return count;
        }, error => {
          if (!current()) return 0;
          retryScope = scope;
          q = Date.now() + 8000;
          throw error;
        }).finally(() => {
          if (chronicRequest === request) chronicRequest = null;
        });
      request.promise.catch(() => {});
      return request.promise;
    }
    window.cancelChronicRead27 = () => {
      chronicRequest?.controller.abort();
      chronicRequest = null;
    };
    function z(n) {
      if (t) return t;
      if (!1 === navigator.onLine)
        return (p("server-note", "بدون اتصال · لم تتغير البيانات المحفوظة"), Promise.resolve({ ok1: !1, ok2: !1 }));
      ("user" === (n = n || {}).reason || n.force) && ((window.__FORCE_SHEET_SYNC = !0), (window.__FORCE_SYNC_DONE = !1));
      const r = "auto-pending" === n.reason && !o.cancer,
        a = "auto-pending" === n.reason && !o.chronic,
        c = { cancer: f("cancer").count || 0, chronic: f("chronic").count || 0 };
      var u = document.getElementById("dualRefreshBtn");
      (u && ((u.disabled = !0), (u.textContent = "user" === n.reason || n.force ? "مزامنة المصدر…" : "تحديث...")),
        !r && w("dualCancerStatus", "user" === n.reason || n.force ? "إعادة بناء من المصدر…" : "الأورام…", "loading"),
        !a && !a && w("dualChronicStatus", "user" === n.reason || n.force ? "إعادة بناء من المصدر…" : "المزمنة…", "loading"));
      var l = Date.now();
      return (t = (async function () {
        async function t(t, e, n) {
          try {
            return { ok: !0, value: await e() };
          } catch (e) {
            return (
              console.error(t + " تعذر تحديثها بعد محاولات الطلب المحدودة:", e),
              w(n, t + " — تم الإبقاء على آخر نسخة سليمة", "error"),
              { ok: !1, error: e }
            );
          }
        }
        var n = await Promise.all([
            r ? Promise.resolve({ ok: !0, value: c.cancer }) : t("الأورام", j, "dualCancerStatus"),
            a ? Promise.resolve({ ok: !0, value: c.chronic }) : t("المزمنة", Y, "dualChronicStatus"),
          ]),
          i = n[0],
          u = n[1],
          f = i.ok,
          y = u.ok,
          m = Math.round((Date.now() - l) / 1e3),
          v = Array.isArray(window.__ALL_DATA_MASTER) && window.__ALL_DATA_MASTER.length,
          A = "function" == typeof window.chronicHasRows && window.chronicHasRows(),
          S = e.cancer && e.cancer.updatedAt ? new Date(e.cancer.updatedAt).toLocaleString("ar-EG") : "",
          _ = e.chronic && e.chronic.retrievedAt ? new Date(e.chronic.retrievedAt).toLocaleString("ar-EG") : "";
        (!r &&
          w(
            "dualCancerStatus",
            f
              ? "الأورام ✓ " + Number(i.value || 0).toLocaleString("en-US")
              : v
                ? "الأورام — نسخة محفوظة"
                : "الأورام — تعذر التحميل",
            f ? "ok" : "error",
          ),
          !a &&
            w(
              "dualChronicStatus",
              y
                ? "المزمنة ✓ " + Number(u.value || 0).toLocaleString("en-US")
                : A
                  ? "المزمنة — نسخة محفوظة"
                  : "المزمنة — تعذر التحميل",
              y ? "ok" : "error",
            ));
        var E = document.getElementById("dualRefreshTime");
        if (E)
          if (f && y) {
            h = new Date().toISOString();
            try {
              localStorage.setItem("dashboard_last_successful_sync_at", h);
            } catch (n) {}
            var C = [];
            (S && C.push("الأورام " + S),
              _ && C.push("آخر سحب للمزمنة " + _),
              (E.textContent = "آخر مزامنة ناجحة: " + g(h) + " • " + m + " ث"),
              (E.title = C.length ? "مواعيد المصادر: " + C.join(" / ") : "تمت المزامنة بنجاح."));
          } else if (f || y) {
            h = new Date().toISOString();
            try {
              localStorage.setItem("dashboard_last_successful_sync_at", h);
            } catch (n) {}
            ((E.textContent = "آخر تحقق من المصادر المتاحة · " + g(h)),
              (E.title = "الأورام: " + (S || "النسخة السابقة") + " — المزمنة: " + (_ || "النسخة السابقة")));
          } else
            E.textContent =
              v || A
                ? "تعذر الاتصال — تم الإبقاء على البيانات المحفوظة"
                : "تعذر الاتصال بمصدر البيانات. تحقق من الإنترنت ثم أعد المحاولة.";
        ((o.cancer = r ? o.cancer : !f && !!d.cancer),
          (o.chronic = a ? o.chronic : !y && !!d.chronic),
          (s = f && y ? 0 : Date.now() + 3e4));
        var b = (e.cancer && e.cancer.updatedAt) || (e.chronic && e.chronic.updatedAt);
        return (
          f && e.cancer && e.cancer.syncPending
            ? (w("dualCancerStatus", "الأورام · جارٍ تحديث المصدر", "loading"),
              p("server-note", "جارٍ تجهيز تحديث الأورام · آخر نسخة سليمة محفوظة"))
            : y && e.chronic && e.chronic.syncPending
              ? (w("dualChronicStatus", "المزمنة · جارٍ تحديث المصدر", "loading"),
                p("server-note", "جارٍ تجهيز تحديث المزمنة · آخر نسخة سليمة محفوظة"))
              : f && y
                ? p("up-to-date", "البيانات محدثة" + (b ? " — آخر تغيير فعلي: " + g(b) : ""))
                : p(
                    "server-note",
                    f || y
                      ? "تعذر التحقق من أحد المصادر · آخر نسخة مكتملة معروضة"
                      : "تعذر التحديث — البيانات السابقة ما زالت محفوظة بدون استبدال",
                  ),
          { ok1: f, ok2: y }
        );
      })().finally(function () {
        t = null;
        try {
          ((window.__FORCE_SHEET_SYNC = !1), (window.__FORCE_SYNC_DONE = !1));
        } catch (t) {}
        if (u) {
          ((u.disabled = !1),
            u.classList.remove("update-only"),
            u.classList.add("always-show"),
            (u.style.display = "inline-flex"));
          var e = o.cancer || o.chronic;
          u.textContent = e ? "تحديث البيانات" : "↻ تحديث";
        }
        (setTimeout(function () {
          _();
        }, 1500),
          (i = !0));
      }));
    }
    function G() {
      try {
        var t = document.getElementById("sheetRefreshBtn");
        if (t) {
          var e = t.closest("div");
          e && e.remove();
        }
        var n = document.getElementById("dualRefreshBar");
        if (n) {
          if (!document.getElementById("dualUpdateNotice")) {
            var r = document.getElementById("dualRefreshBtn"),
              a = document.createElement("span");
            ((a.id = "dualUpdateNotice"), r && r.parentNode ? r.parentNode.insertBefore(a, r) : n.appendChild(a));
          }
        } else
          (((n = document.createElement("div")).id = "dualRefreshBar"),
            n.setAttribute("aria-label", "حالة اتصال البيانات"),
            n.setAttribute("role", "status"),
            n.setAttribute("aria-live", "polite"),
            (n.innerHTML =
              '<span class="dual-title">تحديث البيانات</span><span class="dual-status" id="dualCancerStatus"><span class="dual-check"></span><span class="dual-label">الأورام</span></span><span class="dual-status" id="dualChronicStatus"><span class="dual-check"></span><span class="dual-label">المزمنة</span></span><span id="dualUpdateNotice"></span><button id="dualRefreshBtn" class="always-show" type="button">↻ تحديث</button><span id="dualRefreshTime">لم يكتمل التحقق من الاتصال بعد</span>'),
            document.body.insertBefore(n, document.body.firstChild));
        var o = n.querySelector(".dual-info");
        for (var i of (o || (((o = document.createElement("div")).className = "dual-info"), n.appendChild(o)),
        ["dualUpdateNotice", "dualRefreshTime"])) {
          var c = document.getElementById(i);
          c && c.parentNode !== o && o.appendChild(c);
        }
        var s = document.getElementById("dualRefreshBtn");
        s &&
          (s.classList.remove("update-only"),
          s.classList.add("always-show"),
          (s.style.display = "inline-flex"),
          s.dataset.bound ||
            ((s.dataset.bound = "1"),
            (s.onclick = function () {
              z({ reason: "user" });
            })));
        var d = n.querySelector(".dual-title");
        d &&
          !d.dataset.bound &&
          ((d.dataset.bound = "1"),
          (d.style.cursor = "pointer"),
          (d.title = "اضغط لفحص التحديثات الآن"),
          (d.onclick = function () {
            _({ showChecking: !0 });
          }));
      } catch (t) {
        console.warn("dual bar", t);
      }
    }
    if (
      ((window.__opmRefreshOncologyLive = async function () {
        try {
          const t = await j();
          return (
            w(
              "dualCancerStatus",
              e.cancer?.syncPending ? "الأورام · جارٍ تجهيز تحديث المصدر" : "الأورام · تم التحقق من البيانات",
              e.cancer?.syncPending ? "loading" : "ok",
            ),
            t
          );
        } catch (t) {
          throw (w("dualCancerStatus", "الأورام · " + t.message, "error"), t);
        }
      }),
      (window.__opmRefreshChronicLive = async function () {
        try {
          const t = await Y();
          return (w("dualChronicStatus", "المزمنة · اتصال مباشر بالمصدر", "ok"), t);
        } catch (t) {
          throw (w("dualChronicStatus", "المزمنة · تعذر الاتصال المباشر", "error"), t);
        }
      }),
      (window.updateBothInitiatives = z),
      (window.updateCancerOnly = j),
      (window.updateChronicOnly = Y),
      document.addEventListener("DOMContentLoaded", function () {
        G();
        var t =
          window.requestIdleCallback ||
          function (t, e) {
            return setTimeout(
              function () {
                t({
                  didTimeout: !0,
                  timeRemaining: function () {
                    return 0;
                  },
                });
              },
              (e && e.timeout) || 1800,
            );
          };
        function e() {
          try {
            "function" == typeof window.applyDashboardRegion
              ? window.applyDashboardRegion()
              : "function" == typeof window.render && window.render();
          } catch (t) {}
          try {
            document.documentElement.classList.add("rocket-ui-ready");
          } catch (t) {}
        }
        function n() {
          try {
            return (
              "chronic" === document.body?.dataset.activeInitiative
            );
          } catch (t) {
            return !1;
          }
        }
        function r() {
          ("function" == typeof window.chronicHasRows && window.chronicHasRows()) ||
            ("function" == typeof window.updateChronicOnly &&
              t(
                function () {
                  Promise.resolve(window.updateChronicOnly()).catch(function (t) {
                    console.warn("chronic lazy boot", t);
                  });
                },
                { timeout: 9e3 },
              ));
        }
        function a() {
          if (window.opmClinicalScope27()) return Promise.resolve();
          return new Promise(resolve=>{
            document.addEventListener("elAuthStateChanged",function allow(event){
              if (event.detail?.locked || !window.opmClinicalScope27())return;
              document.removeEventListener("elAuthStateChanged",allow);
              resolve();
            });
          });
        }
        let startupSid27="";
        const startupCurrent27=()=>startupSid27 && startupSid27===window.__opmAuthSid?.() && window.opmClinicalScope27();
        const signedIn = a().then(() => {
          startupSid27=window.__opmAuthSid?.();
          return new Promise(resolve=>setTimeout(resolve,0));
        });
        let chronicReady = false;
        restoreReady = signedIn.then(() => (startupCurrent27() && window.restoreCancerSnapshot?.()) || false);
        const chronicRestore = signedIn
          .then(() => (startupCurrent27() && window.restoreChronicSnapshot?.()) || false)
          .then((value) => (chronicReady = !!value))
          .catch(() => false);
        chronicRestore.then(() => {
          if (startupCurrent27() && !chronicReady && n()) r();
        });
        restoreReady
          .then(async function (ok) {
            if(!startupCurrent27())return;
            var i = !!ok,
              c = chronicReady;
            if ((e(), (window.__ROCKET_BOOT_CACHE__ = { cancer: i, chronic: c, at: Date.now() }), await a(), i)){
              if(!startupCurrent27())return;
              return (
                w("dualCancerStatus", "الأورام · نسخة محفوظة، جارٍ التحقق من المصدر", "loading"),
                t(
                  function () {
                    if(startupCurrent27())E();
                  },
                  { timeout: 6500 },
                ),
                void 0
              );
            }
            if(!startupCurrent27())return;
            (w("dualCancerStatus", "الأورام… تجهيز البيانات", "loading"),
              (async function () {
                const bootOwner=window.__opmAuthSid?.();
                for (var t = null, n = [0, 9e3], r = 0; r < n.length; r++) {
                  n[r] &&
                    (await new Promise(function (t) {
                      setTimeout(t, n[r]);
                    }));
                  if(!bootOwner || bootOwner!==window.__opmAuthSid?.() || !window.opmClinicalScope27())return false;
                  try {
                    r && w("dualCancerStatus", "الأورام… محاولة " + (r + 1), "loading");
                    var a = await j();
                    if(!startupCurrent27())return false;
                    return (w("dualCancerStatus", "الأورام ✓ " + Number(a || 0).toLocaleString("en-US"), "ok"), e(), !0);
                  } catch (n) {
                    if(!startupCurrent27())return false;
                    ((t = n), console.warn("rocket oncology boot attempt " + (r + 1), n));
                  }
                }
                return (
                  console.error("rocket oncology boot final", t),
                  w("dualCancerStatus", "الأورام — تعذر التحميل", "error"),
                  !1
                );
              })().finally(function () {
                try {
                  if(startupCurrent27())E();
                } catch (t) {}
              }));
          })
          .catch(function (t) {
            (console.warn("rocket cache restore", t),
              startupCurrent27() && e(),
              a()
                .then(()=>startupCurrent27() && j())
                .catch(function (t) {
                  console.error(t);
                })
                .finally(function () {
                  try {
                    E();
                  } catch (t) {}
                }));
          });
      }),
      "loading" !== document.readyState)
    )
      try {
        G();
      } catch (t) {}
  })();
  !(function () {
    "use strict";
    const activeTables = new Map();
    function e(e) {
      // The lab's DOM reconciler reuses a table and strips runtime attributes.
      // Its connected toolbar is still valid. Never retain a second handler.
      if(e && activeTables.get(e)?.isConnected) {
        if(e.dataset.excelReady!=="1")e.dataset.excelReady="1";
        return;
      }
      if (
        e && e.isConnected &&
        "1" !== e.dataset.excelReadyV3 &&
        "1" !== e.dataset.uxTable &&
        "chronicDataTable" !== e.id &&
        "1" !== e.dataset.excelReady &&
        (!e.classList || (!e.classList.contains("combined-people-table") && !e.classList.contains("simple-tests-table")))
      ) {
        e.dataset.excelReady = "1";
        var t = document.createElement("div");
        t.className = "table-export-bar";
        var a = document.createElement("button");
        ((a.type = "button"),
          (a.className = "excel-export-btn"),
          (a.textContent = "تصدير Excel"),
          (a.onclick = function () {
            if (e.classList && e.classList.contains("analysis-table")) {
              var t = e.closest("#fit,#psa"),
                a = t && "fit" === t.id ? "FIT" : t && "psa" === t.id ? "PSA" : "";
              if (a && "function" == typeof window.__analysisExport) return void window.__analysisExport(a);
            }
            var n = e.querySelector("caption"),
              o = (n && n.innerText) || e.getAttribute("data-export-title") || e.id || "الجدول";
            window.exportAnyTableToExcel(e, o);
          }),
          t.appendChild(a),
          e.parentNode.insertBefore(t, e),
          activeTables.set(e,t));
      }
    }
    function t() {
      document.querySelectorAll("table").forEach(e);
    }
    "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", t) : t();
    const pending = new Set();
    const reconcile = window.__rafCoalesce(() => {
      for (const [table,bar] of activeTables) {
        if (bar.isConnected && table.isConnected) continue;
        activeTables.delete(table);
        bar.remove();
        delete table.dataset.excelReady;
        if (table.isConnected) pending.add(table);
      }
      for (const table of pending) e(table);
      pending.clear();
    });
    window.__opmTableHub.subscribe(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node.nodeType !== 1 || !node.isConnected) continue;
        if (node.tagName === "TABLE") pending.add(node);
        else if (!/^(TD|TH|TR|SPAN|BUTTON|OPTION|SVG)$/.test(node.tagName))
          node.querySelectorAll("table").forEach(table => pending.add(table));
      }
      if (pending.size || records.some(r => r.removedNodes.length)) reconcile();
    });
  })();
} catch (error) {
  console.error("OPM startup: opm-js-bundle-06-v71.js", error);
}

/* opm-js-bundle-07-v71.js */
try {
  /* opm-v52-persistent-data-final-20260903-9409493978eb.js */
  !(function () {
    "use strict";
    var e = "state",
      r = "DATA_V2",
      t = "DATA_RAW_V3",
      n = "DATA_META_V2";
    // A single atomic transaction owns the raw rows, the deduplicated rows
    // and their metadata. Each structured clone is small enough to let the
    // browser service input between IDB success events, even on first login.
    // Older array-valued snapshots are still readable. No other store is touched.
    const partTag = "opm:snapshot-parts:27", pageRows = 384;
    const isTable = key => key === r || key === t;
    const part = (key,index) => [partTag,key,index];
    function snapshotIO(db, mode, pairs, isCurrent) {
      return new Promise((resolve,reject)=>{
        let tx, store, fault;
        const output=[];
        const close=()=>db.close();
        function stop(error) {
          fault = error || Error("SNAPSHOT_CANCELLED");
          try { tx.abort(); } catch (_) { close(); reject(fault); }
        }
        function next(request, fn) {
          request.onsuccess = () => {
            try {
              if(!isCurrent())return stop();
              fn(request.result);
            } catch(error) { stop(error); }
          };
        }
        function read(key,index) {
          next(store.get(key), stored=>{
            if(!isTable(key) || stored?.format!==partTag) {
              output[index]=stored;
              return;
            }
            if (!Number.isSafeInteger(stored.length) || stored.length<=0 ||
                !Number.isSafeInteger(stored.pages) || stored.pages!==Math.ceil(stored.length/pageRows) ||
                !stored.owner || stored.owner!==cacheOwner()) throw Error("INVALID_SNAPSHOT_INDEX");
            const rows=output[index]=[];
            function load(page) {
              next(store.get(part(key,page)), values=>{
                if(!Array.isArray(values) || values.length!==Math.min(pageRows,stored.length-rows.length))
                  throw Error("MISSING_SNAPSHOT_PAGE");
                rows.push(...values);
                if(page+1<stored.pages)load(page+1);
              });
            }
            load(0);
          });
        }
        function write(key,values) {
          if(!isTable(key) || !Array.isArray(values)){store.put(values,key);return;}
          const owner=cacheOwner(),len=values.length;
          if(!owner)throw Error("CACHE_SCOPE");
          // Rollback of this transaction restores the entire previous snapshot.
          store.delete(IDBKeyRange.bound(part(key,0),part(key,Number.MAX_SAFE_INTEGER)));
          if(len<=pageRows){store.put(values,key);return;}
          const pages=Math.ceil(len/pageRows);
          function save(page) {
            if(values.length!==len || cacheOwner()!==owner)throw Error("STALE_SNAPSHOT");
            const pos=page*pageRows;
            next(store.put(values.slice(pos,pos+pageRows),part(key,page)),()=>{
              if(page+1<pages)save(page+1);
              else store.put({format:partTag,owner,pages,length:len},key);
            });
          }
          save(0);
        }
        try {
          if(!isCurrent())throw Error("CACHE_SCOPE");
          tx=db.transaction(e,mode);
          tx.oncomplete=()=>{close();resolve(output);};
          tx.onabort=()=>{close();reject(fault || tx.error || Error("SNAPSHOT_ABORT"));};
          store=tx.objectStore(e);
          if(mode==="readwrite")pairs.forEach(([key,value])=>write(key,value));
          else {
            // Validate the owner in this same read transaction before decoding rows.
            if(pairs.some(([key])=>isTable(key))) {
              const owner=cacheOwner();
              next(store.get(n),meta=>{
                if(!owner || meta?.owner!==owner || meta.schema!==27 || !meta.updatedAt)throw Error("CACHE_SCOPE");
                pairs.forEach(([key],i)=>key===n ? (output[i]=meta) : read(key,i));
              });
            } else pairs.forEach(([key],i)=>read(key,i));
          }
        } catch(error) {stop(error);}
      });
    }
    function o(r, t, isCurrent=()=>true) {
      return new Promise(function (r, t) {
        if (window.indexedDB) {
          var n = !1,
            i = indexedDB.open("elaraby_oncology_dashboard", 2),
            A = setTimeout(function () {
              ((n = !0), t(new Error("Snapshot database unavailable or blocked")));
            }, 8e3);
          ((i.onupgradeneeded = function () {
            var r = i.result;
            r.objectStoreNames.contains(e) || r.createObjectStore(e);
          }),
            (i.onsuccess = function () {
              (clearTimeout(A), n ? i.result.close() : ((n = !0), r(i.result)));
            }),
            (i.onerror = function () {
              (clearTimeout(A), (n = !0), t(i.error || new Error("DB error")));
            }));
        } else t(new Error("IndexedDB unavailable"));
      }).then(db=>snapshotIO(db,r,t,isCurrent));
    }
    function a(e, r) {
      var t = document.getElementById("sheetLastUpdate");
      t && ((t.textContent = e), (t.style.color = r || ""));
    }
    var i = "elaraby_oncology_cancer_latest_v2";
    // One bounded, authenticated snapshot for this origin. A mismatch is a
    // cache miss, never a reason to clear storage or to change the session.
    function cacheOwner(){return window.opmClinicalScope27();}
    ((window.saveCancerSnapshot = function (e, A, fingerprint) {
      const owner=cacheOwner(), sid=window.__opmAuthSid?.();
      if(!owner || !sid)return Promise.resolve(false);
      if ("undefined" == typeof DATA || !Array.isArray(DATA)) return Promise.reject(new Error("DATA غير جاهزة"));
      var _ = Array.isArray(window.__ALL_DATA_MASTER) && window.__ALL_DATA_MASTER.length ? window.__ALL_DATA_MASTER : DATA,
        u = Array.isArray(window.__ALL_DATA_RAW) && window.__ALL_DATA_RAW.length ? window.__ALL_DATA_RAW : _,
        s = _,
        d = u,
        w = e || "";
      if (!w) return Promise.reject(new Error("لا يوجد وقت تحديث موثوق من الخادم؛ لن تُحفظ نسخة جديدة على أنها محدثة."));
      var l = { owner, schema: 27, dataFingerprint: String(fingerprint||""), updatedAt: w, savedAt: new Date().toISOString(), count: s.length, rawCount: d.length, version: String(A || "") };
      return o("readwrite", [
        [r, s],
        [t, d],
        [n, l],
      ],()=>cacheOwner()===owner && window.__opmAuthSid?.()===sid &&
           (!window.__ALL_DATA_MASTER?.length || window.__ALL_DATA_MASTER===s) &&
           (!window.__ALL_DATA_RAW?.length || window.__ALL_DATA_RAW===d))
        .then(function () {
          if(cacheOwner()!==owner || window.__opmAuthSid?.()!==sid)return false;
          try {
            localStorage.setItem(i, JSON.stringify({ meta: l, count: s.length, note: "rows_in_idb_only" }));
          } catch (e) {}
          try {
            a("آخر تحديث للأورام: " + new Date(l.updatedAt).toLocaleString("ar-EG"));
          } catch (e) {}
          return !0;
        })
        .catch(function (e) {
          return (console.warn("تعذر حفظ الأورام في IndexedDB", e), !1);
        });
    }),
      (window.restoreCancerSnapshot = function () {
        const owner = cacheOwner(), sid = window.__opmAuthSid?.();
        if (!owner || typeof DATA === "undefined") return Promise.resolve(false);
        return o("readonly", [[n]]).then(([meta]) => {
          if (meta?.schema !== 27 || meta.owner !== owner || !meta.updatedAt ||
              sid !== window.__opmAuthSid?.() || owner !== cacheOwner()) throw Error("CACHE_SCOPE");
          return o("readonly", [[r], [t], [n]],()=>cacheOwner()===owner && window.__opmAuthSid?.()===sid);
        }).then(function (e) {
                if(e[2]?.schema!==27 || e[2].owner!==owner || owner!==cacheOwner() ||
                  sid!==window.__opmAuthSid?.())return false;
                var r = e[0],
                  t = e[1],
                  n = e[2];
                if (!Array.isArray(r) || !r.length) throw new Error("NO_IDB_DATA");
                if (!n || !n.updatedAt) throw new Error("NO_TRUSTED_META");
                if (null != n.count && Number(n.count) !== r.length) throw new Error("SNAPSHOT_COUNT_MISMATCH");
                if (Array.isArray(t) && null != n.rawCount && Number(n.rawCount) !== t.length)
                  throw new Error("RAW_COUNT_MISMATCH");
                ((window.__ALL_DATA_MASTER = r),
                  (window.__ALL_DATA_RAW =
                    Array.isArray(t) && t.length
                      ? t
                      : r.map(function (e) {
                          return Object.assign({}, e);
                        })));
                try {
                  (n.version
                    ? localStorage.setItem("dash_ver_oncology_v22", n.version)
                    : localStorage.removeItem("dash_ver_oncology_v22"),
                    localStorage.setItem(
                      "dashboard_cancer_meta_v2",
                      JSON.stringify({
                        updatedAt: n.updatedAt,
                        savedAt: n.savedAt,
                        count: window.__ALL_DATA_RAW.length,
                        rawCount: window.__ALL_DATA_RAW.length,
                        uniqueCount: r.length,
                        version: n.version || "",
                        dataFingerprint: n.dataFingerprint || "",
                      }),
                    ));
                } catch (e) {}
                return (
                  (DATA.length = 0),
                  r.forEach(function (e) {
                    DATA.push(e);
                  }),
                  window.__opmBumpDataRevision(),
                  window.applyDashboardRegion?.(),
                  a("آخر نسخة محفوظة للأورام: " + new Date(n.updatedAt).toLocaleString("ar-EG")),
                  !0
                );
              })
              .catch(() => false);
      }),
      (window.__OPM_SNAPSHOT_IO = o));
  })(); /* opm-v52-block-045-2a79a37e36c6.js */
  !(function () {
    "use strict";
    const t = "dashboard_chronic_latest_v17_1OPM27_SCOPED_CHRONIC_______________________",
      e = "20260915-stable-v10";
    try {
      localStorage.getItem("dashboard_app_build") !== e &&
        (localStorage.removeItem(t), localStorage.setItem("dashboard_app_build", e));
    } catch (t) {}
    let n = [],
      r = [],
      o = "",
      i = 1,
      c = window.innerWidth<=680 ? 22 : 35,
      a = Object.create(null),
      s = -1,
      l = -1,
      d = "",
      u = "",
      h = !1,
      g = "",
      f = "",
      p = "",
      w = "",
      m = "",
      S = OPM27.year("chronic"),
      v = new Date().getMonth() + 1,
      y = !1;
    const b = (t) => document.getElementById(t),
      _ = (t) =>
        String(t ?? "")
          .replace(/\u200f|\u200e|\uFEFF/g, "")
          .trim()
          .toLowerCase();
    function D() {
      ((a = Object.create(null)),
        n.forEach((t, e) => {
          const n = _(t);
          n && void 0 === a[n] && (a[n] = e);
        }));
      const t = {
        sap: ["SAP", "الساب", "رقم الساب", "كود الموظف"],
        الاسم: ["اسم الموظف", "اسم العامل", "name"],
        التاريخ: ["تاريخ الزيارة", "تاريخ الكشف", "date", "visit date"],
        gender: ["النوع", "الجنس", "sex"],
        nationalId: ["national id", "nid", "الرقم القومي", "الرقم القومى"],
        "مريض ضغط": ["hypertension"],
        "الضغط الانقباضي": ["ضغط انقباضي", "systolic"],
        "الضغط الانبساطي": ["ضغط انبساطي", "diastolic"],
        "سكر عشوائي": ["random blood sugar", "rbs"],
        "مريض سكر": ["diabetes"],
        "مريض قلب": ["heart disease"],
        hba: ["hba1c", "السكر التراكمي"],
        egfr: ["eGFR"],
      };
      for (const [e, n] of Object.entries(t))
        if (void 0 === a[_(e)])
          for (const t of n)
            if (void 0 !== a[_(t)]) {
              a[_(e)] = a[_(t)];
              break;
            }
      ((s = -1),
        (l = a[_("التاريخ")] ?? -1),
        ["الموقع", "موقع العمل", "مكان العمل", "workplace", "Workplace", "الفرع", "المركز", "اليوزر", "user", "User"].some(
          (t) => {
            const e = a[_(t)];
            return void 0 !== e && ((s = e), !0);
          },
        ));
    }
    function A(t, e) {
      const n = (function (t) {
        const e = _(t);
        return void 0 === a[e] ? -1 : a[e];
      })(e);
      return n >= 0 ? (null == t[n] ? "" : window.chronicEnDigits ? window.chronicEnDigits(t[n]) : t[n]) : "";
    }
    function M(t) {
      return ["نعم", "yes", "true", "1", "y", "مصاب", "موجب"].includes(_(t));
    }
    function x(t) {
      if (window.__opmChronicValues) return window.__opmChronicValues.number(t);
      const e = String(t ?? "")
        .replace(/[٠-٩]/g, (t) => String("٠١٢٣٤٥٦٧٨٩".indexOf(t)))
        .replace(/[٫،]/g, ".")
        .replace(/,/g, "")
        .trim()
        .match(/[-+]?\d+(?:\.\d+)?/);
      return e ? Number(e[0]) : NaN;
    }
    function I(t) {
      const e = new Set(["مريض سكر", "مريض ضغط", "مريض قلب", "سكر عشوائي", "الضغط الانقباضي", "الضغط الانبساطي", "التاريخ"]),
        r = n
          .map((t, e) => ({ h: t, n: _(t), i: e }))
          .filter((t) => !e.has(t.h))
          .filter((t) => /نتيجة|فحص|تحليل|مكتمل|تنفيذ|إجراء|حالة|موقف|result|test|completed|status|done/i.test(t.n));
      return r.length
        ? r.some((e) => {
            const n = String(null == t[e.i] ? "" : t[e.i]).trim();
            return (
              !!n && (/تم|منفذ|مكتمل|ظهرت|نتيجة|done|complete|completed|finished|resulted/i.test(_(n)) || !Number.isNaN(x(n)))
            );
          })
        : k(t);
    }
    function F(t) {
      if (!k(t) || !R(t) || M(A(t, "مريض سكر"))) return !1;
      const e = x(A(t, "سكر عشوائي"));
      return !Number.isNaN(e) && e >= 200 && I(t);
    }
    function L(t, e, n) {
      const r = String(t ?? "")
        .replace(/[٠-٩]/g, (t) => String("٠١٢٣٤٥٦٧٨٩".indexOf(t)))
        .replace(/[۰-۹]/g, (t) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(t)))
        .replace(/[‎‏\s]/g, "")
        .replace(/٫/g, ".")
        .replace(/,/g, "");
      if (!/^\d+(?:\.\d+)?$/.test(r)) return null;
      const o = Number(r);
      return Number.isFinite(o) && o >= e && o <= n ? o : null;
    }
    function N(t) {
      const e = _(A(t, "gender")).replace(/[أإآ]/g, "ا"),
        n = ["ذكر", "male", "m", "man", "رجل", "1"].includes(e),
        r = ["انثي", "انثى", "female", "f", "woman", "سيدة", "2", "0"].includes(e),
        o = n ? "male" : r ? "female" : null,
        i = "male" === o ? [150, 100] : "female" === o ? [140, 90] : null;
      let c = L(A(t, "الضغط الانقباضي"), 50, 300),
        a = L(A(t, "الضغط الانبساطي"), 30, 200),
        s = !1;
      const l = String(A(t, "ضغط") || A(t, "blood pressure") || "")
        .trim()
        .replace(/[٠-٩]/g, (t) => String("٠١٢٣٤٥٦٧٨٩".indexOf(t)))
        .replace(/[۰-۹]/g, (t) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(t)))
        .match(/^(\d{2,3})\s*[/\-]\s*(\d{2,3})$/);
      if (l) {
        const t = L(l[1], 50, 300),
          e = L(l[2], 30, 200);
        null !== t &&
          null !== e &&
          ((s = (null !== c && c !== t) || (null !== a && a !== e)), null === c && (c = t), null === a && (a = e));
      }
      const d = null !== c && null !== a;
      return {
        gender: o,
        sys: c,
        dia: a,
        limits: i,
        complete: d,
        conflict: s,
        meets: !(!i || s || !d || !(c >= i[0] || a >= i[1])),
      };
    }
    function O(t) {
      return !(!k(t) || !R(t) || M(A(t, "مريض ضغط")) || !I(t)) && N(t).meets;
    }
    function C(t) {
      const e = String(t ?? "").trim();
      if (!e) return null;
      let n = e.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (n) {
        const t = new Date(+n[3], +n[2] - 1, +n[1]);
        return isNaN(t) ? null : t;
      }
      if (((n = e.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)), n)) {
        const t = new Date(+n[1], +n[2] - 1, +n[3]);
        return isNaN(t) ? null : t;
      }
      const r = new Date(e);
      return isNaN(r) ? null : r;
    }
    function k(t) {
      return l >= 0 && !!C(t[l]);
    }
    function E(t) {
      return String(t ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }
    function Y(t, e) {
      const n = b("chronicSourceStatus"),
        r = b("chronicStatusDot");
      (n && (n.textContent = t), r && (r.classList.toggle("ok", "ok" === e), r.classList.toggle("error", "error" === e)));
    }
    var U = "CHRONIC_DATA_V2_1OPM27_SCOPED_CHRONIC_______________________",
      P = "CHRONIC_META_V2_1OPM27_SCOPED_CHRONIC_______________________",
      T = "dashboard_chronic_meta_v2_1OPM27_SCOPED_CHRONIC_______________________";
    function j() {
      return Promise.resolve(false);
    }
    function R(t) {
      const e = window.__dashboardRegion || "all";
      if (window.__singleTown())
        return window.__townMatches({
          sap: t[a[_("SAP")] ?? a[_("الساب")] ?? a[_("رقم الساب")]],
          nid: t[a[_("الرقم القومي")] ?? a[_("الرقم القومى")] ?? a[_("البطاقة")]],
          workplace: s >= 0 ? t[s] : "",
        });
      if ("all" === e) return !0;
      const n =
        "قويسنا" === e
          ? ["araby menofya", "قويسنا", "menofya"]
          : "بنها_قليوب" === e
            ? ["araby qalyoubia", "بنها", "قليوب", "qalyoubia", "qalyoub"]
            : [];
      if (!n.length) return !0;
      const r = [];
      s >= 0 && r.push(t[s]);
      const o = a[_("اليوزر")];
      void 0 !== o && o !== s && r.push(t[o]);
      for (let e = 0; e < t.length; e++) e !== s && e !== o && r.push(t[e]);
      for (const t of r) {
        const e = _(t).replace(/\s+/g, " ");
        if (n.some((t) => e === t || e.includes(t))) return !0;
      }
      return !1;
    }
    function q() {
      return r.filter(k).filter(R);
    }
    function G() {
      const t = b("chronicUserFilter");
      if (!t) return;
      const e = [
        ...new Set(
          r
            .filter(R)
            .map((t) => String(A(t, "اليوزر")).trim())
            .filter(Boolean),
        ),
      ].sort((t, e) => t.localeCompare(e, "ar"));
      ((t.innerHTML =
        '<option value="">كل المستخدمين</option>' + e.map((t) => '<option value="' + E(t) + '">' + E(t) + "</option>").join("")),
        e.includes(p) ? (t.value = p) : ((p = ""), (t.value = "")));
    }
    function J() {
      const t = q(),
        e = new Date(),
        n = OPM27.year("chronic"),
        r = t.filter((t) => {
          const e = C(A(t, "التاريخ"));
          return e && e.getFullYear() === n;
        }),
        o = r.filter((t) => {
          const n = C(A(t, "التاريخ"));
          return n && n.getMonth() === e.getMonth();
        }),
        i = t.filter((t) => M(A(t, "مريض سكر"))).length,
        c = t.filter((t) => M(A(t, "مريض ضغط"))).length,
        a = t.filter((t) => M(A(t, "مريض قلب"))).length,
        s = t.filter(F).length,
        l = t.filter(O).length;
      [
        ["chronicTotal", t.length],
        ["chronicDiabetes", i],
        ["chronicPressure", c],
        ["chronicDiabetesDiscovery", s],
        ["chronicPressureDiscovery", l],
        ["chronicHeart", a],
        ["chronicYtd", r.length],
        ["chronicMonth", o.length],
      ].forEach((t) => {
        const e = b(t[0]);
        e && (e.textContent = OPM27.blank("chronic") ? "—" : t[1].toLocaleString("en-US"));
      });
      const d = b("chronicYearBadge");
      (d && (d.textContent = n),
        z(t, n),
        (function (t, e, n, r) {
          const o = b("chronicDiseaseBars");
          if (!o) return;
          const i = [
              ["السكر", "diabetes", e],
              ["الضغط", "pressure", n],
              ["اكتشاف سكر", "diabetesDiscovery", q().filter(F).length],
              ["اكتشاف ضغط", "pressureDiscovery", q().filter(O).length],
              ["القلب", "heart", r],
            ],
            c = Math.max(1, ...i.map((t) => t[2]));
          o.innerHTML = i
            .map((e) => {
              const n = t ? Math.round((e[2] / t) * 1e3) / 10 : 0,
                r = Math.round((e[2] / c) * 100);
              return (
                '<button type="button" class="ch16-disease" data-chronic-action="' +
                e[1] +
                '" aria-label="عرض ' +
                E(e[0]) +
                '"><span class="ch16-top"><b>' +
                E(e[0]) +
                "</b><strong>" +
                e[2].toLocaleString("en-US") +
                '</strong></span><span class="ch16-meta"><em>' +
                n.toLocaleString("en-US") +
                '% من إجمالي الأشخاص</em><small>اضغط لعرض السجلات</small></span><span class="ch16-track"><i style="width:' +
                r +
                '%"></i></span></button>'
              );
            })
            .join("");
        })(t.length, i, c, a),
        W(),
        "function" == typeof window.chronicUpdateWorkDays && window.chronicUpdateWorkDays());
    }
    function z(t, e) {
      const n = b("chronicMonths");
      if (!n) return;
      const r = new Array(12).fill(0);
      for (const n of t) {
        const t = C(n[l]);
        t && t.getFullYear() === e && r[t.getMonth()]++;
      }
      n.innerHTML = [
        "يناير",
        "فبراير",
        "مارس",
        "أبريل",
        "مايو",
        "يونيو",
        "يوليو",
        "أغسطس",
        "سبتمبر",
        "أكتوبر",
        "نوفمبر",
        "ديسمبر",
      ]
        .map(
          (t, e) =>
            '<div class="ch10-month ' +
            (e + 1 === v ? "active" : "") +
            '" style="--month-level:' +
            Math.round((r[e] / Math.max(1, ...r)) * 100) +
            '%" role="button" tabindex="0" aria-pressed="' +
            (e + 1 === v) +
            '" data-chronic-month="' +
            (e + 1) +
            '"><span>' +
            t +
            "</span><b>" +
            r[e].toLocaleString("en-US") +
            "</b></div>",
        )
        .join("");
    }
    function B(t) {
      return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
    }
    function V(t, e, n, r) {
      return t && t.getFullYear() === e && t.getMonth() + 1 === n && t.getDate() === r;
    }
    function W() {
      const t = b("chronicDailyGrid");
      if (!t) return;
      const e = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
        n = q().filter((t) => {
          const e = C(A(t, "التاريخ"));
          return e && e.getFullYear() === S && e.getMonth() + 1 === v;
        }),
        r = {};
      n.forEach((t) => {
        const e = (function (t) {
          return B(t);
        })(C(A(t, "التاريخ")));
        (r[e] || (r[e] = [])).push(t);
      });
      const o = Object.keys(r).sort(),
        i = b("chronicDrillTitle");
      if (
        (i &&
          (i.textContent =
            "أيام العمل — " +
            ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"][
              v - 1
            ] +
            " " +
            S),
        !o.length)
      )
        return void (t.innerHTML = '<div class="ch12-month-note">لا توجد زيارات مسجلة في هذا الشهر.</div>');
      const c = new Date();
      t.innerHTML = o
        .map((t) => {
          const [n, o, i] = t.split("-").map(Number),
            a = new Date(n, o - 1, i),
            s = r[t];
          return (
            '<div class="ch12-day ' +
            ((function (t, e, n, r) {
              return V(t, e, n, r);
            })(c, n, o, i)
              ? "today "
              : "") +
            (f === t ? "active" : "") +
            '" role="button" tabindex="0" aria-pressed="' +
            (f === t) +
            '" data-chronic-day="' +
            t +
            '"><span class="dow">' +
            e[a.getDay()] +
            '</span><span class="date">' +
            String(i).padStart(2, "0") +
            "/" +
            String(o).padStart(2, "0") +
            '</span><span class="count">' +
            s.length.toLocaleString("en-US") +
            '</span><span class="label">شخص</span></div>'
          );
        })
        .join("");
    }
    function $(t) {
      if (!k(t) || !R(t)) return !1;
      if (
        d &&
        ![A(t, "sap"), A(t, "الاسم"), A(t, "nationalId"), A(t, "FnationalId"), A(t, "mobile")].map(_).join(" ").includes(_(d))
      )
        return !1;
      if (p && String(A(t, "اليوزر")).trim() !== p) return !1;
      if ("diabetes" === u && !M(A(t, "مريض سكر"))) return !1;
      if ("pressure" === u && !M(A(t, "مريض ضغط"))) return !1;
      if ("diabetesDiscovery" === u && !F(t)) return !1;
      if ("pressureDiscovery" === u && !O(t)) return !1;
      if ("heart" === u && !M(A(t, "مريض قلب"))) return !1;
      if (h) {
        const e = C(A(t, "التاريخ"));
        if (!e || e.getFullYear() !== OPM27.year("chronic")) return !1;
      }
      if (g) {
        const e = C(A(t, "التاريخ"));
        if (!e || e.getFullYear() !== OPM27.year("chronic") || e.getMonth() + 1 !== +g) return !1;
      }
      if (f) {
        const [e, n, r] = f.split("-").map(Number);
        if (!V(C(A(t, "التاريخ")), e, n, r)) return !1;
      }
      if (w || m) {
        const e = C(A(t, "التاريخ"));
        if (!e) return !1;
        const n = B(e);
        if (w && n < w) return !1;
        if (m && n > m) return !1;
      }
      return !0;
    }
    function K() {
      return f
        ? "يوم " +
            new Date(
              ...f
                .split("-")
                .map(Number)
                .map((t, e) => (1 === e ? t - 1 : t)),
            ).toLocaleDateString("en-US")
        : "diabetes" === u
          ? "حالات السكر"
          : "pressure" === u
            ? "حالات الضغط"
            : "diabetesDiscovery" === u
              ? "اكتشاف سكر"
              : "pressureDiscovery" === u
                ? "اكتشاف ضغط"
                : "heart" === u
                  ? "حالات القلب"
                  : h
                    ? "منفذ منذ بداية السنة"
                    : g
                      ? [
                          "يناير",
                          "فبراير",
                          "مارس",
                          "أبريل",
                          "مايو",
                          "يونيو",
                          "يوليو",
                          "أغسطس",
                          "سبتمبر",
                          "أكتوبر",
                          "نوفمبر",
                          "ديسمبر",
                        ][+g - 1] || "شهر"
                      : w || m
                        ? "من " + (w || "…") + " إلى " + (m || "…")
                        : "";
    }
    function Q() {
      const t = {
          sap: "SAP",
          الاسم: "الاسم",
          nationalId: "الرقم القومي",
          gender: "النوع",
          age: "العمر",
          mobile: "الموبايل",
          التاريخ: "تاريخ الزيارة",
          اليوزر: "اليوزر",
          "مريض ضغط": "مريض ضغط",
          "مريض سكر": "مريض سكر",
          "مريض قلب": "مريض قلب",
          "الضغط الانقباضي": "الضغط الانقباضي",
          "الضغط الانبساطي": "الضغط الانبساطي",
          hba: "HbA1c",
          egfr: "eGFR",
        },
        e = [
          "sap",
          "الاسم",
          "nationalId",
          "التاريخ",
          "gender",
          "age",
          "الموقع",
          "اليوزر",
          "مريض ضغط",
          "مريض سكر",
          "مريض قلب",
          "الضغط الانقباضي",
          "الضغط الانبساطي",
        ];
      return n
        .map((n, r) => ({ title: t[n] || n, index: r, key: n, rank: e.indexOf(n) < 0 ? 100 + r : e.indexOf(n) }))
        .sort((t, e) => t.rank - e.rank || t.index - e.index);
    }
    function X(t) {
      if (M(A(t, "مريض ضغط"))) return "مرض ضغط مسجّل";
      if (!k(t)) return "تاريخ غير صالح";
      const e = N(t);
      return e.conflict
        ? "مراجعة: اختلاف القراءات"
        : e.gender
          ? e.complete
            ? I(t)
              ? e.meets
                ? "اكتشاف ضغط"
                : "دون حد الاكتشاف"
              : "الزيارة غير مكتملة"
            : "الضغط غير مكتمل"
          : "النوع غير محدد";
    }
    function Z(t, key) {
      const cell = window.__opmChronicValues?.inspect(t, key);
      if (cell?.invalid)
        return (
          '<span class="ch57-invalid-value" title="' +
          E(cell.message) +
          '" aria-label="' +
          E(cell.message) +
          '">مراجعة القيمة</span>'
        );
      const e = String(t ?? "").trim();
      return e ? E(window.chronicEnDigits ? window.chronicEnDigits(e) : e) : '<span class="ch83-missing">—</span>';
    }
    function tt() {
      const table = b("chronicDataTable");
      const scrollBox = table?.closest(".ch10-table-wrap");
      const offset = scrollBox?.scrollLeft || 0;
      const t = u || (h ? "ytd" : g !== String(new Date().getMonth() + 1) || f ? (f || g ? "" : "all") : "month");
      (document.querySelectorAll("#chronicKpiGrid [data-chronic-action]").forEach((e) => {
        const n = e.dataset.chronicAction === t;
        (e.classList.toggle("active", n), e.setAttribute("aria-pressed", String(n)));
      }),
        document.querySelectorAll("#chronicDailyGrid [data-chronic-day]").forEach((t) => {
          const e = t.dataset.chronicDay === f;
          (t.classList.toggle("active", e), t.setAttribute("aria-pressed", String(e)));
        }));
      const e = r.filter($),
        n = Q(),
        o = Math.max(1, Math.ceil(e.length / c));
      i = Math.min(Math.max(1, i), o);
      const a = (i - 1) * c,
        s = e.slice(a, a + c),
        l = table;
      if (l) {
        const t = scrollBox, e = offset;
        ((l.innerHTML =
          "<thead><tr>" +
          n
            .map(
              (t, e) =>
                '<th scope="col" class="' +
                (e < 2 ? "ch83-pin ch83-pin-" + e : "") +
                '" title="' +
                E(t.title) +
                '">' +
                E(t.title) +
                "</th>",
            )
            .join("") +
          '<th scope="col">اكتشاف الضغط</th></tr></thead><tbody>' +
          (s.length
            ? s
                .map(
                  (t, e) =>
                    '<tr data-chronic-row="' +
                    (a + e) +
                    '" title="اضغط لعرض جميع تفاصيل السجل">' +
                    n
                      .map(
                        (e, n) =>
                          '<td dir="auto" class="' +
                          (n < 2 ? "ch83-pin ch83-pin-" + n : "") +
                          '">' +
                          Z(t[e.index], e.key) +
                          "</td>",
                      )
                      .join("") +
                    '<td class="ch83-screen" data-screen="' +
                    ("اكتشاف ضغط" === X(t) ? "yes" : "no") +
                    '">' +
                    E(X(t)) +
                    "</td></tr>",
                )
                .join("")
            : '<tr><td colspan="' + Math.max(1, n.length + 1) + '">لا توجد بيانات مطابقة للفلاتر الحالية</td></tr>') +
          "</tbody>"),
          t && e && (t.scrollLeft = e));
        const r = b("chronicAllColumnsNotice");
        r &&
          (r.textContent =
            "جميع أعمدة المصدر: " +
            n.length +
            " عمودًا + حالة اكتشاف الضغط · مرّر الجدول أفقيًا لعرض الباقي · اضغط على أي صف لفتح تفاصيله");
      }
      const d = b("chronicRowsInfo");
      d &&
        (d.textContent = e.length
          ? "عرض " +
            (a + 1).toLocaleString("en-US") +
            "–" +
            Math.min(a + c, e.length).toLocaleString("en-US") +
            " من " +
            e.length.toLocaleString("en-US") +
            " سجل"
          : "لا توجد نتائج");
      const w = b("chronicFilterInfo");
      w && (w.textContent = e.length.toLocaleString("en-US") + " سجل");
      const m = b("chronicFilterPill"),
        S = K();
      m && ((m.textContent = S ? "فلتر: " + S : ""), (m.style.display = S ? "inline-flex" : "none"));
      const v = b("chronicSelectedUser");
      v && ((v.textContent = p ? "👤 " + p : ""), (v.style.display = p ? "inline-flex" : "none"));
      const y = b("chronicPageInfo");
      y && (y.textContent = i + " / " + o);
      const U = b("chronicPrev"),
        P = b("chronicNext");
      (U && (U.disabled = i <= 1), P && (P.disabled = i >= o));
    }
    function et(t) {
      const e = r.filter($)[t];
      if (!e) return;
      const n = b("chronicPersonModal"),
        o = b("chronicModalDetails"),
        i = b("chronicModalTitle");
      (i && (i.textContent = (A(e, "الاسم") || "بيانات الشخص") + " • " + (A(e, "sap") || "")),
        o &&
          (o.innerHTML =
            Q()
              .map(
                (t) =>
                  '<div class="ch10-detail"><small>' +
                  E(t.title) +
                  '</small><b dir="auto">' +
                  Z(e[t.index], t.key) +
                  "</b></div>",
              )
              .join("") +
            '<div class="ch10-detail ch83-screen-detail"><small>حالة اكتشاف الضغط حسب الجنس</small><b>' +
            E(X(e)) +
            "</b></div>"),
        n && n.classList.add("open"));
    }
    function nt() {
      b("chronicPersonModal")?.classList.remove("open");
    }
    async function rt() {
      try {
        return await window.updateChronicOnly();
      } catch (t) {
        return (Y(t.message || "تعذر قراءة المصدر الجديد", "error"), null);
      }
    }
    // The router dispatches the same region twice (click + scheduled paint).
    // Reuse only within a frame. Filters, revisions and the source still redraw.
    let lastRegionalPaint = null;
    function refreshRegionalChronic() {
      if (!y && !r.length) return;
      const key = [r, window.__opmAuthSid?.(), window.__dashboardRegion, window.__banhaQalyoubSubFilter,
        window.__opmReferenceRevision, window.__dataRevision, OPM27.year("chronic"), S, v, i, p, g, f, u, w, m, d, c];
      if (lastRegionalPaint && key.every((value, index) => value === lastRegionalPaint[index])) return;
      G(); J(); tt();
      lastRegionalPaint = key;
      requestAnimationFrame(() => { if (lastRegionalPaint === key) lastRegionalPaint = null; });
    }
    ((window.saveChronicSnapshot = j),
      (window.restoreChronicSnapshot = () => Promise.resolve(false)),
      (window.resetChronic27 = function () {
        window.cancelChronicRead27?.();
        n = [];
        r = [];
        o = "";
        i = 1;
        a = Object.create(null);
        s = l = -1;
        d = u = g = f = p = w = m = "";
        y = false;
        S = OPM27.year("chronic");
        nt();
        b("chronicModalDetails")?.replaceChildren();
        for (const k of ["chronicDateFrom", "chronicDateTo", "chronicSearch", "chronicUserFilter"]) if (b(k)) b(k).value = "";
        G();
        J();
        tt();
      }),
      (window.chronicGetFilteredRows = function () {
        return r.filter($).map(function (t) {
          return t.slice();
        });
      }),
      (window.chronicApplyRegionalScope = function () {
        try {
          (G(), (i = 1), J(), tt());
        } catch (t) {
          console.warn("Chronic regional filter warning", t);
        }
      }),
      (window.chronicGetHeaders = function () {
        return n.slice();
      }),
      (window.chronicRowsMatch = async function (candidate) {
        const rows = r;
        if (!Array.isArray(candidate) || rows.length !== candidate.length) return false;
        let budget = performance.now() + 8;
        for (let index = 0; index < rows.length; index++) {
          const a = rows[index],
            b = candidate[index];
          if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
          for (let c = 0; c < a.length; c++) {
            if (a[c] !== b[c] && JSON.stringify(a[c] ?? null) !== JSON.stringify(b[c] ?? null)) return false;
          }
          if ((index & 31) === 31 && performance.now() >= budget) {
            await new Promise((resolve) => setTimeout(resolve, 0));
            budget = performance.now() + 8;
          }
        }
        return rows === r;
      }),
      (window.chronicGetAllRows = function () {
        return r.map(function (t) {
          return t.slice();
        });
      }),
      (window.chronicGetWorkDays = function () {
        var t = Number(S) || new Date().getFullYear(),
          e = Number(v) || new Date().getMonth() + 1,
          n = {};
        return (
          q().forEach(function (r) {
            var o = C(A(r, "التاريخ"));
            if (o && o.getFullYear() === t && o.getMonth() + 1 === e) {
              var i =
                o.getFullYear() + "-" + String(o.getMonth() + 1).padStart(2, "0") + "-" + String(o.getDate()).padStart(2, "0");
              n[i] = 1;
            }
          }),
          Object.keys(n).length
        );
      }),
      (window.__OPM_CHRONIC_BP_V83__ = Object.freeze({
        thresholds: { male: [150, 100], female: [140, 90] },
        evaluate: (t) => N(t),
        screen: X,
        discover: O,
      })),
      (window.chronicRowCount = function () {
        return Array.isArray(r) ? r.length : 0;
      }),
      (window.chronicHasRows = function () {
        return Array.isArray(r) && r.length > 0;
      }),
      (window.chronicIsLoaded = function () {
        return y;
      }),
      (window.chronicApplyFreshData = function (t, e, i) {
        if (!Array.isArray(t) || !Array.isArray(e)) throw new Error("بيانات المبادرة الثانية غير صحيحة");
        if (!t.length || new Set(t.map(_)).size !== t.length || e.some((e) => !Array.isArray(e) || e.length !== t.length))
          throw new Error("اختلاف عدد أو أسماء أعمدة المصدر عن بيانات الصفوف؛ تم الإبقاء على آخر نسخة سليمة");
        if (!i) throw new Error("وقت سحب البيانات غير متاح");
        return (
          (S = OPM27.year("chronic")),
          (n = t),
          D(),
          (r = e),
          (o = i),
          (y = !0),
          (window.__chronicSnapshotPromise = j().catch(function (t) {
            return (console.warn("تعذر حفظ النسخة المحلية", t), !1);
          })),
          G(),
          "chronic" === document.body.dataset.activeInitiative && (J(), tt()),
          Y("متصل • " + r.length.toLocaleString("en-US") + " سجل • آخر سحب " + new Date(o).toLocaleString("ar-EG"), "ok"),
          r.length
        );
      }),
      (window.chronicApplyRegionalScope = function () {
        try {
          refreshRegionalChronic();
        } catch (t) {
          console.warn("chronicApplyRegionalScope", t);
        }
      }),
      (window.loadChronic = rt),
      (window.renderChronic = tt),
      (function () {
        document.addEventListener("click", (t) => {
          const e = t.target.closest("[data-chronic-month]");
          if (e)
            return void (function (t) {
              ((S = OPM27.year("chronic")),
                (v = +t),
                (f = ""),
                (u = ""),
                (h = !1),
                (g = String(t)),
                (i = 1),
                z(q(), S),
                W(),
                tt(),
                b("chronicDailySection")?.scrollIntoView({ behavior: "smooth", block: "start" }));
            })(e.dataset.chronicMonth);
          const n = t.target.closest("[data-chronic-day]");
          if (n && !n.classList.contains("empty"))
            return void (function (t) {
              ((f = t),
                (u = ""),
                (h = !1),
                (g = ""),
                (i = 1),
                tt(),
                b("chronicDataTable")?.scrollIntoView({ behavior: "smooth", block: "start" }));
            })(n.dataset.chronicDay);
          const r = t.target.closest("[data-chronic-action]");
          if (r)
            return void (function (t) {
              ((u = ""),
                (h = !1),
                (g = ""),
                (f = ""),
                ["diabetes", "pressure", "diabetesDiscovery", "pressureDiscovery", "heart"].includes(t)
                  ? (u = t)
                  : "ytd" === t
                    ? (h = !0)
                    : "month" === t && (g = String(new Date().getMonth() + 1)),
                (i = 1),
                tt(),
                b("chronicDataTable")?.scrollIntoView({ behavior: "smooth", block: "start" }));
            })(r.dataset.chronicAction);
          const o = t.target.closest("#chronicDataTable tbody tr[data-chronic-row]");
          (o && et(+o.dataset.chronicRow),
            t.target.closest('[data-initiative="chronic"]') &&
              !y &&
              ("function" == typeof window.updateChronicOnly
                ? Promise.resolve(window.updateChronicOnly()).catch(function (t) {
                    console.warn("chronic canonical load", t);
                  })
                : rt()));
        });
        const t = b("chronicSearch");
        t &&
          (t.oninput = window.__debounce((t) => {
            ((d = t.target.value || ""), (i = 1), tt());
          }, 180));
        const e = b("chronicUserFilter");
        e &&
          (e.onchange = (t) => {
            ((p = t.target.value || ""), (i = 1), tt());
          });
        const n = b("chronicPageSize");
        n &&
          (n.onchange = (t) => {
            ((c = +t.target.value || 50), (i = 1), tt());
          });
        const o = b("chronicDateFrom");
        o &&
          (o.oninput = o.onchange =
            (t) => {
              t.target.validity.valid && ((w = t.target.value || ""), (i = 1), tt());
            });
        const a = b("chronicDateTo");
        (a &&
          (a.oninput = a.onchange =
            (t) => {
              t.target.validity.valid && ((m = t.target.value || ""), (i = 1), tt());
            }),
          b("chronicResetFilters")?.addEventListener("click", () => {
            ((d = ""),
              (u = ""),
              (h = !1),
              (g = ""),
              (f = ""),
              (p = ""),
              (w = ""),
              (m = ""),
              (i = 1),
              t && (t.value = ""),
              e && (e.value = ""));
            const n = b("chronicDateFrom");
            n && (n.value = "");
            const r = b("chronicDateTo");
            (r && (r.value = ""), tt());
          }),
          b("chronicPrev")?.addEventListener("click", () => {
            i > 1 && (i--, tt());
          }),
          b("chronicNext")?.addEventListener("click", () => {
            const t = Math.max(1, Math.ceil(r.filter($).length / c));
            i < t && (i++, tt());
          }),
          b("chronicModalClose")?.addEventListener("click", nt),
          b("chronicPersonModal")?.addEventListener("click", (t) => {
            "chronicPersonModal" === t.target.id && nt();
          }));
      })());
  })(); /* opm-v52-chronic-export-v19-e07fd9616735.js */
  !(function () {
    "use strict";
    function e(a) {
      return String(a ?? "")
        .replace(/[٠-٩]/g, function (a) {
          return String("٠١٢٣٤٥٦٧٨٩".indexOf(a));
        })
        .replace(/[۰-۹]/g, function (a) {
          return String("۰۱۲۳۴۵۶۷۸۹".indexOf(a));
        });
    }
    function t() {
      if ("function" == typeof window.chronicGetFilteredRows && "function" == typeof window.chronicGetHeaders) {
        var a = window.chronicGetFilteredRows() || [],
          d = window.chronicGetHeaders() || [];
        if (a.length)
          if ("undefined" != typeof XLSX) {
            var u = d.findIndex(function (a) {
              return "التاريخ" === String(a || "").trim();
            });
            u < 0 &&
              (u = d.findIndex(function (a) {
                return String(a || "").indexOf("تاريخ") > -1;
              }));
            var s = XLSX.utils.book_new();
            if ((XLSX.utils.book_append_sheet(s, c(a), l("كل التواريخ", s)), u >= 0)) {
              var f = {},
                h = [];
              (a.forEach(function (a) {
                var d = String(e(a[u]) || "").trim() || "بدون تاريخ";
                (f[d] || ((f[d] = []), h.push(d)), f[d].push(a));
              }),
                h.sort(function (a, d) {
                  return a.localeCompare(d, "ar");
                }),
                h.forEach(function (a) {
                  XLSX.utils.book_append_sheet(s, c(f[a]), l(a, s));
                }));
            }
            window.__downloadReadyExcel(
              s,
              "المبادرة_الثانية_كل_النتائج_المفلترة_" + new Date().toISOString().slice(0, 10) + ".xlsx",
            );
          } else (window.uiToast || console.warn)("أداة Excel لم تكتمل في التحميل، حاول مرة أخرى.");
        else (window.uiToast || console.warn)("لا توجد بيانات مطابقة للفلاتر الحالية لتصديرها.");
      } else (window.uiToast || console.warn)("جاري تحميل بيانات المبادرة الثانية، حاول مرة أخرى.");
      function c(a) {
        var u = (window.__opmChronicValues ? window.__opmChronicValues.exportData(d, a) : [d].concat(a)).map(function (row) {
            return row.map(e);
          }),
          s = XLSX.utils.aoa_to_sheet(u);
        return (
          (function (a, d) {
            for (
              var u = d.reduce(function (a, d) {
                  return Math.max(a, d.length);
                }, 0),
                s = 0;
              s < d.length;
              s++
            )
              for (var f = 0; f < u; f++) {
                var h = XLSX.utils.encode_cell({ r: s, c: f });
                (a[h] || (a[h] = { t: "s", v: "" }),
                  (a[h].s = {
                    font: { name: "Sakkal Majalla", sz: 14, bold: !0 },
                    alignment: { horizontal: "center", vertical: "center", wrapText: !0 },
                  }),
                  0 === s && (a[h].s.font = { name: "Sakkal Majalla", sz: 15, bold: !0 }));
              }
            ((a["!cols"] = Array.from({ length: u }, function (a, u) {
              var s = 12;
              return (
                d.forEach(function (a) {
                  s = Math.max(s, Math.min(45, String(a[u] || "").length + 4));
                }),
                { wch: s }
              );
            })),
              (a["!rows"] = d.map(function () {
                return { hpt: 24 };
              })),
              d.length && u && (a["!autofilter"] = { ref: "A1:" + XLSX.utils.encode_cell({ r: d.length - 1, c: u - 1 }) }));
            var g = d[0].findIndex(function (a) {
              return ["رقم التليفون", "الهاتف", "التليفون"].indexOf(String(a || "").trim()) >= 0;
            });
            if (g >= 0) {
              var m = d[0].findIndex(function (a) {
                return "اتصال" === String(a || "").trim();
              });
              if (m < 0) {
                d[0].splice(g + 1, 0, "اتصال");
                for (var v = 1; v < d.length; v++) d[v].splice(g + 1, 0, String(d[v][g] || ""));
                a = XLSX.utils.aoa_to_sheet(d);
                for (var w = 0; w < d.length; w++)
                  for (var S = 0; S < d[0].length; S++)
                    a[XLSX.utils.encode_cell({ r: w, c: S })].s = {
                      font: { name: "Sakkal Majalla", sz: 0 === w ? 15 : 14, bold: !0 },
                      alignment: { horizontal: "center", vertical: "center", wrapText: !0 },
                    };
                ((a["!cols"] = Array.from({ length: d[0].length }, function (a, u) {
                  return { wch: Math.min(45, Math.max(12, String(d[0][u] || "").length + 4)) };
                })),
                  (a["!rows"] = [{ hpt: 28 }]),
                  (a["!autofilter"] = { ref: "A1:" + XLSX.utils.encode_cell({ r: d.length - 1, c: d[0].length - 1 }) }),
                  (m = g + 1));
              }
              for (var p = 1; p < d.length; p++) {
                var x = String(d[p][g] || "").replace(/[^0-9]/g, "");
                x &&
                  (a[XLSX.utils.encode_cell({ r: p, c: m })] = {
                    t: "s",
                    v: "اتصال",
                    f: 'HYPERLINK("tel:' + x + '","اتصال")',
                    l: { Target: "tel:" + x },
                    s: {
                      font: { name: "Sakkal Majalla", sz: 14, bold: !0 },
                      alignment: { horizontal: "center", vertical: "center", wrapText: !0 },
                    },
                  });
              }
            }
            return a;
          })(s, u) || s
        );
      }
      function l(a, d) {
        for (
          var u =
              String(a || "بدون تاريخ")
                .replace(/[\\\/\?\*\[\]:]/g, "-")
                .trim()
                .slice(0, 28) || "بدون تاريخ",
            s = u,
            f = 2;
          d.SheetNames.indexOf(s) > -1;

        )
          ((s = (u + "_" + f).slice(0, 31)), f++);
        return s;
      }
    }
    function n() {
      var a = document.getElementById("chronicWorkDaysBadge");
      if (a && "function" == typeof window.chronicGetWorkDays) {
        var d = Number(window.chronicGetWorkDays() || 0);
        a.innerHTML = "أيام العمل: <strong>" + d.toLocaleString("en-US") + "</strong>";
      }
    }
    function r(a) {
      var d = document.getElementById("initiativeHeaderTitle");
      d && (d.textContent = "مبادرات الرعاية الصحية");
    }
    function o() {
      var a = document.getElementById("chronicExportExcel");
      (a && "1" !== a.dataset.exportHooked && ((a.dataset.exportHooked = "1"), a.addEventListener("click", t)),
        document.querySelectorAll("[data-initiative]").forEach(function (a) {
          "1" !== a.dataset.headerHooked &&
            ((a.dataset.headerHooked = "1"),
            a.addEventListener(
              "click",
              function () {
                r(a.dataset.initiative);
              },
              !0,
            ));
        }));
      var d = document.querySelector(".initiative-choice.active");
      r(d && d.dataset.initiative);
    }
    function i() {
      (n(), setTimeout(n, 100), setTimeout(n, 500));
    }
    ((window.chronicEnDigits = e),
      (window.chronicUpdateWorkDays = n),
      "loading" === document.readyState
        ? document.addEventListener("DOMContentLoaded", function () {
            (o(), i(), document.addEventListener("dataUpdated", i));
          })
        : (o(), i(), document.addEventListener("dataUpdated", i)),
      document.addEventListener("click", function (a) {
        a.target.closest("[data-chronic-month],[data-chronic-day]") && i();
      }),
      window.addEventListener("load", i));
  })(); /* opm-v52-opm-unified-targets-v44-a4ec4d8cab84.js */
  !(function () {
    "use strict";
    if (window.__OPM_UNIFIED_TARGETS_V44__) return;
    const e = (e) => String(e ?? "").trim(),
      t = (e) => window.__opmNormalizeId(e),
      n = (e) => {
        const n = t(e);
        return /^\d{14}$/.test(n) ? n : "";
      },
      o = (e) => {
        const n = t(e);
        return /^\d+$/.test(n) && !/^0+$/.test(n) ? n.replace(/^0+(?=\d)/, "") : "";
      },
      s = (t) => e(t).normalize("NFKC").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase(),
      i =
        /^(?:done|completed|complete|finished|تم التنفيذ|تم التنفيذ وظهرت نتيجة|تم عمل التحليل|تم اجراء التحليل|منفذ|مكتمل|نعم|yes)$/i,
      a = /رفض|رافض|refus|declin/i,
      r = /\bFIT\b/i,
      d = /\bPSA\b/i,
      l = ["targetYear", "requiredYear", "analysisYear", "testRequiredYear", "سنة الاستحقاق", "سنة المستهدف"],
      c = (t) => e(t).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[e]);
    function u(t, n) {
      return ("FIT" === n ? r : d).test(e(t?.required));
    }
    function p(t) {
      const n = e(t);
      if (
        /^(?:pending|in progress|not available|جاري التنفيذ|جارى التنفيذ|قيد التنفيذ|لم تظهر|لم تظهر بعد|لم تظهر النتيجة|لم تظهر النتيجه|تم استلام الكاب|المريض استلم الكاب|تم تسليم الانبوبه|تم استلام الانبوبه)$/i.test(
          s(n),
        )
      )
        return !1;
      if (
        !n ||
        a.test(n) ||
        /^(?:—|-|n\/?a|not done|pending|لم تظهر النتيجة|لم يتم|غير متاح|لا يوجد|قيد التنفيذ|مطلوب|تم تسليم الانبوبة|تم تسليم الأنبوبة|تم سحب العينة)$/i.test(
          n,
        )
      )
        return !1;
      try {
        if (window.isBadLabResult?.(n)) return !1;
      } catch (t) {}
      return !0;
    }
    function f(t) {
      for (const n of l) {
        const o = e(t[n]);
        if (/^20\d\d$/.test(o)) return +o;
      }
      return 0;
    }
    function _(t) {
      const n = e(t);
      let o = n.match(/^((?:19|20)\d\d)[-/]/);
      return o ? +o[1] : ((o = n.match(/^[0-3]?\d[-/][01]?\d[-/]((?:19|20)\d\d)/)), o ? +o[1] : 0);
    }
    function g(e, t) {
      const n = t.toLowerCase();
      return (
        [e[n + "ResultDate"], e[n + "ExecDate"], e[n + "Date"], e.testResultDate, e.resultDate, e.execDate]
          .map(_)
          .find(Boolean) || 0
      );
    }
    let m = null;
    function y() {
      const t = window.__ALL_DATA_RAW?.length ? window.__ALL_DATA_RAW : window.__ALL_DATA_MASTER || [],
        s = [window.__dataRevision || 0, t.length, t[0], t[t.length - 1], t, window.__opmAuthSid?.()];
      if (m && s.every((item,i)=>item===m.revision[i])) return m;
      const i = new Map(),
        a = new Map(),
        r = new Map();
      t.forEach((t, s) => {
        const a = o(t?.sap),
          d = n(t?.nid),
          l = a ? "sap:" + a : d ? "nid:" + d : "row:" + s;
        let c = i.get(l);
        if (
          (c ||
            ((c = { key: l, sap: a, nid: d, name: e(t?.name), rows: [], nids: new Set(), identityConflict: !1 }), i.set(l, c)),
          c.rows.push(t),
          d && c.nids.add(d),
          c.nid || (c.nid = d),
          c.name || (c.name = e(t?.name)),
          a && d)
        ) {
          const e = r.get(d);
          e ? e !== a && r.set(d, "CONFLICT") : r.set(d, a);
        }
      });
      for (const e of i.values()) {
        if ((e.nids.size > 1 && (e.identityConflict = !0), !e.sap && e.nid)) {
          const t = r.get(e.nid);
          if (t && "CONFLICT" !== t && i.has("sap:" + t)) {
            const n = i.get("sap:" + t);
            (n.rows.push(...e.rows), n.nids.add(e.nid), i.delete(e.key));
            continue;
          }
        }
        if (e.nid) {
          const t = r.get(e.nid);
          ("CONFLICT" === t || (e.sap && t && t !== e.sap)) && (e.identityConflict = !0);
        }
      }
      for (const e of i.values())
        if (e.nid) {
          const t = a.get(e.nid);
          t && t !== e ? a.set(e.nid, "CONFLICT") : t || a.set(e.nid, e);
        }
      return ((m = { revision: s, groups: [...i.values()], byKey: i, byNid: a }), m);
    }
    function w(e) {
      const t = y(),
        s = o(e?.sap),
        i = n(e?.nid),
        a = s && t.byKey.get("sap:" + s);
      if (a) return i && a.nids.size && !a.nids.has(i) ? { ...a, identityConflict: !0 } : a;
      const r = i && t.byNid.get(i);
      return !r || "CONFLICT" === r || (s && r.sap && r.sap !== s) ? null : r;
    }
    let h = null;
    function b() {
      const t = window.__mohLab?.info?.(),
        s = [
          window.__opmLabCommitted ? window.__opmLabCommitted.key() : t?.syncedAt || "",
          window.__LAB_HANDOVER_REVISION__ || 0,
        ];
      if (h?.signature[0] === s[0] && h.signature[1] === s[1]) return h;
      const i = new Map();
      for (const t of window.__opmLabCommitted ? window.__opmLabCommitted.rows() : window.__mohLab?.rows?.() || []) {
        const s = e(t?.type).toUpperCase(),
          a = o(t?._mohSourceSap || t?.sap),
          r = n(t?._mohSourceNid || t?.nid);
        if (!["FIT", "PSA"].includes(s) || !t?.approved || !p(t?.result) || (!a && !r) || "identity-conflict" === t?.matchState)
          continue;
        const d = {
          type: s,
          sap: a,
          nid: r,
          source: "نتيجة المعمل المعتمدة",
          year: _(t?.resultDate || t?.execDate),
          stage: "done",
        };
        for (const e of [a && s + "|sap:" + a, r && s + "|nid:" + r].filter(Boolean))
          (i.has(e) || i.set(e, []), i.get(e).push(d));
      }
      return (h = { signature: s, map: i });
    }
    let _rcMemoT = 0,
      _rcMemoV = "2026-11-20";
    var _opmReopenCutoffCache = { t: 0, v: "" };
    window.__opmReopenCutoff = function () {
      var now = Date.now();
      if (_opmReopenCutoffCache.v && now - _opmReopenCutoffCache.t < 6e4) return _opmReopenCutoffCache.v;
      var y, m, d;
      try {
        var pts = new Intl.DateTimeFormat("en-US", {
          timeZone: "Africa/Cairo",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).formatToParts(new Date(now));
        for (var i = 0; i < pts.length; i++) {
          if (pts[i].type === "year") y = +pts[i].value;
          else if (pts[i].type === "month") m = +pts[i].value;
          else if (pts[i].type === "day") d = +pts[i].value;
        }
      } catch (_) {}
      if (!(y && m && d)) {
        var dt0 = new Date(now + 72e5);
        y = dt0.getUTCFullYear();
        m = dt0.getUTCMonth() + 1;
        d = dt0.getUTCDate();
      }
      var cut = new Date(Date.UTC(y, m - 1, d) - 10 * 864e5).toISOString().slice(0, 10);
      _opmReopenCutoffCache.t = now;
      _opmReopenCutoffCache.v = cut;
      return cut;
    };
    let hAll = null;
    function bAll() {
      const t = window.__mohLab?.info?.(),
        s = [
          window.__opmLabCommitted ? window.__opmLabCommitted.key() : t?.syncedAt || "",
          window.__LAB_HANDOVER_REVISION__ || 0,
        ];
      if (hAll?.signature[0] === s[0] && hAll.signature[1] === s[1]) return hAll;
      const i = new Set();
      for (const t of window.__opmLabCommitted ? window.__opmLabCommitted.rows() : window.__mohLab?.rows?.() || []) {
        const s = e(t?.type).toUpperCase(),
          a = o(t?._mohSourceSap || t?.sap),
          r = n(t?._mohSourceNid || t?.nid);
        if (!["FIT", "PSA"].includes(s) || (!a && !r) || "identity-conflict" === t?.matchState) continue;
        (a && i.add(s + "|sap:" + a), r && i.add(s + "|nid:" + r));
      }
      return (hAll = { signature: s, set: i });
    }
    function S(t, n) {
      const o = [];
      for (const l of t) {
        const t = "FIT" === n ? l.fitResult : l.psaResult,
          c = e("FIT" === n ? l.fitStatus : l.psaStatus),
          m = e(l.labStatus) + " " + e(l.note || ""),
          y = g(l, n) || f(l);
        (p(t)
          ? o.push({ code: "legacy_result", stage: "done", source: "المصفوفة / نتيجة سابقة", year: y })
          : i.test(c) && o.push({ code: "legacy_done", stage: "done", source: "المصفوفة / تم التنفيذ", year: y }),
          a.test(c) || a.test(e(t))
            ? o.push({ code: "legacy_refused", stage: "refused", source: "المصفوفة / رفض التحليل", year: y })
            : a.test(m) &&
              (("FIT" === n && r.test(m) && !d.test(m)) ||
                ("PSA" === n && d.test(m) && !r.test(m)) ||
                (u(l, n) &&
                  !u(l, "FIT" === n ? "PSA" : "FIT") &&
                  /رفض.*(?:تحليل|عينه|عينة)|رفض عمل/i.test(m) &&
                  !/منظار|قولون|عنق الرحم|إشعاع|اشعه/i.test(m))) &&
              o.push({ code: "legacy_refused", stage: "refused", source: "المصفوفة / رفض مخصص للتحليل", year: y }),
          "FIT" === n &&
            "returned" === window.__analysisSemantic?.fitCupStage?.(l) &&
            o.push({
              code: "legacy_fit_returned",
              stage: "done",
              source: "المصفوفة / سلّم عينة FIT",
              year: y || _(l.fitSampleDate || l.fitStartDate || l.labStartDate || l.sampleDate) || 2026,
            }),
          "PSA" === n &&
            (/تم\s*سحب\s*(?:ال)?(?:عينة|عينه|دم|psa)|سحب\s*psa/i.test(s(c)) || /سحب\s*psa/i.test(s(m))) &&
            o.push({ code: "legacy_psa_drawn", stage: "done", source: "المصفوفة / سحب عينة PSA", year: y }));
      }
      return o;
    }
    const v = {
      order_registered:"تسجيل مطابق للطلب",
      order_review:"طلب غير محسوم",
      order_open:"طلب مفتوح",
      ministry_fit: "استبعاد FIT لدى فرق الوزارة · PSA مستقل",
      legacy_result: "نتيجة تحليل سابقة",
      legacy_done: "تحليل مكتمل بالمصفوفة",
      legacy_psa_drawn: "سحب PSA بالمصفوفة",
      legacy_fit_returned: "تسليم عينة FIT بالمصفوفة",
      google_fit_done: "تأكيد FIT في Excel_Sync (نعم أو تأكيد الأنبوبة)",
      google_psa_drawn: "سحب PSA في Google Sheets",
      lab_approved: "نتيجة معتمدة بالمعمل",
      google_refused: "رفض في Google Sheets",
      google_not_insured: "غير خاضع للتأمين (PSA)",
      legacy_refused: "رفض بالمصفوفة",
      not_required: "غير مطلوب من الأصل",
      pending: "ما زال مستهدفًا",
      identity_review: "تعارض الهوية – مراجعة",
      new_requirement: "استحقاق أحدث يحتاج متابعة",
    };
    const decisions27 = new WeakMap();
    function perOrder27(person,type,group=w(person)) {
      const rows=group?.rows || [person];
      if(!rows.some(r=>u(r,type)))return [];
      const decision=T(person,type,rows,group);
      if(!decision.orders)return [{row:person, ...decision}];
      return decision.orders;
    }
    function T(e, t, s, i=w(e)) {
      const a = s || i?.rows || [e],
        r = !!e?.["FIT" === t ? "fit" : "psa"] || a.some((e) => u(e, t));
      if (!r)
        return { code: "not_required", label: v.not_required, closed: !1, eligible: !1, state: "excluded", source: "المصفوفة" };
      if (i?.identityConflict)
        return {
          code: "identity_review",
          label: v.identity_review,
          closed: !1,
          eligible: !0,
          state: "pending",
          source: "التحقق من الهوية",
        };
      const cached=decisions27.get(a);
      if(i?.rows===a && cached?.revision===OPM27Rules.revision && cached[t])return cached[t];
      const scoped = OPM27Rules.resolve(
        a.filter((row) => u(row, t)),
        t,
        null,
        (row, req) => {
          const blocked = t === "FIT" && window.OPMQuality.ministryFit([row], row, req.year);
          if (blocked)
            return { closed: true, code: "ministry_fit", state: "excluded", source: "المصفوفة", label: v.ministry_fit };
          if(!row.note && !row.labStatus && !row.fitStatus && !row.fitResult && !row.psaStatus && !row.psaResult)return;
          const reason=S([row],t).find(item=>item.stage==="refused");
          if(reason)return {closed:true,code:reason.code,state:"refused",label:v[reason.code],source:reason.source};
        },
      );
      if(scoped){
        if(i?.rows===a) {
          const store=cached?.revision===OPM27Rules.revision ? cached : {revision:OPM27Rules.revision};
          store[t]=scoped;
          decisions27.set(a,store);
        }
        return scoped;
      }
      const d = S(a, t),
        l = (function (e, t) {
          const s = window.__opmGoogleAttendanceSource?.(),
            i = window.__OPM_TARGET_V38__?.snapshot?.();
          if (!s?.loaded && !i?.ready) return [];
          const a = o(e?.sap),
            r = n(e?.nid),
            d = s?.loaded ? s.events || [] : i.google || [];
          let l = window.__opmV65SheetIdx;
          if (!l || l.rows !== d) {
            const e = new Map();
            for (const t of d)
              for (const s of [t.sap && "sap:" + o(t.sap), t.nid && "nid:" + n(t.nid)].filter(Boolean)) {
                const n = t.type + "|" + s;
                (e.has(n) || e.set(n, []), e.get(n).push(t));
              }
            ((l = { rows: d, keys: e }), (window.__opmV65SheetIdx = l));
          }
          const c = l.keys,
            u = a && c.get(t + "|sap:" + a),
            p = r && c.get(t + "|nid:" + r);
          if (!u && !p) return [];
          const f = [...new Set([...(u || []), ...(p || [])])].filter(
            (e) =>
              !(
                (a && o(e.sap) && o(e.sap) !== a) ||
                (r && n(e.nid) && n(e.nid) !== r) ||
                !((a && o(e.sap) === a) || (r && n(e.nid) === r))
              ),
          );
          return !a && new Set(f.map((e) => o(e.sap)).filter(Boolean)).size > 1
            ? []
            : f.filter((e) => ["done", "drawn", "started", "refused", "not_insured"].includes(e.stage));
        })(e, t),
        c = (function (e, t) {
          const s = o(e?.sap),
            i = n(e?.nid),
            a = b().map,
            r = s && a.get(t + "|sap:" + s),
            d = i && a.get(t + "|nid:" + i);
          if (!r && !d) return [];
          const l = [...new Set([...(r || []), ...(d || [])])].filter(
            (e) => !((s && e.sap && e.sap !== s) || (i && e.nid && e.nid !== i)),
          );
          return !s && new Set(l.map((e) => e.sap).filter(Boolean)).size > 1 ? [] : l;
        })(e, t);
      const _reopenOn = !!window.__opmReopenUnloggedLab,
        _rc = _reopenOn ? window.__opmReopenCutoff() : "";
      let _hasLabCached = null;
      for (const x of l) {
        if ("not_insured" === x.stage) {
          "PSA" === t &&
            d.push({
              code: "google_not_insured",
              stage: "not_insured",
              source: "Google Sheets · Excel_Sync",
              year: Number(x.confirmationYear || 2026),
            });
          continue;
        }
        if (_reopenOn && ["done", "drawn", "started"].includes(x.stage) && x.date && x.date <= _rc) {
          if (null === _hasLabCached) {
            const _s = c.length ? null : bAll().set,
              _a = o(e?.sap),
              _r = n(e?.nid);
            _hasLabCached = !!c.length || !!(_s && ((_a && _s.has(t + "|sap:" + _a)) || (_r && _s.has(t + "|nid:" + _r))));
          }
          if (!_hasLabCached) continue;
        }
        d.push({
          code: "refused" === x.stage ? "google_refused" : "FIT" === t ? "google_fit_done" : "google_psa_drawn",
          stage: "refused" === x.stage ? "refused" : "done",
          source: "Google Sheets · Excel_Sync",
          year: Number(x.confirmationYear || 2026),
        });
      }
      for (const e of c) d.push({ code: "lab_approved", stage: "done", source: e.source, year: e.year });
      const p = (function (e, t) {
          const n = e
            .filter((e) => u(e, t))
            .map(f)
            .filter(Boolean);
          return n.length ? Math.max(...n) : 0;
        })(a, t),
        _ =
          ("FIT" === t &&
            window.OPMQuality.ministryFit(a, e, p) &&
            d.push({ code: "ministry_fit", stage: "excluded", source: "جهة وحالة FIT بالمصفوفة", year: p }),
          p ? d.filter((e) => e.year >= p) : d),
        g = {
          ministry_fit: 8,
          legacy_result: 1,
          lab_approved: 2,
          google_fit_done: 3,
          google_psa_drawn: 3,
          legacy_done: 4,
          legacy_psa_drawn: 5,
          legacy_fit_returned: 5,
          google_refused: 6,
          google_not_insured: 6,
          legacy_refused: 7,
        };
      _.sort((e, t) => ("done" === e.stage ? 0 : 1) - ("done" === t.stage ? 0 : 1) || (g[e.code] || 9) - (g[t.code] || 9));
      const m = _[0];
      return m
        ? {
            ...m,
            label: v[m.code],
            closed: !0,
            eligible: !0,
            state:
              "ministry_fit" === m.code
                ? "excluded"
                : "not_insured" === m.stage
                  ? "not_insured"
                  : "refused" === m.stage
                    ? "refused"
                    : "legacy_result" === m.code || "lab_approved" === m.code
                      ? "done"
                      : "completed",
            allReasons: [...new Set(_.map((e) => v[e.code]))],
            requiredYear: p,
          }
        : d.length && p
          ? {
              code: "new_requirement",
              label: v.new_requirement,
              closed: !1,
              eligible: !0,
              state: "pending",
              source: "استحقاق أحدث",
              requiredYear: p,
            }
          : {
              code: "pending",
              label: v.pending,
              closed: !1,
              eligible: !0,
              state: "pending",
              source: "المصفوفة",
              requiredYear: p,
            };
    }
    function A() {
      const e = y().groups,
        t = [],
        n = { FIT: { required: 0, closed: 0, pending: 0 }, PSA: { required: 0, closed: 0, pending: 0 } };
      for (const o of e.filter((e) =>
        e.rows.some((e) => !1 !== window.__opmRegionMatches?.(e) && !1 !== window.__townMatches?.(e)),
      ))
        for (const e of ["FIT", "PSA"]) {
          const s = o.rows.some((t) => u(t, e)),
            i = T({ sap: o.sap, nid: o.nid, fit: "FIT" === e && s, psa: "PSA" === e && s }, e, o.rows);
          for (const order of i.orders || [i]) {
            if(s){n[e].required++;n[e][order.closed?"closed":"pending"]++;}
            const {row,req,...status}=order;
            t.push({sap:o.sap,nid:o.nid,name:o.name,type:e,...status,eligible:s,
              requiredYear:req?.year||i.requiredYear,orderId:req?.key||""});
          }
        }
      return { items: t, totals: n };
    }
    let I = "all",
      F = [];
    function L(t) {
      if (!t) return;
      t.querySelector("#opm-v44-audit")?.remove();
      const n = document.createElement("details");
      ((n.id = "opm-v44-audit"), (n.className = "opm-target-audit"), (n.dir = "rtl"));
      const o = A();
      F = o.items;
      const s = o.items.filter((e) => e.eligible),
        i = s.filter((e) => e.closed),
        a = [...new Set(i.map((e) => (e.sap ? "sap:" + e.sap : e.nid ? "nid:" + e.nid : e.name)))].length,
        r = Object.entries(v).filter(([e]) => !["pending", "identity_review", "new_requirement"].includes(e)),
        d = (e) => o.items.filter((t) => t.code === e),
        l = r
          .map(([e, t]) => {
            const n = d(e),
              o = n.filter((e) => "FIT" === e.type).length,
              s = n.filter((e) => "PSA" === e.type).length;
            return `<tr><td>${c(t)}${"not_required" === e ? "<small>لم يدخل المستهدف من الأصل</small>" : ""}</td><td>${o.toLocaleString("en-US")}</td><td>${s.toLocaleString("en-US")}</td><td><button type="button" data-v44-reason="${e}">عرض ${n.length.toLocaleString("en-US")}</button></td></tr>`;
          })
          .join("");
      ((n.innerHTML = `<summary>تقرير موحد: أسباب الخروج من المستهدف <b>${i.length.toLocaleString("en-US")} تحليل · ${a.toLocaleString("en-US")} موظف</b></summary><div class="v44-audit-body"><p>الحساب لجميع موظفي النطاق المختار، وليس الحضور فقط. كل موظف يُحسب مرة لكل تحليل، ويُسند لسبب رئيسي واحد مع حفظ باقي الأدلة في التفاصيل. غير المطلوب من الأصل منفصل عن الخارجين من المستهدف.</p><div class="v44-audit-summary"><span>FIT: ${o.totals.FIT.closed} خرج من ${o.totals.FIT.required} مطلوب</span><span>PSA: ${o.totals.PSA.closed} خرج من ${o.totals.PSA.required} مطلوب</span></div><div class="v44-audit-table"><table><thead><tr><th>سبب الاستبعاد</th><th>FIT</th><th>PSA</th><th>عرض الأسماء</th></tr></thead><tbody>${l}</tbody></table></div><div class="v44-audit-toolbar"><strong id="v44AuditLabel">اختر السبب لعرض الموظفين</strong><button type="button" data-v44-reason="closed">كل الخارجين</button><button type="button" data-v44-reason="all">كل الحالات</button><button type="button" data-v44-export>تصدير CSV</button></div><div class="v44-audit-table"><table><thead><tr><th>SAP</th><th>الاسم</th><th>الرقم القومي</th><th>التحليل</th><th>القرار / السبب</th><th>المصدر</th><th>كل أدلة القرار</th></tr></thead><tbody id="v44AuditPeople"></tbody></table></div><small>حالات تعارض الهوية والاستحقاق الأحدث لا تُستبعد تلقائيًا. الربط بالمعمل لا يغلق FIT بمجرد تسجيل المعمل دون نتيجة معتمدة أو دليل إتمام مستقل.</small></div>`),
        t.append(n));
      const u = (e) => {
        const t = n.querySelector("#v44AuditLabel"),
          o = n.querySelector("#v44AuditPeople");
        ((t.textContent = "all" === I ? "كل الحالات" : "closed" === I ? "كل الخارجين من المستهدف" : v[I] || "تفاصيل"),
          (o.innerHTML =
            e
              .slice(0, 150)
              .map(
                (e) =>
                  `<tr><td>${c(e.sap || "—")}</td><td>${c(e.name || "—")}</td><td dir="ltr">${c(e.nid || "—")}</td><td>${c(e.type)}</td><td>${c(e.label)}</td><td>${c(e.source || "—")}</td><td>${c((e.allReasons || []).join("، ") || "—")}</td></tr>`,
              )
              .join("") +
              (e.length > 150
                ? `<tr><td colspan="7">يُعرض أول 150 سجلًا للسرعة. التصدير يشمل ${e.length} سجلًا كاملًا.</td></tr>`
                : "") || '<tr><td colspan="7">لا توجد حالات.</td></tr>'));
      };
      let p = [];
      (n.addEventListener("click", async (t) => {
        const n = t.target.closest?.("button");
        if (
          n &&
          (n.hasAttribute("data-v44-reason") &&
            ((I = n.dataset.v44Reason),
            (p = "all" === I ? F : "closed" === I ? F.filter((e) => e.closed) : F.filter((e) => e.code === I)),
            u(p)),
          n.hasAttribute("data-v44-export"))
        ) {
          if (!(await window.__opmPrepareAnalysisExport?.())) return;
          const t = (t) => (/^[=+@\-]/.test(e(t)) ? "'" + e(t) : e(t)),
            n =
              "\ufeff" +
              [
                ["SAP", "الاسم", "الرقم القومي", "التحليل", "الحالة", "السبب", "المصدر", "كل الأدلة"],
                ...p.map((e) => [
                  e.sap,
                  e.name,
                  e.nid,
                  e.type,
                  e.closed ? "خرج" : e.eligible ? "مستهدف" : "غير مطلوب",
                  e.label,
                  e.source,
                  (e.allReasons || []).join("، "),
                ]),
              ]
                .map((e) => e.map((e) => '"' + t(e).replace(/"/g, '""') + '"').join(","))
                .join("\r\n"),
            o = URL.createObjectURL(new Blob([n], { type: "text/csv;charset=utf-8" })),
            s = document.createElement("a");
          ((s.href = o),
            (s.download = "اسباب_الخروج_من_المستهدف.csv"),
            document.body.append(s),
            s.click(),
            s.remove(),
            setTimeout(() => URL.revokeObjectURL(o), 5e3));
        }
      }),
        (p = F.filter((e) => e.closed)),
        (I = "closed"),
        u(p));
    }
    ((window.__opmTargetV44 = {
      renderAuditDeferred: function (e, t = !1) {
        if (!e) return;
        e.querySelector("#opm-v44-audit")?.remove();
        const n = document.createElement("details");
        ((n.id = "opm-v44-audit"),
          (n.className = "opm-target-audit"),
          (n.dir = "rtl"),
          (n.innerHTML = "<summary>تقرير موحد: أسباب الخروج من المستهدف</summary>"),
          e.append(n));
        let o = !1;
        const s = () => {
          if (o || !n.open) return;
          ((o = !0), window.__OPM_PERF__.run("target-audit", () => L(e)));
          const t = e.querySelector("#opm-v44-audit");
          t && (t.open = !0);
        };
        (n.addEventListener("toggle", s), t && ((n.open = !0), s()));
      },
      required: u,
      decision: T,
      owner: w,
      orders: perOrder27,
      classify: function (e, t) {
        const n = (e || []).filter(Boolean);
        if (!n.length) return "excluded";
        const o = n.some((e) => u(e, t));
        if (!o) return "excluded";
        const s = T({ sap: n[0].sap, nid: n[0].nid, fit: "FIT" === t && o, psa: "PSA" === t && o }, t, n);
        if (s.closed) return s.state;
        if(s.orderScoped)return "pending";
        try {
          if (n.some((e) => window.__analysisSemantic?.startedBy?.(t, e)) && "identity_review" !== s.code) return "started";
        } catch (e) {}
        return "pending";
      },
      audit: A,
      renderAudit: L,
      groupFor: w,
      codes: v,
      legacyEvidence: S,
      index: y,
      goodResult: p,
    }),
      (window.__OPM_UNIFIED_TARGETS_V44__ = !0));
  })(); /* opm-combined-tests-people-v20.js */
  !(function () {
    "use strict";
    if (window.__OPM_ATTENDANCE_V53__) return;
    window.__OPM_ATTENDANCE_V53__ = !0;
    const _arColl = new Intl.Collator("ar"),
      _arCmp = (e, t) => _arColl.compare(e.name || "", t.name || "");
    const e = (e) => document.getElementById(e),
      t = (e) => String(e ?? "").trim(),
      a = (e) => t(e).toLowerCase().replace(/\s+/g, " ").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي"),
      o = (e) => t(e).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]),
      n = (e) => window.__opmNormalizeId(e),
      s = (e) => Number(e || 0).toLocaleString("en-US"),
      r = (e) => {
        const a = t(e);
        return a && !/^(—|-|لا يوجد|غير موجود|not done|لم يبدأ|لم يتم|pending|قيد التنفيذ)$/i.test(a);
      };
    function i(e) {
      return !(
        !r(e) ||
        !(
          /^(done|completed|complete|finished|result|resulted|تم|منفذ|مكتمل|ظهرت النتيجة|تم التنفيذ|تم عمل التحليل|انتهى|منتهي)$/i.test(
            t(e),
          ) ||
          /تم\s*(التنفيذ|عمل|ظهور|إجراء)|مكتمل|ظهرت\s*النتيجة|finished|completed|\bdone\b|\bresulted\b/i.test(t(e)) ||
          /^[-+]?\d+(?:[.,]\d+)?$/.test(t(e))
        )
      );
    }
    function d(e) {
      return /رافض|رفض|refus|declin/i.test(t(e));
    }
    function l(e, a) {
      if (("FIT" === a ? [e.fitStatus, e.fitResult] : [e.psaStatus, e.psaResult]).some(d)) return !0;
      const o = [e.labStatus, e.status, e.note].map(t).filter(Boolean).join(" ");
      return !(
        !d(o) ||
        (/منظار|قولون|عنق\s*الرحم|اشع(?:ة|ه)|متابعة|تأكيد\s*بروستاتا/i.test(o) &&
          !/تحليل|عينة|عينه|سحب|دم|FIT|PSA|انبوب|أنبوب|انبوبة|أنبوبة|الكب|براز/i.test(o)) ||
        ("FIT" === a && /PSA|سحب\s*(?:ال)?دم|عينة\s*دم|عينه\s*دم/i.test(o) && !/FIT|براز|انبوبة|أنبوبة|الكب/i.test(o)) ||
        ("PSA" === a && /FIT|براز|انبوبة|أنبوبة|الكب/i.test(o) && !/PSA|دم|سحب/i.test(o))
      );
    }
    function c(e, a) {
      const o = "FIT" === a ? window.reqFit : window.reqPsa;
      return "function" == typeof o ? !!o(e) : new RegExp(a, "i").test(t(e.required));
    }
    const p = "opm_v51_excluded_attendance_grades",
      u = () => {
        try {
          localStorage.setItem(p, JSON.stringify([...v.grades]));
        } catch (e) {}
        window.__opmScopedRevision = (window.__opmScopedRevision || 0) + 1;
        try {
          window.renderOverview?.();
        } catch (_) {}
      },
      g = () => ({
        workplace: new Set(),
        building: new Set(),
        department: new Set(),
        group: new Set(),
        activity: new Set(),
        section: new Set(),
        manager: new Set(),
      }),
      m = [
        ["group", "المجموعات"],
        ["building", "المبنى"],
        ["department", "الإدارات"],
        ["activity", "الأنشطة"],
        ["section", "الأقسام"],
        ["manager", "المديرين"],
      ],
      f = "opm_target_mode_v150",
      w = "opm_cap_filter_v150",
      h = (e, t, a) => {
        try {
          const o = localStorage.getItem(e);
          return t.includes(o) ? o : a;
        } catch (e) {
          return a;
        }
      },
      b = (e, t) => {
        try {
          localStorage.setItem(e, String(t));
        } catch (e) {}
      },
      v = {
        view: "targets",
        mode: h(f, ["wp_att", "att", "wp"], "wp_att"),
        siteFocus: "",
        capFilter: h(w, ["all", "only", "hide"], "all"),
        workforce: [],
        targets: [],
        refused: [],
        search: "",
        type: "all",
        org: g(),
        grades: (() => {
          try {
            const e = JSON.parse(localStorage.getItem(p) || "[]");
            return new Set(Array.isArray(e) ? e.filter((e) => "string" == typeof e && e.length < 120) : []);
          } catch (e) {
            return new Set();
          }
        })(),
        gradeOpen: !1,
        groupOpen: "",
        page: 0,
        pageSize: window.innerWidth<=680 ? 24 : 40,
        rows: [],
        visible: [],
        dataKey: "",
        renderQueued: !1,
        rendering: !1,
        tableCalls: 0,
        orgBusy: !1,
      },
      _ = { source: null, map: new Map() };
    let y = { raw: null, mode: "none", ids: new Set(), term: "" },
      S = 0,
      A = { key: "", source: null, serial: 0, groups: [] },
      $ = { source: null, rows: null, size: -1, map: new Map() };
    function k() {
      return window.__ALL_DATA_RAW?.length ? window.__ALL_DATA_RAW : window.__ALL_DATA_MASTER || [];
    }
    let T = { google: null, lab: null, revision: "", bySap: new Map(), byNid: new Map() };
    function R() {
      const e = window.__opmGoogleAttendanceSource?.(),
        a = e?.loaded ? null : window.__OPM_TARGET_V38__?.snapshot?.(),
        o = e?.loaded ? e.events || [] : (a?.ready && a.google) || [],
        s = window.__opmLabCommitted?.rows?.() || window.__mohLab?.rows?.() || [],
        _rc = window.__opmReopenCutoff?.() || "2026-11-20",
        r = String(window.__LAB_HANDOVER_REVISION__ || 0) + "|" + String(S) + "|" + (window.__opmReopenUnloggedLab ? _rc : 0);
      if (T.google === o && T.lab === s && T.revision === r) return T;
      const i = new Map(),
        d = new Map(),
        l = window.__opmDate?.today?.() || "9999-12-31",
        labKeys = new Set();
      function c(e, a) {
        const o = t(e.type || e.testType).toUpperCase();
        if ("FIT" !== o && "PSA" !== o) return;
        if ("lab" === a && "identity-conflict" === e.matchState) return;
        const s = t("lab" === a ? e.execDate : e.date),
          r = "ours" === a && !s;
        if ("lab" === a && (!/^2026-\d{2}-\d{2}$/.test(s) || s < "2026-01-01" || s > l)) return;
        const c = t(e.stage).toLowerCase();
        if (
          "ours" === a &&
          !("FIT" === o ? ["done", "refused"].includes(c) : ["drawn", "done", "started", "refused", "not_insured"].includes(c))
        )
          return;
        const p = n("lab" === a ? (e._mohSourceSap ?? e.sap) : e.sap),
          u = n("lab" === a ? (e._mohSourceNid ?? e.nid) : e.nid);
        if (!p && !u) return;
        if ("lab" === a) {
          (p && labKeys.add(o + "|sap:" + p), u && labKeys.add(o + "|nid:" + u));
        } else if (
          window.__opmReopenUnloggedLab &&
          ["done", "drawn", "started"].includes(c) &&
          s &&
          s <= _rc &&
          !(p && labKeys.has(o + "|sap:" + p)) &&
          !(u && labKeys.has(o + "|nid:" + u))
        )
          return;
        const g = {
          type: o,
          sap: p,
          nid: u,
          date: s,
          year: Number("ours" === a ? e.confirmationYear || 2026 : s.slice(0, 4)),
          missingDate: r,
          dateIssue: e.dateIssue || (s > l ? "future" : r ? "missing" : ""),
          source: a,
          stage: "lab" === a ? "started" : c,
        };
        if (p) {
          const e = o + "|" + p;
          let t = i.get(e);
          (t || ((t = []), i.set(e, t)), t.push(g));
        }
        if (u) {
          const e = o + "|" + u;
          let t = d.get(e);
          (t || ((t = []), d.set(e, t)), t.push(g));
        }
      }
      for (const e of s) c(e, "lab");
      for (const e of o) c(e, "ours");
      return (T = { google: o, lab: s, revision: r, bySap: i, byNid: d });
    }
    function x(e, t, a) {
      if (a?.orderScoped) return null;
      const o = n(e.sap),
        s = n(e.nid),
        r = Number(a?.requiredYear || 0),
        i = R(),
        d = (e) => (!r || e.year >= r) && window.OPMQuality.sameIdentity({ sap: o, nid: s }, e),
        _ls = o ? i.bySap.get(t + "|" + o) : null;
      if (_ls) {
        const l = _ls.filter(d);
        if (l.length)
          return l.length === 1
            ? l[0]
            : l
                .slice()
                .sort((e, t) => t.date.localeCompare(e.date) || Number("refused" !== t.stage) - Number("refused" !== e.stage))[0];
      }
      if (!s) return null;
      const c = i.byNid.get(t + "|" + s);
      if (!c) return null;
      const p = new Set(c.map((e) => e.sap).filter(Boolean));
      return p.size > 1 ? null : c.find((e) => d(e) && (!o || !e.sap)) || null;
    }
    function E() {
      const e = window.__opmGoogleAttendanceSource?.(),
        a = window.__OPM_TARGET_V38__?.snapshot?.(),
        o = e?.loaded ? e.events || [] : (a?.ready && a.google) || [],
        s = e?.auditRows || [],
        r = L(),
        i = new Map(),
        d = new Map(),
        l = new Map();
      for (const e of r)
        if ((e.sap && l.set(n(e.sap), e), e.nid)) {
          const t = n(e.nid);
          d.set(t, d.has(t) ? null : e);
        }
      const c = window.__opmTargetV44?.index?.().groups || [];
      for (const e of c) e.sap && i.set(n(e.sap), e);
      const p = new Set(),
        u = [],
        g = {
          googleRows: o.length,
          rawRows: s.length,
          completedGoogle: 0,
          matchedExcluded: 0,
          stillTargeted: 0,
          missingFromAttendance: 0,
          conflicts: 0,
        };
      window.__opmDate?.today?.();
      for (const e of o) {
        const a = t(e.type).toUpperCase(),
          o = t(e.stage).toLowerCase();
        if (!("FIT" === a ? ["done", "refused"].includes(o) : ["drawn", "done", "started", "refused"].includes(o))) continue;
        const s = t(e.date),
          r = n(e.sap),
          i = n(e.nid),
          c = a + "|" + (r || "nid:" + i);
        if (p.has(c)) continue;
        (p.add(c), g.completedGoogle++);
        const m = (r && l.get(r)) || (!r && i && d.get(i)) || null;
        if (!m || !m["FIT" === a ? "fit" : "psa"]) {
          g.matchedExcluded++;
          continue;
        }
        const f = window.__opmTargetV44?.decision?.(m, a) || null,
          w =
            "identity_review" === f?.code
              ? "تعارض في هوية الموظف"
              : f?.requiredYear > 2026
                ? "استحقاق أحدث من تسجيل 2026"
                : i && n(m.nid) && n(m.nid) !== i
                  ? "اختلاف الرقم القومي"
                  : "لم يتم الاستبعاد رغم تسجيل الحالة";
        ("لم يتم الاستبعاد رغم تسجيل الحالة" !== w && g.conflicts++,
          g.stillTargeted++,
          u.push({
            sap: r || m.sap,
            nid: i || m.nid,
            name: m.name,
            type: a,
            source: e.sourceText || o,
            date: s || "تاريخ غير واضح",
            reason: w,
          }));
      }
      const m = o.filter((e) => !e.date).length;
      return {
        ready: !(!e?.loaded && !a?.ready),
        source: {
          checked: e?.checked || 0,
          error: e?.error || "",
          cached: !!e?.cached,
          columns: e?.columns || {},
          missingDate: m,
        },
        counts: g,
        items: u,
      };
    }
    function C() {}
    function P(e, t, a) {
      return !!x(e, t, a);
    }
    function F(e) {
      return /(?:^|\s)فرق\s+(?:ال)?وزاره(?:\s|$)/.test(
        t(e.lab)
          .normalize("NFKC")
          .replace(/ة/g, "ه")
          .replace(/[أإآ]/g, "ا")
          .replace(/[\u200e\u200f\ufeff]/g, "")
          .replace(/\s+/g, " ")
          .trim(),
      );
    }
    function labDataRevision() {
      return window.__labYearFeed?.analysisRevision?.() ?? (window.__LAB_HANDOVER_REVISION__ || 0);
    }
    function runSync(steps) {
      let tick;
      while(!(tick=steps.next()).done){}
      return tick.value;
    }
    function L(){return runSync(groupSteps());}
    function* groupSteps() {
      let cursor=0;
      const e = k(),
        o = e[0] || {},
        s = e[e.length - 1] || {},
        d = window.__opmGoogleAttendanceSource?.(),
        p = [
          window.__dataRevision || 0,
          labDataRevision(),
          window.__opmDate.today(),
          window.__opmAuthSid?.(),
          window.__opmLabCommitted?.key?.(),
          OPM27Rules.revision,
          S,
          window.__opmReopenUnloggedLab ? 1 : 0,
          d?.events?.length || 0,
          e.length,
          n(o.sap || o.nid),
          n(s.sap || s.nid),
        ].join("|");
      if (
        p === A.key &&
        A.source === e &&
        A.length === e.length &&
        A.first === e[0] &&
        A.last === e[e.length - 1] &&
        A.google === d?.events
      )
        return A.groups;
      const u = new Map();
      let g = 0;
      const m = window.__opmTargetV44?.index?.().groups,
        f = new Map(),
        gRows = new Map();
      for (const e of m || []) {
        if(!(++cursor % 160))yield;
        if (e.rows.some((e) => c(e, "FIT") || c(e, "PSA") || l(e, "FIT") || l(e, "PSA"))) {
          gRows.set(e.key, e.rows);
          for (const t of e.rows) f.set(t, e.key);
        }
      }
      for (const a of e) {
        if(!(++cursor % 256))yield;
        if (!a || (m && !f.has(a))) continue;
        let e = f.get(a) || (n(a.sap) ? "sap:" + n(a.sap) : n(a.nid) ? "nid:" + n(a.nid) : "unknown:" + g);
        g++;
        let o = u.get(e);
        (o ||
          ((o = {
            key: e,
            name: "",
            phone: "",
            sap: "",
            nid: "",
            workplace: "",
            job: "",
            empStatus: "",
            org: "",
            building: "",
            department: "",
            group: "",
            activity: "",
            fitRequired: !1,
            psaRequired: !1,
            fitComplete: !1,
            psaComplete: !1,
            fitRefused: !1,
            psaRefused: !1,
            fitCupReceived: !1,
            fitSampleReturned: !1,
            psaStarted: !1,
            fitResult: "",
            psaResult: "",
            fitStatus: "",
            psaStatus: "",
            lab: "",
            labStatus: "",
            startDate: "",
            scope: "",
            prostate: "",
          }),
          u.set(e, o)),
          (o.fitRequired ||= c(a, "FIT")),
          (o.psaRequired ||= c(a, "PSA")),
          (o.fitComplete ||= r(a.fitResult) || i(a.fitStatus)),
          (o.psaComplete ||= r(a.psaResult) || i(a.psaStatus)),
          (o.fitRefused ||= l(a, "FIT")),
          (o.psaRefused ||= l(a, "PSA")),
          (o.ministryProvider ||= F(a)));
        const s = window.__analysisSemantic,
          d = s?.fitCupStage?.(a);
        ((o.fitCupReceived ||= "received" === d),
          (o.fitSampleReturned ||= "returned" === d),
          (o.psaStarted ||= !!s?.startedBy?.("PSA", a)));
        for (const [e, n] of [
          ["name", "name"],
          ["phone", "phone"],
          ["sap", "sap"],
          ["nid", "nid"],
          ["workplace", "workplace"],
          ["building", "building"],
          ["department", "department"],
          ["group", "group"],
          ["activity", "activity"],
          ["empStatus", "empStatus"],
          ["lab", "lab"],
          ["labStatus", "labStatus"],
          ["scope", "scope"],
          ["prostate", "prostate"],
        ])
          !o[e] && r(a[n]) && (o[e] = t(a[n]));
        (o.job || (o.job = t(a.jobAr || a.job)),
          o.org || (o.org = t(a.org || a.org_depth || a.orgDepth)),
          o.startDate || (o.startDate = t(a.labStartDate || a.sampleDate)));
        for (const e of ["fitResult", "psaResult", "fitStatus", "psaStatus"]) r(a[e]) && (o[e] = t(a[e]));
      }
      const w = [],
        h = [],
        hNi = [];
      for (const e of u.values()) {
        if(!(++cursor % 96))yield;
        if (!(e.fitRequired || e.psaRequired || e.fitRefused || e.psaRefused)) continue;
        if ((Object.assign(e, window.__opmReferenceOrg(e)), !(e.building && e.department && e.group && e.activity))) {
          const a = window.__referencePersonByIds?.(e.sap, e.nid, e.workplace);
          if (a) for (const o of ["building", "department", "group", "activity", "workplace"]) e[o] || (e[o] = t(a[o]));
        }
        e.activity || (e.activity = t(window.__activityOf?.(e)));
        const _gr = gRows.get(e.key),
          o = e.fitRequired ? window.__opmTargetV44?.decision?.(e, "FIT", _gr) : null,
          n = e.psaRequired ? window.__opmTargetV44?.decision?.(e, "PSA", _gr) : null,
          i = x(e, "FIT", o),
          d = x(e, "PSA", n),
          s = e.fitRequired && !o?.closed && !i,
          r = e.psaRequired && !n?.closed && !d,
          l = s && !o?.orderScoped ? he(e, o) : null,
          c = "refused" === o?.state || "refused" === i?.stage || (!o?.orderScoped && e.fitRefused && !e.fitComplete && !i),
          p = "refused" === n?.state || "refused" === d?.stage || (!n?.orderScoped && e.psaRefused && !e.psaComplete && !d),
          ni = "not_insured" === n?.state || "not_insured" === d?.stage;
        e.fitNeedsReview=!!(o?.unresolved||o?.code==="identity_review");
        e.psaNeedsReview=!!(n?.unresolved||n?.code==="identity_review");
        const info=[];
        for(const [type,d,active] of [["FIT",o,s],["PSA",n,r]]){
          if(!active||!d?.orderScoped)continue;
          const k=type.toLowerCase(), items=d.orders.filter(x=>!x.closed);
          e[k+"OpenCount"]=items.length;
          e[k+"Result"]="";
          e[k+"Status"]=d.label;
          e[k+"Complete"]=false;
          if(k==="fit"){e.fitCupReceived=items.some(x=>window.__analysisSemantic?.fitCupStage?.(x.row)==="received");e.fitSampleReturned=false;}
          else e.psaStarted=false;
          info.push(...items.map(x=>type+" · "+(x.req.key||"بلا معرّف")+" · "+(x.req.date||x.req.year||"تاريخ غير محسوم")));
        }
        if(info.length){e.labStatus=info.join(" / ");e.lab="";e.startDate="";}
        ((c || p) &&
          h.push({
            ...e,
            fit: c,
            psa: p,
            fitStatus: c ? "رفض FIT" : e.fitStatus,
            psaStatus: p ? "رفض PSA" : e.psaStatus,
            labStatus: "رفض " + [c ? "FIT" : "", p ? "PSA" : ""].filter(Boolean).join(" + "),
            searchKey: "",
          }),
          ni &&
            hNi.push({
              ...e,
              fit: !1,
              psa: !0,
              psaStatus: "غير خاضع للتأمين",
              labStatus: "غير خاضع للتأمين (PSA)",
              searchKey: "",
            }),
          (s || r) &&
            ((e.fit = s),
            (e.psa = r),
            (e.cap = l),
            (e.capPending = "cap" === l?.state),
            (e.labSampleReceived = "lab" === l?.state),
            (e.fitDecisionCode = o?.code || ""),
            (e.psaDecisionCode = n?.code || ""),
            (e.labStatus = [
              s && e.fitNeedsReview ? "FIT غير محسوم" : "",
              r && e.psaNeedsReview ? "PSA غير محسوم" : "",
              e.labStatus,
            ]
              .filter(Boolean)
              .join(" · ")),
            (e.org = e.org || "غير محدد"),
            (e.searchKey = ""),
            w.push(e)));
      }
      return (
        (v.refusedAll = h.sort(_arCmp)),
        (v.notInsuredAll = hNi.sort(_arCmp)),
        w.sort(_arCmp),
        (A = {
          key: p,
          source: e,
          length: e.length,
          first: e[0],
          last: e[e.length - 1],
          google: d?.events,
          serial: A.serial + 1,
          groups: w,
        }),
        w
      );
    }
    function N(e) {
      const a = window.__ATTENDANCE_STATE__ || {},
        o = n(e),
        s = a.stampTextBySap;
      if (s?.get) {
        const e = s.get(o);
        return Array.isArray(e) ? e.join("، ") : t(e);
      }
      if ($.source !== a || $.rows !== a.rows || $.size !== (a.rows?.length || 0)) {
        const e = new Map();
        for (const o of a.rows || []) {
          const a = n(o.id || o.sap);
          if (!a) continue;
          let s = e.get(a);
          s || ((s = new Set()), e.set(a, s));
          const r = t(o.stamp);
          r && s.add(r);
        }
        $ = { source: a, rows: a.rows, size: a.rows?.length || 0, map: new Map([...e].map(([e, t]) => [e, [...t].join("، ")])) };
      }
      return $.map.get(o) || "";
    }
    function M(e) {
      return (
        !OPM27Rules.blocked(e, v.grades, O(e)) &&
        (function (e) {
          const t = window.__ATTENDANCE_STATE__;
          return (
            t?.loaded &&
            t.ids?.has(n(e.sap)) &&
            (!window.__attendanceLocation?.enabled || window.__attendanceLocationMatches?.(n(e.sap)))
          );
        })(e) &&
        !1 !== window.__townMatches?.(e)
      );
    }
    function O(e) {
      return t(e.org) || "غير محدد";
    }
    function j(e) {
      return (
        "all" === v.type ||
        ("both" === v.type && e.fit && e.psa) ||
        ("fit" === v.type && e.fit && !e.psa) ||
        ("psa" === v.type && e.psa && !e.fit)
      );
    }
    function I(e, a = "") {
      for (const key in v.org) {
        if (key===a || !Object.hasOwn(v.org,key) || !v.org[key].size) continue;
        const field = key==="section" || key==="manager" ? window.__opmReferenceOrg(e)[key] : e[key];
        if (!v.org[key].has(t(field)||"غير محدد")) return false;
      }
      return true;
    }
    function q(e) {
      const t = ((e) =>
        String(e ?? "")
          .replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e)))
          .replace(/[۰-۹]/g, (e) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(e)))
          .trim()
          .replace(/[\u200e\u200f\uFEFF]/g, "")
          .replace(/^['"]+|['"]+$/g, "")
          .replace(/\.0+$/, ""))(e);
      return /^\d+$/.test(t) ? t.replace(/^0+(?=\d)/, "") : "";
    }
    function B() {
      if (y.raw === v.search) return y;
      const e = String(v.search ?? ""),
        t = e
          .trim()
          .split(/[\s,;،؛|]+/)
          .filter(Boolean);
      /^(?:sap|employee\s*id)$/i.test(t[0] || "") && t.shift();
      const o = t.length >= 2 && t.every((e) => !!q(e));
      return (
        (y = {
          raw: e,
          mode: o ? "bulk" : e.trim() ? "text" : "none",
          ids: o ? new Set(t.map(q)) : new Set(),
          term: o ? "" : a(e),
        }),
        y
      );
    }
    const D = { workplace: "", building: "", department: "", section: "", manager: "", group: "", activity: "" },
      G = { workplace: !1, building: !1, department: !1, section: !1, manager: !1, group: !1, activity: !1 },
      U = Object.create(null),
      H = Object.create(null);
    function V(e) {
      if (!e) return null;
      const a = n(e.sap),
        o = n(e.nid);
      let s = null;
      const _nm = e.name,
        _ph = e.phone,
        _jb = e.jobAr || e.job,
        _wp = e.workplace || e["الموقع"],
        _bd = e.building || e["المبنى"] || e["المبني"],
        _dp = e.department || e["الإدارة"] || e["الادارة"],
        _gr = e.group || e["المجموعة"],
        _ac = e.activity,
        _or = e.org || e.org_depth || e.orgDepth,
        _es = e.empStatus;
      if (!(_nm && _ph && _jb && _wp && _bd && _dp && _gr && _ac && _or && _es)) {
        s = window.__referencePersonByIds?.(a, o, _wp) || null;
        if (s && ((a && n(s.sap) && a !== n(s.sap)) || (o && n(s.nid) && o !== n(s.nid)))) s = null;
      }
      const ro = window.__opmReferenceOrg(e);
      return {
        section: ro.section || "",
        manager: ro.manager || "",
        orgIdentityConflict: !!ro.orgIdentityConflict,
        sap: a,
        nid: o,
        name: t(_nm || s?.name),
        phone: t(_ph || s?.phone),
        job: t(_jb || s?.job),
        workplace: t(_wp || s?.workplace),
        building: t(_bd || s?.building),
        department: t(_dp || s?.department),
        group: t(_gr || s?.group),
        activity: t(_ac || window.__activityOf?.(e) || s?.activity),
        org: t(_or || s?.org) || "غير محدد",
        empStatus: t(_es || s?.status),
      };
    }
    let W = null,
      WBase = null;
    function z(){return runSync(workforceSteps());}
    function* workforceSteps() {
      const e = window.__ALL_DATA_MASTER,
        t = Array.isArray(e) && e.length ? e : k(),
        a = L(),
        o = [window.__dataRevision || 0, window.__opmReferenceRevision || 0].join("|");
      if (W && W.source === t && W.length === t.length && W.groups === a && W.revision === o) return W.rows;
      if (!WBase || WBase.source !== t || WBase.length !== t.length || WBase.revision !== o) {
        const s = new Map();
        for (let e = 0; e < t.length; e++) {
          if(e && !(e % 160))yield;
          const row = t[e];
          if (!row) continue;
          const o = V(row),
            r = o.sap ? "sap:" + o.sap : o.nid ? "nid:" + o.nid : "row:" + e;
          if (s.has(r)) continue;
          const d = { ...row, ...o };
          d.key = r;
          d.fit = !1;
          d.psa = !1;
          d.searchKey = "";
          s.set(r, d);
        }
        WBase = { source: t, length: t.length, revision: o, rows: [...s.values()].sort(_arCmp) };
      }
      const nMap = new Map();
      for (let j = 0; j < a.length; j++) nMap.set(a[j].key, a[j]);
      const baseRows = WBase.rows,
        r = new Array(baseRows.length);
      for (let j = 0; j < baseRows.length; j++) {
        if(j && !(j % 256))yield;
        const bRow = baseRows[j],
          i = nMap.get(bRow.key);
        if (i) {
          const d = { ...bRow, ...i };
          d.key = bRow.key;
          d.fit = !!i.fit;
          d.psa = !!i.psa;
          d.searchKey = "";
          r[j] = d;
        } else {
          r[j] = bRow;
        }
      }
      return ((W = { source: t, length: t.length, groups: a, revision: o, rows: r }), r);
    }
    const Q = {
      wp_att: { label: "العمل والحضور بنفس الموقع", short: "العمل والحضور بنفس الموقع", hint: "موقع العمل يطابق موقع البصمة" },
      att: { label: "الحضور الفعلي", short: "الحضور الفعلي", hint: "بصرف النظر عن موقع العمل" },
      wp: { label: "موقع العمل", short: "موقع العمل", hint: "دون الاعتماد على الحضور" },
    };
    function K() {
      return window.__dashboardRegion || "all";
    }
    function X() {
      const e = K(),
        t = window.__banhaQalyoubSubFilter || "all";
      return "قويسنا" === e
        ? ["QUSN"]
        : "بنها_قليوب" === e
          ? "banha" === t
            ? ["BNHA"]
            : "qalyoub" === t
              ? ["QLUP"]
              : ["BNHA", "QLUP"]
          : "باقي_المواقع" === e
            ? ["OTHER"]
            : null;
    }
    function Y(e) {
      return !1 !== window.__opmRegionMatches?.(e) && !1 !== window.__townMatches?.(e);
    }
    function Z(e) {
      if ("wp" === e) return { ok: !0 };
      const t = window.__ATTENDANCE_STATE__ || {};
      return t.loaded && t.day === window.__opmDate.today() && !1 !== t.dayVerified
        ? ("att" === e && "all" === K()) || ("باقي_المواقع" === K() ? t.stampRows > 0 : t.stampAvailable)
          ? { ok: !0 }
          : { ok: !1, reason: "stamp" }
        : { ok: !1, reason: t.loading ? "loading" : t.error ? "error" : "missing" };
    }
    function J(e) {
      const t = window.__ATTENDANCE_STATE__,
        a = n(e.sap);
      return !!(a && t?.loaded && t.ids?.has(a));
    }
    function ee(e) {
      const t = window.__ATTENDANCE_STATE__ || {},
        a = n(e.sap);
      return { codes: (a && t.stampCodesBySap?.get(a)) || new Set(), text: (a && t.stampTextBySap?.get(a)) || [] };
    }
    function te(e) {
      if (!J(e)) return !1;
      const t = X(),
        a = ee(e);
      return (
        !t ||
        (t.includes("OTHER")
          ? !!a.text.length && ![...a.codes].some((e) => "QUSN" === e || "BNHA" === e || "QLUP" === e)
          : t.some((e) => a.codes.has(e)))
      );
    }
    function ae(e, t) {
      return "wp" === t
        ? Y(e)
        : "att" === t
          ? te(e)
          : Y(e) &&
            (X()
              ? te(e)
              : (function (e) {
                  if (!J(e)) return !1;
                  const t = window.__opmSite.of(e);
                  return !!t && ee(e).codes.has(t);
                })(e));
    }
    const oe = [
        ["QUSN", "قويسنا"],
        ["BNHA", "بنها"],
        ["QLUP", "قليوب"],
        ["BNQL", "بنها وقليوب (غير محدد)"],
        ["OTHER", "باقي المواقع"],
        ["UNKNOWN", "موقع غير محدد"],
      ],
      ne = Object.fromEntries(oe);
    function se() {
      return v.mode;
    }
    function re() {
      return "all" === K() && ne[v.siteFocus] ? v.siteFocus : "";
    }
    function ie(e) {
      if ("wp" === se())
        return (function (e) {
          const a = t(e?.workplace || window.__opmSite?.workplace?.(e) || "");
          if (!a || "غير محدد" === a || "—" === a || "-" === a) return "UNKNOWN";
          const o = a.toLowerCase();
          if (/(?:بنها|banha|benha|bnha)/.test(o) && /(?:قليوب|qalyub|qalyoub|qalub|qlup)/.test(o)) return "BNQL";
          const n = window.__opmSite?.code?.(a) || "";
          if ("QUSN" === n || "BNHA" === n || "QLUP" === n) return n;
          const s = window.__opmSite?.category?.(a);
          return "قويسنا" === s ? "QUSN" : "بنها_قليوب" === s ? "BNQL" : "OTHER";
        })(e);
      const a = ee(e).codes;
      return 1 === a.size ? [...a][0] : ee(e).text ? "OTHER" : "UNKNOWN";
    }
    function de() {
      const e = ge(se()),
        t = new Map(
          oe.map(([e, t]) => [e, { code: e, label: t, workforce: 0, targets: 0, fit: 0, psa: 0, both: 0, refused: 0 }]),
        ),
        a = (e) => ve(e).filter((e) => I(e));
      for (const o of a(e.workforce)) t.get(ie(o)).workforce++;
      for (const o of a(e.targets)) {
        const e = t.get(ie(o));
        (e.targets++, o.fit && o.psa ? e.both++ : o.fit ? e.fit++ : o.psa && e.psa++);
      }
      for (const o of a(e.refused)) t.get(ie(o)).refused++;
      const o = [...t.values()].filter(
        (e) => ("BNQL" !== e.code && "UNKNOWN" !== e.code) || e.workforce || e.targets || e.refused,
      );
      return o;
    }
    function le(e) {
      return OPM27Rules.blocked(e, v.grades, O(e)) ? "grade" : "";
    }
    const ce = { grade: "درجة وظيفية مستبعدة" };
    let pe = { key: "", value: null };
    function ue() {
      const e = window.__ATTENDANCE_STATE__ || {};
      return [e.loaded ? 1 : 0, e.day || "", e.updatedAt || "", e.count || 0, e.stampRows || 0, e.checkedAt || 0].join(":");
    }
    function ge(e = v.mode, t = !0) {
      L();
      const a = (t ? "oncology:" : "base:") + e,
        o = [
          e,
          K(),
          window.__banhaQalyoubSubFilter || "all",
          window.__regionBasis || "workplace",
          ue(),
          A.serial,
          window.__opmReopenUnloggedLab ? 1 : 0,
          window.__dataRevision || 0,
          window.__opmReferenceRevision || 0,
          [...v.grades].sort().join(","),
        ].join("|");
      if (pe[a]?.key === o) return pe[a].value;
      const n = Z(e);
      let s;
      if (n.ok) {
        const a = (a) => ((t && window.__opmOncologyReference?.apply(a)) || a).filter((t) => ae(t, e)),
          o = a(L());
        let _wf = null;
        s = {
          ready: n,
          base: o,
          targets: [],
          excluded: [],
          get workforce() {
            return _wf || (_wf = a(z()));
          },
          refused: a(v.refusedAll || []),
          notInsured: a(v.notInsuredAll || []),
        };
        for (const row of o) (le(row) ? s.excluded : s.targets).push(row);
      } else s = { ready: n, base: [], targets: [], excluded: [], workforce: [], refused: [], notInsured: [] };
      return (pe[a] = { key: o, value: s }).value;
    }
    function me() {
      const e = ge(se());
      return (
        (v.workforce = e.workforce),
        (v.targets = e.targets),
        (v.refused = e.refused),
        (v.notInsured = e.notInsured),
        (v.attReady = e.ready),
        e
      );
    }
    let fe = { src: null, bySap: new Map(), byNid: new Map() };
    function we(e, t, a, o) {
      const n = (e || []).filter((e) => !o || !e.nid || e.nid === o);
      if (n.length) return n;
      if (!o) return [];
      const s = t || [],
        r = new Set(s.map((e) => e.sap).filter(Boolean));
      return r.size > 1 ? [] : s.filter((e) => !a || !e.sap || e.sap === a);
    }
    function he(e, a) {
      if (!e.fitRequired) return null;
      if (a && !["pending", "new_requirement"].includes(a.code)) return null;
      const o = Number(a?.requiredYear || 0),
        s = n(e.sap),
        r = n(e.nid),
        i = (function () {
          const e = window.__opmGoogleAttendanceSource?.(),
            a = (e?.loaded && e.events) || [];
          if (fe.src === a) return fe;
          const o = new Map(),
            s = new Map();
          for (const e of a) {
            if ("FIT" !== t(e.type).toUpperCase() || "tube" !== e.stage) continue;
            const a = n(e.sap),
              r = n(e.nid),
              i = t(e.date),
              d = {
                sap: a,
                nid: r,
                date: i,
                year: Number(i.slice(0, 4)) || Number(e.confirmationYear || 0),
                text: t(e.sourceText),
              };
            (a && (o.has(a) || o.set(a, []), o.get(a).push(d)), r && (s.has(r) || s.set(r, []), s.get(r).push(d)));
          }
          return (fe = { src: a, bySap: o, byNid: s });
        })(),
        d = we(s && i.bySap.get(s), r && i.byNid.get(r), s, r).filter((e) => !o || !e.year || e.year >= o),
        l = !!e.fitCupReceived && !e.fitSampleReturned;
      if (!d.length && !l) return null;
      const c = R(),
        p = we(
          s && (c.bySap.get("FIT|" + s) || []).filter((e) => "lab" === e.source),
          r && (c.byNid.get("FIT|" + r) || []).filter((e) => "lab" === e.source),
          s,
          r,
        ).filter((e) => !o || e.year >= o);
      if (p.length)
        return {
          state: "lab",
          source: "تسجيل المعمل MOH",
          date:
            p
              .map((e) => e.date)
              .sort()
              .pop() || "",
        };
      const u = d.slice().sort((e, t) => String(t.date).localeCompare(String(e.date)))[0];
      return { state: "cap", source: u ? "Excel_Sync" : "المصفوفة", date: u?.date || "", text: u?.text || "استلم الكاب" };
    }
    function selectView(current, clicked) {
      if (clicked !== "refused" && clicked !== "not_insured") return clicked;
      const other = clicked === "refused" ? "not_insured" : "refused";
      if (current === "exclusions") return other;
      if (current === clicked) return "targets";
      return current === other ? "exclusions" : clicked;
    }
    function be() {
      if (v.view === "exclusions") {
        const people = new Map(v.refused.map((row) => [row.key, row]));
        for (const row of v.notInsured) {
          const refused = people.get(row.key);
          people.set(
            row.key,
            refused
              ? { ...refused, psa: true, psaStatus: row.psaStatus, labStatus: refused.labStatus + " · " + row.labStatus }
              : row,
          );
        }
        return Array.from(people.values()).sort(_arCmp);
      }
      return "workforce" === v.view
        ? v.workforce
        : "refused" === v.view
          ? v.refused
          : "not_insured" === v.view
            ? v.notInsured
            : ((e = v.targets),
              "only" === v.capFilter
                ? e.filter((e) => e.capPending)
                : "hide" === v.capFilter
                  ? e.filter((e) => !e.capPending)
                  : e);
      var e;
    }
    function ve(e) {
      const t = B();
      return "bulk" === t.mode
        ? e.filter((e) => t.ids.has(q(e.sap)))
        : "text" === t.mode
          ? e.filter((e) =>
              (e.searchKey ||= a(
                [
                  e.name,
                  e.phone,
                  e.sap,
                  e.nid,
                  e.job,
                  e.org,
                  e.workplace,
                  e.building,
                  e.department,
                  e.section,
                  e.manager,
                  e.group,
                  e.activity,
                ].join(" "),
              )).includes(t.term),
            )
          : e;
    }
    function _e() {
      const e = re();
      return ve(be()).filter((t) => !e || ie(t) === e);
    }
    function ye() {
      return _e().filter((e) => j(e) && I(e));
    }
    function Se() {
      me();
      const e = ve(v.workforce).filter((e) => I(e)),
        t = ve(v.targets).filter((e) => I(e)),
        a = ((e) => ({
          all: e.length,
          fit: e.filter((e) => e.fit && !e.psa).length,
          psa: e.filter((e) => e.psa && !e.fit).length,
          both: e.filter((e) => e.fit && e.psa).length,
        }))(t);
      return {
        refused: ve(v.refused).filter((e) => I(e)).length,
        notInsured: ve(v.notInsured || []).filter((e) => I(e)).length,
        workforceTotal: e.length,
        all: a.all,
        fit: a.fit,
        psa: a.psa,
        both: a.both,
        targetAll: a.all,
        targetFit: a.fit,
        targetPsa: a.psa,
        targetBoth: a.both,
        capPending: t.filter((e) => e.fit && e.capPending).length,
      };
    }
    const Ae = {
      workforce: "العمالة",
      present: "العمالة",
      targets: "المستهدف",
      attendance: "المستهدف",
      exclusions: "الرافضون وغير الخاضعين للتأمين",
      refused: "رافضو إجراء التحليل · استبعاد وفق رفض العامل المسجل",
      not_insured: "غير خاضع للتأمين · استبعاد من مستهدف PSA فقط",
    };
    let $e = 0;
    function ke(e) {
      const t = "opm157icon" + ++$e,
        a = {
          workforceTotal: ["#68d6ae", "#078f71", "#126b60"],
          targetAll: ["#a2eacb", "#159f80", "#0a816b"],
          targetFit: ["#9de1c3", "#079e79", "#08735f"],
          targetPsa: ["#a2e1e8", "#24aaad", "#16818b"],
          targetBoth: ["#b2edbd", "#25a789", "#12866d"],
          refused: ["#bbe5d3", "#299e83", "#32776d"],
          modeWp: ["#b3e4d5", "#379b82", "#217867"],
          modeAtt: ["#bce9d7", "#42aa8a", "#187f6b"],
        },
        o = a[e] || a.targetAll,
        n = `url(#${t}fill)`,
        s = `url(#${t}line)`,
        r = {
          workforceTotal: `<circle cx="9" cy="7" r="3.5" fill="${n}"/><path d="M2.5 20v-2c0-3.5 2.6-5.8 6.5-5.8s6.5 2.3 6.5 5.8v2Z" fill="${n}"/><circle cx="17.5" cy="8.3" r="2.6" fill="${n}"/><path d="M16 14c3.9-.2 6 2 6 5.2v.8h-4.2" fill="${n}"/>`,
          targetAll: `<circle cx="11" cy="13" r="8.7" fill="${n}"/><circle cx="11" cy="13" r="5.8" fill="none" stroke="#f4fffa" stroke-width="1.7"/><circle cx="11" cy="13" r="2.5" fill="#f4fffa"/><path d="m12 12 8-8m-3 0h3v3" fill="none" stroke="${s}" stroke-width="1.9"/>`,
          targetFit: `<path d="m14.5 2.8 6.7 6.7-2.5 2.5-6.7-6.7Z" fill="${n}"/><path d="m12.2 6.5 4.9 4.9-7.5 7.5c-1.9 1.9-4.5 1.6-6-.1-1.5-1.6-1.5-4 .3-5.9Z" fill="${n}"/><path d="m5.5 16.1 2.3 2.3M16.4 3.6l4 4" stroke="#f4fffa" fill="none" stroke-width="1.1"/>`,
          targetPsa: `<path d="M12 2.2C8 8.4 4.3 11.8 4.3 15.4a7.7 7.7 0 0 0 15.4 0C19.7 11.8 16 8.4 12 2.2Z" fill="${n}"/><path d="M8 15.4c0 2.1 1.3 3.4 3.1 3.8" fill="none" stroke="#f3fffc" stroke-width="1.8"/>`,
          targetBoth: `<path d="m12 2 9.2 4.8L12 11.7 2.8 6.8Z" fill="${n}"/><path d="m2.8 12 9.2 4.7 9.2-4.7M2.8 17.1l9.2 4.6 9.2-4.6" fill="none" stroke="${s}" stroke-width="2.5"/>`,
          refused: `<circle cx="12" cy="12" r="9.1" fill="${n}"/><path d="m8.3 8.3 7.4 7.4m0-7.4-7.4 7.4" stroke="#f2fffa" fill="none" stroke-width="2.2"/>`,
          modeWp: `<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" fill="${n}"/><circle cx="12" cy="10" r="2.6" fill="#f1fffb"/>`,
          modeAtt: `<rect x="3" y="5" width="18" height="16" rx="3" fill="${n}"/><path d="M7 3v4M17 3v4M4 10h16m-11 5 2.3 2.2 4-4" fill="none" stroke="#f5fffb" stroke-width="1.8"/>`,
        };
      return `<svg aria-hidden="true" class="opm-metric-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${s}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="${t}fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${o[0]}"/><stop offset="100%" stop-color="${o[1]}"/></linearGradient><linearGradient id="${t}line" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${o[1]}"/><stop offset="100%" stop-color="${o[2]}"/></linearGradient></defs>${r[e] || r.targetAll}</svg>`;
    }
    window.__opmAnalysisMetricIcon = ke;
    const Te = "M0 24H69l8-5 5 5 6-16 5 24 6-8h43l5-6 6 6 4-7 6 7h32l6-11 7 18 5-7h30";
    document.addEventListener("attendanceStatusChanged", Ee);
    let Re = null;
    function xe(e) {
      return e?.loading
        ? "جارٍ تحديث الحضور"
        : e?.error
          ? e.loaded
            ? "تعذّر تحديث الحضور · آخر بيانات محفوظة"
            : "لم تتوفر بيانات الحضور حتى الآن"
          : e?.loaded && e.day === window.__opmDate.today() && !1 !== e.dayVerified
            ? e.cached
              ? "آخر حضور موثّق لليوم"
              : "الحضور محدّث"
            : "لم تتوفر بيانات حضور محدّثة لليوم";
    }
    let lastLabReopenValue = Boolean(window.__opmReopenUnloggedLab);
    const emptyLabReopenRows = [];
    let labReopenCount;
    function paintLabReopenCount() {
      const counter = e("opmReopenCnt");
      if (!counter) return;
      const cutoff = window.__opmReopenCutoff();
      const source = window.__opmGoogleAttendanceSource?.();
      const events = source?.loaded ? source.events || emptyLabReopenRows : emptyLabReopenRows;
      const labRows = window.__opmLabCommitted?.rows?.() || window.__mohLab?.rows?.() || emptyLabReopenRows;
      if (labReopenCount?.events !== events || labReopenCount.labRows !== labRows || labReopenCount.cutoff !== cutoff) {
        const clean = (value) => String(value ?? "").trim();
        const id = (value) =>
          clean(value)
            .replace(/\.0+$/, "")
            .replace(/^0+(?=\d)/, "");
        const labKeys = new Set();
        for (const row of labRows) {
          const type = clean(row?.type).toUpperCase();
          if (!["FIT", "PSA"].includes(type) || row.matchState === "identity-conflict") continue;
          const sap = id(row._mohSourceSap ?? row.sap);
          const nid = id(row._mohSourceNid ?? row.nid);
          if (sap) labKeys.add(type + "|sap:" + sap);
          if (nid) labKeys.add(type + "|nid:" + nid);
        }
        const eligible = new Set();
        for (const row of events) {
          const type = clean(row?.type).toUpperCase();
          const stage = clean(row?.stage).toLowerCase();
          const date = clean(row?.date);
          if (!["FIT", "PSA"].includes(type) || !["done", "drawn", "started"].includes(stage) || !date || date > cutoff) continue;
          const sap = id(row.sap);
          const nid = id(row.nid);
          if ((!sap && !nid) || (sap && labKeys.has(type + "|sap:" + sap)) || (nid && labKeys.has(type + "|nid:" + nid)))
            continue;
          eligible.add(type + "|" + (sap || "nid:" + nid));
        }
        labReopenCount = { events, labRows, cutoff, text: s(eligible.size) };
      }
      if (counter.textContent !== labReopenCount.text) counter.textContent = labReopenCount.text;
    }

    function paintLabReopenButton(button) {
      const admin = document.documentElement.dataset.elAuthRole === "admin";
      const policy = window.OPMLabReopenPolicy?.status();
      const enabled = Boolean(window.__opmReopenUnloggedLab);
      button.hidden = !admin;
      button.disabled = !admin || !policy?.known || policy.saving;
      button.classList.toggle("is-active", enabled);
      button.setAttribute("aria-pressed", String(enabled));
      button.setAttribute("aria-busy", String(Boolean(policy?.saving)));
      button.title = policy?.saving
        ? "جارٍ حفظ إعداد الإرجاع"
        : !policy?.known
          ? "جارٍ انتظار إعداد الإرجاع من البوابة"
          : enabled
            ? "مفعّل لكل الحسابات. اضغط للإيقاف."
            : "متوقف لكل الحسابات. اضغط للتفعيل.";
    }
    document.addEventListener("opmReopenUnloggedChanged", () => {
      const button = e("opmReopenUnloggedBtn");
      if (button) paintLabReopenButton(button);
      const enabled = Boolean(window.__opmReopenUnloggedLab);
      if (enabled === lastLabReopenValue) return;
      lastLabReopenValue = enabled;
      S++;
      if (document.documentElement.classList.contains("el-auth-locked")) return;
      if (document.body.dataset.activeTab === "tests" && button?.isConnected) {
        v.page = 0;
        Xe();
      } else if (document.body.dataset.activeTab === "overview") {
        window.renderOverview?.();
      }
    });
    function Ee() {
      const status = e("opmSourceStatus");
      const excel = window.__opmGoogleAttendanceSource?.();
      const lab = window.__mohLab?.info?.();
      if (status) {
        const label = (source, cached) =>
          source?.loading
            ? "جارٍ التحديث…"
            : source?.error
              ? source.loaded
                ? "تعذر التحديث · آخر نسخة محفوظة"
                : "تعذر التحميل"
              : source?.loaded
                ? cached
                  ? "نسخة محفوظة"
                  : "محدّث"
                : "جارٍ التحميل…";
        const message = "تسجيلنا: " + label(excel, excel?.cached) + " · المعمل: " + label(lab, lab?.cached);
        if (status.textContent !== message) status.textContent = message;
      }
      const a = window.__ATTENDANCE_STATE__ || {},
        n = e("combinedAttendanceRefresh");
      const r = Boolean(Re || a.loading || excel?.loading || lab?.loading);
      n &&
        ((n.disabled = r),
        n.setAttribute("aria-busy", String(r)),
        n
          .querySelector("[data-opm-refresh-label]")
          ?.replaceChildren(document.createTextNode(r ? "جارٍ التحديث…" : "تحديث الحضور")));
      const i = document.querySelector("#combinedTests .v50-sync"),
        d = document.querySelector("#combinedTests .v50-updated");
      (i &&
        ((i.textContent = xe(a)),
        i.classList.toggle("is-warning", !!a.error || !1 === a.dayVerified || a.day !== window.__opmDate.today()),
        i.classList.toggle("is-ok", !!a.loaded && !a.error && !1 !== a.dayVerified && a.day === window.__opmDate.today())),
        n && (n.title = xe(a)),
        d && (d.textContent = a.updatedAt || "لم يصل تحديث"));
      const l = e("v90ScopedAttCount");
      l && (l.textContent = a.loaded ? s(window.__attendanceScopedCount?.() ?? a.count) : "—");
    }
    function Ce(e) {
      if (!e.labStatus && !e.fitCupReceived) return { days: null, late: !1 };
      const t = window.__opmDate?.parse?.(e.startDate);
      if (!t) return { days: null, late: !1 };
      const a = Math.max(0, Math.floor((Date.now() - new Date(t + "T12:00:00Z").getTime()) / 864e5));
      return { days: a, late: a > (e.fit && e.fitCupReceived && !e.fitSampleReturned ? 1 : 10) };
    }
    function Pe(e) {
      const t =
          e.fit && e.psa
            ? '<span class="test-badge both">FIT + PSA</span>'
            : e.fit
              ? '<span class="test-badge fit">FIT</span>'
              : e.psa
                ? '<span class="test-badge psa">PSA</span>'
                : '<span class="v91-no-test">غير مستهدف</span>',
        a = Ce(e);
      return window.__opmAnalysisColumns.scopedRowHTML(
        `<tr><td><b>${o(e.name) || "—"}</b></td><td>${o(e.phone) || "—"}</td><td>${o(window.__activityOf?.(e) || "—")}</td><td>${o(window.__opmReferenceOrg(e).section) || "—"}</td><td>${o(window.__opmReferenceOrg(e).manager) || "—"}</td><td>${o(e.sap) || "—"}</td><td>${o(e.nid) || "—"}</td><td>${o(e.job) || "—"}</td><td>${o(e.org) || "—"}</td><td>${o(e.empStatus) || "—"}</td><td>${o(e.workplace) || "—"}</td><td>${o(N(e.sap)) || "—"}</td><td>${t}${e.capPending ? `<small class="cup-received-badge opm-cap-badge" title="${o("استلم الكاب/الأنبوبة فقط (" + (e.cap?.source || "") + (e.cap?.date ? " · " + e.cap.date : "") + ") ولا يوجد تنفيذ مؤكد بعد")}">مطلوب تسليم العينة / الكاب</small>` : e.labSampleReceived ? '<small class="opm-lab-received-badge" title="المعمل سجل استلام العينة؛ بانتظار نتيجة معتمدة">العينة لدى المعمل</small>' : ""}</td><td>${o(e.fitResult || e.fitStatus || "—")}</td><td>${o(e.psaResult || e.psaStatus || "—")}</td><td>${o(e.lab) || "—"}</td><td>${o([e.labStatus, e.capPending ? "مطلوب تسليم العينة / الكاب" : ""].filter(Boolean).join(" · ")) || "—"}</td><td>${null == a.days ? "—" : a.late ? `<span class="tc-delay-badge">متأخر ${a.days} يوم</span>` : `${a.days} يوم`}</td></tr>`,
      );
    }
    function Fe(e) {
      return "stamp" === e?.reason
        ? "بيانات موقع البصمة غير متاحة في مصدر الحضور الحالي؛ لا يمكن حساب هذا الوضع. استخدم «Work Place فقط» أو حدّث الحضور."
        : "loading" === e?.reason
          ? "جارٍ تحميل الحضور… هذا الوضع يعتمد على الحضور الفعلي وسيظهر بعد اكتمال التحميل."
          : "مصدر الحضور غير متاح حاليًا؛ لا يُعرض صفر مضلل. استخدم «Work Place فقط» أو اضغط «تحديث الحضور».";
    }
    function Le(e) {
      return e.fit && e.psa ? "FIT + PSA" : e.fit ? "FIT فقط" : e.psa ? "PSA فقط" : "—";
    }
    function Ne(e) {
      return e.ministryProvider
        ? "فرق الوزارة (كان يُستبعد من الحضور فقط)"
        : OPM27Rules.blocked(e, v.grades, O(e))
          ? "درجة وظيفية مستبعدة (كانت تُستبعد من الحضور فقط)"
          : n(e.sap)
            ? J(e)
              ? ""
              : "غير موجود في حضور اليوم"
            : "لا يوجد SAP للمطابقة مع الحضور";
    }
    function Me(e) {
      if (!n(e.sap)) return "لا يوجد SAP للمطابقة مع الحضور";
      if (!J(e)) return "غير موجود في حضور اليوم";
      const t = ee(e);
      return t.text.length ? "حضر في موقع آخر: " + t.text.join("، ") : "حاضر بدون موقع بصمة مقروء";
    }
    function Oe() {
      const e = L().filter(Y),
        t = { legacy: [], wpNotAtt: [], attNotWp: [], modes: {} };
      for (const e of Object.keys(Q)) {
        const a = ge(e),
          o = {
            ready: a.ready.ok,
            all: a.targets.length,
            fit: 0,
            psa: 0,
            both: 0,
            excluded: a.excluded.length,
            ministry: 0,
            grade: 0,
          };
        for (const e of a.targets) e.fit && e.psa ? o.both++ : e.fit ? o.fit++ : e.psa && o.psa++;
        for (const e of a.excluded) o[le(e)]++;
        t.modes[e] = o;
      }
      const a = Z("wp_att").ok;
      for (const a of e) {
        const e = Ne(a);
        e && t.legacy.push({ p: a, reason: e });
      }
      if (a) {
        const e = new Set(ge("wp_att").targets),
          a = new Set(ge("wp").targets);
        for (const a of ge("wp").targets) e.has(a) || t.wpNotAtt.push({ p: a, reason: Me(a) });
        if (Z("att").ok)
          for (const e of ge("att").targets)
            a.has(e) ||
              t.attNotWp.push({
                p: e,
                reason: "Work Place: " + (e.workplace || "غير محدد") + " · بصمة: " + (ee(e).text.join("، ") || "—"),
              });
      }
      return { ...t, attOk: a };
    }
    function je() {
      const e = Oe(),
        t = (e) =>
          `<tr><td>${o(e.reason)}</td><td>${s(e.all)}</td><td>${s(e.fit)}</td><td>${s(e.psa)}</td><td>${s(e.both)}</td></tr>`,
        a = (e, a, o) =>
          `<section class="opm-recon-sec"><h4>${a} <b>${s(e.length)}</b></h4>${o ? `<p>${o}</p>` : ""}${
            e.length
              ? `<table class="opm-recon-table" data-excel-ready="1" data-ux-table="1"><thead><tr><th>السبب</th><th>العدد</th><th>FIT فقط</th><th>PSA فقط</th><th>FIT + PSA</th></tr></thead><tbody>${(function (
                  e,
                ) {
                  const t = new Map();
                  for (const { p: a, reason: o } of e) {
                    const e = t.get(o) || { reason: o, all: 0, fit: 0, psa: 0, both: 0 };
                    (e.all++, a.fit && a.psa ? e.both++ : a.fit ? e.fit++ : a.psa && e.psa++, t.set(o, e));
                  }
                  return [...t.values()].sort((e, t) => t.all - e.all);
                })(e)
                  .map(t)
                  .join("")}</tbody></table>`
              : "<p>لا توجد فروق.</p>"
          }</section>`;
      return (
        `<div class="opm-recon-actions"><button type="button" data-opm-recon-export>تصدير كل الفروق (CSV)</button><small>كل رقم هنا محسوب من نفس محرك الاستحقاق؛ لا توجد تصحيحات حسابية.</small></div><section class="opm-recon-sec"><h4>الأوضاع الثلاثة بعد التوحيد</h4><table class="opm-recon-table" data-excel-ready="1" data-ux-table="1"><thead><tr><th>الوضع</th><th>المستهدف</th><th>FIT فقط</th><th>PSA فقط</th><th>FIT + PSA</th><th>المعادلة</th><th>مستبعد: وزارة · درجة</th></tr></thead><tbody>${Object.entries(
          e.modes,
        )
          .map(
            ([e, t]) =>
              `<tr><td>${o(Q[e].label)}</td>${t.ready ? `<td>${s(t.all)}</td><td>${s(t.fit)}</td><td>${s(t.psa)}</td><td>${s(t.both)}</td><td>${t.all === t.fit + t.psa + t.both ? "✓" : "✗"}</td><td>${s(t.ministry)} · ${s(t.grade)}</td>` : '<td colspan="6">مصدر الحضور غير متاح</td>'}</tr>`,
          )
          .join("")}</tbody></table></section>` +
        a(
          e.legacy,
          "سبب فرق «الإجمالي» و«الحضور» في النسخة السابقة",
          "كان «مستهدف الحضور» يستبعد فرق الوزارة والدرجات المستبعدة ومن لا SAP له، بينما «الإجمالي» لا يستبعدها. الاستبعادات أصبحت موحدة الآن في الأوضاع الثلاثة.",
        ) +
        (e.attOk
          ? a(e.wpNotAtt, "في «Work Place فقط» وليس في «Work Place + الحضور بنفس الموقع»", "") +
            a(e.attNotWp, "في «الحضور الفعلي» وليس في «Work Place فقط»", "حضروا بالموقع وهم تابعون لموقع آخر.")
          : '<p class="opm-recon-warn">مصدر الحضور غير متاح؛ مقارنة الأوضاع المعتمدة على الحضور غير ممكنة الآن.</p>')
      );
    }
    function Ie() {
      const e = Oe(),
        t = [["القسم", "SAP", "الاسم", "الرقم القومي", "التحليل", "Work Place", "مكان البصمة", "الدرجة", "السبب"]],
        a = (e, a) => {
          for (const { p: o, reason: n } of a)
            t.push([e, o.sap, o.name, o.nid, Le(o), o.workplace, ee(o).text.join("، "), O(o), n]);
        };
      (a("فرق النسخة السابقة: الإجمالي ↔ الحضور", e.legacy),
        a("Work Place فقط ↔ Work Place + حضور الموقع", e.wpNotAtt),
        a("الحضور الفعلي ↔ Work Place فقط", e.attNotWp));
      const o =
          "\ufeff" +
          window.__opmAnalysisColumns
            .aoa(t)
            .map((e) =>
              e
                .map(
                  (e) =>
                    '"' +
                    ((e) => {
                      const t = String(e ?? "");
                      return /^[=+@\-]/.test(t) ? "'" + t : t;
                    })(e).replace(/"/g, '""') +
                    '"',
                )
                .join(","),
            )
            .join("\r\n"),
        n = URL.createObjectURL(new Blob([o], { type: "text/csv;charset=utf-8" })),
        s = document.createElement("a");
      ((s.href = n),
        (s.download = "مطابقة_أوضاع_المستهدف_" + (window.__opmDate?.today?.() || "") + ".csv"),
        document.body.append(s),
        s.click(),
        s.remove(),
        setTimeout(() => URL.revokeObjectURL(n), 4e3));
    }
    function qe(e = ye()) {
      const t = window.__opmAnalysisColumns.compactHeaders,
        a = e.map((e) => {
          const t = window.__opmReferenceOrg(e),
            a = e.fit && e.psa ? "FIT + PSA" : e.fit ? "FIT" : e.psa ? "PSA" : "غير مستهدف",
            o = e.capPending ? "مطلوب تسليم العينة / الكاب" : e.labSampleReceived ? "العينة لدى المعمل" : "";
          return [
            e.name || "",
            e.phone || "",
            window.__activityOf?.(e) || "",
            t.section || "",
            t.manager || "",
            e.sap || "",
            e.nid || "",
            e.job || "",
            e.org || "",
            e.empStatus || "",
            e.workplace || "",
            o ? a + " · " + o : a,
          ].map((e) => {
            const t = String(e ?? "");
            return /^[\u0000-\u0020\u200b-\u200f\uFEFF]*[=+@-]/.test(t) ? "'" + t : t;
          });
        });
      return window.__opmAnalysisColumns.aoa([t, ...a]);
    }
    document.addEventListener("opm27OrdersUpdated", () => {
      if(document.body.dataset.activeTab==="overview")window.__opmRenderOverview?.();
      if (document.body.dataset.activeTab === "tests" && window.__opmAuthSid?.() && e("combinedPeopleRows")) Be(true);
    });
    function Be(t = !1) {
      (me(), e("v64GoogleCheck")?.open && requestAnimationFrame(C), t && (v.page = 0));
      const a = ye();
      v.visible = a;
      const n = e("combinedPeopleRows")?.closest("table");
      n &&
        (n.__exportData = () =>
          window.__opmAnalysisColumns.compactScope()
            ? qe()
            : window.__opmAnalysisColumns.aoa([
                [
                  "الاسم",
                  "رقم التليفون",
                  "النشاط",
                  "القسم",
                  "المدير",
                  "SAP",
                  "الرقم القومي",
                  "الوظيفة",
                  "الدرجة الوظيفية",
                  "موقف التشغيل",
                  "موقع العمل",
                  "مكان البصمة",
                  "التحليل المطلوب",
                  "نتيجة FIT",
                  "نتيجة PSA",
                  "جهة التحليل",
                  "حالة التحليل",
                  "حالة FIT الخاصة",
                  "المدة",
                ],
                ...ye().map((e) => {
                  const t = Ce(e);
                  return [
                    e.name || "",
                    e.phone || "",
                    window.__activityOf?.(e) || e.activity || "",
                    window.__opmReferenceOrg(e).section,
                    window.__opmReferenceOrg(e).manager,
                    e.sap || "",
                    e.nid || "",
                    e.job || "",
                    e.org || "",
                    e.empStatus || "",
                    e.workplace || "",
                    N(e.sap) || "",
                    e.fit && e.psa ? "FIT + PSA" : e.fit ? "FIT" : e.psa ? "PSA" : "غير مستهدف",
                    e.fitResult || e.fitStatus || "",
                    e.psaResult || e.psaStatus || "",
                    e.lab || "",
                    e.labStatus || "",
                    e.capPending ? "مطلوب تسليم العينة / الكاب" : e.labSampleReceived ? "العينة لدى المعمل" : "",
                    null == t.days ? "" : t.days + (t.late ? " - متأخر" : ""),
                  ];
                }),
              ]));
      const r = Math.max(1, Math.ceil(a.length / v.pageSize));
      v.page = Math.max(0, Math.min(r - 1, v.page));
      const i = v.page * v.pageSize,
        d = e("combinedPeopleRows");
      if (!d) return;
      const l = !1 !== v.attReady?.ok;
      d.innerHTML = l
        ? a
            .slice(i, i + v.pageSize)
            .map(Pe)
            .join("") ||
          '<tr><td colspan="' +
            (window.__opmAnalysisColumns.compactScope() ? 12 : 18) +
            '" class="simple-empty">لا توجد حالات مطابقة للبحث والفلاتر الحالية.</td></tr>'
        : `<tr><td colspan="${window.__opmAnalysisColumns.compactScope() ? 12 : 18}" class="simple-empty opm-att-unavailable">${o(Fe(v.attReady))}</td></tr>`;
      const c = Se();
      (document.querySelectorAll("#v50AnalysisShell [data-v91-stat]").forEach((e) => {
        const t = e.closest("[data-att-view]");
        ((e.textContent = l ? s(c[e.dataset.v91Stat]) : "—"), (t.disabled = !l));
      }),
        (function () {
          for (const e of Object.keys(Q)) {
            const t = ge(e),
              a = document.querySelector(`#v50AnalysisShell [data-opm-mode-count="${e}"]`),
              o = a?.closest("[data-opm-mode]");
            (a && (a.textContent = t.ready.ok ? s(t.targets.length) + " مستهدف" : "غير متاح"),
              o &&
                (o.setAttribute("aria-checked", String(v.mode === e)),
                o.setAttribute("aria-pressed", String(v.mode === e)),
                o.classList.toggle("active", v.mode === e),
                o.classList.toggle("unavailable", !t.ready.ok)));
          }
          const t = e("opmModeNote");
          t && ((t.hidden = !1 !== v.attReady?.ok), (t.textContent = !1 === v.attReady?.ok ? Fe(v.attReady) : ""));
          const a = document.querySelector("#v50AnalysisShell [data-opm-min-count]");
          a && (a.textContent = s(ge(se()).base.filter((e) => e.ministryProvider).length));
        })(),
        (function () {
          const t = e("opmSiteComparison");
          if (!t || "all" !== K()) return;
          const a = t.querySelector("[data-opm-sites-body]");
          if (!a) return;
          const n = re(),
            r = de();
          a.innerHTML = r
            .map((e) => {
              const t = n === e.code;
              return `<tr class="${t ? "opm-site-is-active" : ""}"><th scope="row">${o(e.label)}</th><td>${s(e.workforce)}</td><td class="opm-site-target-num">${s(e.targets)}</td><td>${s(e.fit)}</td><td>${s(e.psa)}</td><td>${s(e.both)}</td><td>${s(e.refused)}</td><td><button type="button" data-opm-site-focus="${e.code}" aria-pressed="${t}" aria-label="${t ? "إلغاء تصفية" : "عرض أسماء"} ${o(e.label)}">${t ? "إلغاء التحديد" : "عرض الأسماء"}</button></td></tr>`;
            })
            .join("");
          const i = t.querySelector("[data-opm-site-reset]");
          i && (i.hidden = !n);
        })(),
        (function (e) {
          const t = document.querySelector("#v50AnalysisShell .opm-fit-metric");
          if (!t) return;
          const a = !1 !== v.attReady?.ok;
          t.querySelectorAll("[data-opm-cap]").forEach((e) => {
            const t = "targets" === v.view && e.dataset.opmCap === v.capFilter;
            (e.setAttribute("aria-pressed", String(t)), e.classList.toggle("active", t), (e.disabled = !a));
          });
          const o = t.querySelector("[data-opm-cap-count]");
          o && (o.textContent = a ? s(e.capPending) : "—");
        })(c),
        (function () {
          const e = "targets" === v.view && "all" !== v.capFilter;
          for (const t of document.querySelectorAll("#v50AnalysisShell .opm-metric-card [data-att-view]")) {
            const a = t.closest(".opm-metric-card"),
              o = e
                ? "targetFit" === a.dataset.opmMetric
                : (t.dataset.attView === v.view ||
                    (v.view === "exclusions" && ["refused", "not_insured"].includes(t.dataset.attView))) &&
                  t.dataset.attType === v.type;
            (t.classList.toggle("active", o),
              t.setAttribute("aria-pressed", String(o)),
              a && a.classList.toggle("is-current", !!a.querySelector("[data-att-view].active")));
          }
          const button = document.getElementById("opmReopenUnloggedBtn");
          if (button) {
            paintLabReopenButton(button);
            if (!button.hidden) paintLabReopenCount();
          }
        })(),
        (function (t) {
          const a = e("v62BulkStatus");
          if (!a) return;
          const o = B();
          if (((a.hidden = "bulk" !== o.mode), "bulk" !== o.mode)) return void (a.textContent = "");
          const n = (function () {
            if (_.source !== be()) {
              const e = new Map();
              for (const t of be()) {
                const a = q(t.sap);
                if (!a) continue;
                let o = e.get(a);
                (o || ((o = []), e.set(a, o)), o.push(t));
              }
              ((_.source = be()), (_.map = e));
            }
            return _.map;
          })();
          let r = 0;
          for (const e of o.ids) n.has(e) && r++;
          const i = o.ids.size - r;
          a.textContent =
            `${s(o.ids.size)} رقم SAP مختلف · ${s(r)} موجود في العرض المحدد · ${s(t.length)} ظاهر بالفلاتر` +
            (i ? ` · ${s(i)} غير موجود في العرض المحدد` : "");
        })(a),
        (e("v91ViewTitle").textContent =
          (Ae[v.view] || Ae.targets) +
          ("fit" === v.type ? " · FIT فقط" : "psa" === v.type ? " · PSA فقط" : "both" === v.type ? " · FIT + PSA" : "") +
          " · " +
          Q[se()].short +
          (re() ? " · " + ne[re()] : "") +
          ("targets" === v.view && "only" === v.capFilter
            ? " · مطلوب تسليم العينة / الكاب فقط"
            : "targets" === v.view && "hide" === v.capFilter
              ? " · بدون مستلمي الكاب"
              : "")),
        (e("combinedPeopleCount").textContent = (function () {
          const e = "targets" === v.view ? ve(v.targets).filter((e) => j(e) && I(e)).length : a.length;
          return (
            `${s(a.length)} شخص ظاهر` +
            (e !== a.length ? ` من أصل ${s(e)} مستهدف` : "") +
            ` · عرض ${a.length ? s(i + 1) + "–" + s(Math.min(i + v.pageSize, a.length)) : 0}`
          );
        })()),
        He());
      const p = e("v50Pager");
      p &&
        (p.innerHTML =
          1 === r
            ? ""
            : `<button type="button" data-v50-page="prev" ${0 === v.page ? "disabled" : ""}>السابق</button><span>صفحة ${s(v.page + 1)} من ${s(r)}</span><button type="button" data-v50-page="next" ${v.page === r - 1 ? "disabled" : ""}>التالي</button>`);
      const u = e("combinedOrgGradeFilter")?.querySelector("[data-combined-summary]");
      (u && (u.textContent = v.grades.size ? `${s(v.grades.size)} تصنيف مستبعد` : "لا توجد استبعادات"), v.tableCalls++);
    }
    const orgSort = new Intl.Collator("ar", { numeric: true });
    // One scan per draw, independent of the number of filters. A facet's
    // options ignore its own selection but must satisfy every other facet.
    function orgFacets(showSites) {
      const keys = Object.keys(v.org);
      const counts = new Map(keys.map(key => [key, new Map()]));
      const active = keys.filter(key => v.org[key].size);
      for (const row of _e()) {
        if (!j(row) || (v.view === "attendance" && OPM27Rules.blocked(row, v.grades, O(row)))) continue;
        const values = window.__opmReferenceOrg(row);
        const value = key => t(key === "section" || key === "manager" ? values[key] : row[key]) || "غير محدد";
        let missed = "", skip = false;
        for (const key of active) {
          if (v.org[key].has(value(key))) continue;
          if (missed) { skip = true; break; }
          missed = key;
        }
        if (skip) continue;
        for (const key of keys) {
          if ((missed && missed !== key) || (!showSites && key === "workplace")) continue;
          const map = counts.get(key), label = value(key);
          map.set(label, (map.get(label) || 0) + 1);
        }
      }
      return key => {
        const map = counts.get(key);
        for (const label of v.org[key]) if (!map.has(label)) map.set(label, 0);
        return [...map].sort((x, y) => y[1] - x[1] || orgSort.compare(x[0], y[0]));
      };
    }
    const Ge = (e) => window.__opmManagerSearch.normalize(e);
    function Ue(e) {
      return window.__opmManagerSearch.namesForSap(e);
    }
    function He() {
      const t = e("v50OrgFilters");
      if (!t) return;
      const n = e("v90WorkplaceStrip");
      const De = orgFacets(!!n && ((window.__dashboardRegion || "all") === "all" || v.mode === "att"));
      // Read all scroll offsets before changing any list. New lists start at 0.
      const scroll = m.map(([key]) => {
        const list = t.querySelector('[data-vorg-list="' + key + '"]');
        return [list, list.firstChild ? list.scrollTop : 0];
      });
      n &&
        ((n.hidden = "all" !== (window.__dashboardRegion || "all") && "att" !== v.mode),
        (n.innerHTML = n.hidden
          ? ""
          : '<b>المواقع</b><button type="button" data-vorg-wp-all aria-pressed="' +
            !v.org.workplace.size +
            '">الكل</button>' +
            De("workplace")
              .map(
                ([e, t]) =>
                  `<button type="button" data-vorg-pick="workplace" data-vorg-val="${o(e)}" aria-pressed="${v.org.workplace.has(e)}"><span>${o(e)}</span><b>${s(t)}</b></button>`,
              )
              .join("")));
      for (const [e, n] of m) {
        const n = v.org[e],
          r = t.querySelector(`[data-vorg-list="${e}"]`),
          d = t.querySelector(`[data-vorg-col="${e}"]`);
        ((t.querySelector(`[data-vorg-clear="${e}"]`).hidden = !n.size), d.classList.toggle("has-selection", !!n.size));
        const l = De(e),
          c = a(D[e] || "");
        const p = "manager" === e && c ? Ue(c) : null,
          u = l.filter(([t]) => !c || a(t).includes(c) || ("manager" === e && Ge(t).includes(Ge(c))) || p?.has(Ge(t)));
        t.querySelector(`[data-vorg-meta="${e}"]`).textContent =
          (n.size ? `${n.size} محدد · ` : "") + s(u.length) + (c ? " نتيجة" : " اختيار");
        const g = 8 + 24 * (U[e] || 0),
          m = u.slice(0, g);
        r.innerHTML =
          m
            .map(
              ([t, a]) =>
                `<button type="button" class="v90-vorg-item ${n.has(t) ? "active" : ""}" data-vorg-pick="${e}" data-vorg-val="${o(t)}" aria-pressed="${n.has(t)}" title="${o(t)}"><span class="v90-vorg-name">${o(t)}</span><b>${s(a)}</b></button>`,
            )
            .join("") +
            (u.length > g
              ? `<button type="button" class="v143-more" data-vorg-load="${e}">عرض المزيد · ${s(u.length - g)} اختيار</button>`
              : "") || '<span class="v90-vorg-empty">لا توجد نتائج</span>';
      }
      for (const [list, top] of scroll) if (top) list.scrollTop = top;
      const r = [];
      for (const [e, t] of m)
        for (const a of v.org[e])
          r.push(
            `<button type="button" class="v90-active-org-tag" data-vorg-pick="${e}" data-vorg-val="${o(a)}">${t}: ${o(a)} <span aria-hidden="true">×</span></button>`,
          );
      e("v90OrgActiveSummary").innerHTML = r.length
        ? r.join("") + '<button type="button" id="v90ClearAllOrgBtn">مسح الفلاتر التنظيمية</button>'
        : "";
    }
    function Ve() {
      const e = ge(se()),
        a = [
          ...new Set(
            L()
              .map(O)
              .concat([...e.workforce, ...e.base].map(O), [...v.grades]),
          ),
        ].filter(Boolean),
        o = (e, t) => {
          const a = String(e)
              .toUpperCase()
              .match(/^N[\s_-]?(\d+)$/),
            o = String(t)
              .toUpperCase()
              .match(/^N[\s_-]?(\d+)$/);
          return a && o ? Number(a[1]) - Number(o[1]) : e.localeCompare(t, "ar", { numeric: !0 });
        },
        n = { leaders: [], general: [], disability: [], independent: [] };
      return (
        a.forEach((e) =>
          n[
            (function (e) {
              const a = t(e)
                .normalize("NFKC")
                .toUpperCase()
                .replace(/[\s_\-\u200b-\u200f\uFEFF]+/g, "");
              return "HAEM" === a
                ? "disability"
                : "A" === a
                  ? "independent"
                  : /^(?:N|N1|N2|N3|BOD|ADVISORS|SHAREHOLDER)$/.test(a)
                    ? "leaders"
                    : "general";
            })(e)
          ].push(e),
        ),
        Object.values(n).forEach((e) => e.sort(o)),
        n
      );
    }
    function We() {
      const t = e("combinedOrgGradeChips");
      if (!t) return;
      const a = Ve(),
        n = [
          {
            id: "leaders",
            title: "القيادات والمساهمون",
            hint: "N · N1 · N2 · N3 · BOD · Advisors · Share Holder",
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="7" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2M2 9a3 3 0 0 1 3-3M22 9a3 3 0 0 0-3-3"/></svg>',
          },
          {
            id: "general",
            title: "الفئات العامة",
            hint: "Over وباقي الدرجات",
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13a24 24 0 0 0 18 0"/></svg>',
          },
          {
            id: "disability",
            title: "الأشخاص ذوو الإعاقة",
            hint: "HA_EM",
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="4" r="2"/><path d="M10 7v6h6l3 5M6 10l4 1M16 15a6 6 0 1 1-9-5"/></svg>',
          },
        ];
      ((t.innerHTML =
        n
          .map((e) => {
            const t = a[e.id],
              o = t.filter((e) => v.grades.has(e)).length,
              n = v.groupOpen === e.id;
            return `<section class="opm156-grade-card opm173-${e.id} ${o ? "has-selected" : ""} ${n ? "is-open" : ""}" data-opm-grade-card="${e.id}" style="--opm173-completion:${t.length ? Math.round((o / t.length) * 100) : 0}%"><div class="opm156-grade-card-head"><span class="opm156-grade-icon" aria-hidden="true">${e.icon}</span><span class="opm156-grade-description"><strong>${e.title}</strong><small dir="auto">${e.hint}</small></span><span class="opm156-grade-count" title="${o} من ${t.length} تصنيف مستبعد" dir="ltr">${o} / ${t.length}</span><label class="opm173-check-holder" title="استبعاد ${e.title} بالكامل"><input type="checkbox" class="opm156-group-check" data-opm-grade-group="${e.id}" aria-label="استبعاد ${e.title} بالكامل" ${t.length && o === t.length ? "checked" : ""} ${t.length ? "" : "disabled"}></label><button type="button" class="opm156-grade-expand" data-opm-grade-expand="${e.id}" aria-label="${n ? "إغلاق" : "عرض"} التصنيفات الفرعية: ${e.title}" aria-expanded="${n}" ${t.length ? "" : "disabled"}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button></div></section>`;
          })
          .join("") +
        n
          .filter((e) => v.groupOpen === e.id && a[e.id].length)
          .map(
            (e) =>
              `<div class="opm156-grade-details" role="group" aria-label="التصنيفات الفرعية: ${e.title}"><div class="opm156-grade-details-title"><strong>${e.title}</strong><span>حدد التصنيفات المطلوب استبعادها</span></div><div class="opm156-grade-options">${a[e.id].map((e) => `<label class="opm156-grade-choice ${v.grades.has(e) ? "excluded" : ""}" title="${v.grades.has(e) ? "إلغاء الاستبعاد" : "استبعاد التصنيف"}"><input type="checkbox" data-opm-grade-item="1" value="${o(e)}" ${v.grades.has(e) ? "checked" : ""}><span dir="auto">${o(e)}</span></label>`).join("")}</div></div>`,
          )
          .join("") +
        (a.independent.some((e) => v.grades.has(e))
          ? '<div class="opm173-independent-note" role="status"><span>درجة A مستقلة ولا تدخل في تحديد المجموعات</span><label><input type="checkbox" data-opm-grade-item="1" value="A" checked> استبعاد A الحالي</label></div>'
          : "")),
        t.querySelectorAll("[data-opm-grade-group]").forEach((e) => {
          const t = a[e.dataset.opmGradeGroup] || [],
            o = t.filter((e) => v.grades.has(e)).length;
          e.indeterminate = o > 0 && o < t.length;
        }));
      const s = e("opm156GradeSelectAll");
      s && (s.disabled = ![...a.leaders, ...a.general, ...a.disability].some((e) => !v.grades.has(e)));
    }
    let ze = 0,
      Qe = null;
    let attemptedAttendancePaint;
    let failedAttendancePaint;
    let attendanceWarning;
    function Ke() {
      const t = e("combinedTests");
      if (!t) return;
      if (!0 !== window.__OPM_TARGET_V38__?.ready?.()) {
        const e = window.__OPM_TARGET_V38__?.diagnostics?.() || {},
          a = (e) => (e?.loaded ? "جاهز" : e?.error ? "فشل التحميل" : e?.loading ? "جارٍ التحميل" : "لم يكتمل");
        return (
          (t.innerHTML = `<div class="gs38-target-wait opm48-source-wait"><strong>حالة تحميل بيانات التحاليل</strong><p>لن تظهر بيانات غير مؤكدة.</p><p>تسجيلنا: ${o(a(e.excel))} · المعمل: ${o(a(e.lab))}</p><button type="button" id="opm48RetrySources">إعادة محاولة التحديث</button></div>`),
          t.querySelector("#opm48RetrySources")?.addEventListener("click", () => window.__opmEnsureLabSources?.()),
          void (v.dataKey = "")
        );
      }
      const a = window.__ATTENDANCE_STATE__ || {};
      ("all" !== (window.__dashboardRegion || "all") && "att" !== v.mode && v.org.workplace.clear(),
        "all" !== K() && (v.siteFocus = ""),
        L());
      const n = [
        A.key,
        A.serial,
        window.__dataRevision || 0,
        labDataRevision(),
        window.__opmReferenceRevision || 0,
        window.__regionBasis || "workplace",
        window.__dashboardRegion || "all",
        window.__banhaQalyoubSubFilter || "all",
        window.__REFERENCE_WORKFORCE_READY__ || !1,
        window.__REFERENCE_WORKFORCE__?.length || 0,
        S,
        a.day || "",
        a.updatedAt || "",
        a.count || 0,
        a.loaded || !1,
        a.stampRows || 0,
        v.mode,
        window.__opmReopenUnloggedLab ? 1 : 0,
      ].join("|");
      if (failedAttendancePaint?.key === n && failedAttendancePaint.ids === a.ids) return false;
      attemptedAttendancePaint = { key: n, ids: a.ids };
      if (v.dataKey === n && Qe === a.ids && e("v50AnalysisShell")) return void Ee();
      const s = t.contains(document.activeElement) ? document.activeElement : null,
        r =
          s && (s.id || s.dataset.vorgSearch)
            ? { id: s.id, key: s.dataset.vorgSearch, start: s.selectionStart, end: s.selectionEnd }
            : null,
        i = t.querySelector(".simple-tests-table-wrap"),
        d = i ? [i.scrollTop, i.scrollLeft] : null;
      if (
        (clearTimeout(ze),
        me(),
        (t.innerHTML = `<div class="simple-tests-wrap opm-v50 opm-v53 v91-workspace opm-v165" id="v50AnalysisShell">${(function () {
          const e = window.__ATTENDANCE_STATE__ || {},
            t =
              (v.attReady?.ok,
              [
                ["wp" === se() ? "العمالة" : "العمالة الحاضرة", "workforceTotal", "workforce", "all"],
                ["المستهدف", "targetAll", "targets", "all"],
                ["FIT فقط", "targetFit", "targets", "fit"],
                ["PSA فقط", "targetPsa", "targets", "psa"],
                ["FIT + PSA", "targetBoth", "targets", "both"],
                ["رفض التحليل", "refused", "refused", "all"],
              ]),
            a = (function () {
              const e = window.__dashboardRegion || "all",
                t = window.__banhaQalyoubSubFilter || "all";
              return "قويسنا" === e
                ? "قويسنا"
                : "بنها_قليوب" === e
                  ? "banha" === t
                    ? "بنها"
                    : "qalyoub" === t
                      ? "قليوب"
                      : "بنها وقليوب"
                  : "باقي_المواقع" === e
                    ? "باقي المواقع"
                    : "كل المواقع";
            })(),
            n = ["قويسنا", "بنها_قليوب", "باقي_المواقع"].includes(window.__dashboardRegion || "all"),
            s = ["att", "wp_att", "wp"]
              .map((e) => {
                const t = Q[e];
                if (n) {
                  const a =
                    "att" === e
                      ? "الأولوية الأولى في التشغيل"
                      : "wp_att" === e
                        ? "الأولوية الثانية في التشغيل"
                        : "الأولوية الثالثة في التشغيل · إجمالي المتبقي";
                  return `<button type="button" class="opm-mode opm-mode-brief" role="radio" data-opm-mode="${e}" aria-checked="${v.mode === e}" aria-pressed="${v.mode === e}" aria-label="${o(a + "، " + t.label)}" title="${o(t.label + " — " + t.hint)}"><span class="opm-mode-emoji" aria-hidden="true">${"att" === e ? "🥇" : "wp_att" === e ? "🥈" : "🥉"}</span><span class="opm-mode-brief-label">${o(a)}</span><span class="opm-mode-radio" aria-hidden="true"></span><b data-opm-mode-count="${e}" class="opm-mode-count-sr">—</b></button>`;
                }
                const a =
                  "att" === e ? "الأولوية الأولى" : "wp_att" === e ? "الأولوية الثانية" : "الأولوية الثالثة · إجمالي المتبقي";
                return `<button type="button" class="opm-mode" role="radio" data-opm-mode="${e}" aria-checked="${v.mode === e}" aria-pressed="${v.mode === e}" aria-label="${o(a + "، " + t.label + "، " + t.hint)}" title="${o(t.hint)}"><span class="opm-mode-emoji" aria-hidden="true">${"att" === e ? "🥇" : "wp_att" === e ? "🥈" : "🥉"}</span><span class="opm-mode-copy"><span class="opm-mode-headline"><span class="opm-mode-title">${o("wp" === e ? "موقع العمل" : "att" === e ? "الحضور الفعلي" : "العمل والحضور بنفس الموقع")}</span><span class="opm-mode-priority">${o(a)}</span></span><small>${o("wp" === e ? "دون الاعتماد على الحضور" : "att" === e ? "بصرف النظر عن موقع العمل" : "موقع العمل يطابق البصمة")}</small></span><span class="opm-mode-radio" aria-hidden="true"></span><b data-opm-mode-count="${e}" class="opm-mode-count-sr">—</b></button>`;
              })
              .join("");
          return `<section class="v91-overview" aria-label="ملخص العمالة والمستهدف"><div class="opm-simple-mode-row"><div class="opm-simple-mode-heading"><span class="opm-mode-emoji" aria-hidden="true">🎯</span><strong>حساب المستهدف</strong></div><div class="opm-mode-switch" role="radiogroup" aria-label="طريقة حساب المستهدف">${s}</div></div><div class="opm165-context"><span class="v50-scope">${ke("modeWp")}${o(a)}</span><span class="v50-sync" role="status" aria-live="polite">${o(xe(e))}</span><button type="button" id="opmReopenUnloggedBtn" class="opm-reopen-pill" aria-pressed="false" hidden title="إرجاع الحالات المسجلة لدينا منذ 10 أيام أو أكثر ولم يسجلها المعمل إلى المتبقي للتسجيل (معاينة فورية دون تعديل الشيتات)"><span class="opm-reopen-dot" aria-hidden="true"></span><span class="opm-reopen-label">إرجاع غير المسجل بالمعمل (أقدم من 10 أيام)</span><b id="opmReopenCnt" class="opm-reopen-cnt">—</b></button><button type="button" id="combinedAttendanceRefresh" aria-label="تحديث بيانات الحضور" title="${o(xe(e))}"><svg class="opm166-refresh-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.4-4.8L3 9"/><path d="M3 4v5h5"/><path d="M4 13a8 8 0 0 0 14.4 4.8L21 15"/><path d="M16 15h5v5"/></svg><span data-opm-refresh-label>تحديث الحضور</span></button></div><div class="v98-comparison opm-v150-stats" style="grid-template-columns:repeat(${t.length},minmax(0,1fr))">${t
            .map((e) =>
              (function (e, t, a, o) {
                const n = "targetFit" === t,
                  s = `<span class="opm174-ecg" aria-hidden="true"><svg viewBox="0 0 240 32" preserveAspectRatio="none"><path class="opm174-ecg-track" d="${Te}"/><path class="opm174-ecg-trace" pathLength="100" d="${Te}"/></svg></span>`,
                  r = `<strong data-v91-stat="${t}">—</strong>`;
                if ("refused" === t)
                  return `<div class="opm-metric-card opm-refused-split" data-opm-metric="refused"><div class="opm-split-grid" role="group" aria-label="حالات الاستبعاد · يمكن اختيار الحالتين"><button type="button" class="v91-stat opm-split-half" data-att-view="refused" data-att-type="all" aria-pressed="false"><span class="opm-metric-heading">${ke("refused")}<span>رافضين</span></span><strong data-v91-stat="refused">—</strong></button><button type="button" class="v91-stat opm-split-half opm-split-ni" data-att-view="not_insured" data-att-type="all" aria-pressed="false"><span class="opm-metric-heading"><span class="opm-ni-icon" aria-hidden="true">🛡️</span><span>غير خاضع للتأمين</span></span><strong data-v91-stat="notInsured">—</strong></button></div><div class="opm-split-pulse">${s}</div></div>`;
                return `<div class="opm-metric-card${n ? " opm-fit-metric" : ""}" data-opm-metric="${t}">\n  <button type="button" class="v91-stat" data-att-view="${a}" data-att-type="${o}" aria-pressed="false">\n   <span class="opm-metric-heading">${ke(t)}<span>${e}</span></span>${n ? `<span class="opm-fit-value">${r}${s}</span>` : r}\n  </button>\n  ${n ? "" : s}\n  ${n ? '<div class="opm165-cup"><span class="opm165-cup-caption">استلم الكاب ولم يسلّم العينة <b data-opm-cap-count>—</b></span><div class="opm-fit-actions" role="group" aria-label="طريقة عرض مستلمي كاب FIT"><button type="button" data-opm-cap="only" aria-pressed="false">عرضهم فقط</button><button type="button" data-opm-cap="hide" aria-pressed="false">إخفاؤهم</button></div></div>' : ""}\n </div>`;
              })(...e),
            )
            .join("")}</div></section>`;
        })()}\n <section class="v90-visible-org-section" id="v50OrgFilters" aria-label="التوزيع التنظيمي"><div class="v90-vorg-header"><strong>فلاتر الموظفين</strong><span>بحث وتحديد متعدد · الاختيارات متاحة مباشرة</span></div><div class="v90-vorg-actions" id="v90OrgActiveSummary"></div><div class="v90-workplace-strip" id="v90WorkplaceStrip" hidden></div><div class="v90-vorg-grid" id="v90VisibleOrgGrid">${m.map(([e, t]) => `<section class="v90-vorg-col" data-vorg-col="${e}"><div class="v90-vorg-col-head"><strong>${t}</strong><small data-vorg-meta="${e}"></small><button type="button" class="v90-vorg-clear-btn" data-vorg-clear="${e}" hidden>مسح</button></div><div class="v90-vorg-search-box"><input type="search" data-vorg-search="${e}" placeholder="${"manager" === e ? "اسم المدير أو SAP" : "بحث في " + t}" aria-label="${"manager" === e ? "بحث عن مدير بالاسم أو رقم SAP" : "بحث في " + t}"></div><div class="v90-vorg-list" data-vorg-list="${e}" role="group" tabindex="0" aria-label="${t}، مرر لأسفل لعرض المزيد"></div></section>`).join("")}</div></section>\n <section class="v50-grades opm156-exclusions opm165-exclusions" id="combinedOrgGradeFilter" aria-label="استبعادات المستهدف"><div class="opm165-excl-head"><div><strong>استبعادات المستهدف</strong><small>تسري على أوضاع العرض الثلاثة</small></div><div class="opm171-exclusion-head-actions"><b data-combined-summary="grade">لا توجد استبعادات</b><button type="button" id="opm156GradeSelectAll">تحديد الكل</button><button type="button" id="combinedGradeSelectAll">إلغاء الاستبعادات</button></div></div><div class="v50-grade-body"><div class="opm156-grade-groups" id="combinedOrgGradeChips" aria-label="التصنيفات الوظيفية المستبعدة"></div></div></section>\n <section class="v91-records" aria-label="الأسماء المطابقة"><div class="v91-table-toolbar"><div class="v91-search-line"><label for="combinedPeopleSearch">بحث سريع</label><textarea id="combinedPeopleSearch" rows="1" placeholder="اسم، رقم قومي، SAP أو قائمة أرقام" aria-describedby="v62BulkHint" autocomplete="off" spellcheck="false"></textarea><button type="button" id="simpleTestsExport" class="v50-export">↓ تصدير Excel</button><button type="button" id="combinedAllFiltersReset" title="مسح البحث والتوزيع وإعادة العرض الافتراضي">مسح الفلاتر</button></div><div class="v91-table-meta"><strong id="v91ViewTitle"></strong><span id="combinedPeopleCount" aria-live="polite"></span><small id="v62BulkHint">يمكن لصق عدة أرقام SAP من Excel</small></div><div id="v62BulkStatus" class="v62-bulk-status" role="status" hidden></div></div>\n <div class="simple-tests-table-wrap" tabindex="0" aria-label="جدول الأسماء، يمكن التمرير لعرض باقي البيانات"><table class="combined-people-table simple-tests-table" data-ux-table="1" data-person-schema="manual" data-export-title="التحاليل"><thead>${window.__opmAnalysisColumns.scopedRowHTML("<tr><th>الاسم</th><th>رقم التليفون</th><th>النشاط</th><th>القسم</th><th>المدير</th><th>SAP</th><th>الرقم القومي</th><th>الوظيفة</th><th>الدرجة الوظيفية</th><th>موقف التشغيل</th><th>موقع العمل</th><th>مكان البصمة</th><th>التحليل المطلوب</th><th>نتيجة FIT</th><th>نتيجة PSA</th><th>جهة التحليل</th><th>حالة التحليل</th><th>المدة</th></tr>")}</thead><tbody id="combinedPeopleRows"></tbody></table></div><div class="v50-pager" id="v50Pager"></div></section>\n</div>`),
        We(),
        t.querySelectorAll("details.v90-vorg-col").forEach((e) =>
          e.addEventListener("toggle", () => {
            e.open && He();
          }),
        ),
        (function (t) {
          const a = e("combinedPeopleSearch");
          ((a.value = v.search),
            t.addEventListener("click", (e) => {
              const o = e.target.closest("[data-vorg-load]");
              if (o) return ((U[o.dataset.vorgLoad] = (U[o.dataset.vorgLoad] || 0) + 1), void He());
              const n = e.target.closest("[data-vorg-pick]");
              if (n && t.contains(n)) {
                const e = n.dataset.vorgPick,
                  t = n.dataset.vorgVal;
                return void (v.org[e] && (v.org[e].has(t) ? v.org[e].delete(t) : v.org[e].add(t), Be(!0)));
              }
              const s = e.target.closest("[data-vorg-wp-all]");
              if (s && t.contains(s)) return (v.org.workplace.clear(), void Be(!0));
              const r = e.target.closest("[data-vorg-clear]");
              if (r && t.contains(r)) {
                const e = r.dataset.vorgClear;
                return (v.org[e] && v.org[e].clear(), void Be(!0));
              }
              const i = e.target.closest("[data-vorg-more]");
              if (i && t.contains(i)) {
                const e = i.dataset.vorgMore;
                return ((G[e] = !G[e]), (U[e] = 0), (H[e] = 0), void He());
              }
              const d = e.target.closest("[data-vorg-step]");
              if (d && t.contains(d)) {
                const e = d.dataset.vorgStep;
                return (
                  (U[e] = (Number(U[e]) || 0) + Number(d.dataset.vorgShift || 0)),
                  (H[e] = Number(d.dataset.vorgShift || 0)),
                  void He()
                );
              }
              if (e.target.closest("#v90ClearAllOrgBtn")) return ((v.org = g()), void Be(!0));
              const l = e.target.closest("[data-opm-site-focus]");
              if (l && t.contains(l)) {
                const e = l.dataset.opmSiteFocus;
                if ("all" !== K() || !ne[e]) return;
                return (
                  (v.siteFocus = v.siteFocus === e ? "" : e),
                  v.siteFocus && ((v.type = "all"), (v.capFilter = "all"), b(w, "all")),
                  void Be(!0)
                );
              }
              if (e.target.closest("[data-opm-site-reset]")) return ((v.siteFocus = ""), void Be(!0));
              const c = e.target.closest("[data-opm-mode]");
              if (c && t.contains(c)) {
                const e = c.dataset.opmMode;
                return void (Q[e] && e !== v.mode && ((v.mode = e), b(f, e), (v.page = 0), (v.dataKey = ""), Ke()));
              }
              const p = e.target.closest("[data-opm-cap]");
              if (p && t.contains(p)) {
                const e = "targets" === v.view && v.capFilter === p.dataset.opmCap ? "all" : p.dataset.opmCap;
                return ((v.capFilter = e), b(w, e), (v.view = "targets"), (v.type = "all"), void Be(!0));
              }
              if (e.target.closest("[data-opm-recon-export]")) return void Ie();
              const m = e.target.closest(".opm-metric-card"),
                h = e.target.closest("[data-att-view]") || m?.querySelector(":scope > [data-att-view]");
              if (h && !h.disabled && t.contains(h) && !e.target.closest("input,select,[data-opm-cap]"))
                return (
                  (v.view = selectView(v.view, h.dataset.attView)),
                  (v.type = h.dataset.attType || "all"),
                  (v.capFilter = "all"),
                  b(w, "all"),
                  void Be(!0)
                );
              const _ = e.target.closest("button");
              if (_ && t.contains(_)) {
                if ("opmReopenUnloggedBtn" === _.id) {
                  window.OPMLabReopenPolicy?.toggle();
                  return;
                }
                if (_.dataset.v50Page) return ((v.page += "next" === _.dataset.v50Page ? 1 : -1), void Be());
                if ("combinedAllFiltersReset" === _.id)
                  return (
                    clearTimeout(ze),
                    (v.view = "targets"),
                    (v.type = "all"),
                    (v.capFilter = "all"),
                    b(w, "all"),
                    (v.search = ""),
                    (v.siteFocus = ""),
                    (v.org = g()),
                    Object.keys(G).forEach((e) => {
                      ((G[e] = !1), (U[e] = 0), (H[e] = 0));
                    }),
                    Object.keys(D).forEach((e) => (D[e] = "")),
                    t.querySelectorAll("[data-vorg-search]").forEach((e) => (e.value = "")),
                    (a.value = ""),
                    (a.style.height = "42px"),
                    We(),
                    void Be(!0)
                  );
                if ("combinedAttendanceRefresh" === _.id) {
                  if (Re) return;
                  return (
                    (Re = Promise.allSettled([
                      Promise.resolve().then(() => window.loadAttendanceFromSheet?.(!0)),
                      Promise.resolve().then(() => window.__opmRefreshLabGroup?.()),
                    ]).finally(() => {
                      ((Re = null), Ee(), Xe());
                    })),
                    void Ee()
                  );
                }
                if ("combinedGradeSelectAll" === _.id) return (v.grades.clear(), u(), We(), void Be(!0));
                if ("opm156GradeSelectAll" === _.id)
                  return (
                    (({ leaders: e, general: t, disability: a }) => [...e, ...t, ...a])(Ve()).forEach((e) => v.grades.add(e)),
                    u(),
                    We(),
                    void Be(!0)
                  );
                "simpleTestsExport" !== _.id
                  ? "v64AuditCsv" !== _.id ||
                    (function () {
                      const e =
                          "\ufeff" +
                          [
                            ["SAP", "الاسم", "الرقم القومي", "التحليل", "تاريخ التسجيل", "الحالة في تسجيلنا", "سبب المراجعة"],
                            ...E().items.map((e) => [e.sap, e.name, e.nid, e.type, e.date, e.source, e.reason]),
                          ]
                            .map((e) =>
                              e
                                .map(
                                  (e) =>
                                    '"' +
                                    ((e) => {
                                      const t = String(e ?? "");
                                      return /^[=+@\-]/.test(t) ? "'" + t : t;
                                    })(e).replace(/"/g, '""') +
                                    '"',
                                )
                                .join(","),
                            )
                            .join("\r\n"),
                        t = URL.createObjectURL(new Blob([e], { type: "text/csv;charset=utf-8" })),
                        a = document.createElement("a");
                      ((a.href = t),
                        (a.download = "مراجعة_تسجيلنا_وحضور_التحاليل.csv"),
                        document.body.appendChild(a),
                        a.click(),
                        a.remove(),
                        setTimeout(() => URL.revokeObjectURL(t), 4e3));
                    })()
                  : (async function () {
                      if (!(await window.__opmPrepareAnalysisExport?.())) return;
                      const e = ye();
                      if (!e.length) return void window.uiToast?.("لا توجد نتائج للتصدير");
                      if (!window.XLSX) return void window.uiToast?.("أداة التصدير لم تكتمل");
                      if (window.__opmAnalysisColumns.compactScope())
                        return void (function (e) {
                          const t = qe(e),
                            a = window.XLSX.utils,
                            o = a.aoa_to_sheet(t),
                            n = a.book_new(),
                            s = t[0].length;
                          ((o["!views"] = [{ RTL: !0 }]),
                            (o["!cols"] = t[0].map((e) => ({ wch: Math.min(40, Math.max(14, String(e).length + 5)) }))),
                            t.length > 1 &&
                              ((o["!autofilter"] = {
                                ref: a.encode_range({ s: { r: 0, c: 0 }, e: { r: t.length - 1, c: s - 1 } }),
                              }),
                              (o["!freeze"] = { xSplit: 0, ySplit: 1 })),
                            a.book_append_sheet(n, o, "التحاليل"));
                          const r = "التحاليل_" + (window.__opmDate?.today?.() || "اليوم") + ".xlsx";
                          "function" == typeof window.__downloadReadyExcel
                            ? window.__downloadReadyExcel(n, r)
                            : window.XLSX.writeFile(n, r);
                        })(e);
                      const t = e.map((e) => {
                          const t = Ce(e);
                          return window.__opmAnalysisColumns.object({
                            الاسم: e.name,
                            "رقم التليفون": e.phone,
                            نشاط: window.__activityOf?.(e) || "",
                            القسم: window.__opmReferenceOrg(e).section,
                            المدير: window.__opmReferenceOrg(e).manager,
                            SAP: e.sap,
                            "الرقم القومي": e.nid,
                            الوظيفة: e.job,
                            "الدرجة الوظيفية": e.org,
                            "موقف التشغيل": e.empStatus,
                            "Work place": e.workplace,
                            "مكان الختم": N(e.sap),
                            التحليل: e.fit && e.psa ? "FIT + PSA" : e.fit ? "FIT" : e.psa ? "PSA" : "غير مستهدف",
                            "نتيجة FIT": e.fitResult || e.fitStatus,
                            "نتيجة PSA": e.psaResult || e.psaStatus,
                            "جهة التحليل": e.lab,
                            "حالة التحليل": e.labStatus,
                            "عدد الأيام": t.days ?? "",
                            متأخر: t.late ? "نعم" : "لا",
                          });
                        }),
                        a = window.XLSX.utils.json_to_sheet(t),
                        o = window.XLSX.utils.book_new();
                      (window.__prepareExcelSheet?.(a, t),
                        window.XLSX.utils.book_append_sheet(o, a, "التحاليل"),
                        "function" == typeof window.__downloadReadyExcel
                          ? window.__downloadReadyExcel(o, "التحاليل_" + (window.__opmDate?.today?.() || "اليوم") + ".xlsx")
                          : window.XLSX.writeFile(o, "التحاليل.xlsx"));
                    })();
              }
            }),
            t.querySelectorAll("[data-vorg-search]").forEach((e) => {
              const t = e.dataset.vorgSearch;
              ((e.value = D[t] || ""),
                e.addEventListener("input", () => {
                  ((D[t] = e.value), (U[t] = 0), (H[t] = 0), He());
                }));
            }));
          const o = () => {
            a.style.height = "42px";
          };
          (o(),
            a.addEventListener("input", (e) => {
              ((v.search = a.value),
                o(),
                clearTimeout(ze),
                (ze = setTimeout(() => Be(!0), "insertFromPaste" === e.inputType ? 0 : 65)));
            }),
            e("v64GoogleCheck")?.addEventListener("toggle", (e) => {
              e.target.open;
            }),
            e("combinedOrgGradeChips").addEventListener("click", (e) => {
              const t = e.target.closest("[data-opm-grade-expand]");
              if (!t) return;
              const a = t.dataset.opmGradeExpand;
              ((v.groupOpen = v.groupOpen === a ? "" : a), We());
            }),
            e("combinedOrgGradeChips").addEventListener("change", (e) => {
              const t = e.target;
              if (t.matches("[data-opm-grade-group]")) {
                (Ve()[t.dataset.opmGradeGroup] || []).forEach((e) => (t.checked ? v.grades.add(e) : v.grades.delete(e)));
              } else {
                if (!t.matches("[data-opm-grade-item]")) return;
                t.checked ? v.grades.add(t.value) : v.grades.delete(t.value);
              }
              (u(), We(), Be(!0));
            }),
            e("opmModeRecon")?.addEventListener("toggle", (t) => {
              if (!t.target.open) return;
              const a = e("opmModeReconBody");
              a && (a.innerHTML = window.__OPM_PERF__.run("target-mode-recon", je));
              const o = t.target.querySelector("[data-opm-recon-summary]");
              o && (o.textContent = "محدّث الآن");
            }));
          const n = e("opmLocationEnabled");
          (n?.addEventListener("change", (e) => {
            if (e.target.checked && !window.__attendanceExpectedCodes?.().length)
              return ((e.target.checked = !1), void window.uiToast?.("اختر موقع البصمة أولًا"));
            ((window.__attendanceLocation.enabled = e.target.checked),
              document.dispatchEvent(new Event("attendanceLocationChanged")),
              Xe());
          }),
            e("opmStampSite")?.addEventListener("change", (e) => {
              ((window.__attendanceLocation.code = e.target.value),
                document.dispatchEvent(new Event("attendanceLocationChanged")),
                Xe());
            }));
        })(e("v50AnalysisShell")),
        Ee(),
        e("combinedPeopleSearch") && (e("combinedPeopleSearch").value = v.search),
        Be(!1),
        d)
      ) {
        const e = t.querySelector(".simple-tests-table-wrap");
        if (e && d[0]) e.scrollTop = d[0];
        if (e && d[1]) e.scrollLeft = d[1];
      }
      if (r) {
        const e = document.getElementById(r.id) || t.querySelector('[data-vorg-search="' + r.key + '"]');
        if (e) {
          e.focus({ preventScroll: !0 });
          try {
            e.setSelectionRange(r.start, r.end);
          } catch {}
        }
      }
      Qe = a.ids;
      v.dataKey = n;
    }

    function showAttendanceWarning() {
      const panel = e("combinedTests");
      if (!panel) return;
      if (!attendanceWarning) {
        attendanceWarning = document.createElement("div");
        attendanceWarning.className = "gs37-warning";
        attendanceWarning.id = "opmAttendanceRenderWarning";
        const message = document.createElement("span");
        message.setAttribute("role", "status");
        message.textContent = "تعذّر تحديث عرض التحاليل.";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.textContent = "إعادة المحاولة";
        retry.addEventListener("click", () => {
          failedAttendancePaint = null;
          v.dataKey = "";
          Xe();
        });
        attendanceWarning.append(message, " ", retry);
      }
      if (attendanceWarning.parentNode !== panel) panel.prepend(attendanceWarning);
    }
    function attendanceViewIsActive() {
      return (
        !document.hidden &&
        !document.documentElement.classList.contains("el-auth-locked") &&
        document.body?.dataset.activeTab === "tests" &&
        document.body.dataset.activeInitiative !== "chronic" &&
        document.body.dataset.checkupsOpen !== "1" &&
        document.documentElement.dataset.analysisWorkspace === "attendance"
      );
    }
    // Prepare the identical calculation incrementally only while the user needs it.
    // A reference refresh / user switch invalidates every look-up in progress.
    function inputs(){
      return [window.__opmAuthSid?.(), k(), window.__ALL_DATA_MASTER, window.__dataRevision,
        window.__opmReferenceRevision,window.__opmLabCommitted?.key?.(),labDataRevision(),
        window.__opmGoogleAttendanceSource?.()?.events,window.__opmReopenUnloggedLab,S,
        OPM27Rules.revision,window.__opmDate.today()];
    }
    // The overview, clinic badge and tests consume the same source index.
    // A pending calculation continues while any current caller needs it.
    let groupJob=null;
    const stillCurrent = snapshot => inputs().every((item,i)=>item===snapshot[i]);
    async function consumeSteps(steps,needed,snapshot){
      let start=performance.now();
      while(!steps.next().done) {
        if(performance.now()-start<7)continue;
        await (globalThis.scheduler?.yield?.() || new Promise(resolve=>setTimeout(resolve,0)));
        if(!needed() || !stillCurrent(snapshot))return false;
        start=performance.now();
      }
      return true;
    }
    async function prepareAnalysis(needed=attendanceViewIsActive, full=true){
      if(!needed())return false;
      const expected=inputs();
      let job=groupJob;
      if(!job || !stillCurrent(job.expected)) {
        job=groupJob={expected,consumers:new Set([needed])};
        job.ready=consumeSteps(groupSteps(),()=>groupJob===job && [...job.consumers].some(active=>active()),expected)
          .finally(()=>{if(groupJob===job)groupJob=null;});
      } else job.consumers.add(needed);
      try{
        if(!await job.ready || !needed() || !stillCurrent(expected))return false;
        return full ? consumeSteps(workforceSteps(),needed,expected) : true;
      }finally{job.consumers.delete(needed);}
    }
    function Xe() {
      if (v.renderQueued || !attendanceViewIsActive()) return;
      v.renderQueued = true;
      requestAnimationFrame(async () => {
        if (!attendanceViewIsActive()) { v.renderQueued=false;return; }
        attemptedAttendancePaint = null;
        const container=e("combinedTests");
        try {
          if (window.__OPM_TARGET_V38__?.ready?.() && k().length>1500) {
            container?.setAttribute("aria-busy","true");
            if (!await prepareAnalysis()) {
              v.renderQueued=false;
              if(attendanceViewIsActive())Xe();
              return;
            }
          }
          if(!attendanceViewIsActive())return;
          if (Ke() === false) return;
          failedAttendancePaint = null;
          attendanceWarning?.remove();
          attendanceWarning = null;
        } catch (error) {
          failedAttendancePaint = attemptedAttendancePaint;
          if (!attendanceWarning) console.error("Attendance page render", error);
          showAttendanceWarning();
        } finally {
          container?.removeAttribute("aria-busy");
          v.renderQueued = false;
        }
      });
    }
    document.addEventListener("elAuthStateChanged", (event) => {
      if (!event.detail?.locked) return;
      failedAttendancePaint = attemptedAttendancePaint = null;
      labReopenCount = null;
      attendanceWarning?.remove();
      attendanceWarning = null;
      v.dataKey = "";
    });
    ((window.__attendanceLabTargetCounts = () => {
      const e = ge(v.mode).targets;
      return {
        targetPeople: e.length,
        fitOnly: e.filter((e) => e.fit && !e.psa).length,
        psaOnly: e.filter((e) => e.psa && !e.fit).length,
        both: e.filter((e) => e.fit && e.psa).length,
      };
    }),
      (window.renderCombinedAttendance = Xe),
      (window.__attendanceGoogleReconciliation = E),
      document.addEventListener(
        "toggle",
        (e) => {
          "v64GoogleCheck" === e.target?.id && e.target.open;
        },
        !0,
      ),
      (window.__V50_TEST__ = {
        workforceRows: z,
        auditPerson: function (e, a, o = "wp") {
          const n = e.rows,
            s = { sap: e.sap, nid: e.nid, name: e.name };
          for (const e of ["workplace", "org", "job", "empStatus", "lab", "activity"])
            s[e] = t(
              n.map((t) => ("org" === e ? t.org || t.org_depth || t.orgDepth : "job" === e ? t.jobAr || t.job : t[e])).find(r) ||
                "",
            );
          (Object.assign(s, window.__opmReferenceOrg(s)), (s.ministryProvider = n.some(F)));
          const i = n.some((e) => c(e, a)),
            d = window.__opmTargetV44.decision({ ...s, fit: "FIT" === a && i, psa: "PSA" === a && i }, a, n),
            l = i ? x(s, a, d) : null,
            p = le(s),
            u = ae(s, o);
          if (!Y(s) && !u) return null;
          const g = Z(o),
            m = [];
          let f = "target",
            w = d.code,
            h = d.label,
            b = d.source || "المصفوفة",
            v = d.year ? String(d.year) : "";
          return (
            i
              ? d.closed
                ? ((f = "excluded"), m.push(...(d.allReasons || [d.label])))
                : l
                  ? ((f = "excluded"),
                    (w = "lab" === l.source ? "lab_registered" : "registered_sample"),
                    (h = "lab" === l.source ? "العينة مسجلة في المعمل" : "تسجيل مؤكد في Excel_Sync"),
                    (b = "lab" === l.source ? "تسجيل المعمل" : "Excel_Sync"),
                    (v = l.date || String(l.year || "")),
                    m.push(h))
                  : p && ((f = "excluded"), (w = p), (h = ce[p]), (b = "استبعادات المستهدف الحالية"), m.push(h))
              : ((f = "not-required"), (w = "not_required"), (h = "غير مطلوب من الأصل")),
            i && p && !m.includes(ce[p]) && m.push(ce[p]),
            i &&
              "target" === f &&
              !u &&
              ((f = g.ok ? "outside-view" : "unverified"),
              (w = g.ok ? "outside_population" : "attendance_unavailable"),
              (h = g.ok ? "خارج وضع العرض المختار؛ لم يُغلق استحقاقه" : "الحضور غير مكتمل؛ تعذر الحكم على وضع العرض"),
              (b = "نطاق الحضور وموقع العمل")),
            m.length || m.push(h),
            {
              sap: s.sap,
              nid: s.nid,
              name: s.name,
              activity: window.__activityOf?.(s) || "",
              workplace: s.workplace,
              org: s.org,
              activity: s.activity,
              type: a,
              state: f,
              code: w,
              label: h,
              source: b,
              date: v,
              reasons: m,
              requiredYear: d.requiredYear || "",
              inView: u,
              readiness: g.ok,
            }
          );
        },
        auditMode: se,
        auditReady: Z,
        state: v,
        siteForMode: ie,
        siteComparison: de,
        gradeGroups: Ve,
        groups: L,
        requiredRows: function () {
          return L().filter(M);
        },
        render: Ke,
        renderRows: Be,
        visibleRows: ye,
        categoryCounts: Se,
        attendanceStarted: P,
        laboratoryStarted: function (e, t, a) {
          return "lab" === x(e, t, a)?.source;
        },
        attendanceServiceEvidence: x,
        googleSourceAttendanceAudit: E,
        prepareGroups: needed => prepareAnalysis(needed,false),
        population: (e) => ge(e, !1),
        capInfo: he,
        reconData: Oe,
        modes: Q,
        setMode: (e) => (Q[e] && ((v.mode = e), b(f, e), (v.dataKey = ""), Xe()), v.mode),
      }));
    for (const e of [
      "oncologyReferenceUpdated",
      "referenceWorkforceUpdated",
      "dataUpdated",
      "attendanceUpdated",
      "opmExcelSyncUpdated",
      "mohLabUpdated",
      "dashboardRegionChanged",
      "labHandoverUpdated",
      "opmLabSnapshotUpdated",
      "attendanceLocationChanged",
      "mohLabSettled",
    ])
      document.addEventListener(e, () => {
        (["dataUpdated", "referenceWorkforceUpdated"].includes(e) && S++, Xe());
      });
    const Ye = window.render;
    if ("function" == typeof Ye && !Ye.__v50Analysis) {
      const e = function (...e) {
        const t = Ye.apply(this, e);
        return (Xe(), t);
      };
      ((e.__v50Analysis = !0), (window.render = e));
    }
    const Ze = window.applyDashboardRegion;
    if ("function" == typeof Ze && !Ze.__v50Analysis) {
      const e = function (...e) {
        const t = Ze.apply(this, e);
        return (Xe(), t);
      };
      ((e.__v50Analysis = !0), (window.applyDashboardRegion = e));
    }
    document.addEventListener(
      "click",
      (e) => {
        e.target.closest?.('[data-dashboard-tab="tests"]') && Xe();
      },
      !0,
    );
  })();
  (() => {
    "use strict";
    const e = Object.freeze({
      observe: (e, t, o, a = new Date()) =>
        e === t && o?.updatedAt
          ? o
          : { updatedAt: a.toLocaleString("ar-EG", { timeZone: "Africa/Cairo" }), changedAt: a.toISOString() },
    });
    window.__opmAttendanceClock = e;
  })();
} catch (error) {
  console.error("OPM startup: opm-js-bundle-07-v71.js", error);
}
