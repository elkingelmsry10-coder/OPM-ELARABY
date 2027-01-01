(() => {
  "use strict";
  if (window.__OPM_SURVEY_TREE_V2__) return;
  const t = "opmSurveyTreeV2",
    e = (t) => document.getElementById(t),
    s = (t) =>
      String(t ?? "").replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]),
    n = (t) => Number(t || 0).toLocaleString("en-US"),
    o = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    a = {
      sites: new Set(),
      term: "",
      sort: "coverage",
      mode: "all",
      peopleMode: null,
      peoplePage: 1,
      peopleSearch: "",
      peopleVisible: !1,
      scheduled: !1,
      ready: !1,
      model: null,
      firstPaint: !0,
    };
  let i = null,
    r = 0;
  function l() {
    try {
      return "undefined" != typeof DATA && Array.isArray(DATA) ? DATA : [];
    } catch (t) {
      return [];
    }
  }
  function d(t) {
    return "function" == typeof done ? !!done(t) : String(t.status || "").includes("تم عمل استبيان");
  }
  function c(t) {
    return "function" == typeof isDeferred ? !!isDeferred(t) : String(t.status || "").includes("مؤجل");
  }
  function p(t) {
    return "function" == typeof isDeferredLabs ? !!isDeferredLabs(t) : String(t.status || "").includes("مؤجل وله تحاليل");
  }
  function v(t) {
    return String(t?.workplace || "").trim() || "غير محدد";
  }
  function u(t) {
    let e = t?.date;
    if ("string" == typeof e && /^\d{4}-\d{2}-\d{2}/.test(e)) return e.slice(0, 10);
    if (e && "function" == typeof window.__opmDate?.parse) {
      const t = window.__opmDate.parse(e);
      return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : "";
    }
    return "";
  }
  const cairoDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const siteOrder = new Intl.Collator("ar");
  function h() {
    const parts = Object.fromEntries(cairoDate.formatToParts(new Date()).map((part) => [part.type, part.value]));
    return parts.year + "-" + parts.month + "-" + parts.day;
  }
  function b() {
    const value = e("surveyProdDate")?.value || "";
    return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : h();
  }
  function sameInputs(first, second) {
    return Boolean(first && second && first.length === second.length && first.every((value, index) => value === second[index]));
  }
  function dataInputs() {
    const rows = l();
    return [
      rows,
      rows.length,
      rows[0],
      rows[rows.length - 1],
      window.__opmScopedRevision || 0,
      window.__dataRevision || 0,
      window.__opmReferenceRevision || 0,
    ];
  }
  function paintInputs() {
    const status = e("surveyProdEmpStatus");
    return [
      ...dataInputs(),
      b(),
      status?.disabled ? "" : status?.value || "",
      document.body?.dataset.activeRegion,
      window.__dashboardRegion,
      window.__banhaQalyoubSubFilter,
      a.sort,
      [...a.sites].sort().join("|"),
      window.__opmAuthSid?.(),
    ];
  }
  async function yieldSurvey() {
    if (window.scheduler?.yield) await window.scheduler.yield();
    else await new Promise((resolve) => setTimeout(resolve, 0));
  }
  let indexedRows = null;
  let building = false;
  let peopleRows = null;
  let searchTimer = 0;

  function freshSite() {
    return { total: 0, done: 0, open: 0, deferred: 0, labs: 0, undated: 0, months: new Map(), days: new Map() };
  }
  function increment(map, key) {
    map.set(key, (map.get(key) || 0) + 1);
  }
  function addFact(site, fact) {
    site.total++;
    if (fact.stage === "done") {
      site.done++;
      if (fact.date) {
        increment(site.months, fact.date.slice(0, 7));
        increment(site.days, fact.date);
      } else site.undated++;
    } else if (fact.stage !== "other") site[fact.stage]++;
  }

  let pendingIndex;
  function surveyIndex(schema, owner) {
    if (indexedRows?.owner === owner && sameInputs(indexedRows.schema, schema)) return Promise.resolve(indexedRows);
    if (pendingIndex?.owner === owner && sameInputs(pendingIndex.schema, schema)) return pendingIndex.job;
    const entry = { owner, schema };
    pendingIndex = entry;
    entry.job = buildSurveyIndex(schema, owner).finally(() => {
      if (entry === pendingIndex) pendingIndex = null;
    });
    return entry.job;
  }
  function backgroundSurveyAllowed() {
    return (
      !document.hidden &&
      document.body.dataset.activeTab === "overview" &&
      document.body.dataset.checkupsOpen !== "1" &&
      document.body.dataset.activeInitiative !== "chronic" &&
      !document.documentElement.classList.contains("el-auth-locked") &&
      !navigator.connection?.saveData &&
      !/^(?:slow-2g|2g)$/.test(navigator.connection?.effectiveType || "")
    );
  }
  let idleJob = 0;
  function cancelWarmIndex() {
    if (!idleJob) return;
    if (window.cancelIdleCallback) cancelIdleCallback(idleJob);
    else clearTimeout(idleJob);
    idleJob = 0;
  }
  function warmIndex() {
    if (idleJob) return;
    const owner = window.__opmAuthSid?.();
    if (!owner || !backgroundSurveyAllowed() || !l().length) return;
    const work = () => {
      idleJob = 0;
      if (owner === window.__opmAuthSid?.() && backgroundSurveyAllowed()) void surveyIndex(dataInputs(), owner);
    };
    idleJob = window.requestIdleCallback ? requestIdleCallback(work, { timeout: 900 }) : setTimeout(work, 80);
  }
  async function buildSurveyIndex(schema, owner) {
    const facts = [];
    const groups = new Map();
    const statuses = new Map();
    const levels = new Map();
    const openRows = [];
    let latest = "";
    let deadline = performance.now() + 5;
    for (const row of schema[0]) {
      const completed = d(row);
      const stage = completed
        ? "done"
        : typeof isSurveyOpen === "function" && isSurveyOpen(row)
          ? "open"
          : p(row)
            ? "labs"
            : c(row)
              ? "deferred"
              : "other";
      const fact = { row, site: v(row), status: String(row.empStatus || "").trim(), stage, date: completed ? u(row) : "" };
      facts.push(fact);
      if (stage === "open") openRows.push(row);
      const level = String(row.org ?? "")
        .trim()
        .toUpperCase();
      if (/^N-\d+$/.test(level)) {
        if (!levels.has(level)) levels.set(level, { key: level, total: 0, done: 0, rows: [] });
        const entry = levels.get(level);
        entry.rows.push(row);
        entry.total++;
        if (completed) entry.done++;
      }
      if (!groups.has(fact.site)) groups.set(fact.site, freshSite());
      addFact(groups.get(fact.site), fact);
      if (fact.status) {
        if (!statuses.has(fact.status)) statuses.set(fact.status, new Map());
        const sites = statuses.get(fact.status);
        if (!sites.has(fact.site)) sites.set(fact.site, freshSite());
        addFact(sites.get(fact.site), fact);
      }
      const rowDate = String(row.date || "").slice(0, 10);
      if (rowDate > latest) latest = rowDate;
      if ((facts.length & 127) === 0 && performance.now() >= deadline) {
        await yieldSurvey();
        if ((!S() && !backgroundSurveyAllowed()) || owner !== window.__opmAuthSid?.() || !sameInputs(schema, dataInputs()))
          return null;
        deadline = performance.now() + 5;
      }
    }
    indexedRows = { schema, owner, facts, groups, statuses, latest, levels, openRows };
    document.dispatchEvent(new Event("opmSurveyIndexUpdated"));
    return indexedRows;
  }

  let filterIndex;
  function syncSurveyInputs(index) {
    const field = e("surveyProdDate");
    if (field && !field.value) field.value = /^\d{4}-\d{2}-\d{2}$/.test(index.latest) ? index.latest : h();
    const select = e("surveyProdEmpStatus");
    if (!select) return;
    const regional = (window.__dashboardRegion || "all") !== "all";
    const label = select.closest("label");
    if (label) label.style.display = regional ? "none" : "";
    select.disabled = regional;
    if (regional) {
      select.value = "";
      return;
    }
    if (filterIndex !== index) {
      const previous = select.value;
      const options = [...index.statuses.keys()].sort(siteOrder.compare);
      select.replaceChildren(new Option("الكل", ""), ...options.map((value) => new Option(value, value)));
      if (index.statuses.has(previous)) select.value = previous;
      filterIndex = index;
    }
  }

  function surveyModel(index) {
    const date = b();
    const select = e("surveyProdEmpStatus");
    const status = select?.disabled ? "" : select?.value || "";
    const groups = status ? index.statuses.get(status) || new Map() : index.groups;
    const chosen = new Set([...a.sites].filter((site) => groups.has(site)));
    const sites = [];
    const year = date.slice(0, 4);
    const idx = Number(date.slice(5, 7)) - 1;
    const monthKeys = o.map((name, index) => year + "-" + String(index + 1).padStart(2, "0"));
    const months = o.map((name, index) => ({ name, index, count: 0 }));
    const sum = { total: 0, done: 0, pending: 0, open: 0, deferred: 0, labs: 0, ratio: 0 };
    let daily = 0,
      undated = 0;
    for (const [name, site] of groups) {
      sites.push({
        name,
        total: site.total,
        done: site.done,
        pending: site.total - site.done,
        ratio: (100 * site.done) / site.total,
      });
      if (chosen.size && !chosen.has(name)) continue;
      for (const key of ["total", "done", "open", "deferred", "labs"]) sum[key] += site[key];
      undated += site.undated;
      daily += site.days.get(date) || 0;
      for (const month of months) month.count += site.months.get(monthKeys[month.index]) || 0;
    }
    const byName = (first, second) => siteOrder.compare(first.name, second.name);
    sites.sort((first, second) =>
      a.sort === "name"
        ? byName(first, second)
        : a.sort === "pending"
          ? second.pending - first.pending || byName(first, second)
          : second.ratio - first.ratio || second.total - first.total || byName(first, second),
    );
    sum.pending = sum.total - sum.done;
    if (sum.total) sum.ratio = (100 * sum.done) / sum.total;
    a.sites = chosen;
    return { index, status, chosen, sites, sum, date, year, idx, months, daily, current: months[idx]?.count || 0, undated };
  }

  function g() {
    const t = document.body?.dataset.activeRegion || window.__dashboardRegion || "all";
    let e =
      "all" === t
        ? "جميع مواقع العمل"
        : "بنها_قليوب" === t
          ? { banha: "بنها", qalyoub: "قليوب" }[window.__banhaQalyoubSubFilter] || "بنها وقليوب"
          : String(t).replace(/_/g, " ");
    return 1 === a.sites.size ? [...a.sites][0] : (a.sites.size > 1 && (e += " · " + n(a.sites.size) + " مواقع محددة"), e);
  }
  function f(t, e) {
    const o = a.sites.has(t.name),
      i = t.ratio.toFixed(1),
      r = s(t.name);
    return `<button type="button" data-site="${r}" class="svt-branch ${((l = t.ratio), l >= 90 ? "good" : l >= 70 ? "mid" : "needs")} ${o ? "selected" : ""}" aria-pressed="${o}" title="${r}: ${i}% · ${n(t.done)} من ${n(t.total)} · اضغط للإضافة أو الإزالة">\n      <span class="svt-branch-name">${r}</span>\n      <span class="svt-branch-count" dir="ltr">${n(t.done)} / ${n(t.total)}</span>\n      <span class="svt-branch-meter" aria-hidden="true"><i style="width:${Math.min(100, t.ratio)}%"></i></span>\n      <strong dir="ltr">${i}%</strong></button>`;
    var l;
  }
  function y() {
    if (r || !S()) return;
    r = requestAnimationFrame(() => {
      r = 0;
      if (!S()) return;
      void (function () {
        const t = e("svtTree"),
          n = e("svtConnectors"),
          o = e("svtHub");
        if (!t || !n || !o) return;
        const i = t.getBoundingClientRect(),
          r = o.getBoundingClientRect();
        if (i.width < 540 || !r.width || !t.isConnected) return void updateSurveyHTML("svtConnectors", "");
        const l = i.width,
          d = i.height,
          c = r.left - i.left + r.width / 2,
          p = r.top - i.top + r.height / 2;
        const viewBox = `0 0 ${l} ${d}`;
        const v = [...t.querySelectorAll(".svt-side .svt-branch")];
        let u = "";
        const h = (t) => Number(t.toFixed(2));
        (v.forEach((t, e) => {
          const n = t.getBoundingClientRect(),
            o = n.left - i.left + n.width / 2 < c ? -1 : 1,
            l = o < 0 ? n.right - i.left : n.left - i.left,
            d = n.top - i.top + n.height / 2,
            v = r.width / 2 - 3,
            b = Math.max(0.79 * -v, Math.min(0.79 * v, 0.38 * (d - p))),
            m = p + b,
            g = c + o * Math.sqrt(Math.max(0, v * v - b * b)),
            f = Math.max(10, Math.abs(l - g)),
            y = g + o * f * 0.42,
            S = l - o * f * 0.38,
            w = `M ${h(g)} ${h(m)} C ${h(y)} ${h(m)} ${h(S)} ${h(d)} ${h(l)} ${h(d)}`,
            P = a.sites.has(t.dataset.site),
            $ = t.classList.contains("needs");
          ((u += `<path class="svt-wire svt-wire-curved${P ? " selected" : ""}${$ ? " needs" : ""}" data-line-site="${s(t.dataset.site)}" d="${w}"/>`),
            P && (u += `<path class="svt-wire-energy" data-line-site="${s(t.dataset.site)}" d="${w}"/>`),
            (u += `<circle class="svt-wire-node${P ? " selected" : ""}" cx="${h(l)}" cy="${h(d)}" r="2.5"/>`));
        }),
          n.getAttribute("viewBox") !== viewBox && n.setAttribute("viewBox", viewBox),
          updateSurveyHTML("svtConnectors", u));
      })();
    });
  }
  function S() {
    const t = document.body?.dataset;
    return (
      "survey" === t?.activeTab &&
      "chronic" !== t.activeInitiative &&
      "1" !== t.checkupsOpen &&
      !document.hidden &&
      !document.documentElement.classList.contains("el-auth-locked")
    );
  }
  let w = null,
    visibleTerm;
  function updateSurveyHTML(id, html) {
    const node = e(id);
    if (node._opmMarkup === html) return false;
    node._opmMarkup = html;
    node.innerHTML = html;
    return true;
  }
  function paintSurveyMonths(model) {
    const host = e("svtMonthBars");
    if (!host.childElementCount) {
      host.innerHTML = model.months
        .map(
          (month) =>
            `<button type="button" class="svt-month" data-month="${month.index}"><span class="svt-month-number"></span><span class="svt-month-column-track"><span class="svt-month-column"></span></span><span class="svt-month-label">${s(month.name)}</span></button>`,
        )
        .join("");
    }
    const max = Math.max(1, ...model.months.map((month) => month.count));
    const today = h().slice(0, 7);
    for (const month of model.months) {
      const button = host.children[month.index];
      const active = month.index === model.idx;
      const period = model.year + "-" + String(month.index + 1).padStart(2, "0");
      const label = month.name + " " + model.year + " · " + n(month.count) + " استبيان";
      const height = (month.count ? Math.max(3, Math.round((month.count / max) * 100)) : 0) + "%";
      const bar = button.querySelector(".svt-month-column");
      if (bar.style.height !== height) bar.style.height = height;
      if (button.title !== label) {
        button.title = label;
        button.setAttribute("aria-label", label);
        button.firstElementChild.textContent = month.count ? n(month.count) : "—";
      }
      button.classList.toggle("future", period > today);
      button.classList.toggle("active", active);
      if (button.getAttribute("aria-pressed") !== String(active)) button.setAttribute("aria-pressed", String(active));
    }
  }
  async function P() {
    a.scheduled = false;
    if (!e(t) || !S() || building) return;
    const inputs = paintInputs();
    const changed = !a.model || !sameInputs(inputs, w);
    if (!changed && visibleTerm === a.term) {
      // A scan may have yielded while the survey tab was hidden.
      if (a.peopleVisible && !peoplePaint && !e("svtPeopleHost").hasAttribute("aria-busy")) M();
      return;
    }
    if (changed) {
      building = true;
      const owner = window.__opmAuthSid?.();
      let index;
      try {
        index = await surveyIndex(inputs.slice(0, 7), owner);
      } finally {
        building = false;
      }
      if (!index || owner !== window.__opmAuthSid?.() || !S() || !sameInputs(index.schema, dataInputs())) {
        $();
        return;
      }
      syncSurveyInputs(index);
      a.model = surveyModel(index);
      w = paintInputs();
    }
    visibleTerm = a.term;
    const d = a.model,
      c = d.sum.total ? d.sum.ratio.toFixed(1) + "%" : "—",
      p = 0 === l().length;
    ((e("svtScope").textContent = g()),
      (e("svtScope").title = g()),
      (e("svtCoverPct").textContent = c),
      (e("svtDone").textContent = d.sum.total ? n(d.sum.done) : "—"),
      (e("svtTarget").textContent = d.sum.total ? n(d.sum.total) : "—"),
      (e("svtPending").textContent = d.sum.total ? n(d.sum.pending) : "—"),
      (e("svtCoverFill").style.width = Math.max(0, Math.min(100, d.sum.ratio)) + "%"),
      (e("svtMonthCount").textContent = n(d.current)),
      (e("svtDayCount").textContent = n(d.daily)),
      (e("svtMonthDate").textContent = o[d.idx] + " " + d.year),
      (e("svtDayDate").textContent = Number(d.date.slice(8)) + " " + o[d.idx]),
      (e("svtYear").textContent = "يناير – ديسمبر " + d.year));
    const v = Math.max(0, ...d.months.map((t) => t.count));
    ((e("svtMaxValue").textContent = n(v)),
      (e("svtHalfValue").textContent = n(Math.round(v / 2))),
      paintSurveyMonths(d),
      (e("svtActiveMonthLabel").textContent = o[d.idx] + " " + d.year),
      (e("svtActiveMonthCount").textContent = n(d.current)),
      (e("svtChartMessage").textContent = d.undated
        ? "الأعمدة تحسب الاستبيانات المؤرخة فقط؛ توجد استبيانات بلا تاريخ صالح. اضغط على شهر لعرض تفاصيله."
        : "اضغط على الشهر لتحديده، ثم اختر عرض الأسماء إن أردت."));
    const term = a.term.toLowerCase(),
      u = d.sites.filter((site) => site.name.toLowerCase().includes(term));
    ((e("svtSitesCount").textContent = u.length === d.sites.length ? n(d.sites.length) : `${n(u.length)} / ${n(d.sites.length)}`),
      (e("svtHubCount").textContent = n(u.length)));
    const visibleTotal = u.reduce((sum, site) => sum + site.total, 0),
      visibleDone = u.reduce((sum, site) => sum + site.done, 0);
    e("svtHubPct").textContent = visibleTotal ? ((visibleDone / visibleTotal) * 100).toFixed(1) + "%" : "—";
    const C = Math.ceil(u.length / 2),
      x = e("svtTree");
    (x.classList.toggle("svt-tree--single", 1 === u.length),
      x.classList.toggle("svt-tree--few", u.length >= 2 && u.length <= 4),
      x.classList.toggle("svt-tree--empty", 0 === u.length),
      (x.dataset.visibleSites = String(u.length)));
    const leftChanged = updateSurveyHTML("svtLeft", u.slice(0, C).map(f).join("")),
      rightChanged = updateSurveyHTML("svtRight", u.slice(C).map(f).join(""));
    ((e("svtTreeEmpty").hidden = 0 !== u.length),
      (e("svtClearSite").hidden = !a.sites.size),
      (e("svtSelectCount").textContent = a.sites.size
        ? `${n(a.sites.size)} من ${n(d.sites.length)} موقع محدد`
        : "اضغط لتحديد موقع أو عدة مواقع"));
    const L = d.sum;
    ((e("svtCompletedSum").textContent = n(L.done)),
      (e("svtCompletedPct").textContent = L.total ? L.ratio.toFixed(1) + "%" : "—"),
      (e("svtCompletedFill").style.width = Math.max(0, Math.min(100, L.ratio)) + "%"),
      (e("svtPendingSum").textContent = n(L.pending)));
    const _ = { surveyOpen: L.open, deferred: L.deferred, deferredLabs: L.labs };
    for (const [t, s] of Object.entries(_)) {
      const o = e("svtPending_" + t);
      if (o) {
        ((o.querySelector("b").textContent = n(s)),
          (o.querySelector("i").style.width = (L.pending ? (s / L.pending) * 100 : 0) + "%"));
      }
      const tp = e("svtTop_" + t);
      if (tp) tp.querySelector("b").textContent = n(s);
    }
    ((e("svtRoot").dataset.loading = String(p)),
      a.peopleVisible && M(),
      a.firstPaint &&
        ((a.firstPaint = !1), e("svtRoot").classList.add("svt-ready"), document.dispatchEvent(new Event("opmSurveyFirstPaint"))),
      (leftChanged || rightChanged) && y());
  }
  function $() {
    a.ready && !a.scheduled && S() && ((a.scheduled = !0), requestAnimationFrame(P));
  }
  function C(t) {
    (t ? (a.sites.has(t) ? a.sites.delete(t) : a.sites.add(t)) : a.sites.clear(), (a.peoplePage = 1), $());
  }
  let peopleBase;
  let peopleTurn = 0;
  let peoplePaint;
  const productionModes = ["total", "month", "day"];
  const peopleStages = { surveyOpen: "open", deferred: "deferred", deferredLabs: "labs" };
  function peopleScope(mode) {
    return productionModes.includes(mode) ? "survey-production" : "survey-sites";
  }
  function belongsToPeopleMode(mode, model, fact) {
    if ((model.status && fact.status !== model.status) || (model.chosen.size && !model.chosen.has(fact.site))) return false;
    if (mode === "surveyPending") return fact.stage !== "done";
    if (peopleStages[mode]) return fact.stage === peopleStages[mode];
    if (fact.stage !== "done") return false;
    if (mode === "day") return fact.date === model.date;
    if (mode === "month") return fact.date.slice(0, 7) === model.date.slice(0, 7);
    return true;
  }
  async function scanPeople(rows, filter, current) {
    const filtered = [];
    let deadline = performance.now() + 5;
    for (let i = 0; i < rows.length; i++) {
      const row = filter(rows[i]);
      if (row) filtered.push(row);
      if ((i & 127) === 127 && performance.now() >= deadline) {
        await yieldSurvey();
        if (!current()) return null;
        deadline = performance.now() + 5;
      }
    }
    return filtered;
  }
  async function M() {
    if (!S() || !a.peopleVisible || !a.peopleMode || !a.model) return;
    const mode = a.peopleMode,
      model = a.model,
      query = a.peopleSearch.trim().toLowerCase();
    const date = mode === "day" ? model.date : mode === "month" ? model.date.slice(0, 7) : "";
    const baseKey = [model.index, model.status, [...model.chosen].sort().join("|"), mode, date];
    const org = window.__orgFilters,
      scope = peopleScope(mode);
    const matchKey = [...baseKey, query, org?.revision?.(scope) || 0];
    const renderKey = [...matchKey, a.peoplePage, a.peopleSearch];
    const turn = ++peopleTurn;
    const host = e("svtPeopleHost");
    if (sameInputs(peoplePaint, renderKey)) {
      host.removeAttribute("aria-busy");
      return;
    }
    peoplePaint = null;
    const current = () => turn === peopleTurn && S() && a.peopleVisible && mode === a.peopleMode &&
      model === a.model && model.index.owner === window.__opmAuthSid?.() && sameInputs(model.index.schema, dataInputs());
    host.hidden = false;
    host.setAttribute("aria-busy", "true");
    try {
      if (!peopleBase || !sameInputs(peopleBase.key, baseKey)) {
        const source = await scanPeople(model.index.facts, (fact) => belongsToPeopleMode(mode, model, fact) && fact.row, current);
        if (!source || !current()) return;
        peopleBase = { key: baseKey, rows: source };
      }
      const base = peopleBase.rows;
      if (!peopleRows || !sameInputs(peopleRows.key, matchKey)) {
        let matches = base;
        const filterState = org?.state?.(scope);
        if (filterState && Object.values(filterState).some((value) => value.size)) {
          matches = [];
          let deadline = performance.now() + 5;
          for (let start = 0; start < base.length; start += 128) {
            matches.push(...org.apply(scope, base.slice(start, start + 128)));
            if (performance.now() >= deadline) {
              await yieldSurvey();
              if (!current()) return;
              deadline = performance.now() + 5;
            }
          }
        }
        const orgCount = matches.length;
        if (query) {
          matches = await scanPeople(
            matches,
            (row) =>
              [row.name, row.phone, row.sap, row.nid, row.workplace, row.empStatus, row.status, row.jobAr || row.job].some(
                (value) =>
                  String(value ?? "")
                    .toLowerCase()
                    .includes(query),
              ) && row,
            current,
          );
        }
        if (!matches || !current()) return;
        peopleRows = { key: matchKey, rows: matches, orgCount };
      }
      if (!current()) return;
      paintPeopleRows(mode, peopleRows.rows, base, peopleRows.orgCount, matchKey[matchKey.length - 1]);
      peoplePaint = [...matchKey, a.peoplePage, a.peopleSearch];
    } catch (error) {
      console.warn("Survey people could not be displayed", error);
    } finally {
      if (turn === peopleTurn) host.removeAttribute("aria-busy");
    }
  }
  const peopleColumns = [
    ["name", "الاسم"],
    ["phone", "رقم التليفون"],
    ["sap", "SAP"],
    ["workplace", "موقع العمل"],
    ["group", "المجموعة"],
    ["building", "المبنى"],
    ["department", "الإدارة"],
    ["activity", "النشاط"],
    ["empStatus", "موقف التشغيل"],
    ["date", "التاريخ"],
    ["job", "الوظيفة"],
    ["status", "حالة الاستبيان"],
  ];
  const peopleTitles = {
    total: "المنفذ منذ البداية",
    month: "المنفذ خلال الشهر",
    day: "المنفذ في اليوم المحدد",
    surveyPending: "جميع المتبقين",
    surveyOpen: "الخدمة مفتوحة",
    deferred: "مؤجل فقط",
    deferredLabs: "مؤجل وله تحاليل",
  };
  function peopleCell(row, key) {
    if (key === "phone") {
      const phone = String(row.phone || "").trim();
      if (phone && phone !== "—" && phone !== "-") return phone;
      try {
        return window.__referencePersonByIds?.(row.sap, row.nid, row.workplace)?.phone || "—";
      } catch {
        return "—";
      }
    }
    if (key === "date") return u(row) || "—";
    if (key === "job") return row.jobAr || row.job || "—";
    if (["group", "building", "department", "activity"].includes(key)) {
      try {
        return window.__orgFilters?.value?.(row, key) || row[key] || "—";
      } catch {
        return row[key] || "—";
      }
    }
    return row[key] || "—";
  }
  function createPeopleTable(host) {
    host.innerHTML = `<div class="svt-people-heading"><div><h3 id="svtPeopleTitle"></h3><p id="svtPeopleCount"></p></div><div class="svt-people-actions"><button type="button" id="svtPeopleClose">إغلاق التفاصيل</button></div></div>
    <div class="svt-people-tools"><label class="svt-search-combo"><span aria-hidden="true">⌕</span><input id="svtPeopleSearch" type="search" placeholder="بحث بالاسم أو رقم SAP..." aria-label="بحث في أسماء العاملين" autocomplete="off"></label><span class="svt-people-page-info" id="svtPeoplePage"></span></div>
    <div class="svt-people-table-wrap sv3-table-scroll"><table class="svt-people-table" id="svtPeopleTable" data-person-schema-v3="1" data-excel-ready="1" data-export-title="الاستبيانات"><thead><tr>${peopleColumns.map(([key, label]) => `<th data-person-field="${key}">${label}</th>`).join("")}</tr></thead><tbody id="svtPeopleRows"></tbody></table></div>
    <div class="svt-people-pager"><button type="button" id="svtPeoplePrev">السابق</button><span id="svtPeopleRange"></span><button type="button" id="svtPeopleNext">التالي</button></div>`;
    return e("svtPeopleTable");
  }
  function paintPeopleRows(mode, rows, base, orgCount, orgRevision) {
    const host = e("svtPeopleHost");
    const table = e("svtPeopleTable") || createPeopleTable(host);
    const pageCount = Math.max(1, Math.ceil(rows.length / 60));
    a.peoplePage = Math.min(Math.max(1, a.peoplePage), pageCount);
    const start = 60 * (a.peoplePage - 1),
      page = rows.slice(start, start + 60);
    e("svtPeopleTitle").textContent = "أسماء العاملين — " + (peopleTitles[mode] || "الأشخاص");
    e("svtPeopleCount").textContent = n(rows.length) + " اسم مطابق · " + g();
    e("svtPeoplePage").textContent = "صفحة " + n(a.peoplePage) + " من " + n(pageCount);
    e("svtPeopleRange").textContent = n(start + (page.length ? 1 : 0)) + " – " + n(start + page.length) + " من " + n(rows.length);
    e("svtPeoplePrev").disabled = a.peoplePage === 1;
    e("svtPeopleNext").disabled = a.peoplePage === pageCount;
    const field = e("svtPeopleSearch");
    if (field.value !== a.peopleSearch) field.value = a.peopleSearch;
    table.__exportRows = rows;
    table.__surveyOrgBase = base;
    table.__surveyOrgCount = { count: orgCount, revision: orgRevision };
    const scope = peopleScope(mode);
    const org = window.__orgFilters;
    if (org && table.__orgFilterModel?.key !== scope) {
      org.bind(
        scope,
        table,
        () => table.__surveyOrgBase,
        () => {
          a.peoplePage = 1;
          M();
        },
        () => {
          if (table.__exportRows.length) window.exportAnyTableToExcel?.(table, "الاستبيانات");
        },
      );
      table.__orgFilterModel.countAt = (revision) =>
        table.__surveyOrgCount.revision === revision ? table.__surveyOrgCount.count : null;
      table.__orgFilterModel.chunked = true;
    }
    updateSurveyHTML(
      "svtPeopleRows",
      page.length
        ? page
            .map(
              (row) =>
                "<tr>" +
                peopleColumns
                  .map(([key]) => `<td${key === "phone" ? ' dir="ltr"' : ""}>${s(peopleCell(row, key))}</td>`)
                  .join("") +
                "</tr>",
            )
            .join("")
        : `<tr><td colspan="${peopleColumns.length}">لا توجد أسماء مطابقة لهذا الاختيار.</td></tr>`,
    );
    org?.refresh?.(table);
  }
  function L(t) {
    ((a.peopleMode = t), (a.peoplePage = 1), (a.peopleSearch = ""), (a.peopleVisible = !0), M());
  }
  function _(t) {
    const s = t.target,
      n = s.closest("[data-site]");
    if (n) return void C(n.dataset.site);
    const o = s.closest("[data-month]");
    if (o) {
      const t = e("surveyProdDate");
      if (!t) return;
      const s = b().slice(0, 4),
        n = String(Number(o.dataset.month) + 1).padStart(2, "0"),
        a = Number(b().slice(8)) || 1,
        i = new Date(Number(s), Number(n), 0).getDate();
      return (
        (t.value = `${s}-${n}-${String(Math.min(a, i)).padStart(2, "0")}`),
        t.dispatchEvent(new Event("change", { bubbles: !0 })),
        void $()
      );
    }
    if (s.closest("#svtShowMonthPeople")) return void L("month");
    const i = s.closest("[data-svt-open-people]");
    if (i) return void L(i.dataset.svtOpenPeople);
    const r = s.closest("[data-svt-pending]");
    if (r) L(r.dataset.svtPending);
    else if (s.closest("#svtClearSite")) C("");
    else {
      if (!s.closest("#svtHub"))
        return s.closest("#svtPeopleClose")
          ? ((a.peopleVisible = !1),
            (a.peopleMode = null),
            peopleTurn++,
            (peoplePaint = null),
            e("svtPeopleHost").removeAttribute("aria-busy"),
            void (e("svtPeopleHost").hidden = !0))
          : s.closest("#svtPeoplePrev")
            ? (a.peoplePage--, void M())
            : s.closest("#svtPeopleNext")
              ? (a.peoplePage++, void M())
              : void 0;
      C("");
    }
  }
  function E() {
    if (a.ready) return !0;
    const s = e("surveyWorkspaceShell"),
      n = e("surveyProductionPanel"),
      o = e("surveySitePanel");
    if (!(s && n && o && e("surveyProdKpis"))) return !1;
    if (e(t)) return !0;
    const r = document.createElement("section");
    ((r.id = t),
      (r.className = "svt-wrap"),
      (r.dir = "rtl"),
      (r.innerHTML =
        '<div id="svtRoot" class="svt-root" data-loading="true">\n      <div class="svt-filterbar" aria-label="فلاتر الاستبيانات والنطاق الحالي"><h2 class="svt-sr">الاستبيانات</h2><div id="svtOriginalFilters" class="svt-original-filters"></div><div id="svtSourceSlot" class="svt-source-slot"></div><div class="svt-filter-scope"><span>النطاق الحالي</span><strong class="svt-scope" id="svtScope">جميع مواقع العمل</strong></div></div>\n      <div class="svt-kpis">\n        <button type="button" class="svt-coverage" data-svt-open-people="total" aria-label="عرض بيانات الاستبيانات المنفذة منذ البداية"><div class="svt-cover-heading">التغطية الإجمالية منذ البداية</div><div class="svt-cover-core"><b id="svtCoverPct">—</b><span><b id="svtDone">—</b> منفذ من <b id="svtTarget">—</b> موظف</span></div><span class="svt-meter"><i id="svtCoverFill"></i></span></button>\n        <button type="button" class="svt-kpi" data-svt-open-people="month"><small>الشهر المحدد</small><b id="svtMonthCount">—</b><span id="svtMonthDate">—</span></button>\n        <button type="button" class="svt-kpi" data-svt-open-people="day"><small>التاريخ المحدد</small><b id="svtDayCount">—</b><span id="svtDayDate">—</span></button>\n        <div class="svt-kpi-pending-combo"><button type="button" class="svt-kpi svt-kpi-pending svt-pc-main" data-svt-pending="surveyPending"><small>المتبقي</small><b id="svtPending">—</b><span>عرض الكل</span></button><div class="svt-pc-split"><button type="button" class="svt-pc-sub" id="svtTop_surveyOpen" data-svt-pending="surveyOpen" style="--pc:#f59e0b"><span class="svt-pc-k"><i></i>الخدمة مفتوحة</span><b>—</b></button><button type="button" class="svt-pc-sub" id="svtTop_deferred" data-svt-pending="deferred" style="--pc:#94a3b8"><span class="svt-pc-k"><i></i>مؤجل فقط</span><b>—</b></button><button type="button" class="svt-pc-sub" id="svtTop_deferredLabs" data-svt-pending="deferredLabs" style="--pc:#a78bfa"><span class="svt-pc-k"><i></i>مؤجل وله تحاليل</span><b>—</b></button></div></div>\n      </div>\n      <section class="svt-chart" aria-label="التنفيذ الشهري"><div class="svt-panel-title"><h3>التنفيذ الشهري للاستبيانات</h3><div class="svt-chart-aside"><span id="svtYear">يناير – ديسمبر</span><span class="svt-legend"><i></i> المنفذ</span></div></div>\n        <div class="svt-chart-plot"><div class="svt-chart-y"><span id="svtMaxValue">—</span><span id="svtHalfValue">—</span><span>0</span></div><div id="svtMonthBars" class="svt-months"></div></div>\n        <div class="svt-chart-footer"><div class="svt-month-selection" aria-live="polite"><span>الشهر المختار</span><strong id="svtActiveMonthLabel">—</strong><b id="svtActiveMonthCount">—</b><button type="button" id="svtShowMonthPeople">عرض أسماء الشهر</button></div><span id="svtChartMessage">اختر شهرًا لمتابعة التنفيذ</span></div>\n      </section>\n      <section class="svt-sites" aria-label="مخطط فروع مواقع العمل">\n        <div class="svt-panel-title"><h3>خريطة مواقع العمل <em id="svtSitesCount"></em></h3><div class="svt-site-actions"><span id="svtSelectCount" class="svt-select-count">اضغط لتحديد موقع أو عدة مواقع</span><label class="svt-search-label"><span class="svt-sr">بحث عن موقع</span><input id="svtSearch" type="search" placeholder="بحث عن موقع عمل..." autocomplete="off"></label><label class="svt-sort-label">ترتيب حسب <select id="svtSort"><option value="coverage">نسبة الإنجاز</option><option value="pending">الأكثر متبقيًا</option><option value="name">اسم الموقع</option></select></label><button type="button" id="svtClearSite" hidden>مسح المواقع المختارة</button></div></div>\n        <div id="svtTree" class="svt-tree"><svg id="svtConnectors" class="svt-connectors" aria-hidden="true" preserveAspectRatio="none"></svg>\n          <div id="svtLeft" class="svt-side left"></div>\n          <button id="svtHub" type="button" class="svt-hub" title="العودة إلى جميع المواقع" aria-label="عرض جميع المواقع"><span class="svt-hub-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="9" height="13" rx="1"/><rect x="13" y="4" width="7" height="17" rx="1"/><path d="M7 11h2m-2 4h2m-2 3h2m9-11h1m-1 4h1m-1 4h1M2 21h20"/></svg></span><span>مواقع العمل</span><strong id="svtHubCount">—</strong><small id="svtHubPct">—</small></button>\n          <div id="svtRight" class="svt-side right"></div><p id="svtTreeEmpty" class="svt-empty" hidden>لا توجد مواقع مطابقة للبحث</p>\n        </div>\n      </section>\n      <section class="svt-pending" aria-label="ملخص التنفيذ والمتبقي"><button type="button" class="svt-pending-item svt-completed-item" id="svtCompletedTile" data-svt-open-people="total" aria-label="عرض الأشخاص المنفذ لهم الاستبيان"><span>المنفذة</span><b id="svtCompletedSum">—</b><small>نسبة الإنجاز <strong id="svtCompletedPct">—</strong></small><span class="svt-table-hint">اضغط لعرض الجدول</span><span class="svt-pending-meter"><i id="svtCompletedFill"></i></span></button>\n        <button type="button" class="svt-pending-title" data-svt-pending="surveyPending" aria-label="عرض جدول جميع المتبقين"><strong>تفاصيل المتبقي</strong><b id="svtPendingSum">—</b><span class="svt-table-hint">اضغط لعرض الجدول</span></button>\n        <button class="svt-pending-item" id="svtPending_surveyOpen" type="button" data-svt-pending="surveyOpen"><span>الخدمة مفتوحة</span><b>—</b><span class="svt-table-hint">اضغط لعرض الجدول</span><span class="svt-pending-meter"><i></i></span></button>\n        <button class="svt-pending-item" id="svtPending_deferred" type="button" data-svt-pending="deferred"><span>مؤجل فقط</span><b>—</b><span class="svt-table-hint">اضغط لعرض الجدول</span><span class="svt-pending-meter"><i></i></span></button>\n        <button class="svt-pending-item" id="svtPending_deferredLabs" type="button" data-svt-pending="deferredLabs"><span>مؤجل وله تحاليل</span><b>—</b><span class="svt-table-hint">اضغط لعرض الجدول</span><span class="svt-pending-meter"><i></i></span></button>\n      </section><div id="svtPeopleHost" hidden></div>\n    </div>'),
      s.insertBefore(r, n));
    const l = n.querySelector(".survey-prod-filters");
    l && e("svtOriginalFilters").append(l);
    const d =
      e("surveyWorkspaceNav")?.querySelector(".survey-source-link") ||
      e("surveyProductionPanel")?.querySelector(".survey-source-link");
    if (d) {
      (d.classList.add("svt-source-link"),
        (d.title = "فتح مصدر توزيع الاستبيان"),
        d.setAttribute("aria-label", "مصدر توزيع الاستبيان"));
      const t = d.querySelector("span");
      (t && (t.textContent = "المصدر"), e("svtSourceSlot").append(d));
    }
    const c = e("surveyProdPeople")?.closest(".survey-people-box");
    c && e("svtPeopleHost").append(c);
    const p = e("surveySitePanel");
    (p && p.classList.remove("svt-detail-visible"),
      r.addEventListener("click", _),
      r.addEventListener("input", (event) => {
        const field = event.target;
        if (field.id !== "svtPeopleSearch" || event.isComposing) return;
        a.peopleSearch = field.value;
        a.peoplePage = 1;
        peopleTurn++;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          if (field.isConnected) M();
        }, 120);
      }),
      r.addEventListener("pointerover", (t) => {
        const e = t.target.closest("[data-site]");
        e &&
          r.contains(e) &&
          r.querySelectorAll(".svt-wire").forEach((t) => t.classList.toggle("hovered", t.dataset.lineSite === e.dataset.site));
      }),
      r.addEventListener("pointerout", (t) => {
        const e = t.target.closest("[data-site]");
        e &&
          !e.contains(t.relatedTarget) &&
          r.querySelectorAll(".svt-wire.hovered").forEach((t) => t.classList.remove("hovered"));
      }),
      e("svtSearch").addEventListener("input", (t) => {
        ((a.term = t.target.value.trim()), $());
      }),
      e("svtSort").addEventListener("change", (t) => {
        ((a.sort = t.target.value), $());
      }),
      e("surveyProdDate")?.addEventListener("change", $),
      e("surveyProdEmpStatus")?.addEventListener("change", $),
      e("surveyProdToday")?.addEventListener("click", () => requestAnimationFrame($)));
    for (const name of [
      "dataUpdated",
      "rocketDataReady",
      "lookupUpdated",
      "dashboardRegionChanged",
      "referenceWorkforceUpdated",
      "oncologyReferenceUpdated",
      "dashboardTabChanged",
      "visibilitychange",
    ])
      document.addEventListener(name, $);
    document.addEventListener("dataUpdated", warmIndex);
    warmIndex();
    document.addEventListener("elAuthStateChanged", (event) => {
      if (!event.detail?.locked) {
        $();
        warmIndex();
        return;
      }
      clearTimeout(searchTimer);
      cancelWarmIndex();
      pendingIndex = null;
      a.term = "";
      e("svtSearch").value = "";
      for (const id of ["svtLeft", "svtRight", "svtConnectors"]) updateSurveyHTML(id, "");
      indexedRows = peopleBase = peopleRows = peoplePaint = a.model = w = filterIndex = null;
      a.firstPaint = true;
      e("svtRoot").classList.remove("svt-ready");
      peopleTurn++;
      a.sites.clear();
      a.peopleVisible = false;
      a.peopleMode = null;
      a.peopleSearch = "";
      const people = e("svtPeopleHost");
      people?.replaceChildren();
      if (people) {
        people.hidden = true;
        people.removeAttribute("aria-busy");
      }
    });
    return (
      window.ResizeObserver
        ? ((i = new ResizeObserver(y)), i.observe(e("svtTree")))
        : window.addEventListener("resize", y, { passive: !0 }),
      (a.ready = !0),
      (window.__OPM_SURVEY_TREE_V2__ = Object.freeze({
        version: "6.1",
        readonly: !0,
        refresh: $,
        indexFor: (source) =>
          S() && indexedRows?.owner === window.__opmAuthSid?.() && indexedRows?.schema[0] === source && sameInputs(indexedRows.schema, dataInputs())
            ? { levels: indexedRows.levels, openRows: indexedRows.openRows }
            : null,
      })),
      $(),
      !0
    );
  }
  const T = () => {
    if (E()) return;
    const t = new MutationObserver(() => {
        E() && t.disconnect();
      }),
      e = document.querySelector("main.wrap");
    (t.observe(e || document.body, e ? { childList: !0, subtree: !0 } : { childList: !0 }),
      window.addEventListener("pagehide", () => t.disconnect(), { once: !0 }));
  };
  "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", T, { once: !0 }) : T();
})();
(() => {
  "use strict";
  const e = 300,
    t = 50,
    n = "opm_survey_dist_rows_v1",
    s = ["فتوح", "هشام", "رامي", "سمر", "نيفين", "اسراء", "احمد", "وليد", "رحاب"],
    o = ["اكرم", "سهام", "فريال", "مريم", "نسمة", "عبير"],
    r = [...s, ...o],
    a = ["تم عمل استبيان", "رفض الاستبيان", "مؤجل", "لم يرد", "مغلق"],
    i = {
      "N-1": "N-1",
      "N-2": "N-2",
      "N-3": "N-3",
      BOD: "BOD",
      SHAREHOLDER: "Share Holder",
      SHAREHOLDERS: "Share Holder",
      ADVISOR: "Advisors",
      ADVISORS: "Advisors",
      N: "N",
    },
    d = {
      distribute:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h8M8 13h5M8 17h3"/><circle cx="17" cy="15" r="2.2"/></svg>',
      back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
      plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
      users:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      equal:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h16M4 15h16"/></svg>',
      trash:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
      download:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
      eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
      close:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
      search:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
      phone:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>',
      check:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>',
      shieldPlus:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 7v5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V7l-8-4Z"/><path d="M12 9v6M9 12h6"/></svg>',
    },
    l = {
      ready: !1,
      mode: "monitor",
      includeExcluded: !1,
      rowsByRegion: {},
      previewOpen: !1,
      previewTab: "",
      previewSearch: "",
      previewPage: 1,
      selectedSurveyCard: null,
      scheduled: !1,
      nextRowId: 1,
      qcOverlayOpen: !1,
      qcRegion: "قويسنا",
      filterMode: "workplace",
      filterValue: "",
    },
    c = (e) => document.getElementById(e),
    p = (e) =>
      String(e ?? "").replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]),
    u = (e) => Number(e || 0).toLocaleString("en-US");
  // V1 stored only operator selections and counts, with no owner. Never show it
  // to the next login or overwrite it. V2 uses the authenticated server identity.
  let draftSession = "", draftKey = "", draftNotice = "";
  function signedUser() {
    if (m() || document.documentElement.classList.contains("el-auth-locked")) return "";
    return String(window.__opmAuthUser?.() || "").trim();
  }
  function restoreDraft() {
    const session = window.__opmAuthSid?.() || "";
    const user = signedUser();
    if (!session || !user || draftSession === session) return;
    draftSession = session;
    draftKey = "opm_survey_dist_rows_v2:" + JSON.stringify([document.documentElement.dataset.elAuthRole, user]);
    draftNotice = "";
    l.rowsByRegion = {};
    l.nextRowId = 1;
    try {
      const raw = sessionStorage.getItem(draftKey);
      if (raw) {
        const rows = JSON.parse(raw);
        if (!rows || Array.isArray(rows) || typeof rows !== "object") throw Error("Invalid draft");
        for (const group of Object.values(rows)) {
          if (!Array.isArray(group)) throw Error("Invalid rows");
          for (const row of group) {
            if (!/^r_[0-9]+$/.test(row?.id)) throw Error("Invalid row");
            l.nextRowId = Math.max(l.nextRowId, Number(row.id.slice(2)) + 1);
          }
        }
        l.rowsByRegion = rows;
      } else {
        const legacy = JSON.parse(sessionStorage.getItem(n) || "{}");
        const hasWork = Object.values(legacy || {}).some(group => Array.isArray(group) &&
          (group.length > 1 || group.some(row => Number(row?.requested) > 0 || row?.customName)));
        if (hasWork) draftNotice = "توجد مسودة قديمة بلا حساب محدد. يمكن لصاحبها استرجاعها من الإصدار السابق في نفس التبويب.";
      }
    } catch {
      draftKey = "";
      draftNotice = "تعذّر استعادة المسودة. التعديلات الحالية متاحة في هذه الصفحة فقط.";
    }
  }
  function v() {
    if (!draftKey || !signedUser() || draftSession !== window.__opmAuthSid?.()) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(l.rowsByRegion));
    } catch {
      draftNotice = "تعذّر حفظ المسودة في المتصفح. التعديلات الحالية متاحة في هذه الصفحة فقط.";
      if (c("svdDraftNotice")) c("svdDraftNotice").textContent = draftNotice;
    }
  }
  function m() {
    return "qc" === (document.documentElement?.dataset?.elAuthRole || document.body?.dataset?.elAuthRole || "");
  }
  function h() {
    if (l.qcOverlayOpen || m()) return "بنها_قليوب" === l.qcRegion ? "بنها_قليوب" : "قويسنا";
    const e =
      ("undefined" != typeof window && window.__dashboardRegion) || document.body?.getAttribute("data-active-region") || "all";
    return "قويسنا" === e || "بنها_قليوب" === e || "باقي_المواقع" === e ? e : "all";
  }
  function f(e) {
    return !m() && "باقي_المواقع" !== e;
  }
  function g(e) {
    return "قويسنا" === e ? s : "بنها_قليوب" === e ? o : r;
  }
  function b(e) {
    try {
      if (l.qcOverlayOpen || m()) {
        const t =
            Array.isArray(window.__ALL_DATA_MASTER) && window.__ALL_DATA_MASTER.length
              ? window.__ALL_DATA_MASTER
              : "undefined" != typeof DATA && Array.isArray(DATA)
                ? DATA
                : Array.isArray(window.DATA)
                  ? window.DATA
                  : [],
          n = e || h();
        return t.filter((e) =>
          (function (e, t) {
            if (!e || "all" === t) return !0;
            try {
              if ("function" == typeof window.__opmRegionMatches) return !!window.__opmRegionMatches(e, t);
            } catch (e) {}
            const n = `${e.workplace || ""} ${e.empStatus || ""} ${e.site || ""}`.toLowerCase();
            return "قويسنا" === t
              ? /قويسنا|quesna|qwesna|qusn/i.test(n)
              : "بنها_قليوب" !== t || /بنها|قليوب|القليوب|banha|benha|qalyoub|qalyub|bnha|qlup/i.test(n);
          })(e, n),
        );
      }
      if ("undefined" != typeof DATA && Array.isArray(DATA)) return DATA;
      if (Array.isArray(window.DATA)) return window.DATA;
    } catch (e) {}
    return [];
  }
  function w(e) {
    return "function" == typeof window.isSurveyOpen
      ? !!window.isSurveyOpen(e)
      : !(function (e) {
          try {
            if ("function" == typeof done) return !!done(e);
          } catch (e) {}
          return String(e?.status || "").includes("تم عمل استبيان");
        })(e) &&
          !(function (e) {
            try {
              if ("function" == typeof isDeferred) return !!isDeferred(e);
            } catch (e) {}
            return String(e?.status || "").includes("مؤجل");
          })(e) &&
          !(function (e) {
            try {
              if ("function" == typeof isDeferredLabs) return !!isDeferredLabs(e);
            } catch (e) {}
            return (
              String(e?.status || "").includes("مؤجل وله تحاليل") || String(e?.note || "").includes("مطلوب استبيان & تحاليل")
            );
          })(e);
  }
  function y(e) {
    const t = String(e?.jobAr || e?.job || "")
        .replace(/\s+/g, "")
        .toUpperCase(),
      n = String(e?.org || e?.org_depth || "")
        .replace(/\s+/g, "")
        .toUpperCase();
    const level = OPM27Rules.grade(n).replace(/^N([123])$/, "N-$1");
    return i[t] || (OPM27Rules.except(e, n) ? "" : i[level] || "");
  }
  function x(e) {
    if ("function" == typeof window.__normalizePhoneForExport) return window.__normalizePhoneForExport(e);
    let t = String(e ?? "").trim();
    return t && "—" !== t && "-" !== t
      ? ((t = t.replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e))).replace(/[^0-9]/g, "")),
        t ? (t.startsWith("20") && 12 === t.length ? (t = "0" + t.slice(2)) : t.startsWith("0") || (t = "0" + t), t) : "")
      : "";
  }
  function $(e) {
    let t = String(e ?? "").trim();
    return t && "—" !== t && "-" !== t
      ? ((t = t.replace(/[٠-٩]/g, (e) => String("٠١٢٣٤٥٦٧٨٩".indexOf(e))).replace(/\.0+$/, "")), t)
      : "";
  }
  function k() {
    try {
      const e = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Africa/Cairo",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).formatToParts(new Date()),
        t = Object.fromEntries(e.map((e) => [e.type, e.value]));
      return `${t.year}-${t.month}-${t.day}`;
    } catch (e) {
      const t = new Date();
      return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
    }
  }
  function S(e) {
    if (!Array.isArray(l.rowsByRegion[e]) || 0 === l.rowsByRegion[e].length) {
      const t = g(e);
      l.rowsByRegion[e] = [{ id: "r_" + l.nextRowId++, name: t[0] || "", customName: "", isCustom: !1, requested: 0 }];
    }
    return l.rowsByRegion[e];
  }
  function distributionPool(t, r, a) {
    const master = typeof DATA !== "undefined" ? DATA : window.DATA;
    const prepared = !Array.isArray(t) && !m() && !l.qcOverlayOpen ? window.__OPM_SURVEY_TREE_V2__?.indexFor(master) : null;
    let v = Array.isArray(t) ? t : prepared?.openRows || b(r);
    v = v.filter((row) => row && (!a || String(row.empStatus || "").trim() === a) && (prepared || w(row)));
    const mode = "empStatus" === l.filterMode ? "empStatus" : "workplace",
      f = new Map();
    for (const e of v) {
      const t = String("empStatus" === mode ? e.empStatus || "" : e.workplace || "").trim();
      t && f.set(t, (f.get(t) || 0) + 1);
    }
    const k = [...f.entries()].sort((e, t) => t[1] - e[1]),
      _ = l.filterValue && f.has(l.filterValue) ? l.filterValue : "";
    _ && (v = v.filter((e) => String("empStatus" === mode ? e?.empStatus || "" : e?.workplace || "").trim() === _));
    const T = [],
      E = [],
      A = [],
      L = new Set();
    for (const e of v) {
      const t = $(e.sap || e.SAP);
      if (t && L.has(t)) continue;
      t && L.add(t);
      const level = y(e);
      const n = {
        sap: t,
        fullname: String(e.name || e.fullname || "").trim(),
        nid: $(e.nid || e.nationalId),
        work_mob: x(e.phone || e.work_mob || e.mobile),
        workplace: String(e.workplace || "").trim(),
        job_ar: String(e.jobAr || e.job || "").trim(),
        org_depth: String(e.org || e.org_depth || "").trim(),
        empStatus: String(e.empStatus || "").trim(),
      };
      T.push(n);
      level ? E.push({ ...n, excludedLevel: level }) : A.push(n);
    }
    return { filterMode: mode, option: k, active: _, excluded: E, available: A, allCount: T.length };
  }
  let allocationPool;
  function _(t, n, s, o) {
    const r = n || h(),
      a =
        void 0 !== s
          ? s
          : (function () {
              const e = c("surveyProdEmpStatus");
              return e && !e.disabled ? String(e.value || "").trim() : "";
            })(),
      i = void 0 !== o ? !!o : !!l.includeExcluded,
      d = (function (e, t) {
        let n = "جميع المواقع";
        return (
          "قويسنا" === e
            ? (n = "قويسنا")
            : "بنها_قليوب" === e
              ? (n = "بنها وقليوب")
              : "باقي_المواقع" === e && (n = "باقي المواقع"),
          t ? `${n} (${t})` : n
        );
      })(r, a),
      p = g(r);
    const signature = Array.isArray(t) ? null : distributionInputs(r);
    if (signature) signature[9] = a;
    let pool;
    if (signature && matchingDistributionInputs(allocationPool?.signature, signature)) pool = allocationPool.pool;
    else {
      pool = distributionPool(t, r, a);
      if (signature) allocationPool = { signature, pool };
    }
    const { filterMode: m, option: k, active: _, excluded: E, available: A, allCount } = pool;
    const C = i ? [...A, ...E] : A,
      M = S(r),
      F = C.length;
    let I = 0,
      O = 0,
      R = 0;
    const P = M.map((t, n) => {
      const s = (t.isCustom ? t.customName : t.name || "").trim(),
        o = Math.max(0, Math.min(e, Math.floor(Number(t.requested) || 0))),
        r = I,
        a = Math.max(F - r, 0),
        i = "" !== s && o > 0,
        d = i ? Math.min(o, a) : 0,
        l = d > 0 ? C.slice(r, r + d) : [];
      i && ((I += d), (O += o), (R += d));
      let c = "idle",
        p = "—";
      return (
        "" === s && o > 0
          ? ((c = "warn"), (p = "اختر اسم الموظف"))
          : "" !== s &&
            o > 0 &&
            (o > a ? ((c = "warn"), (p = `المطلوب أكبر من المتاح — هيوصله ${u(d)} فقط`)) : ((c = "ok"), (p = "تمام"))),
        {
          index: n + 1,
          row: t,
          effectiveName: s,
          requested: o,
          offset: r,
          availableForEmp: a,
          actualCount: d,
          cases: l,
          statusType: c,
          statusText: p,
        }
      );
    });
    return {
      regionKey: r,
      empStatusFilter: a,
      includeExcluded: i,
      sectorLabel: _ ? `${d} · ${_}` : d,
      filterMode: m,
      filterValue: _,
      filterOptions: k,
      allowedEmployees: p,
      openCount: allCount,
      excludedRows: E,
      availableRows: C,
      netAvailable: F,
      totalRequested: O,
      totalAssigned: R,
      remaining: Math.max(F - R, 0),
      computedRows: P,
    };
  }
  const T = (() => {
    const e = new Uint32Array(256);
    for (let t = 0; t < 256; t++) {
      let n = t;
      for (let e = 0; e < 8; e++) n = 1 & n ? 3988292384 ^ (n >>> 1) : n >>> 1;
      e[t] = n >>> 0;
    }
    return e;
  })();
  function E(e) {
    let t = 4294967295;
    for (let n = 0; n < e.length; n++) t = T[255 & (t ^ e[n])] ^ (t >>> 8);
    return (4294967295 ^ t) >>> 0;
  }
  function A(e) {
    const t = new TextEncoder(),
      n = [],
      s = [];
    let o = 0;
    for (const r of e) {
      const e = t.encode(r.name),
        a = "string" == typeof r.content ? t.encode(r.content) : r.content,
        i = E(a),
        d = new Uint8Array(30 + e.length),
        l = new DataView(d.buffer);
      (l.setUint32(0, 67324752, !0),
        l.setUint16(4, 20, !0),
        l.setUint16(6, 2048, !0),
        l.setUint16(8, 0, !0),
        l.setUint16(10, 0, !0),
        l.setUint16(12, 21537, !0),
        l.setUint32(14, i, !0),
        l.setUint32(18, a.length, !0),
        l.setUint32(22, a.length, !0),
        l.setUint16(26, e.length, !0),
        l.setUint16(28, 0, !0),
        d.set(e, 30),
        n.push(d, a));
      const c = new Uint8Array(46 + e.length),
        p = new DataView(c.buffer);
      (p.setUint32(0, 33639248, !0),
        p.setUint16(4, 20, !0),
        p.setUint16(6, 20, !0),
        p.setUint16(8, 2048, !0),
        p.setUint16(10, 0, !0),
        p.setUint16(12, 0, !0),
        p.setUint16(14, 21537, !0),
        p.setUint32(16, i, !0),
        p.setUint32(20, a.length, !0),
        p.setUint32(24, a.length, !0),
        p.setUint16(28, e.length, !0),
        p.setUint16(30, 0, !0),
        p.setUint16(32, 0, !0),
        p.setUint16(34, 0, !0),
        p.setUint16(36, 0, !0),
        p.setUint32(38, 0, !0),
        p.setUint32(42, o, !0),
        c.set(e, 46),
        s.push(c),
        (o += d.length + a.length));
    }
    const r = s.reduce((e, t) => e + t.length, 0),
      a = new Uint8Array(22),
      i = new DataView(a.buffer);
    (i.setUint32(0, 101010256, !0),
      i.setUint16(4, 0, !0),
      i.setUint16(6, 0, !0),
      i.setUint16(8, e.length, !0),
      i.setUint16(10, e.length, !0),
      i.setUint32(12, r, !0),
      i.setUint32(16, o, !0),
      i.setUint16(20, 0, !0));
    const d = o + r + a.length,
      l = new Uint8Array(d);
    let c = 0;
    for (const e of n) (l.set(e, c), (c += e.length));
    for (const e of s) (l.set(e, c), (c += e.length));
    return (l.set(a, c), l);
  }
  function L(e) {
    return String(e ?? "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }
  function C(e, t) {
    let n =
        String(e || "موظف")
          .replace(/[\\/*?:[\]]/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 31) || "موظف",
      s = n,
      o = 2;
    for (; t.has(s.toLowerCase()); ) {
      const e = ` (${o++})`;
      s = n.slice(0, Math.max(1, 31 - e.length)) + e;
    }
    return (t.add(s.toLowerCase()), s);
  }
  function M(e, t, n) {
    return `<c r="${e}" t="inlineStr" s="${n}"><is><t xml:space="preserve">${L(t)}</t></is></c>`;
  }
  function F(e, t, n) {
    return `<c r="${e}" s="${n}"><v>${Number(t || 0)}</v></c>`;
  }
  function I(e, t, n, s, o) {
    const r = o ? ' t="str"' : "",
      a = null != n ? `<v>${L(n)}</v>` : "";
    return `<c r="${e}"${r} s="${s}"><f>${L(t)}</f>${a}</c>`;
  }
  function O(e, t, n, s) {
    const o = Math.max(303, 3 + e.cases.length),
      r = [15, 26, 18, 16, 14, 18, 22, 14, 18, 18, 15, 18, 22, 4, 14, 14]
        .map((e, t) => `<col min="${t + 1}" max="${t + 1}" width="${e}" customWidth="1"/>`)
        .join(""),
      i = [],
      d = [
        M("A1", "الموظف:", 1),
        M("B1", e.effectiveName, 1),
        M("C1", "", 1),
        M("D1", "", 1),
        M("E1", "القطاع:", 1),
        M("F1", t, 1),
        M("G1", "العدد المطلوب:", 1),
        F("H1", e.requested, 2),
        M("I1", "المتاح فعليًا:", 1),
        F("J1", e.availableForEmp, 2),
        M("K1", "تم عمل استبيان", 1),
        M("L1", "رفض الاستبيان", 1),
        M("M1", "مؤجل", 1),
        M("N1", "لم يرد", 1),
        M("O1", "مغلق", 1),
        M("P1", "نسبة الإنجاز", 1),
      ];
    i.push(`<row r="1" ht="28" customHeight="1">${d.join("")}</row>`);
    const l = [
      I("K2", `COUNTIF(L4:L${o},"تم عمل استبيان")`, 0, 4, !1),
      I("L2", `COUNTIF(L4:L${o},"رفض الاستبيان")`, 0, 4, !1),
      I("M2", `COUNTIF(L4:L${o},"مؤجل")`, 0, 4, !1),
      I("N2", `COUNTIF(L4:L${o},"لم يرد")`, 0, 4, !1),
      I("O2", `COUNTIF(L4:L${o},"مغلق")`, 0, 4, !1),
      I("P2", "IF(ISNUMBER(H1),IF(H1>0,K2/H1,0),0)", 0, 5, !1),
    ];
    i.push(`<row r="2" ht="24" customHeight="1">${l.join("")}</row>`);
    const c = [
      "sap",
      "fullname",
      "nid",
      "work_mob",
      "رابط الاتصال",
      "workplace",
      "job_ar",
      "org_depth",
      "القطاع",
      "الموظف المسؤول",
      "تاريخ التشغيل",
      "موقف الاستبيان",
      "ملاحظات",
    ].map((e, t) =>
      M(
        `${(function (e) {
          let t = "",
            n = e + 1;
          for (; n > 0; ) {
            const e = (n - 1) % 26;
            ((t = String.fromCharCode(65 + e) + t), (n = Math.floor((n - 1) / 26)));
          }
          return t;
        })(t)}3`,
        e,
        1,
      ),
    );
    (i.push(`<row r="3" ht="28" customHeight="1">${c.join("")}</row>`),
      e.cases.forEach((s, o) => {
        const r = 4 + o,
          a = !!s.work_mob,
          d = [
            M(`A${r}`, s.sap, 3),
            M(`B${r}`, s.fullname, 3),
            M(`C${r}`, s.nid, 3),
            M(`D${r}`, s.work_mob, 3),
            a ? I(`E${r}`, `IF(D${r}="","",HYPERLINK("tel:"&D${r},"📞 اتصال"))`, "📞 اتصال", 6, !0) : M(`E${r}`, "", 4),
            M(`F${r}`, s.workplace, 3),
            M(`G${r}`, s.job_ar, 3),
            M(`H${r}`, s.org_depth, 3),
            M(`I${r}`, t, 3),
            M(`J${r}`, e.effectiveName, 3),
            M(`K${r}`, n, 3),
            M(`L${r}`, "", 3),
            M(`M${r}`, "", 3),
          ];
        i.push(`<row r="${r}" ht="22" customHeight="1">${d.join("")}</row>`);
      }));
    const p = `"${a.join(",")}"`;
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n  <dimension ref="A1:P${Math.max(3, 3 + e.cases.length)}"/>\n  <sheetViews>\n    <sheetView${s ? ' tabSelected="1"' : ""} rightToLeft="1" workbookViewId="0"/>\n  </sheetViews>\n  <sheetFormatPr defaultRowHeight="22"/>\n  <cols>${r}</cols>\n  <sheetData>${i.join("")}</sheetData>\n  <mergeCells count="1"><mergeCell ref="B1:D1"/></mergeCells>\n  <dataValidations count="1">\n    <dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="0" sqref="L4:L${o}">\n      <formula1>${L(p)}</formula1>\n    </dataValidation>\n  </dataValidations>\n</worksheet>`;
  }
  function R(e) {
    const t = e.computedRows.filter((e) => e.actualCount > 0);
    if (!t.length) return null;
    const n = k(),
      s = new Set(),
      o = t.map((t, o) => ({
        name: C(t.effectiveName, s),
        rId: `rId${o + 1}`,
        sheetId: o + 1,
        path: `xl/worksheets/sheet${o + 1}.xml`,
        xml: O(t, e.sectorLabel, n, 0 === o),
      })),
      r = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n  <Default Extension="xml" ContentType="application/xml"/>\n  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\n  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>\n  ${o.map((e) => `<Override PartName="/${e.path}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}\n</Types>`,
      a = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\n  <workbookPr defaultThemeVersion="166925"/>\n  <sheets>\n    ${o.map((e) => `<sheet name="${L(e.name)}" sheetId="${e.sheetId}" r:id="${e.rId}"/>`).join("")}\n  </sheets>\n</workbook>`,
      i = `rId${o.length + 1}`;
    return {
      bytes: A([
        { name: "[Content_Types].xml", content: r },
        {
          name: "_rels/.rels",
          content:
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\n</Relationships>',
        },
        { name: "xl/workbook.xml", content: a },
        {
          name: "xl/_rels/workbook.xml.rels",
          content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n  ${o.map((e) => `<Relationship Id="${e.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${e.sheetId}.xml"/>`).join("")}\n  <Relationship Id="${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>\n</Relationships>`,
        },
        {
          name: "xl/styles.xml",
          content:
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\n  <fonts count="3">\n    <font><b/><sz val="11"/><color rgb="FF000000"/><name val="Sakkal Majalla"/></font>\n    <font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Sakkal Majalla"/></font>\n    <font><b/><u/><sz val="11"/><color rgb="FF1155CC"/><name val="Sakkal Majalla"/></font>\n  </fonts>\n  <fills count="3">\n    <fill><patternFill patternType="none"/></fill>\n    <fill><patternFill patternType="gray125"/></fill>\n    <fill><patternFill patternType="solid"><fgColor rgb="FF365F91"/><bgColor indexed="64"/></patternFill></fill>\n  </fills>\n  <borders count="3">\n    <border><left/><right/><top/><bottom/><diagonal/></border>\n    <border>\n      <left style="thin"><color rgb="FF1F385C"/></left>\n      <right style="thin"><color rgb="FF1F385C"/></right>\n      <top style="thin"><color rgb="FF1F385C"/></top>\n      <bottom style="thin"><color rgb="FF1F385C"/></bottom>\n    </border>\n    <border>\n      <left style="thin"><color rgb="FFD9D9D9"/></left>\n      <right style="thin"><color rgb="FFD9D9D9"/></right>\n      <top style="thin"><color rgb="FFD9D9D9"/></top>\n      <bottom style="thin"><color rgb="FFD9D9D9"/></bottom>\n    </border>\n  </borders>\n  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>\n  <cellXfs count="7">\n    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>\n    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>\n    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n    <xf numFmtId="49" fontId="0" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n    <xf numFmtId="0" fontId="0" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n    <xf numFmtId="10" fontId="0" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n    <xf numFmtId="0" fontId="2" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>\n  </cellXfs>\n</styleSheet>',
        },
        ...o.map((e) => ({ name: e.path, content: e.xml })),
      ]),
      filename: `تقرير_توزيع_الاستبيان_${n}.xlsx`,
      sheetCount: o.length,
    };
  }
  let P = null;
  function B(e) {
    let t = c("svdToast");
    (t || ((t = document.createElement("div")), (t.id = "svdToast"), (t.className = "svd-toast"), document.body.appendChild(t)),
      (t.textContent = e),
      t.classList.add("is-show"),
      clearTimeout(P),
      (P = setTimeout(() => t.classList.remove("is-show"), 3200)));
  }
  function D() {
    l.selectedSurveyCard = null;
    const e = c("opmSurveyTreeV2");
    e &&
      e.querySelectorAll(".svt-card-selected").forEach((e) => {
        (e.classList.remove("svt-card-selected"), e.removeAttribute("aria-pressed"));
      });
  }
  function U(e) {
    const t = c("opmSurveyTreeV2");
    if (!t) return;
    if (
      (t.querySelectorAll(".svt-card-selected").forEach((e) => {
        (e.classList.remove("svt-card-selected"), e.removeAttribute("aria-pressed"));
      }),
      !e)
    )
      return void (l.selectedSurveyCard = null);
    l.selectedSurveyCard = e;
    const n = `[data-svt-open-people="${e}"], [data-svt-pending="${e}"]`,
      s = t.querySelector(n);
    s && (s.classList.add("svt-card-selected"), s.setAttribute("aria-pressed", "true"));
  }
  let N = !1;
  function q() {
    if (N) return;
    const e = c("opmSurveyTreeV2");
    e &&
      ((N = !0),
      e.addEventListener("click", (e) => {
        if (e.target.closest("#svtPeopleClose")) return void D();
        if (e.target.closest("#svtShowMonthPeople")) return void U("month");
        const t = e.target.closest("[data-svt-open-people]");
        if (t) return void U(t.dataset.svtOpenPeople);
        const n = e.target.closest("[data-svt-pending]");
        n && U(n.dataset.svtPending);
      }));
  }
  function j() {
    if(m()){c("svdOpenTrigger")?.remove();return true;}
    const e = c("svtSourceSlot");
    if (!e) return !1;
    let t = c("svdOpenTrigger");
    return (
      t ||
        ((t = document.createElement("button")),
        (t.type = "button"),
        (t.id = "svdOpenTrigger"),
        (t.className = "svd-trigger-btn"),
        t.setAttribute("aria-label", "فتح توزيع الاستبيان"),
        (t.innerHTML = `${d.distribute}<span>توزيع الاستبيان</span><span class="svd-trigger-count" id="svdTriggerCount">—</span>`),
        t.addEventListener("click", () => {
          f(h()) && ((l.mode = "distribute"), H());
        }),
        e.appendChild(t)),
      !0
    );
  }
  function V() {
    ("monitor" !== l.mode || l.previewOpen) &&
      ((l.mode = "monitor"), (l.previewOpen = !1), H(), window.__OPM_SURVEY_TREE_V2__?.refresh?.());
  }
  let monitorTimer;
  let monitorCount;
  let monitorGeneration = 0;
  function distributionInputs(region) {
    const source =
      (l.qcOverlayOpen || m()) && window.__ALL_DATA_MASTER?.length
        ? window.__ALL_DATA_MASTER
        : typeof DATA !== "undefined" && Array.isArray(DATA)
          ? DATA
          : window.DATA;
    const select = c("surveyProdEmpStatus");
    return [
      source,
      source?.length || 0,
      source?.[0],
      source?.[source.length - 1],
      window.__dataRevision || 0,
      window.__opmScopedRevision || 0,
      window.__opmReferenceRevision || 0,
      window.__opmAuthSid?.(),
      region,
      select?.disabled ? "" : String(select?.value || "").trim(),
      l.filterMode,
      l.filterValue,
      l.includeExcluded,
    ];
  }
  function matchingDistributionInputs(one, two) {
    return one?.length === two.length && one.every((value, index) => value === two[index]);
  }
  function cancelDistributionMonitor() {
    clearTimeout(monitorTimer);
    monitorCount = allocationPool = null;
    monitorGeneration++;
    const label = c("svdTriggerCount");
    if (label) label.textContent = "—";
  }
  function showMonitorCount(region) {
    const inputs = distributionInputs(region);
    if (matchingDistributionInputs(monitorCount?.inputs, inputs)) return;
    const turn = ++monitorGeneration;
    clearTimeout(monitorTimer);
    const label = c("svdTriggerCount");
    const current = () =>
      turn === monitorGeneration &&
      Boolean(window.__opmAuthSid?.()) &&
      document.body?.dataset.activeTab === "survey" &&
      !document.hidden &&
      matchingDistributionInputs(inputs, distributionInputs(h()));
    monitorTimer = setTimeout(async () => {
      if (!current()) return;
      const shared = !l.qcOverlayOpen && !m() ? window.__OPM_SURVEY_TREE_V2__?.indexFor(inputs[0]) : null;
      if (!shared && !l.qcOverlayOpen && !m()) return;
      const rows = shared?.openRows || b(region);
      const status = inputs[9],
        field = inputs[10] === "empStatus" ? "empStatus" : "workplace",
        selected = inputs[11],
        includeExcluded = inputs[12];
      const all = new Set(),
        filtered = new Set();
      let count = 0,
        countSelected = 0,
        found = false,
        deadline = performance.now() + 5;
      for (let index = 0; index < rows.length; index++) {
        const row = rows[index];
        if (row && (!status || String(row.empStatus || "").trim() === status) && (shared || w(row))) {
          const sap = $(row.sap || row.SAP),
            eligible = includeExcluded || !y(row);
          if (!sap || !all.has(sap)) {
            if (eligible) count++;
            if (sap) all.add(sap);
          }
          if (selected && String(row[field] || "").trim() === selected) {
            found = true;
            if (!sap || !filtered.has(sap)) {
              if (eligible) countSelected++;
              if (sap) filtered.add(sap);
            }
          }
        }
        if ((index & 127) === 127 && performance.now() >= deadline) {
          if (window.scheduler?.yield) await window.scheduler.yield();
          else await new Promise((resolve) => setTimeout(resolve, 0));
          if (!current()) return;
          deadline = performance.now() + 5;
        }
      }
      if (!current()) return;
      monitorCount = { inputs };
      if (label) label.textContent = u(found ? countSelected : count);
    }, 90);
  }
  function H() {
    if (l.scheduled) cancelAnimationFrame(l.scheduled);
    l.scheduled = 0;
    if (document.documentElement.classList.contains("el-auth-locked") || !window.__opmAuthSid?.()) return;
    if(m()){c("svDistSection")?.setAttribute("hidden","");c("svdOpenTrigger")?.remove();return;}
    if (
      document.activeElement?.matches("[data-svd-req]") &&
      l.mode === "distribute" &&
      document.body.dataset.activeTab === "survey"
    )
      return;
    const n = c("surveyWorkspaceShell"),
      s = c("svDistSection");
    if (!s || (!n && !l.qcOverlayOpen)) return;
    if (!l.qcOverlayOpen && document.body?.dataset.activeTab !== "survey") {
      n?.classList.remove("svd-dist-active");
      document.body?.classList.remove("svd-dist-page-active");
      s.hidden = true;
      return;
    }
    (j(), q());
    const o = h(),
      r = f(o),
      a = c("svdOpenTrigger");
    (a && (a.hidden = !r), r || "distribute" !== l.mode || ((l.mode = "monitor"), (l.previewOpen = !1)));
    const g = ("distribute" === l.mode || l.qcOverlayOpen) && r;
    if (
      (n && n.classList.toggle("svd-dist-active", g),
      document.body?.classList.toggle("svd-dist-page-active", g),
      (s.hidden = !g),
      !g)
    ) {
      if (r) showMonitorCount(o);
      const host = c("svtPeopleHost");
      if (host?.hidden && l.selectedSurveyCard) D();
      return;
    }
    restoreDraft();
    const notice = c("svdDraftNotice");
    if (notice) notice.textContent = draftNotice;
    const i = _(),
      v = c("svdTriggerCount");
    if (v) v.textContent = u(i.netAvailable);
    c("svdTopScope").textContent = i.sectorLabel;
    const b = c("svdQcRegionSwitch"),
      sb = c("svdSmartFilterBar");
    sb && (sb.style.display = l.qcOverlayOpen || m() ? "flex" : "none");
    b &&
      ((b.style.display = l.qcOverlayOpen || m() ? "inline-flex" : "none"),
      b.querySelectorAll("[data-svd-qc-region]").forEach((e) => {
        const t = e.dataset.svdQcRegion === o;
        ((e.style.background = t ? "#0a3a40" : "transparent"),
          (e.style.color = t ? "#fff" : "inherit"),
          e.setAttribute("aria-pressed", String(t)));
      }));
    const w = c("svdBackBtn")?.querySelector("span");
    w && (w.textContent = l.qcOverlayOpen ? "العودة لعيادات قويسنا" : "العودة لصفحة الاستبيانات");
    const y = c("svdModeWorkplace"),
      x = c("svdModeEmpStatus"),
      $ = c("svdFilterValSelect");
    if (y && x) {
      const e = "empStatus" !== i.filterMode;
      ((y.style.background = e ? "#0a3a40" : "transparent"),
        (y.style.color = e ? "#fff" : "inherit"),
        (x.style.background = e ? "transparent" : "#0a3a40"),
        (x.style.color = e ? "inherit" : "#fff"));
    }
    if ($) {
      const e = [
        `<option value="">${"empStatus" === i.filterMode ? "الكل — جميع مواقف التشغيل" : "الكل — جميع أماكن العمل (Work Place)"}</option>`,
      ].concat(
        (i.filterOptions || []).map(
          ([e, t]) => `<option value="${p(e)}"${e === i.filterValue ? " selected" : ""}>${p(e)} (${u(t)})</option>`,
        ),
      );
      (($.innerHTML = e.join("")), ($.value = i.filterValue || ""));
    }
    c("svdTopSubtitle").textContent = i.includeExcluded
      ? "الخدمة مفتوحة شاملة المستويات القيادية"
      : "الخدمة مفتوحة بعد استبعاد المستويات القيادية";
    const S = i.netAvailable > 0 ? Math.min(100, Math.round((i.totalAssigned / i.netAvailable) * 100)) : 0;
    ((c("svdKpiNet").textContent = u(i.netAvailable)),
      (c("svdKpiNetSub").textContent = `موزّع ${u(i.totalAssigned)} من ${u(i.netAvailable)} (${S}%)`),
      (c("svdKpiMeterFill").style.width = `${S}%`),
      (c("svdKpiOpen").textContent = u(i.openCount)),
      (c("svdKpiExcluded").textContent = u(i.excludedRows.length)),
      (c("svdKpiAssigned").textContent = u(i.totalAssigned)),
      (c("svdKpiRemaining").textContent = u(i.remaining)));
    const T = c("svdKpiExcludedBtn");
    if (T) {
      (T.classList.toggle("is-selected", l.previewOpen && "__excluded__" === l.previewTab),
        T.classList.toggle("is-included-mode", i.includeExcluded));
      const e = c("svdKpiExcludedSub");
      e &&
        (e.textContent = i.includeExcluded
          ? "مضمّنون حالياً في التوزيع"
          : l.previewOpen && "__excluded__" === l.previewTab
            ? "الجدول مفتوح بالأسفل"
            : "اضغط لعرض الجدول");
    }
    const E = c("svdIncludeExcludedBtn");
    if (E) {
      const e = i.excludedRows.length;
      ((E.disabled = 0 === e && !i.includeExcluded),
        E.classList.toggle("is-on", i.includeExcluded),
        E.setAttribute("aria-pressed", String(i.includeExcluded)),
        (E.innerHTML = i.includeExcluded
          ? `${d.check}<span>المستبعدون داخل التوزيع (${u(e)})</span>`
          : `${d.shieldPlus}<span>إدخال المستبعدين للشغل (${u(e)})</span>`));
    }
    const A = c("svdExportBtn");
    A &&
      ((A.disabled = 0 === i.totalAssigned),
      (A.innerHTML =
        i.totalAssigned > 0
          ? `${d.download}<span>تنزيل الإكسيل (${u(i.totalAssigned)} حالة)</span>`
          : `${d.download}<span>تنزيل تقرير الإكسيل (.xlsx)</span>`));
    const L = c("svdTableBody"),
      C = new Set(i.computedRows.map((e) => (e.row.isCustom ? "" : (e.row.name || "").trim())).filter(Boolean));
    (i.computedRows.length
      ? (L.innerHTML = i.computedRows
          .map((t) => {
            const n = (t.row.name || "").trim(),
              s = [
                '<option value="">— اختر الموظف —</option>',
                ...i.allowedEmployees.map((e) => {
                  const s = C.has(e) && e !== n,
                    o = !t.row.isCustom && e === n;
                  return `<option value="${p(e)}"${o ? " selected" : ""}${s ? " disabled" : ""}>${p(e)}${s ? " (مختار)" : ""}</option>`;
                }),
                `<option value="__custom__"${t.row.isCustom ? " selected" : ""}>+ اسم آخر...</option>`,
              ].join(""),
              o = t.row.isCustom
                ? `<input type="text" class="svd-input svd-input-custom" data-svd-custom="${p(t.row.id)}" value="${p(t.row.customName || "")}" placeholder="اكتب الاسم...">`
                : "",
              r =
                "ok" === t.statusType
                  ? `<span class="svd-status-ok">${d.check}<span>${p(t.statusText)}</span></span>`
                  : "warn" === t.statusType
                    ? `<span class="svd-status-warn">${p(t.statusText)}</span>`
                    : '<span class="svd-status-muted">—</span>';
            return `<tr data-row-id="${p(t.row.id)}">\n          <td><span class="svd-row-idx">${t.index}</span></td>\n          <td>\n            <div class="svd-emp-cell">\n              <select class="svd-select" data-svd-emp="${p(t.row.id)}" aria-label="اسم الموظف">${s}</select>\n              ${o}\n            </div>\n          </td>\n          <td><span class="svd-sector-tag">${p(i.sectorLabel)}</span></td>\n          <td>\n            <input type="text" inputmode="numeric" autocomplete="off" dir="ltr" class="svd-input svd-input-num" data-svd-req="${p(t.row.id)}"\n              data-maximum="${e}"\n              value="${t.row.requested || ""}" placeholder="0" aria-label="العدد المطلوب">\n          </td>\n          <td><span class="svd-num">${u(t.offset)}</span></td>\n          <td><span class="svd-num">${u(t.availableForEmp)}</span></td>\n          <td><span class="svd-num-pill ${t.actualCount > 0 ? "is-actual" : "is-zero"}">${u(t.actualCount)}</span></td>\n          <td>${r}</td>\n          <td>\n            <div class="svd-row-actions">\n              <button type="button" class="svd-icon-btn" data-svd-preview="${p(t.row.id)}" ${0 === t.actualCount ? "disabled" : ""}>${d.eye}<span>معاينة</span></button>\n              <button type="button" class="svd-icon-btn is-del" data-svd-del="${p(t.row.id)}" title="حذف الصف" aria-label="حذف الصف">${d.close}</button>\n            </div>\n          </td>\n        </tr>`;
          })
          .join(""))
      : (L.innerHTML =
          '<tr><td colspan="9" class="svd-empty-row">اضغط على <strong>إضافة موظف</strong> للبدء في توزيع حالات الخدمة المفتوحة.</td></tr>'),
      (function (e) {
        const n = c("svdPreviewCard"),
          s = c("svdPreviewTabs"),
          o = c("svdPreviewHead"),
          r = c("svdPreviewBody"),
          a = c("svdPreviewPager");
        if (!(n && s && o && r)) return;
        const i = e.computedRows.filter((e) => e.actualCount > 0),
          v = e.excludedRows.length > 0;
        if (!l.previewOpen || (!i.length && !v)) return void (n.hidden = !0);
        n.hidden = !1;
        const m = new Set(i.map((e) => e.row.id));
        v && m.add("__excluded__");
        m.has(l.previewTab) || ((l.previewTab = i.length ? i[0].row.id : "__excluded__"), (l.previewPage = 1));
        s.innerHTML = [
          ...i.map(
            (e) =>
              `<button type="button" class="svd-preview-tab${l.previewTab === e.row.id ? " is-active" : ""}" data-svd-ptab="${p(e.row.id)}">\n          <span>${p(e.effectiveName)}</span><span>(${u(e.actualCount)})</span>\n        </button>`,
          ),
          v
            ? `<button type="button" class="svd-preview-tab is-excluded-tab${"__excluded__" === l.previewTab ? " is-active" : ""}" data-svd-ptab="__excluded__">\n            <span>مستبعد المستويات</span><span>(${u(e.excludedRows.length)})</span>\n          </button>`
            : "",
        ].join("");
        const h = l.previewSearch.trim().toLowerCase(),
          f = k();
        if ("__excluded__" === l.previewTab) {
          o.innerHTML =
            "<tr>\n        <th>#</th><th>sap</th><th>fullname</th><th>nid</th><th>work_mob</th>\n        <th>workplace</th><th>job_ar</th><th>org_depth</th><th>المستوى المستبعد</th>\n      </tr>";
          let n = e.excludedRows;
          h &&
            (n = n.filter((e) =>
              [e.sap, e.fullname, e.nid, e.work_mob, e.workplace, e.job_ar, e.org_depth, e.excludedLevel].some((e) =>
                String(e || "")
                  .toLowerCase()
                  .includes(h),
              ),
            ));
          const s = Math.max(1, Math.ceil(n.length / t));
          l.previewPage = Math.min(Math.max(1, l.previewPage), s);
          const i = (l.previewPage - 1) * t,
            d = n.slice(i, i + t);
          return (
            (r.innerHTML = d.length
              ? d
                  .map(
                    (e, t) =>
                      `<tr>\n            <td>${i + t + 1}</td>\n            <td>${p(e.sap || "—")}</td>\n            <td>${p(e.fullname || "—")}</td>\n            <td>${p(e.nid || "—")}</td>\n            <td>${p(e.work_mob || "—")}</td>\n            <td>${p(e.workplace || "—")}</td>\n            <td>${p(e.job_ar || "—")}</td>\n            <td>${p(e.org_depth || "—")}</td>\n            <td><span class="svd-status-warn">${p(e.excludedLevel)}</span></td>\n          </tr>`,
                  )
                  .join("")
              : '<tr><td colspan="9" class="svd-empty-row">لا توجد نتائج مطابقة للبحث.</td></tr>'),
            void (a.innerHTML = K(n.length, l.previewPage, s))
          );
        }
        const g = i.find((e) => e.row.id === l.previewTab);
        if (!g) return;
        o.innerHTML =
          "<tr>\n      <th>#</th><th>sap</th><th>fullname</th><th>nid</th><th>work_mob</th><th>رابط الاتصال</th>\n      <th>workplace</th><th>job_ar</th><th>org_depth</th><th>القطاع</th><th>الموظف المسؤول</th><th>تاريخ التشغيل</th>\n    </tr>";
        let b = g.cases;
        h &&
          (b = b.filter((e) =>
            [e.sap, e.fullname, e.nid, e.work_mob, e.workplace, e.job_ar, e.org_depth].some((e) =>
              String(e || "")
                .toLowerCase()
                .includes(h),
            ),
          ));
        const w = Math.max(1, Math.ceil(b.length / t));
        l.previewPage = Math.min(Math.max(1, l.previewPage), w);
        const y = (l.previewPage - 1) * t,
          x = b.slice(y, y + t);
        ((r.innerHTML = x.length
          ? x
              .map(
                (t, n) =>
                  `<tr>\n          <td>${y + n + 1}</td>\n          <td>${p(t.sap || "—")}</td>\n          <td>${p(t.fullname || "—")}</td>\n          <td>${p(t.nid || "—")}</td>\n          <td>${p(t.work_mob || "—")}</td>\n          <td>${t.work_mob ? `<a class="svd-tel-link" href="tel:${p(t.work_mob)}">${d.phone}<span>اتصال</span></a>` : "—"}</td>\n          <td>${p(t.workplace || "—")}</td>\n          <td>${p(t.job_ar || "—")}</td>\n          <td>${p(t.org_depth || "—")}</td>\n          <td>${p(e.sectorLabel)}</td>\n          <td><strong>${p(g.effectiveName)}</strong></td>\n          <td>${p(f)}</td>\n        </tr>`,
              )
              .join("")
          : '<tr><td colspan="12" class="svd-empty-row">لا توجد نتائج مطابقة للبحث.</td></tr>'),
          (a.innerHTML = K(b.length, l.previewPage, w)));
      })(i));
  }
  function K(e, t, n) {
    return 0 === e
      ? ""
      : `<span>إجمالي المعروض: <strong>${u(e)}</strong> حالة (صفحة ${t} من ${n})</span>\n      <div class="svd-actions">\n        <button type="button" class="svd-icon-btn" data-svd-page="${t - 1}" ${t <= 1 ? "disabled" : ""}>السابق</button>\n        <button type="button" class="svd-icon-btn" data-svd-page="${t + 1}" ${t >= n ? "disabled" : ""}>التالي</button>\n      </div>`;
  }
  function z() {
    if (!l.ready || l.scheduled || document.hidden) return;
    if (!l.qcOverlayOpen && document.body?.dataset.activeTab !== "survey" && l.mode === "monitor") return;
    l.scheduled = requestAnimationFrame(() => {
      l.scheduled = 0;
      H();
    });
  }
  function W() {
    const e = h(),
      t = S(e),
      n = g(e),
      s = new Set(t.map((e) => (e.isCustom ? "" : (e.name || "").trim())).filter(Boolean)),
      o = n.find((e) => !s.has(e)) || "";
    (t.push({ id: "r_" + l.nextRowId++, name: o, customName: "", isCustom: !1, requested: 0 }), v(), H());
  }
  function Q() {
    const e = h(),
      t = g(e),
      n = S(e),
      s = new Set(n.map((e) => (e.isCustom ? "" : (e.name || "").trim())).filter(Boolean)),
      o = t.filter((e) => !s.has(e));
    o.length
      ? (1 !== n.length || n[0].name || n[0].customName || n[0].requested || (n.length = 0),
        o.forEach((e) => {
          n.push({ id: "r_" + l.nextRowId++, name: e, customName: "", isCustom: !1, requested: 0 });
        }),
        v(),
        H())
      : B("كل موظفي هذا القطاع مضافون بالفعل في الجدول");
  }
  function Y() {
    const t = _(),
      n = t.computedRows.filter((e) => "" !== e.effectiveName);
    if (!n.length) return void B("اختر موظفاً واحداً على الأقل أولاً");
    if (0 === t.netAvailable) return void B("لا توجد حالات متاحة للتوزيع حالياً");
    const s = n.length,
      o = Math.min(e, Math.floor(t.netAvailable / s));
    let r = t.netAvailable - o * s;
    (n.forEach((t) => {
      const n = r > 0 && o < e ? 1 : 0;
      (n && r--, (t.row.requested = o + n));
    }),
      v(),
      H(),
      B(`تم التوزيع المتساوي على ${s} موظف بدون تكرار`));
  }
  function X() {
    ((l.includeExcluded = !l.includeExcluded),
      H(),
      B(
        l.includeExcluded
          ? "تم إدخال المستبعدين (المستويات القيادية) ضمن المتاح للتوزيع"
          : "تم إعادة استبعاد المستويات القيادية من التوزيع",
      ));
  }
  function J() {
    const e = h(),
      t = g(e);
    ((l.rowsByRegion[e] = [{ id: "r_" + l.nextRowId++, name: t[0] || "", customName: "", isCustom: !1, requested: 0 }]),
      (l.previewOpen = !1),
      (l.previewTab = ""),
      v(),
      H());
  }
  function Z() {
    if (m() || !window.__opmAuthSid?.() || document.documentElement.classList.contains("el-auth-locked") ||
      l.mode !== "distribute" || !f(h())) return;
    const invalid = document.querySelector("[data-svd-req]:invalid");
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    const e = _();
    if (0 !== e.totalAssigned)
      try {
        const t = R(e);
        if (!t) return;
        const n = new Blob([t.bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
          s = URL.createObjectURL(n),
          o = document.createElement("a");
        ((o.href = s),
          (o.download = t.filename),
          document.body.appendChild(o),
          o.click(),
          o.remove(),
          setTimeout(() => URL.revokeObjectURL(s), 4e3),
          B(`تم تنزيل تقرير الإكسيل (${t.sheetCount} شيت موظف)`));
      } catch (e) {
        (console.error("Survey distribution Excel export failed:", e), B("حدث خطأ أثناء تجهيز ملف الإكسيل"));
      }
    else B("لا توجد حالات موزعة لتصديرها");
  }
  function G() {
    if(m()){c("svdOpenTrigger")?.remove();return true;}
    const t = c("surveyWorkspaceShell");
    if (!t) return !1;
    if (c("svDistSection")) return (j(), q(), !0);
    restoreDraft();
    const s = document.createElement("section");
    if (
      ((s.id = "svDistSection"),
      (s.className = "svd-section"),
      (s.hidden = !0),
      (s.innerHTML = `\n      <div class="svd-topbar" aria-label="شريط التحكم في توزيع الاستبيانات">\n        <div class="svd-topbar-right">\n          <button type="button" id="svdBackBtn" class="svd-back-btn">\n            ${d.back}\n            <span>العودة لصفحة الاستبيانات</span>\n          </button>\n        </div>\n\n        <div class="svd-topbar-center">\n          <h2>توزيع الاستبيانات</h2>\n          <small id="svdTopSubtitle">الخدمة مفتوحة بعد استبعاد المستويات القيادية</small>\n        </div>\n\n        <div class="svd-topbar-scope">\n          <span>النطاق الحالي</span>\n          <strong id="svdTopScope">جميع المواقع</strong>\n        </div>\n      </div>\n\n      <div id="svdSmartFilterBar" style="display:none;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:14px;background:var(--surface,#fff);border:1px solid rgba(15,23,42,.08)">\n        <div id="svdQcRegionSwitch" style="display:none;align-items:center;gap:6px;flex-wrap:wrap">\n          <span style="font-size:12px;font-weight:800;color:#64748b">النطاق:</span>\n          <button type="button" data-svd-qc-region="قويسنا" style="border:1px solid rgba(15,23,42,.12);border-radius:9px;padding:5px 12px;font:800 12px inherit;cursor:pointer">قويسنا</button>\n          <button type="button" data-svd-qc-region="بنها_قليوب" style="border:1px solid rgba(15,23,42,.12);border-radius:9px;padding:5px 12px;font:800 12px inherit;cursor:pointer">بنها + قليوب</button>\n        </div>\n        <div id="svdModeSwitcherWrap" style="display:none;align-items:center;gap:8px;flex-wrap:wrap;margin-inline-start:auto">\n          <span style="font-size:12px;font-weight:800;color:#64748b">تبديل التصفية:</span>\n          <div style="display:inline-flex;gap:3px;padding:3px;border-radius:10px;background:rgba(15,76,92,.07)">\n            <button type="button" id="svdModeWorkplace" data-svd-fmode="workplace" style="border:none;border-radius:8px;padding:5px 11px;font:800 12px inherit;cursor:pointer">Work Place (مكان العمل)</button>\n            <button type="button" id="svdModeEmpStatus" data-svd-fmode="empStatus" style="border:none;border-radius:8px;padding:5px 11px;font:800 12px inherit;cursor:pointer">موقف التشغيل</button>\n          </div>\n          <select id="svdFilterValSelect" aria-label="اختيار قيمة التصفية" style="min-width:210px;max-width:300px;padding:6px 10px;border-radius:10px;border:1px solid rgba(15,23,42,.14);font:700 12.5px inherit;background:var(--surface,#fff);color:inherit">\n            <option value="">الكل</option>\n          </select>\n        </div>\n      </div>\n\n      <div class="svd-kpi-strip" aria-label="ملخص حالات التوزيع">\n        <div class="svd-kpi-cell is-hero">\n          <div class="svd-kpi-hero-top">\n            <small>المتاح الصافي للتوزيع</small>\n            <span class="svd-kpi-sub" id="svdKpiNetSub">موزّع 0 من 0 (0%)</span>\n          </div>\n          <strong id="svdKpiNet">0</strong>\n          <span class="svd-meter"><i id="svdKpiMeterFill"></i></span>\n        </div>\n\n        <div class="svd-kpi-cell is-open">\n          <small>الخدمة مفتوحة</small>\n          <strong id="svdKpiOpen">0</strong>\n          <span class="svd-kpi-sub">قبل استبعاد المستويات</span>\n        </div>\n\n        <button type="button" class="svd-kpi-cell is-clickable" id="svdKpiExcludedBtn" title="اضغط لفتح أو إغلاق جدول المستبعدين">\n          <small>مستبعد (المستويات)</small>\n          <strong id="svdKpiExcluded">0</strong>\n          <span class="svd-kpi-sub" id="svdKpiExcludedSub">اضغط لعرض الجدول</span>\n        </button>\n\n        <div class="svd-kpi-cell is-assigned">\n          <small>إجمالي الموزّع</small>\n          <strong id="svdKpiAssigned">0</strong>\n          <span class="svd-kpi-sub">بدون تكرار</span>\n        </div>\n\n        <div class="svd-kpi-cell">\n          <small>المتبقي بدون توزيع</small>\n          <strong id="svdKpiRemaining">0</strong>\n          <span class="svd-kpi-sub">متاح للإضافة</span>\n        </div>\n      </div>\n\n      <div class="svd-panel">\n        <div class="svd-panel-head">\n          <div class="svd-panel-title">\n            <h3>جدول إدخال وتوزيع الموظفين</h3>\n            <span>حدد الموظفين والعدد المطلوب لكل موظف (حد أقصى 300 حالة) مع حساب الإزاحة تلقائياً</span>\n          </div>\n          <div class="svd-actions">\n            <button type="button" class="svd-btn svd-btn-soft" id="svdAddRowBtn">${d.plus}<span>إضافة موظف</span></button>\n            <button type="button" class="svd-btn" id="svdAddAllBtn">${d.users}<span>إضافة الكل</span></button>\n            <button type="button" class="svd-btn" id="svdEvenBtn">${d.equal}<span>توزيع متساوي</span></button>\n            <button type="button" class="svd-btn svd-btn-toggle" id="svdIncludeExcludedBtn" aria-pressed="false">${d.shieldPlus}<span>إدخال المستبعدين للشغل (0)</span></button>\n            <button type="button" class="svd-btn svd-btn-ghost" id="svdClearBtn">${d.trash}<span>مسح</span></button>\n            <button type="button" class="svd-btn svd-btn-primary" id="svdExportBtn" disabled>${d.download}<span>تنزيل تقرير الإكسيل (.xlsx)</span></button>\n          </div>\n        </div>\n\n        <div class="svd-table-wrap">\n          <table class="svd-table">\n            <thead>\n              <tr>\n                <th>#</th>\n                <th>اسم الموظف</th>\n                <th>القطاع</th>\n                <th>العدد المطلوب</th>\n                <th>الإزاحة</th>\n                <th>المتاح فعليًا</th>\n                <th>سيستلم فعلياً</th>\n                <th>الحالة</th>\n                <th>إجراءات</th>\n              </tr>\n            </thead>\n            <tbody id="svdTableBody"></tbody>\n          </table>\n        </div>\n      </div>\n\n      <div class="svd-panel" id="svdPreviewCard" hidden>\n        <div class="svd-preview-head">\n          <div class="svd-preview-tabs" id="svdPreviewTabs"></div>\n          <div class="svd-actions">\n            <div class="svd-search-wrap">\n              ${d.search}\n              <input type="search" id="svdPreviewSearch" class="svd-search-input" placeholder="بحث بالاسم أو SAP أو الرقم القومي أو التليفون...">\n            </div>\n            <button type="button" class="svd-icon-btn" id="svdClosePreviewBtn" title="إغلاق المعاينة">${d.close}<span>إغلاق</span></button>\n          </div>\n        </div>\n        <div class="svd-table-wrap">\n          <table class="svd-table svd-preview-table">\n            <thead id="svdPreviewHead"></thead>\n            <tbody id="svdPreviewBody"></tbody>\n          </table>\n        </div>\n        <div class="svd-pager" id="svdPreviewPager"></div>\n      </div>\n    `),
      t.prepend(s),
      c("svdTopSubtitle").insertAdjacentHTML("afterend", '<small role="status" id="svdDraftNotice"></small>'),
      j(),
      q(),
      !c("svdOpenTrigger") || !N)
    ) {
      const e = new MutationObserver(() => {
        const t = j();
        (q(), t && N && (e.disconnect(), z()));
      });
      (e.observe(t, { childList: !0, subtree: !0 }), window.addEventListener("pagehide", () => e.disconnect(), { once: !0 }));
    }
    (c("svdBackBtn").addEventListener("click", () => {
      l.qcOverlayOpen ? te() : V();
    }),
      c("svdQcRegionSwitch")?.addEventListener("click", (e) => {
        const t = e.target.closest("[data-svd-qc-region]");
        t && ((l.qcRegion = t.dataset.svdQcRegion), (l.filterValue = ""), (l.previewPage = 1), H());
      }),
      c("svdModeWorkplace")?.addEventListener("click", () => {
        ((l.filterMode = "workplace"), (l.filterValue = ""), (l.previewPage = 1), H());
      }),
      c("svdModeEmpStatus")?.addEventListener("click", () => {
        ((l.filterMode = "empStatus"), (l.filterValue = ""), (l.previewPage = 1), H());
      }),
      c("svdFilterValSelect")?.addEventListener("change", (e) => {
        ((l.filterValue = e.target.value || ""), (l.previewPage = 1), H());
      }),
      c("svdAddRowBtn").addEventListener("click", W),
      c("svdAddAllBtn").addEventListener("click", Q),
      c("svdEvenBtn").addEventListener("click", Y),
      c("svdIncludeExcludedBtn").addEventListener("click", X),
      c("svdClearBtn").addEventListener("click", J),
      c("svdExportBtn").addEventListener("click", Z),
      c("svdKpiExcludedBtn").addEventListener("click", () => {
        if (l.previewOpen && "__excluded__" === l.previewTab) return ((l.previewOpen = !1), void H());
        ((l.previewOpen = !0), (l.previewTab = "__excluded__"), (l.previewPage = 1), H());
      }),
      c("svdClosePreviewBtn").addEventListener("click", () => {
        ((l.previewOpen = !1), H());
      }),
      c("svdPreviewSearch").addEventListener("input", (e) => {
        ((l.previewSearch = e.target.value || ""), (l.previewPage = 1), H());
      }),
      c("svdTableBody").addEventListener("keydown", (event) => {
        if (event.target.matches("[data-svd-req]") && event.key === "Enter") {
          event.preventDefault();
          event.target.blur();
        }
      }),
      c("svdTableBody").addEventListener("focusout", (event) => {
        const field = event.target.closest("[data-svd-req]");
        if (!field) return;
        if (!field.validity.valid) {
          window.uiToast?.(field.validationMessage);
          field.reportValidity();
          return;
        }
        setTimeout(H, 0);
      }),
      c("svdTableBody").addEventListener("change", (e) => {
        const t = e.target.closest("[data-svd-emp]");
        if (t) {
          const e = t.dataset.svdEmp,
            n = S(h()).find((t) => t.id === e);
          n &&
            ("__custom__" === t.value
              ? ((n.isCustom = !0), (n.name = ""))
              : ((n.isCustom = !1), (n.name = t.value), (n.customName = "")),
            v(),
            H());
        }
      }),
      c("svdTableBody").addEventListener("input", (t) => {
        const n = t.target.closest("[data-svd-req]");
        if (n) {
          const t = n.dataset.svdReq,
            s = S(h()).find((e) => e.id === t);
          if (s) {
            const value = OPM27Rules.digits(n.value).trim();
            const valid = /^\d*$/.test(value) && Number(value) <= e;
            n.setCustomValidity(valid ? "" : "اكتب عددًا صحيحًا بين 0 و" + e);
            n.setAttribute("aria-invalid", String(!valid));
            if (valid) {
              s.requested = Number(value);
              v();
            }
            c("svdExportBtn").disabled = !valid;
          }
          return;
        }
        const s = t.target.closest("[data-svd-custom]");
        if (s) {
          const e = s.dataset.svdCustom,
            t = S(h()).find((t) => t.id === e);
          if (t) {
            ((t.customName = s.value), v(), H());
            const n = document.querySelector(`[data-svd-custom="${e}"]`);
            if (n) {
              n.focus();
              try {
                n.setSelectionRange(n.value.length, n.value.length);
              } catch (e) {}
            }
          }
        }
      }),
      c("svdTableBody").addEventListener("click", (e) => {
        const t = e.target.closest("[data-svd-del]");
        if (t) {
          const e = t.dataset.svdDel,
            n = S(h()),
            s = n.findIndex((t) => t.id === e);
          return (-1 !== s && n.splice(s, 1), l.previewTab === e && (l.previewTab = ""), v(), void H());
        }
        const n = e.target.closest("[data-svd-preview]");
        n && ((l.previewOpen = !0), (l.previewTab = n.dataset.svdPreview), (l.previewPage = 1), H());
      }),
      c("svdPreviewTabs").addEventListener("click", (e) => {
        const t = e.target.closest("[data-svd-ptab]");
        t && ((l.previewTab = t.dataset.svdPtab), (l.previewPage = 1), H());
      }),
      c("svdPreviewPager").addEventListener("click", (e) => {
        const t = e.target.closest("[data-svd-page]");
        t && !t.disabled && ((l.previewPage = Number(t.dataset.svdPage) || 1), H());
      }),
      document.addEventListener("dashboardTabChanged", () => {
        (V(), z());
      }),
      document.addEventListener("click", (e) => {
        e.target.closest("[data-dashboard-tab], [data-nav-tab], .dash-tab") && V();
      }),
      document.addEventListener("dashboardRegionChanged", () => {
        (D(), z());
      }),
      c("surveyProdEmpStatus")?.addEventListener("change", z));
    for (const e of [
      "dataUpdated",
      "referenceWorkforceUpdated",
      "oncologyReferenceUpdated",
      "opmSurveyIndexUpdated",
      "visibilitychange",
    ])
      document.addEventListener(e, z);
    return ((l.ready = !0), z(), !0);
  }
  const ee = Object.freeze({
    version: "2.2.0",
    QWESNA_EMPLOYEES: s,
    BANHA_EMPLOYEES: o,
    ALL_EMPLOYEES: r,
    isDistributionAllowedForRegion: f,
    getEmployeesForRegion: g,
    computeModel: (...args)=>typeof document!=="undefined"&&m()?null:_(...args),
    buildXlsxBytes: (...args)=>typeof document!=="undefined"&&m()?null:R(...args),
    refresh: z,
    openDistribution: () => {
      f(h()) && ((l.mode = "distribute"), H());
    },
    openMonitor: V,
  });
  if ("undefined" != typeof window) {
    window.__OPM_SURVEY_DISTRIBUTION_V1__ = ee;
    const e = () => {
      if (G()) return;
      const e = new MutationObserver(() => {
          G() && e.disconnect();
        }),
        t = document.querySelector("main.wrap") || document.body;
      (e.observe(t, { childList: !0, subtree: !0 }), window.addEventListener("pagehide", () => e.disconnect(), { once: !0 }));
    };
    document.addEventListener("elAuthStateChanged", event => {
      if (!event.detail?.locked && !m()) {
        if (!l.ready) e();
        restoreDraft();
        z();
        return;
      }
      if (l.scheduled) cancelAnimationFrame(l.scheduled);
      l.scheduled = 0;
      cancelDistributionMonitor();
      draftSession = draftKey = draftNotice = "";
      Object.assign(l, {
        rowsByRegion: {}, nextRowId: 1, mode: "monitor", includeExcluded: false, previewOpen: false,
        previewSearch: "", previewTab: "", previewPage: 1, filterValue: "", filterMode: "workplace",
      });
      if (l.qcOverlayOpen) te();
      D();
      c("surveyWorkspaceShell")?.classList.remove("svd-dist-active");
      document.body.classList.remove("svd-dist-page-active");
      c("svDistSection")?.setAttribute("hidden", "");
      c("svdOpenTrigger")?.remove();
      for (const id of ["svdPreviewHead","svdPreviewBody","svdPreviewPager","svdPreviewTabs","svdTableBody","svdDraftNotice","svdFilterValSelect"])
        c(id)?.replaceChildren();
      if (c("svdPreviewSearch")) c("svdPreviewSearch").value = "";
    });
    "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", e, { once: !0 }) : e();
  }
  function te() {
    const e = c("svdQcOverlay"),
      t = c("svDistSection");
    ((l.qcOverlayOpen = !1),
      (l.mode = "monitor"),
      (l.previewOpen = !1),
      e && (e.hidden = !0),
      t && t._origParent && (t._origParent.insertBefore(t, t._origNext || null), (t.hidden = !0)),
      H());
  }
  window.OPM_SURVEY_DIST = Object.assign(window.OPM_SURVEY_DIST || {}, {
    openFromQc: function () {
      if(m())return;
      c("svDistSection") || G();
      const e = c("svDistSection");
      if (!e) return;
      const t = (function () {
        let e = c("svdQcOverlay");
        return (
          e ||
          ((e = document.createElement("div")),
          (e.id = "svdQcOverlay"),
          (e.dir = "rtl"),
          (e.hidden = !0),
          (e.style.cssText =
            "position:fixed;inset:0;z-index:9990;background:var(--bg,#f4f6f5);overflow:auto;padding:18px 22px 40px"),
          document.body.appendChild(e),
          e)
        );
      })();
      (e._origParent || ((e._origParent = e.parentNode), (e._origNext = e.nextSibling)),
        t.appendChild(e),
        (t.hidden = !1),
        (l.qcOverlayOpen = !0),
        (l.mode = "distribute"),
        (e.hidden = !1),
        H());
    },
    closeToQc: te,
    render: H,
  });
})();
