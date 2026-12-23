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
    <button data-mode="compare" type="button" aria-controls="opmDailyReview">${icon("team")} مقارنة التمريض</button>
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
    bar.hidden = true;
    bar.querySelector("small").textContent = "";
    issueKind = "all";
    userMetric = false;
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
    const supported = report.scope === "all" || model.areas.includes(report.scope);
    const on = supported && mode === "compare";
    if (panel.dataset.dailyReview !== (on ? "compare" : "overview"))
      panel.dataset.dailyReview = on ? "compare" : "overview";
    root.hidden = !on;
    updateBar(on);
    if (!on) return;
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
      root.innerHTML = current
        ? content(current, stale)
        : '<p class="dr-alert">اختر فترة داخل ٢٠٢٦ لمقارنة تسجيلات الفريق.</p>';
    if (open && root.querySelector("details")) root.querySelector("details").open = true;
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
    const [k, label] = state(m);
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
      return `<button type="button" class="dr-kpi dr-kpi-${kind}" data-issues="${kind}" ${rows.length ? "" : "disabled"}>
        <span class="dr-kpi-title"><i>${icon(kind)}</i>${title}${rows.length ? icon("back") : ""}</span>
        <span class="dr-kpi-fig"><b>${active.length ? n(count) : "—"}</b><small>${rows.length ? `${rows.length === 1 ? "في مقارنة واحدة" : "في " + n(rows.length) + " مقارنة"}` : ""}</small></span>
        <span class="dr-kpi-foot">${peak ? `الأعلى · ${activityLabels[peak[0]]} <b>${n(peak[1])}</b>` : active.length ? "لا توجد فروق في هذا الاتجاه" : "لا توجد مقارنات نشطة"}</span>
      </button>`;
    }
    return `<header class="dr-hero" aria-label="ملخص المقارنة للفترة">
      <section class="dr-score">
      <div class="dr-ring" style="--arc:${rate || 0}%"><b>${rate === null ? "—" : rate + "%"}</b></div>
      <div><strong>${covered === 1 ? "تطابق " + activityLabels[active[0].key] : "تطابق التسجيل"}</strong><span>${active.length ? `${n(exact)} من ${n(active.length)} مقارنة · ${metricCount}` : "لا توجد مقارنات نشطة"}</span>
      <small>${e(c.label)} · <bdi dir="ltr">${period}</bdi></small></div></section>
      ${side("less", "نقص في التسجيل", 1)}${side("more", "زيادة في التسجيل", -1)}
    </header>`;
  }
  const legend = `<span class="dr-key"><span>الفعلي</span><span>المسجّل</span></span>`;
  function comparison(rows, issues) {
    const order = ["survey", "fit", "psa", "initiative", "periodic", "repeat", "combined"];
    return `<section class="dr-card dr-comp"><header><h3>${icon("chart")} مقارنة الأنشطة</h3><small>إجمالي الفترة</small></header>
    <div class="dr-grid dr-tablehead"><span>النشاط</span><span>الفعلي</span><span>المسجّل</span><span>الفرق</span></div>
    ${order
      .map((key) => {
        const m = rows.find((x) => x.key === key);
        const title = key === "combined" ? "مجموع الدوري والتردد" : m.title;
        return `<button type="button" class="dr-grid dr-item ${key === "combined" ? "dr-subtotal" : ""}" data-metric="${key}" data-focus="${key}" aria-pressed="${key === metric}" title="${e(m.hint)}">
        <strong class="dr-activity"><i>${icon(key)}</i>${title}</strong><b>${n(m.actual)}</b><b>${n(m.logged)}</b>
        ${m.diff === 0 && issues.has(key) ? '<span class="dr-pill dr-more">فروق تفصيلية</span>' : badge(m)}
        </button>`;
      })
      .join("")}
    <div class="dr-foot">${rows.some((r) => r.diff == null) ? "— تعني أن العدد غير متاح. " : ""}اختر نشاطًا لمراجعة الأيام والمناطق.</div></section>`;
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
    <span>${[m.actual, m.logged].map((v) => `<i style="height:${(100 * (v || 0)) / peak}%"><b>${n(v)}</b></i>`).join("")}</span><small>${short(m.date)}</small></button>`,
      )
      .join("")}</div>`
        : "";
    const composition = () => {
      if (!["combined", "periodic"].includes(metric)) return "";
      return `<div class="dr-breakout">المسجّل <bdi>P1 · ${n(c.total(group, "p1", "counts"))}</bdi> <bdi>P2 · ${n(c.total(group, "p2", "counts"))}</bdi> ${metric === "combined" ? "تردد · " + n(c.total(group, "repeat", "counts")) : ""}</div>`;
    };
    const total = c.comparison(group).find((m) => m.key === metric);
    const sum = `<div class="dr-focusday"><bdi>${fmt(day)}</bdi><span>فعلي <strong>${n(total.actual)}</strong></span><span>مسجّل <strong>${n(total.logged)}</strong></span>${badge(total)}</div>`;
    const track = (v, title, logged) =>
      `<div class="dr-track ${logged ? "dr-logged" : ""}"><span>${title}</span><i><b style="width:${(100 * (v || 0)) / areaMax}%"></b></i><b>${n(v)}</b></div>`;
    const areaRows = values
      .map(
        (m) => `<div class="dr-area">
      <div><strong>${areaName(c, m.region)}</strong>${badge(m)}</div>
      ${track(m.actual, "الفعلي", false)}${track(m.logged, "المسجّل", true)}
    </div>`,
      )
      .join("");
    return `<section class="dr-card dr-detail ${chart ? "is-trend" : "is-day"}">
      <header><h3>${icon(metric)}${selected.title}</h3>${legend}</header>
      ${chart}${sum}
      <div class="dr-distribution">${areaRows}</div>
      ${composition()}
      <div class="dr-foot">${total.shared ? `منه مشترك · ${n(total.shared)}<span> · </span>` : ""}${e(selected.hint)}</div>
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
              ? `<small><bdi>P1 ${n(values.p1?.[0])}</bdi> · <bdi>P2 ${n(values.p2?.[0])}</bdi></small>`
              : "";
          const percentage = totals[k] ? (100 * solo) / totals[k] : 0;
          return [
            `<span class="dr-entry ${k === metric ? "chosen" : ""}"><span>${activityLabels[k]}</span>
        ${solo ? `<b>${n(solo)}</b>` : ""}${shared ? `<em>مشترك ${n(shared)}</em>` : ""}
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
      ${person ? "" : `<span><bdi>${activityLabels[metric]}</bdi> <b>${n(amount)}</b></span>`}</div>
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
                `<button type="button" data-day="${s.d}" aria-pressed="${day === s.d}" title="فردي ${n(s.count)} · مشترك ${n(s.joint)}"><b>${n(s.count)}</b><i style="height:${((s.count || 0) * 36) / peak}px"></i><small>${short(s.d)}</small></button>`,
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
          `<button type="button" data-day="${r.date}" data-metric="${m.key}"><bdi>${fmt(r.date)}</bdi><span>${areaName(current, r.region)}</span><strong>${m.title}</strong><span>الفعلي ${n(m.actual)} · المسجل ${n(m.logged)}</span>${badge(m)}</button>`,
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
      return `<tr><th>${title}</th>${fields.map((k, i) => `<td data-title="${cols[i]}">${n(c.total(byDay.get(day), k, type))}</td>`).join("")}</tr>`;
    }
    return `<section class="dr-card dr-persons">
    <header><h3>${icon("team")} تسجيلات الأفراد <span class="dr-count">${n(new Set(rows.filter((p) => p.active).map((p) => p.person.id)).size)} نشط</span></h3>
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
        return `<td data-title="${cols[i]}" class="${k === metric ? "dr-highlight" : ""}">${v ? `<span class="dr-value ${v[0] ? "" : "dr-zero"}" style="--fraction:${(v[0] * 100) / max[k]}%">${n(v[0])}</span>${v[1] ? `<small class="dr-joint">مشترك ${n(v[1])}</small>` : ""}` : "—"}</td>`;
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
    if (errors.length) notes.push("تعذّر تحميل " + errors.join(" و") + ".");

    const outside = rows.slice(0, 6).filter((r) => r.outside);
    const allIssues = c.warnings.length + outside.length;
    return `${header}
    ${notes.length ? `<div class="dr-alert" role="status">${notes.map((msg) => `<div>${e(msg)}</div>`).join("")}</div>` : ""}
    <div class="dr-main">${comparison(rows, diffKeys)}${detail(
      c,
      rows.find((r) => r.key === metric),
      byDay,
    )}</div>
    <details class="dr-card dr-audit"><summary>مراجعة الفروق <span>${issues.length ? n(issues.length) + " فرق" : ""}${allIssues ? " · " + n(allIssues) + " ملاحظة" : ""}</span></summary>
    <div class="dr-filters"><button type="button" data-issues="all">الكل</button><button type="button" data-issues="less">نقص</button><button type="button" data-issues="more">زيادة</button></div>
    <div class="dr-gaps"></div><div class="dr-paging"></div>
    <div class="dr-notes">
    ${stale ? "<p>تتضمن المقارنة أعدادًا من آخر قراءة محفوظة.</p>" : ""}
    <p>نحسب التطابق لكل نشاط له أعداد فعلية ومسجّلة متاحة في اليوم والمنطقة، ونستبعد الحالات التي يكون فيها العددان صفرًا. لا يدخل صف المجموع في الحساب. نعرض النقص والزيادة كلًّا على حدة قبل جمع الفترة.</p>
    ${c.unknown && report.scope === "all" ? `<p>حجوزات غير منسوبة خارج المقارنة · ${n(c.unknown)}</p>` : ""}
    ${c.warnings.map((w) => `<p>${fmt(w.date)} · ${labels[w.region] || "غير محدد"} · ${e(w.text)}</p>`).join("")}
    ${outside.map((m) => `<p>${m.title} · ${n(m.outside)} خارج قائمة التمريض أو بدون اسم مطابق خلال الفترة.</p>`).join("")}
    <p>نطاق الفريق هو تمريض قويسنا وبنها. ${Object.values(team).some((t) => t.through) ? "توزيع السجلات حسب مقر التمريض." : "تُحدد المنطقة حسب مكان أداء العمل في السجل."} تُنسب تسجيلات ثناء لرامي وعلا لهشام.</p>
    <p>يُقارن استلام FIT وسحب PSA بتسجيلنا من نفس تابة Excel_Sync. الفروق هنا تخص نسبة العينة للفريق وقواعد العد.</p>
    ${report.input?.sources?.periodic?.byUser === false ? "" : `<p>الدوري والتردد حسب مستخدم SAP. قويسنا <bdi>WAAHM63 / ARAHMA01</bdi>، بنها <bdi>AMABDE33</bdi>، قليوب <bdi>AHUSSI10</bdi>.</p>`}
    </div>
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
          Object.values(team).some((t) => t.through) ? "مقر التمريض حتى 30 نوفمبر" : "منطقة التنفيذ",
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
      if ("jump" in data) {
        root.querySelector(".dr-persons")?.scrollIntoView({ block: "start" });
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
      if (data.day) day = data.day;
      if ("refresh" in data) void fetchDaily(true);
      sync();
      if ("nurse" in data) root.querySelector(".dr-persons")?.scrollIntoView({ block: "start" });
      if (data.metric && data.day) root.querySelector(".dr-detail")?.scrollIntoView({ block: "nearest" });
    });
  root.addEventListener("change", (ev) => {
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
