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
  root.setAttribute("aria-label", "مقارنة التنفيذ بالتسجيل");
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
  const description = {
    survey: "عدد الاستبيانات الجديدة فقط، دون مراجعة الاستبيانات السابقة.",
    fit: "من Excel_Sync. تُحسب العينة المستلمة فقط، ويُستبعد تسليم الأنبوبة.",
    psa: "من Excel_Sync. يُحسب تأكيد سحب العينة فقط.",
    periodic: "يُحدد مستخدم الحجز في SAP المنطقة، ويُسجل النشاط باسم مسؤول التمريض.",
    repeat: "يُحدد مستخدم الحجز في SAP المنطقة، ويُقرأ التردد من سجل المسؤول.",
    initiative: "مقابل مبادرة الأمراض المزمنة، دون إجمالي مراجعات الاستبيانات.",
    combined: "مجموع حجز الدوري والتردد. لا يُضاف مرة أخرى إلى عدد البنود.",
  };
  const paths = {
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
  let token = "",
    request = null,
    lastRead = 0,
    team = {},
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
  let latestCache;
  window.__opmDailyLastDay = (scope, facts) => {
    if (mode !== "compare" || !session() || !(scope === "all" || model.areas.includes(scope))) return "";
    const key = [facts, team, scope, window.__singleTown?.() ? window.__banhaQalyoubSubFilter : "", today()];
    if (!latestCache || key.some((x, i) => x !== latestCache.key[i]))
      latestCache = { key, value: model.latest(...key) };
    return latestCache.value;
  };
  function reset() {
    report = latestCache = null;
    request?.abort();
    request = null;
    lastRead = 0;
    team = {};
    errors = [];
    day = person = "";
    layout = "cards";
    gapPage = 0;
    metric = "survey";
    mode = "compare";
    dataKey = current = painted = null;
    root.replaceChildren();
    root.hidden = true;
    panel.removeAttribute("data-daily-review");
  }
  async function fetchDaily(refresh = false) {
    if (!token || request || !active() || !visible() || (!refresh && Date.now() - lastRead < 300000)) return;
    const ctrl = (request = new AbortController()),
      sid = token;
    const tasks = ["periodic", "initiative"];
    errors = [];
    queue();
    if (refresh) {
      Promise.resolve()
        .then(() => window.loadCheckupSourceSheets?.(true))
        .catch(() => {});
      Promise.resolve()
        .then(() => window.__opmRefreshGoogleAttendanceSoft?.())
        .catch(() => {});
    }
    const features = await Promise.resolve(window.__opmTransport52?.init?.()).catch(() => []);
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
    const roster = legacy ? read({ op: "teamRoster" }) : null;
    async function prior(source) {
      const [gid, tq] =
        source === "periodic"
          ? ["1221154039", "select B,E,F,G,H,I,J,K,L"]
          : ["1143929980", "select B,E,F,H,M"];
      const [list, sheet] = await Promise.all([
        roster,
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
        const reply = legacy ? await prior(source) : await read({ op: "teamDailyV1", source });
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
    request = null;
    team = {};
    result.forEach((item, i) => {
      if (item.status === "fulfilled") team[tasks[i]] = item.value;
      else errors.push(["الكشف الدوري", "المبادرات"][i]);
    });
    lastRead = Date.now();
    if (window.__dailyRegionalFollowLatest) window.renderDailyRegionalData?.();
    queue();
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
    if (!token || !active()) return;
    report = window.__opmExecutiveReport;
    if (!report) return;
    root.hidden = false;
    const supported = report.scope === "all" || model.areas.includes(report.scope);
    panel.dataset.dailyReview = supported ? mode : "overview";
    if (!supported || mode === "overview") {
      const top = toolbar(false, supported);
      if (root.dataset.section !== String(supported)) root.innerHTML = top;
      root.dataset.section = String(supported);
      painted = null;
      return;
    }
    delete root.dataset.section;
    void fetchDaily();
    const facts = window.__opmExecutive.facts(),
      labInfo = window.__opmGoogleAttendanceSource?.();
    const town = window.__singleTown?.() ? window.__banhaQalyoubSubFilter : "";
    const from = report.from || "2026-01-01",
      to = report.to || (today() > "2026-12-31" ? "2026-12-31" : today());
    const ready = { ...report.ready, initiative: report.ready.initiative && report.ready.reference };
    if (facts.input.sources?.periodic?.byUser === false) ready.periodic = false;
    const audit = facts.input.snapshot?.audit || (labInfo?.loaded ? labInfo.auditRows : null);
    const key = [facts, team, from, to, report.scope, town, audit, labInfo?.columns, ...Object.values(ready)];
    if (!dataKey || key.some((v, i) => v !== dataKey[i])) {
      dataKey = key;
      if (to < "2026-01-01" || from > "2026-12-31" || from < "2026-01-01" || to > "2026-12-31" || from > to)
        current = null;
      else {
        const range = facts.lastLabRange;
        const lab =
          range?.from === from && range.to === to ? range.rows : window.__opmLabExecutive?.compare(from, to);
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
          labFields: labInfo?.columns,
        });
        gapPage = 0;
        if (!current.people.some((p) => p.id === person)) person = "";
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
      facts.input.sources?.cached ||
      facts.input.sources?.error ||
      facts.input.snapshot?.info?.excel?.cached ||
      labInfo?.error;
    const nextPaint = [current, request, day, metric, stale, lastRead, person, layout];
    if (painted && nextPaint.every((v, i) => v === painted[i])) return;
    const staffOnly = current && painted && nextPaint.slice(0, 6).every((v, i) => v === painted[i]);
    painted = nextPaint;
    const focus = root.contains(document.activeElement) ? document.activeElement?.dataset.focus : null;
    const scroll = root.querySelector(".dr-scroll")?.scrollLeft;
    const open = root.querySelector("details[open]");
    if (staffOnly) {
      const staff = root.querySelector(".dr-persons");
      staff.outerHTML = table(current, current.summary.byDay);
    } else
      root.innerHTML =
        toolbar(true, true) +
        (current
          ? content(current, stale)
          : '<p class="dr-alert">اختر فترة داخل ٢٠٢٦ لمقارنة تسجيلات الفريق.</p>');
    if (open && root.querySelector("details")) root.querySelector("details").open = true;
    if (scroll && root.querySelector(".dr-scroll")) root.querySelector(".dr-scroll").scrollLeft = scroll;
    if (focus)
      Array.from(root.querySelectorAll("[data-focus]"))
        .find((b) => b.dataset.focus === focus)
        ?.focus({ preventScroll: true });
  }
  function toolbar(on, supported) {
    const time = lastRead
      ? new Date(lastRead).toLocaleTimeString("ar-EG", {
          timeZone: "Africa/Cairo",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";
    return `<div class="dr-tools"><div class="dr-tabs" role="group" aria-label="طريقة العرض">
    <button type="button" data-mode="compare" data-focus="compare" aria-pressed="${on}">${icon("chart")}مقارنة التمريض</button>
    <button type="button" data-mode="overview" data-focus="overview" aria-pressed="${!on}">${icon("list")}مؤشرات المناطق</button></div>
    ${
      on
        ? `<div class="dr-refresh"><span role="status">${request ? "جارٍ تحديث التسجيلات…" : errors.length ? "بيانات غير مكتملة" : time ? "تحديث الفريق · " + time : ""}</span>
    <button data-jump type="button">${icon("team")}شغل الأفراد</button><button data-focus="refresh" data-refresh type="button" ${request ? "disabled" : ""}>${icon("refresh")}تحديث</button></div>`
        : ""
    }
    ${supported ? "" : "<small>المقارنة متاحة لتمريض قويسنا وبنها وقليوب.</small>"}</div>`;
  }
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
    const [k, label] = state(m);
    return `<span class="dr-pill dr-${k}">${k !== "na" ? icon(k) : ""}${label}</span>`;
  }
  function hero(c, observations) {
    const counts = { ok: 0, less: 0, more: 0, na: 0 };
    for (const row of observations) counts[state(row)[0]]++;
    const all = counts.ok + counts.less + counts.more;
    const rate = all ? Math.round((counts.ok / all) * 100) : null;
    const title = c.from === c.to ? fmt(c.from) : fmt(c.from) + " – " + fmt(c.to);
    return `<header class="dr-hero">
    <div class="dr-intro"><span>${icon("mark")} الموقف التنفيذي للمناطق</span><h2>التنفيذ الفعلي وتسجيل التمريض</h2>
    <div>${e(c.label)} <span>·</span> <bdi dir="ltr">${title}</bdi></div></div>
    <div class="dr-rate"><div class="dr-ring" style="--arc:${rate || 0}%"><b>${rate == null ? "—" : rate + "%"}</b></div>
    <div><strong>تطابق الأعداد</strong><small>${all ? `${n(counts.ok)} من ${n(all)} مقارنة نشطة` : "لا توجد مقارنة نشطة"}</small></div></div>
    ${[
      ["less", "نقص تسجيل"],
      ["more", "زيادة تسجيل"],
    ]
      .map(
        ([key, label]) =>
          `<div class="dr-stat dr-stat-${key}"><span>${icon(key)}${label}</span><b>${all ? n(counts[key]) : "—"}</b><small>مقارنة</small></div>`,
      )
      .join("")}
    </header>`;
  }
  const legend = `<span class="dr-key"><span>الفعلي</span><span>تسجيل الفريق</span></span>`;
  function bars(a, b, max) {
    const bar = (v) => `<i><b style="width:${v == null ? 0 : (v / Math.max(max, 1)) * 100}%"></b></i>`;
    return `<span class="dr-pair" aria-hidden="true">${bar(a)}${bar(b)}</span>`;
  }
  function comparison(rows, issues) {
    const max = Math.max(1, ...rows.flatMap((r) => [r.actual, r.logged]));
    return `<section class="dr-card dr-comp"><header><h3>${icon("chart")} مقارنة الأعمال</h3>${legend}</header>
    <div class="dr-grid dr-tablehead"><span>النشاط</span><span></span><span>الفعلي</span><span>المسجل</span><span>الفرق</span></div>
    ${rows
      .map(
        (
          m,
        ) => `<button type="button" class="dr-grid dr-item ${m.key === "combined" ? "dr-subtotal" : ""}" data-metric="${m.key}" data-focus="${m.key}" aria-pressed="${m.key === metric}" title="${e(m.hint)}">
      <strong class="dr-activity">${m.title}</strong>${bars(m.actual, m.logged, max)}<b>${n(m.actual)}</b><b>${n(m.logged)}</b>${m.diff === 0 && issues.has(m.key) ? '<span class="dr-pill dr-more" title="الإجمالي متساوٍ مع فروق بين الأيام أو المناطق">فروق تفصيلية</span>' : badge(m)}
    </button>`,
      )
      .join("")}
    <div class="dr-foot">اختر نشاطًا لعرض تفاصيله. يُحسب التطابق لكل نشاط ومنطقة ويوم، دون صف الإجمالي أو البنود غير النشطة.</div>
    </section>`;
  }
  function areaName(c, region) {
    return region === model.areas[1] && c.town ? (c.town === "banha" ? "بنها" : "قليوب") : labels[region];
  }
  function detail(c, selected, byDay) {
    const rows = byDay.get(day);
    const values = rows.map((r) => ({
      ...c.comparison([r]).find((m) => m.key === metric),
      region: r.region,
    }));
    const days = c.dates,
      idx = days.indexOf(day);
    const view = days
      .slice(
        Math.max(0, Math.min(idx - 3, days.length - 7)),
        Math.max(0, Math.min(idx - 3, days.length - 7)) + 7,
      )
      .reverse();
    const daily = view.map((date) => ({
      ...c.comparison(byDay.get(date)).find((m) => m.key === metric),
      date,
    }));
    const max = Math.max(1, ...daily.flatMap((r) => [r.actual, r.logged]));
    const maxRegion = Math.max(1, ...values.flatMap((r) => [r.actual, r.logged]));
    const title = (region) => areaName(c, region);
    return `<section class="dr-card dr-detail">
    <header><h3>${icon("mark")}${selected.title}</h3><span class="dr-date">${fmt(day)}</span></header>
    <div class="dr-guide">${selected.hint}</div>
    ${
      days.length > 1
        ? `<div class="dr-plot" dir="ltr" aria-label="مقارنة الأيام">${daily
            .map(
              (
                m,
              ) => `<button type="button" data-day="${m.date}" data-focus="graph${m.date}" aria-pressed="${m.date === day}" title="الفعلي ${n(m.actual)} · المسجل ${n(m.logged)}">
    <span>${[m.actual, m.logged].map((v) => `<i style="height:${((v || 0) * 100) / max}%"><b>${n(v)}</b></i>`).join("")}</span><small>${short(m.date)}</small></button>`,
            )
            .join("")}</div>`
        : ""
    }
    <div class="dr-distribution">${values
      .map(
        (m) => `<div class="dr-area"><div><strong>${title(m.region)}</strong>${badge(m)}</div>
      <div class="dr-track"><span>الفعلي</span><i><b style="width:${((m.actual || 0) * 100) / maxRegion}%"></b></i><b>${n(m.actual)}</b></div>
      <div class="dr-track dr-logged"><span>المسجل</span><i><b style="width:${((m.logged || 0) * 100) / maxRegion}%"></b></i><b>${n(m.logged)}</b></div>
      ${
        ["periodic", "combined"].includes(metric)
          ? `<small class="dr-composition">تفاصيل المسجل · <bdi>P1 &nbsp;${n(
              c.total(
                rows.filter((r) => r.region === m.region),
                "p1",
                "counts",
              ),
            )}</bdi> · <bdi>P2 &nbsp;${n(
              c.total(
                rows.filter((r) => r.region === m.region),
                "p2",
                "counts",
              ),
            )}</bdi>${
              metric === "combined"
                ? " · التردد " +
                  n(
                    c.total(
                      rows.filter((r) => r.region === m.region),
                      "repeat",
                      "counts",
                    ),
                  )
                : ""
            }</small>`
          : ""
      }
      ${m.outside || m.shared ? `<small>مشترك ${n(m.shared)} · خارج الفريق أو غير منسوب ${n(m.outside)}</small>` : ""}</div>`,
      )
      .join("")}</div>
    <div class="dr-foot">${description[metric]}</div></section>`;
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
    const teamRows = byDay.get(day);
    const amounts = Object.fromEntries(activityKeys.map((key) => [key, c.total(teamRows, key, "counts")]));
    const active = people.filter((r) => r.active);
    const quiet = people.filter((r) => !r.active);
    const order = activityKeys.includes(metric)
      ? [metric, ...activityKeys.filter((k) => k !== metric)]
      : activityKeys;
    const totals = activityKeys
      .map((k) => {
        const shared = c.total(teamRows, k, "shared");
        return `<button type="button" data-metric="${k}" data-focus="total-${k}" aria-pressed="${metric === k}"><span>${activityLabels[k]}</span><strong>${n(amounts[k])}</strong>${shared ? `<small>منه مشترك ${n(shared)}</small>` : ""}</button>`;
      })
      .join("");
    const select = (r) =>
      `<button class="dr-profile" type="button" data-focus="nurse-${e(r.person.id)}" data-nurse="${e(r.person.id)}" aria-pressed="${!!person}"><span class="dr-avatar">${e(r.person.name.trim().slice(0, 1))}</span><span><strong>${e(r.person.name)}</strong><small>${areaName(c, r.region)}${r.external ? " · مشاركة خارجية" : ""}</small></span>${icon(person ? "team" : "back")}</button>`;
    function card(r) {
      const lines = order.flatMap((k) => {
        const v = r.values[k];
        if (!v || !(v[0] || v[1])) return [];
        const part = (q) => r.values[q]?.[0] ?? null;
        const share = (q) => r.values[q]?.[1] ?? null;
        const percent = amounts[k] ? (v[0] * 100) / amounts[k] : 0;
        return [
          `<div class="dr-contribution ${k === metric ? "selected" : ""}">
        <div><span>${activityLabels[k]}</span>${v[1] ? `<small class="dr-joint">مشترك ${n(v[1])}</small>` : ""}<strong>${n(v[0])}</strong></div>
        <div class="dr-share"><i style="width:${percent}%"></i></div>
        ${k === "periodic" ? `<small class="dr-split"><bdi>P1 · ${n(part("p1"))}</bdi> <bdi>P2 · ${n(part("p2"))}</bdi>${v[1] ? ` مشترك <bdi>P1 · ${n(share("p1"))}</bdi> <bdi>P2 · ${n(share("p2"))}</bdi>` : ""}</small>` : ""}</div>`,
        ];
      });
      return `<article class="dr-member ${r.region === model.areas[0] ? "dr-q" : "dr-b"}">${select(r)}<div class="dr-lines">${lines.join("") || "<small>لا توجد أعداد قابلة للعرض</small>"}</div></article>`;
    }
    const cards = active
      .sort((a, b) => (b.values[metric]?.[0] || 0) - (a.values[metric]?.[0] || 0))
      .map(card);
    return `<div class="dr-person-board">
       <div class="dr-day-totals" aria-label="إجمالي تسجيلات التمريض في اليوم">${totals}</div>
       <div class="dr-caption"><span>إجمالي الفريق يوم <bdi>${fmt(day)}</bdi></span><span>الشريط يوضح حصة الفرد من تسجيلات النشاط في اليوم</span></div>
       ${person ? profile(c) : ""}
       ${cards.length ? `<div class="dr-members">${cards.join("")}</div>` : ""}
       ${!people.length ? `<p class="dr-quiet">${request ? "جارٍ تحميل التمريض…" : person ? "لا يوجد سجل في النطاق المحدد" : "قائمة التمريض غير متاحة"}</p>` : ""}
       ${quiet.length ? `<div class="dr-quiet"><span>بدون نشاط في السجلات المتاحة</span>${quiet.map((r) => `<button type="button" data-nurse="${e(r.person.id)}">${e(r.person.name)}</button>`).join("")}</div>` : ""}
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
                `<button type="button" data-day="${s.d}" aria-pressed="${day === s.d}" title="فردي ${n(s.count)} · مشترك ${n(s.joint)}"><b>${n(s.count)}</b><i style="height:${((s.count || 0) * 36) / peak}px"></i><small>${short(s.d)}</small></button>`,
            )
            .join("")}</div>`
        : ""
    }</section>`;
  }
  function paintIssues() {
    const audit = root.querySelector(".dr-audit");
    if (!audit?.open || !current) return;
    const { issues } = current.summary;
    const size = 24,
      pages = Math.ceil(issues.length / size);
    gapPage = Math.max(0, Math.min(gapPage, pages - 1));
    const box = audit.querySelector(".dr-gaps");
    box.innerHTML = issues
      .slice(gapPage * size, gapPage * size + size)
      .map(
        ({ r, m }) =>
          `<button type="button" data-day="${r.date}" data-metric="${m.key}"><bdi>${fmt(r.date)}</bdi><span>${areaName(current, r.region)}</span><strong>${m.title}</strong><span>الفعلي ${n(m.actual)} · المسجل ${n(m.logged)}</span>${badge(m)}</button>`,
      )
      .join("");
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
      return `<tr><th>${title}</th>${fields.map((k, i) => `<td data-title="${cols[i]}">${n(c.total(byDay.get(day), k, type))}</td>`).join("")}</tr>`;
    }
    return `<section class="dr-card dr-persons">
    <header><h3>${icon("team")} أعمال التمريض اليومية <span class="dr-count">${n(new Set(rows.filter((p) => p.active).map((p) => p.person.id)).size)} نشط</span></h3>
      <div class="dr-controls"><div class="dr-days">
      <button data-focus="older" data-day="${c.dates[idx + 1] || ""}" type="button" aria-label="اليوم الأقدم" ${idx + 1 >= c.dates.length ? "disabled" : ""}>${icon("forward")}</button>
      <select aria-label="يوم التفاصيل" data-focus="day" id="drDay">${c.dates.map((d) => `<option value="${d}" ${d === day ? "selected" : ""}>${fmt(d)}</option>`).join("")}</select>
      <button data-focus="later" data-day="${c.dates[idx - 1] || ""}" type="button" aria-label="اليوم الأحدث" ${idx === 0 ? "disabled" : ""}>${icon("back")}</button></div>
      <select id="drPerson" data-focus="person" aria-label="فرد التمريض"><option value="">كل التمريض</option>
      ${c.people.map((p) => `<option value="${e(p.id)}" ${p.id === person ? "selected" : ""}>${e(p.name)}</option>`).join("")}</select></div></header>
    <div class="dr-layout"><div class="dr-tabs" role="group" aria-label="عرض شغل الأفراد">
      <button data-layout="cards" data-focus="cards" type="button" aria-pressed="${layout === "cards"}">${icon("team")}بطاقات</button>
      <button data-layout="table" data-focus="table" type="button" aria-pressed="${layout === "table"}">${icon("list")}جدول تفصيلي</button>
    </div><span>مرتّب حسب العمل الفردي · ${activityLabels[metric]}</span></div>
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
        return `<td data-title="${cols[i]}" class="${k === metric ? "dr-highlight" : ""}">${v ? `<span class="dr-value ${v[0] ? "" : "dr-zero"}" style="--fraction:${(v[0] * 100) / max[k]}%">${n(v[0])}</span>${v[1] ? `<small class="dr-joint">مشترك ${n(v[1])}</small>` : ""}` : "—"}</td>`;
      })
      .join("")}</tr>`,
        )
        .join("") ||
      `<tr><td colspan="10">${request ? "جارٍ تحميل قائمة التمريض…" : person ? "لا يوجد سجل لهذا الفرد في النطاق المحدد" : "تعذّر تحميل قائمة التمريض"}</td></tr>`
    }</tbody>
    ${rows.length && !person ? `<tfoot>${joint ? totalRow("المشترك ضمن الإجمالي", "shared") : ""}${totalRow("إجمالي الفريق", "counts")}</tfoot>` : ""}</table></div>`
    }
    <div class="dr-foot">الأرقام الفردية تخص العمل المنفرد. يظهر المشترك عند كل مشارك ويُحتسب مرة واحدة في إجمالي الفريق. يعرض اختيار الفرد تفاصيله فقط، وتظل المقارنة للمنطقة كاملة.</div>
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
    if (Object.values(team).some((t) => t.through))
      notes.push(
        "بوابة Google الحالية تعرض سجلات الطب المهني حتى 30 نوفمبر فقط. التوزيع حسب مقر التمريض، ولا يتوفر فصل بنها وقليوب أو مكان التنفيذ حتى تحديث البوابة.",
      );
    if (report.input?.sources?.periodic?.byUser === false)
      notes.push("المقارنة حسب مستخدم الحجز غير متاحة حتى تحديث بوابة Google.");
    if (Object.values(team).some((t) => t.through && t.through < c.to))
      notes.push("السجلات غير المتاحة في ديسمبر مستبعدة من حساب نسبة التطابق.");
    if (errors.length)
      notes.push(
        "تعذّر تحميل " +
          errors.join(" و") +
          " من الطب المهني. تحقّق من نشر إصدار البوابة الجديد ثم أعد التحديث.",
      );
    if (stale) notes.push("توجد بيانات محفوظة لم يكتمل تحديثها.");
    if (!request && rows.some((r) => r.diff == null))
      notes.push("علامة — تعني أن المصدر أو أحد أعمدته غير متاح.");
    if (c.unknown && report.scope === "all")
      notes.push("حجوزات خارج تقسيمة المستخدمين أو متعارضة لم تدخل المقارنة · " + n(c.unknown));
    const outside = rows.slice(0, 6).filter((r) => r.outside);
    const allIssues = c.warnings.length + outside.length;
    return `${header}
    ${notes.length ? `<div class="dr-alert" role="status">${notes.map((msg) => `<div>${e(msg)}</div>`).join("")}</div>` : ""}
    <div class="dr-main">${comparison(rows, diffKeys)}${detail(
      c,
      rows.find((r) => r.key === metric),
      byDay,
    )}</div>
    <details class="dr-card dr-audit"><summary>تفاصيل الفروق ومراجعة المصادر <span>${issues.length ? n(issues.length) + " فرق" : ""}${allIssues ? " · " + n(allIssues) + " ملاحظة" : ""}</span></summary>
    <div class="dr-notes">
    ${c.warnings.map((w) => `<p>${fmt(w.date)} · ${labels[w.region] || "غير محدد"} · ${e(w.text)}</p>`).join("")}
    ${outside.map((m) => `<p>${m.title} · ${n(m.outside)} خارج قائمة التمريض أو بدون اسم مطابق خلال الفترة.</p>`).join("")}
    <p>نطاق الفريق هو تمريض قويسنا وبنها. ${Object.values(team).some((t) => t.through) ? "التوزيع المؤقت حسب مقر التمريض." : "تُحدد المنطقة حسب مكان أداء العمل في السجل."} تُنسب تسجيلات ثناء لرامي وعلا لهشام.</p>
    <p>يُقارن استلام FIT وسحب PSA بتسجيلنا من نفس تابة Excel_Sync. الفروق هنا تخص نسبة العينة للفريق وقواعد العد.</p>
    <p>الدوري والتردد حسب مستخدم SAP. قويسنا <bdi>WAAHM63 / ARAHMA01</bdi>، بنها <bdi>AMABDE33</bdi>، قليوب <bdi>AHUSSI10</bdi>.</p>
    </div>
    <div class="dr-gaps"></div><div class="dr-paging"></div>
    </details>${table(c, byDay)}`;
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
      add("ملاحظات", [
        ["الفترة", c.from, c.to],
        ["النطاق", c.label],
        [
          "توزيع سجلات الطب المهني",
          Object.values(team).some((t) => t.through)
            ? "مقر التمريض حتى 30 نوفمبر، بوابة قديمة"
            : "منطقة التنفيذ",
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
  root.addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b || !session()) return;
    const data = b.dataset;
    if ("jump" in data) {
      root.querySelector(".dr-persons")?.scrollIntoView({ block: "start" });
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
      mode = data.mode;
      window.renderDailyRegionalData?.();
    }
    if (data.metric) metric = data.metric;
    if (data.day) day = data.day;
    if ("refresh" in data) void fetchDaily(true);
    sync();
    if ("nurse" in data) root.querySelector(".dr-persons")?.scrollIntoView({ block: "start" });
    if (data.metric && data.day) root.querySelector(".dr-detail")?.scrollIntoView({ block: "nearest" });
  });
  root.addEventListener("change", (ev) => {
    if (ev.target.id === "drDay") day = ev.target.value;
    if (ev.target.id === "drPerson") person = ev.target.value;
    sync();
  });
  for (const name of [
    "opmExecutiveReportRendered",
    "dashboardTabChanged",
    "dashboardRegionChanged",
    "checkupSourcesUpdated",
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
  window.addEventListener("online", () => {
    lastRead = 0;
    queue();
  });
  setInterval(() => {
    if (!document.hidden && active() && visible()) queue();
  }, 60000);
  queue();
})();
