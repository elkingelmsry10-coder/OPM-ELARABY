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
  const e = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const n = (v) => (v == null ? "—" : v.toLocaleString("en-US"));
  const fmt = (d) => (d ? d.split("-").reverse().join("/") : "—");
  const short = (d) => d.slice(5).split("-").reverse().join("/");
  const today = () =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  const cols = [
    "استبيانات",
    "FIT",
    "PSA",
    "P1",
    "P2",
    "حجز دوري",
    "التردد",
    "إجمالي الدوري والتردد",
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
    combined: "M4 7h16M4 17h16",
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
      return ["psa", "fit"].includes(k) ? "تسجيل المعمل" : k === "survey" ? "المنفّذ" : "حجز SAP";
    return kinds[f];
  }
  function targetExplanation(c, date, k, f) {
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
      rule = "حالات تسجيلنا بعد مطابقة الهوية وتاريخ العينة، من دون قصرها على أسماء فريق التمريض.";
    } else if (lab && f === "actual") {
      source = "MOH · تابة MOH";
      rule =
        (k === "fit" ? "FIT · موقف I وتاريخ تنفيذ J" : "PSA · موقف O وتاريخ تنفيذ P") +
        " · كل تحليل مسجّل مرة للشخص في يوم التنفيذ، سواء ظهرت النتيجة أم لا. لا يدخل تسليم العبوة وحده.";
      extra = r.estimated
        ? "يشمل " + n(r.estimated) + " سجلًا مؤرخًا بيوم النتيجة لغياب تاريخ التنفيذ، كما في مؤشرات المناطق."
        : "";
    } else if (f === "diff") {
      source = (lab ? "تسجيل المعمل" : k === "survey" ? "المنفّذ" : "حجز SAP") + " − تسجيل التمريض";
      rule =
        r.diff == null
          ? "لا يُحسب الفرق قبل وصول الطرفين."
          : n(r.actual) + " − " + n(r.logged) + " = " + n(r.diff);
      extra =
        "العدد الموجب يعني نقصًا في تسجيل التمريض والسالب يعني زيادة. تطابق الأعداد وحده لا يثبت تطابق أسماء الحالات.";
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
  let category = "survey",
    labKind = "fit",
    trend = "compare",
    expanded = false;
  function board(c) {
    const cats = [
      ["survey", "الاستبيانات", "survey"],
      ["lab", "التحاليل", "psa"],
      ["periodic", "الكشف الدوري", "periodic"],
      ["repeat", "التردد", "repeat"],
    ];
    const { dates } = c,
      idx = dates.indexOf(day),
      data = T.getDay(c, day),
      lab = category === "lab",
      repeat = category === "repeat";
    const k = lab ? labKind : category,
      tgt = repeat ? "periodic" : category,
      stock = data[tgt],
      entry = data[k],
      title = T.serviceNames[k];
    const mid =
      day === today() &&
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Cairo",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(new Date()) < "10:00";
    const source = lab ? "سجل المعمل" : category === "survey" ? "تنفيذ الموقع" : "حجز SAP";
    const value = (key, f, label, cls = "") =>
      `<button type="button" class="tg-number tg-${f} ${cls}" ${proofAttr(key, "balance", day, "", "", f)} aria-label="${e(T.serviceNames[key] + " · " + titleOf(key, f) + " · " + n(data[key][f]))}">${label ?? n(data[key][f])}</button>`;
    const gap = (k) => {
      const d = data[k].diff;
      return value(
        k,
        "diff",
        d == null
          ? "المقارنة غير مكتملة"
          : d === 0
            ? icon("ok") + " متطابق · 0"
            : (d > 0 ? "نقص " : "زيادة ") + n(Math.abs(d)),
        d == null ? "na" : d === 0 ? "perfect" : d > 0 ? "negative" : "positive",
      );
    };
    const shift = (delta) => {
      const d = new Date(Date.parse(day) + delta * 86400000).toISOString().slice(0, 10);
      return d.slice(0, 4) === day.slice(0, 4) && d <= today() ? d : "";
    };
    const earlier = dates[idx + 1] || shift(-1),
      later = dates[idx - 1] || shift(1);
    const range = `<div class="tg-days"><button type="button" aria-label="اليوم الأقدم" data-day="${earlier}" ${earlier ? "" : "disabled"}>${icon("forward")}</button>
    <select id="tgDay" aria-label="تاريخ يوم العمل">${dates.map((d) => `<option value="${d}" ${d === day ? "selected" : ""}>${fmt(d)}</option>`).join("")}</select>
    <button type="button" aria-label="اليوم الأحدث" data-day="${later}" ${later ? "" : "disabled"}>${icon("back")}</button></div>`;
    const max = Math.max(1, entry.logged || 0, entry.actual || 0);
    const line = (f, label) =>
      `<div class="rv-line rv-${f}"><span>${label}</span><span class="rv-track" aria-hidden="true"><i style="width:${(100 * (entry[f] || 0)) / max}%"></i></span>${value(k, f)}</div>`;
    const staff = c
      .individuals(day)
      .filter((r) => r.values[k]?.some(Boolean))
      .sort((a, b) => b.values[k][0] - a.values[k][0] || b.values[k][1] - a.values[k][1]);
    const high = Math.max(1, ...staff.map((r) => r.values[k][0]));
    const names = staff
      .map((r, i) => {
        const [solo, joint] = r.values[k],
          name = e(r.person.name),
          part = (kind) => proofAttr(k, "logged", day, r.region, r.person.id, kind);
        return `<div class="rv-person" ${i >= 5 && !expanded ? "hidden" : ""}><span class="rv-avatar">${name.slice(0, 1)}</span>
      <div><div class="rv-who"><b>${name}</b><small>${areaName(c, r.region)}</small></div><span class="rv-track" aria-hidden="true"><i style="width:${(solo * 100) / high}%"></i></span></div>
      <div>${joint ? `<button type="button" class="rv-joint" ${part("joint")}>${n(joint)} مشترك</button>` : ""}<button type="button" ${part("solo")}>${n(solo)}</button></div></div>`;
      })
      .join("");
    const interval = (date) => T.getDay(c, date);
    const pos = Math.min(Math.max(0, idx - 3), Math.max(0, dates.length - 7));
    const points = dates
      .slice(pos, pos + 7)
      .reverse()
      .map((d) => [d, interval(d)]);
    const tracks =
      trend === "compare"
        ? [
            [k, "actual", source],
            [k, "logged", "التمريض"],
          ]
        : [
            [tgt, "target", "المستهدف الكلي"],
            ...(tgt === "survey" ? [] : [[tgt, "attendance", "حضور المستهدف"]]),
          ];
    const highest = Math.max(1, ...points.flatMap(([, v]) => tracks.map(([key, f]) => v[key][f] || 0)));
    const history =
      points.length > 1
        ? `<div class="rv-plot" style="--cols:${points.length}">${points
            .map(
              ([d, v]) =>
                `<div class="rv-col ${d === day ? "chosen" : ""}"><div>${tracks
                  .map(([key, f, label], i) => {
                    const amount = v[key][f];
                    return `<button type="button" ${proofAttr(key, "balance", d, "", "", f)} aria-label="${label} ${fmt(d)} · ${n(amount)}" style="--h:${(100 * (amount || 0)) / highest}%" class="rv-stick stick${i}"><span>${n(amount)}</span><i></i></button>`;
                  })
                  .join(
                    "",
                  )}</div><button type="button" data-day="${d}" aria-label="${fmt(d)}"><bdi>${short(d)}</bdi></button></div>`,
            )
            .join("")}</div>`
        : "";
    const badges =
      stock.mode === "first" ? [...new Set(stock.records.map((x) => x[4]?.slice(0, 5)))].join(" / ") : "";
    const labPicker = lab
      ? `<div class="rv-choose" role="group" aria-label="نوع العينة">${["fit", "psa"].map((l) => `<button data-labkind="${l}" aria-pressed="${l === k}" type="button">${icon(l)}${l === "fit" ? "استلام FIT" : "سحب PSA"}</button>`).join("")}</div>`
      : "";
    const paired = repeat || category === "periodic";
    const titleDate = new Intl.DateTimeFormat("ar-EG", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }).format(new Date(day));
    return `<section class="tg-board rv-board tg-${category}" aria-label="متابعة التنفيذ اليومي">
      <div class="tg-title"><h2>${icon("date")}${titleDate}<small>${e(c.label)}</small></h2>
        <div class="rv-tools">${range}<button type="button" data-arch aria-expanded="${showArchive}">${icon("list")} السجل والحضور</button></div>
      </div>
      <div class="tg-history" ${showArchive ? "" : "hidden"}><div class="tg-help">
        <strong>سجل المستهدفات</strong><span role="status">${e(historyState.status)}</span>
        <button type="button" data-pull ${historyState.busy ? "disabled" : ""}>حضور اليوم المحدد من Google</button>
        <button type="button" data-loadtargets ${historyState.busy ? "disabled" : ""}>استيراد الحضور أو الأرصدة</button>
        ${historyState.canClear ? `<button type="button" data-cleartargets>${historyState.busy ? "إلغاء" : "إزالة الملف"}</button>` : ""}
        <input type="file" multiple hidden id="tgFiles" accept=".xlsx,.xls,.xlsb,.csv"></div>
        <p>اختر سحبة SAP بعناوينها من Personnel Number حتى TID. لعرض رصيد معتمد أرفق الأرصدة أو قوائم الاستحقاق المؤرخة والتغطية. الأرقام التقديرية تتغير مع بيانات المصدر. للأرصدة المعتمدة اكتب am1 في sourceVersion لتوثيق توقيت الحضور.</p><div class="tg-table"></div></div>
      <nav class="rv-tabs" aria-label="نشاط يوم العمل">${cats.map(([id, label, pic]) => `<button type="button" data-category="${id}" aria-pressed="${id === category}">${icon(pic)}${label}</button>`).join("")}</nav>
      <div class="rv-split">
      <div class="rv-work">
        <div class="rv-target">
        <div><div class="rv-caption">${paired ? "مستهدف الكشف الدوري" : lab ? "مستهدف التحاليل · أفراد" : "مستهدف الاستبيانات"}</div>
        <div class="rv-stock">${value(tgt, "target")}<small>${T.modes[stock.mode]} ${badges}</small></div></div>
        ${category !== "survey" ? `<div><div class="rv-caption">${lab ? "حضور أولوية أولى" : "حضور المستحقين"} <bdi>06:30 – 10:00</bdi>${mid ? " · جارٍ الحصر" : ""}</div><div class="rv-stock">${value(tgt, "attendance")}</div></div>` : `<span class="rv-water">${icon("survey")}</span>`}
        </div>
        <div class="rv-compare">
        <div class="rv-head"><h3>${icon("chart")}${lab ? "تنفيذ التحاليل" : repeat ? "حجوزات التردد" : category === "survey" ? "تنفيذ الاستبيانات" : "حجوزات الدوري"}</h3>${labPicker}</div>
        ${line("actual", source)}${line("logged", "تسجيل التمريض")}
        <div class="rv-diff"><span>الفرق في تسجيل التمريض</span>${gap(k)}</div>
        ${lab ? `<div class="rv-extra"><span>مستهدف ${title} ${value(k, "target")}</span><span>الحضور ${value(k, "attendance")}</span><span>تسجيلنا ${value(k, "ours")}</span></div>` : paired ? `<div class="rv-extra"><span>إجمالي الدوري والتردد</span><span>SAP ${value("combined", "actual")}</span><span>التمريض ${value("combined", "logged")}</span>${gap("combined")}</div>` : ""}
        </div></div>
        <aside class="rv-team"><div class="rv-head"><h3>${icon("team")}تسجيلات الأفراد</h3><small>${title}</small></div>
          <div class="rv-rows">${names || `<p class="rv-empty">${entry.logged == null ? "سجل التمريض غير متاح لهذا اليوم." : "لا توجد تسجيلات للأفراد في هذا النشاط."}</p>`}</div>
          ${staff.some((r) => r.values[k][1]) ? "<small>العمل المشترك يدخل الإجمالي مرة واحدة.</small>" : ""}
          ${staff.length > 5 ? `<button type="button" data-more>${expanded ? "عرض أقل" : "عرض باقي الأفراد"}</button>` : ""}
          <div class="rv-sum">إجمالي التمريض ${value(k, "logged")}</div>
        </aside>
      </div>
      ${
        history
          ? `<section class="rv-history"><div class="rv-head"><h3>${icon("chart")}${trend === "compare" ? "التنفيذ والتسجيل" : "تغيّر المستهدف"} <small>· ${trend === "compare" ? title : T.serviceNames[tgt]}</small></h3>
      <div class="rv-choose"><button type="button" data-trend="compare" aria-pressed="${trend === "compare"}">التنفيذ</button><button type="button" data-trend="target" aria-pressed="${trend === "target"}">المستهدف</button></div></div>
      <div class="rv-key">${tracks.map((t) => `<span>${t[2]}</span>`).join("")}</div>
      ${history}</section>`
          : ""
      }
      <div class="rv-note">${repeat ? "التردد لا يغلق استحقاق الدوري. " : ""}${lab ? "يُحسب صاحب التحليلين مرة واحدة في إجمالي الأفراد. " : ""}${entry.estimated ? "يشمل التنفيذ سجلات بتاريخ النتيجة. " : ""}${stock.mode === "estimated" ? "الرصيد تقديري من القوائم الحالية وتواريخ التنفيذ. " : ""}${stock.mode === "first" ? "هذه أول قراءة متاحة وقد تكون بعد بدء العمل. " : ""}${stock.mode === "missing" ? "لا يتوفر رصيد موثق. " : ""}${entry.logged == null || entry.actual == null ? "الشرطة تعني غياب المصدر. " : ""}اضغط على أي رقم لمراجعة مصدره.</div>
    </section>`;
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
        "تسجيل المعمل",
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
        for (const k of ["survey", "lab", "fit", "psa", "periodic", "repeat", "combined"]) {
          const x = d[k],
            lab = k === "fit" || k === "psa";
          const values = (i) => [...new Set((x.records || []).map((r) => r[i]).filter(Boolean))].join(" / ");
          rows.push([
            date,
            areaName(c, area),
            T.serviceNames[k],
            x.target ?? null,
            x.attendance ?? null,
            T.modes[x.mode] || "",
            values(4),
            lab ? null : (x.actual ?? null),
            lab ? x.actual : null,
            x.logged ?? null,
            x.diff ?? null,
            lab ? x.ours : null,
            [...new Set((x.records || []).map(historyState.origin))].join(" / "),
            values(6),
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
  function reset() {
    window.OPMYearReview?.reset();
    historyState.reset();
    category = "survey";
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
    team = network = {};
    extract = null;
    lastProblem = "";
    errors = [];
    day = person = "";
    layout = "cards";
    gapPage = 0;
    metric = "survey";
    mode = "compare";
    dataKey = current = painted = null;
    bar.hidden = true;
    bar.querySelector("small").textContent = "";
    issueKind = "all";
    userMetric = false;
    root.replaceChildren();
    root.hidden = true;
    panel.removeAttribute("data-daily-review");
  }
  function chooseData() {
    team = { ...network };
    if (extract) {
      for (const key of ["periodic", "initiative"]) {
        if (!team[key] || team[key].homeOnly || team[key].saved) team[key] = extract[key];
      }
      if (
        !window.__CHECKUP_EXECUTION_STATE__?.periodic?.byUser ||
        !window.__CHECKUP_EXECUTION_STATE__?.periodic?.ready
      )
        team.sap = { rows: extract.bookings, through: extract.through, extract: true };
    }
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
      (!refresh && Date.now() - lastRead < (errors.length ? 60000 : 300000))
    )
      return;
    window.OPMYearReview?.load(refresh);
    const ctrl = (request = new AbortController()),
      sid = token;
    const tasks = ["periodic", "initiative"];
    errors = [];
    queue();
    const capabilityRead = Promise.resolve(window.__opmTransport52?.init?.(refresh)).catch(() => []);
    if (refresh) {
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
    const result = await Promise.allSettled(
      tasks.map(async (source) => {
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
        return reply;
      }),
    );
    if (request !== ctrl || ctrl.signal.aborted || sid !== session()) return;
    const next = {};
    result.forEach((item, i) => {
      const key = tasks[i];
      if (item.status === "fulfilled") next[key] = { ...item.value, readAt: Date.now() };
      else {
        if (network[key]) next[key] = { ...network[key], saved: true };
        errors.push(["الكشف الدوري", "المبادرات"][i]);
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
    if (token) historyState.start();
    if (!token || !active()) {
      closeProof();
      return;
    }
    report = window.__opmExecutiveReport;
    if (!report) return;
    const supported = report.scope === "all" || model.areas.includes(report.scope);
    const on = supported && mode === "compare";
    if (panel.dataset.dailyReview !== (on ? "compare" : "overview"))
      panel.dataset.dailyReview = on ? "compare" : "overview";
    root.hidden = !on;
    updateBar(on);
    if (!on) {
      closeProof();
      return;
    }
    void fetchDaily();
    const baseFacts = window.__opmExecutive.facts();
    const facts = window.OPMYearReview?.adapt(baseFacts) || baseFacts,
      labInfo = facts.annual ? null : window.__opmGoogleAttendanceSource?.();
    historyState.rebuild(facts);
    historyState.checkpoint(facts);
    void historyState.sync();
    const town = window.__singleTown?.() ? window.__banhaQalyoubSubFilter : "";
    const from = report.from || "2026-01-01",
      to = report.to || (today() > "2026-12-31" ? "2026-12-31" : today());
    const ready = { ...report.ready, initiative: report.ready.initiative && report.ready.reference };
    if (facts.input.sources?.periodic?.byUser === false) ready.periodic = false;
    if (extract) {
      const needsSAP = !(facts.input.sources?.periodic?.byUser && report.ready.periodic);
      if (needsSAP !== !!team.sap) chooseData();
    }
    if (facts.annual) {
      ready.lab = !!facts.input.snapshot;
      ready.ours = !!facts.input.snapshot?.audit;
      ready.periodic = !!facts.input.sources?.periodic?.byUser;
    }
    const audit = facts.annual
      ? facts.input.snapshot?.audit
      : facts.input.snapshot?.audit || (labInfo?.loaded ? labInfo.auditRows : null);
    const key = [
      facts,
      team,
      historyState.revision,
      from,
      to,
      report.scope,
      town,
      audit,
      labInfo?.columns,
      ...Object.values(ready),
    ];
    if (!dataKey || key.some((v, i) => v !== dataKey[i])) {
      dataKey = key;
      if (to < "2026-01-01" || from > "2026-12-31" || from < "2026-01-01" || to > "2026-12-31" || from > to)
        current = null;
      else {
        const range = facts.lastLabRange;
        const lab = facts.annual
          ? facts.annualRows
          : range?.from === from && range.to === to
            ? range.rows
            : window.__opmLabExecutive?.compare(from, to);
        current = model.build({
          facts,
          team,
          ready,
          lab,
          audit,
          from,
          to,
          scope: report.scope,
          town,
          labFields: facts.annual ? undefined : labInfo?.columns,
          archive: historyState.map,
        });
        gapPage = 0;
        issueKind = "all";
        if (!current.people.some((p) => p.id === person)) person = "";
        if (!userMetric) {
          const list = current.comparison(current.ledger).slice(0, 6);
          const options = list.filter((r) => r.diff != null && (r.actual || r.logged));
          metric = (
            options.sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))[0] ||
            list.find((r) => r.actual || r.logged) ||
            list[0]
          ).key;
        }
        current.from = from;
        current.to = to;
        current.town = town;
        current.label =
          report.scope === "all"
            ? town
              ? "قويسنا و" + (town === "banha" ? "بنها" : "قليوب")
              : "قويسنا وبنها وقليوب"
            : report.scope === model.areas[1] && town
              ? town === "banha"
                ? "بنها"
                : "قليوب"
              : labels[report.scope];
        if (!current.dates.includes(day)) day = current.dates[0];
      }
    }
    const stale =
      facts.annualFailed ||
      facts.input.sources?.cached ||
      facts.input.sources?.error ||
      facts.input.snapshot?.info?.excel?.cached ||
      labInfo?.error;
    const nextPaint = [current, request, day, metric, stale, lastRead, person, layout];
    if (painted && nextPaint.every((v, i) => v === painted[i])) return;
    const staffOnly = current && painted && nextPaint.slice(0, 6).every((v, i) => v === painted[i]);
    closeProof();
    painted = nextPaint;
    const focus = root.contains(document.activeElement) ? document.activeElement?.dataset.focus : null;
    const scroll = root.querySelector(".dr-scroll")?.scrollLeft;
    const opened = root.querySelector(".rv-fold")?.open;
    const open = root.querySelector(".dr-audit[open]");
    if (staffOnly) {
      const staff = root.querySelector(".dr-persons");
      staff.outerHTML = table(current, current.summary.byDay);
    } else
      root.innerHTML = current
        ? content(current, stale)
        : '<p class="dr-alert">اختر فترة داخل ٢٠٢٦ لمراجعة المستهدف والتنفيذ.</p>';
    if (opened && root.querySelector(".rv-fold")) root.querySelector(".rv-fold").open = true;
    const chosen = root.querySelector(".rv-col.chosen"),
      plot = chosen?.parentNode;
    if (plot && plot.scrollWidth > plot.clientWidth)
      plot.scrollLeft =
        chosen.getBoundingClientRect().left -
        plot.getBoundingClientRect().left +
        chosen.clientWidth / 2 -
        plot.clientWidth / 2;
    if (open?.classList.contains("dr-audit") && root.querySelector(".dr-audit"))
      root.querySelector(".dr-audit").open = true;
    renderArchive();
    if (scroll && root.querySelector(".dr-scroll")) root.querySelector(".dr-scroll").scrollLeft = scroll;
    if (focus)
      Array.from(root.querySelectorAll("[data-focus]"))
        .find((b) => b.dataset.focus === focus)
        ?.focus({ preventScroll: true });
  }
  function updateBar(on) {
    bar.hidden = false;
    bar.dataset.view = on ? "compare" : "overview";
    for (const b of bar.querySelectorAll("[data-mode]"))
      b.setAttribute("aria-pressed", String(b.dataset.mode === bar.dataset.view));
    const actions = bar.querySelector(".dr-actions");
    actions.hidden = !on;
    actions.querySelector("[data-refresh]").disabled = !!request;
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
  function state({ diff, actual, logged }) {
    return diff == null
      ? ["na", "غير متاح"]
      : !actual && !logged
        ? ["na", "لا نشاط"]
        : diff === 0
          ? ["ok", "مطابق"]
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
      const count = rows.reduce((v, m) => v + Math.abs(m.diff), 0);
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
      "الموقع · سجل استبيانات الأورام",
      "تاريخ الاستبيان · حالة التنفيذ",
      "يُعدّ كل شخص أتمّ الاستبيان مرة في يوم التنفيذ داخل المنطقة. يُستبعد غير المنفّذ.",
    ],
    fit: [
      "MOH · تابة MOH",
      "موقف I وتاريخ التنفيذ J",
      "استلام FIT مرة واحدة للشخص في اليوم. يُبيّن تفصيل اليوم إن استُخدم تاريخ النتيجة.",
    ],
    psa: [
      "MOH · تابة MOH",
      "موقف O وتاريخ التنفيذ P",
      "سحب PSA مرة واحدة للشخص في اليوم. يُبيّن تفصيل اليوم إن استُخدم تاريخ النتيجة.",
    ],
    initiative: [
      "MOH · SAP_مبادرة_2026_AUTO",
      "A رقم العامل · B تاريخ الحجز Created On",
      "يُحسب حجز واحد لكل عامل في اليوم. تتحدد منطقة العامل من البيانات المرجعية.",
    ],
    periodic: [sapTab, "C · General-Per", "حجز دوري واحد للعامل في اليوم."],
    repeat: [sapTab, "C · Consul - Gen", "تردد واحد للعامل في اليوم."],
    combined: [
      sapTab,
      "C · General-Per + Consul - Gen",
      "عدد حجوزات الدوري مضافًا إليه التردد دون السمعيات.",
    ],
  };
  const registeredInfo = {
    survey: [
      "المبادرات",
      "F · عمل استبيان علي الوزارة",
      "مجموع الاستبيانات الجديدة، دون الاستبيانات السابقة أو إجمالي المراجعات.",
    ],
    initiative: ["المبادرات", "M · مبادرة الأمراض المزمنة", "مجموع حجوزات المبادرة المسجلة للتمريض."],
    fit: ["Excel_Sync", "H · استلام أنبوبة FIT", "عدد حالات الاستلام بقيمة «نعم» المنسوبة لأفراد التمريض."],
    psa: ["Excel_Sync", "I · موقف تحليل PSA", "عدد حالات «تم سحب العينة» المنسوبة لأفراد التمريض."],
    p1: ["الكشف الدوري", "G · P1", "مجموع تسجيلات P1."],
    p2: ["الكشف الدوري", "H · P2", "مجموع تسجيلات P2."],
    periodic: ["الكشف الدوري", "G + H · P1 + P2", "مجموع عمودَي الحجز دون التردد."],
    repeat: ["الكشف الدوري", "J · Consulation", "مجموع زيارات التردد المسجلة."],
    combined: ["الكشف الدوري", "G + H + J · P1 + P2 + التردد", "العمود L للمراجعة فقط، ولا يدخل في الجمع."],
  };
  const sapKind = (k) => ["periodic", "repeat", "combined"].includes(k);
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
          " ثناء تُحسب لرامي وعلا لهشام.";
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
      } else {
        for (const row of c.bookings?.values() || []) {
          if (!selected.has(row.date + "|" + row.region) || (k !== "combined" && row.protocol !== k))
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
    return `<details class="dr-audit-split"><summary>${actual ? (sapKind(k) ? "حسب مستخدم الحجز" : "حسب المنطقة") : "تسجيلات الأفراد"} · ${n(value)}</summary>
       ${[...totals]
         .sort((a, b) => b[1] - a[1])
         .map(([name, v]) => `<div class="dr-line"><bdi>${e(name)}</bdi><b>${n(v)}</b></div>`)
         .join("")}</details>`;
  }
  function showProof(el) {
    const c = current;
    if (!session() || !visible() || !c) return;
    closeProof();
    const { proof: k, side, when, area, id, part } = el.dataset;
    const period = when ? fmt(when) : c.from === c.to ? fmt(c.to) : fmt(c.from) + " – " + fmt(c.to);
    const group = (when ? c.summary.byDay.get(when) : c.ledger).filter((r) => !area || area === r.region);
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
    if (side === "balance") {
      [title, body] = targetExplanation(c, when, k, part);
    } else if (side === "summary") {
      const notes = {
        rate: "نسبة التطابق = عدد المقارنات المتساوية ÷ المقارنات المتاحة النشطة × ١٠٠. تُحسب لكل يوم ومنطقة ونشاط. تُستبعد القيم الناقصة وحالات الصفر على الجانبين وصف المجموع.",
        less: "مجموع الفروق الموجبة بين الفعلي والمسجّل لكل يوم ومنطقة ونشاط. لا تُخصم الزيادات من هذا الرقم.",
        more: "مجموع الزيادات عندما يزيد تسجيل التمريض على التنفيذ الفعلي، لكل يوم ومنطقة ونشاط على حدة.",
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
        const parts =
          !actual && ["periodic", "combined"].includes(k)
            ? ["p1", "p2", ...(k === "combined" ? ["repeat"] : [])]
            : actual && k === "combined"
              ? ["periodic", "repeat"]
              : [];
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
    const order = ["survey", "fit", "psa", "initiative", "periodic", "repeat", "combined"];
    return `<section class="dr-card dr-comp"><header><h3>${icon("chart")} مقارنة الأنشطة</h3><small>التحاليل هنا من تسجيلنا · المس الرقم للمصدر</small></header>
    <div class="dr-grid dr-tablehead"><span>النشاط</span><span class="dr-a">الفعلي<small>من الموقع</small></span><span class="dr-l">المسجّل<small>التمريض</small></span><span>الفرق</span></div>
    ${order
      .map((key) => {
        const m = rows.find((x) => x.key === key);
        const title = key === "combined" ? "مجموع الدوري والتردد" : m.title;
        const cell = (v, side, info) =>
          `<button type="button" class="dr-num ${side === "actual" ? "dr-a" : "dr-l"}" ${proofAttr(key, side)} aria-label="${title} · ${side === "actual" ? "الفعلي" : "المسجل"} ${n(v)} · عرض المصدر"><b>${n(v)}</b>${info.partial ? "<small>جزئي</small>" : ""}</button>`;
        return `<div class="dr-grid dr-item ${key === "combined" ? "dr-subtotal" : ""}" data-metric="${key}" data-chosen="${key === metric}">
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
      if (!["combined", "periodic"].includes(metric)) return "";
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
    periodic: "حجز دوري",
    repeat: "تردد",
    initiative: "حجز مبادرة",
    combined: "الدوري والتردد",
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
    </div><label>ترتيب حسب <select id="drSort" data-focus="order">${[...activityKeys, "combined"].map((k) => `<option value="${k}" ${metric === k ? "selected" : ""}>${activityLabels[k]}</option>`).join("")}</select></label></div>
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
  function content(c, stale) {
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
          if (m.key === "combined") continue;
          if (m.diff) issues.push({ r, m });
          obs.push(m);
        }
      }
      c.summary = { byDay, rows, issues, diffKeys, header: hero(c, obs) };
    }
    const { byDay, rows, issues, diffKeys, header } = c.summary;
    const notes = [];
    if (errors.length && !extract)
      notes.push(
        "تعذّر تحميل " +
          errors.join(" و") +
          (Object.values(team).some((t) => t.saved) ? " · نعرض آخر قراءة ناجحة." : "."),
      );
    c.stale = stale;

    const outside = rows.slice(0, 6).filter((r) => r.outside);
    const allIssues = c.warnings.length + outside.length;
    return `${board(c)}${supplement(c)}
    ${notes.length ? `<div class="dr-alert" role="status">${notes.map((msg) => `<div>${e(msg)}</div>`).join("")}</div>` : ""}
    <details class="rv-fold"><summary>تحليل الفترة وتفاصيل الأفراد · ${fmt(c.from)} – ${fmt(c.to)}</summary>${header}<div class="dr-main">${comparison(rows, diffKeys)}${detail(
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
    <p>نطاق الفريق هو تمريض قويسنا وبنها. ${Object.values(team).some((t) => t.homeOnly) ? "توزيع السجلات حسب مقر التمريض." : "تُحدد المنطقة حسب مكان أداء العمل في السجل."} تُنسب تسجيلات ثناء لرامي وعلا لهشام.</p>
    <p>يُقارن استلام FIT وسحب PSA في Excel_Sync بسجل المعمل في MOH. تطابق الأعداد لا يؤكد تطابق هويات الحالات.</p>
    ${c.legacyBookings ? "" : `<p>الدوري والتردد حسب مستخدم SAP. قويسنا <bdi>WAAHM63 / ARAHMA01</bdi>، بنها <bdi>AMABDE33</bdi>، قليوب <bdi>AHUSSI10</bdi>.</p>`}
    </div>
    </details>${table(c, byDay)}</details>`;
  }
  let exporting = false;
  async function exportData() {
    const c = current;
    if (exporting) return;
    if (!c || request) {
      window.uiToast?.("انتظر تحميل البيانات وحدد فترة داخل ٢٠٢٦.");
      return;
    }
    const sid = session(),
      selectedPerson = person;
    exporting = true;
    const action = $("ex143Export");
    action?.setAttribute("aria-busy", "true");
    try {
      await window.__ensureExportLibraries?.();
      if (!sid || session() !== sid || c !== current) return;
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
            state(m)[1],
            m.shared,
            m.outside,
          ]);
      add("المقارنة اليومية", summary);
      const staff = [["التاريخ", "المنطقة", "الاسم", "نوع العمل", ...cols]];
      let index = 0;
      for (const date of c.dates) {
        if (++index % 24 === 0) {
          await new Promise((res) => setTimeout(res, 0));
          if (sid !== session() || current !== c) return;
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
      if (sid !== session() || current !== c) return;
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
          "صف الأفراد دون تكرار، والتفاصيل حسب نوع الفحص. فرق اليوم = تسجيل المعمل ناقص تسجيل التمريض. مقارنة الفترة القديمة تقارن تسجيلنا بالتمريض.",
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
        ["الدوري والتردد", "صف تجميعي لا يُجمع مع البنود المفصلة."],
        ...c.warnings.map((w) => [w.date, labels[w.region] || "غير محدد", w.text]),
      ]);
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
      if (!b || !session()) return;
      const data = b.dataset;
      if (data.category || data.labkind || data.trend || "more" in data) {
        if (data.category) category = data.category;
        if (data.labkind) labKind = data.labkind;
        if (data.trend) trend = data.trend;
        expanded = "more" in data ? !expanded : false;
        const prev = root.querySelector(".rv-board");
        if (prev && current) {
          prev.outerHTML = board(current);
          renderArchive();
          const chosen = root.querySelector(".rv-col.chosen"),
            plot = chosen?.parentNode;
          if (plot && plot.scrollWidth > plot.clientWidth)
            plot.scrollLeft =
              chosen.getBoundingClientRect().left -
              plot.getBoundingClientRect().left +
              chosen.clientWidth / 2 -
              plot.clientWidth / 2;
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
      if ("nurse" in data) person = person === data.nurse ? "" : data.nurse;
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
        window.renderDailyRegionalData?.();
      }
      if (data.metric) {
        metric = data.metric;
        userMetric = true;
      }
      if (data.day && current && !current.dates.includes(data.day) && b.closest(".tg-days")) {
        const from = $("dailyOpDateFrom"),
          to = $("dailyOpDateTo");
        day = from.value = to.value = data.day;
        to.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      }
      if (data.day) day = data.day;
      if ("refresh" in data) {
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
    if (ev.target.id === "tgDay") day = ev.target.value;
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
  let sampleTimer = 0;
  function scheduleCapture() {
    if (!session() || document.hidden || sampleTimer) return;
    sampleTimer = setTimeout(() => {
      sampleTimer = 0;
      if (!session() || document.hidden || !window.__opmExecutive?.facts) return;
      historyState.start();
      if (window.OPMYearReview) return;
      historyState.checkpoint({
        input: {
          master: window.__ALL_DATA_MASTER,
          reference: window.__REFERENCE_WORKFORCE__,
          referenceReady: window.__REFERENCE_WORKFORCE_READY__,
          sources: window.__CHECKUP_EXECUTION_STATE__,
          snapshot: window.__opmLabExecutive?.snapshot?.(),
        },
      });
      void historyState.sync();
    }, 2400);
  }
  for (const name of [
    "visibilitychange",
    "opmLabSnapshotUpdated",
    "checkupSourcesUpdated",
    "dashboardTabChanged",
    "attendanceUpdated",
    "dataUpdated",
  ])
    document.addEventListener(name, scheduleCapture);
  setInterval(scheduleCapture, 90000);
  scheduleCapture();
  window.addEventListener("online", () => {
    lastRead = 0;
    queue();
  });
  setInterval(() => {
    if (!document.hidden && active() && visible()) queue();
  }, 60000);
  queue();
})();
