(() => {
  "use strict";

  const number = new Intl.NumberFormat("en-US");
  const percent = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
  const known = value => Number.isSafeInteger(value) && value >= 0;
  const format = value => known(value) ? number.format(value) : "—";
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const ratio = (part, total) => known(part) && known(total) && total > 0 && part <= total
    ? 100 * part / total : null;
  const sum = values => values.every(known) ? values.reduce((total, value) => total + value, 0) : null;
  const series = {
    fit: "FIT",
    psa: "PSA"
  };

  function card(title, subtitle, content, className = "") {
    return `<section class="jc-card ${className}">
      <header><h4>${title}</h4>${subtitle ? `<p>${subtitle}</p>` : ""}</header>
      ${content}
    </section>`;
  }

  function metric(label, value, unit = "") {
    return `<div><dt>${label}</dt><dd><bdi>${format(value)}</bdi>${unit ? ` <small>${unit}</small>` : ""}</dd></div>`;
  }

  function track(width, className = "") {
    return `<span class="jc-track" aria-hidden="true"><i class="${className}" style="--jc-width:${width ?? 0}%"></i></span>`;
  }

  function split(items, total) {
    if (!known(total) || !items.every(([, value]) => known(value)) || sum(items.map(([, value]) => value)) !== total) return "";
    return `<div class="jc-split">
      <div class="jc-track" aria-hidden="true">${items.map(([, value, tone]) =>
        `<i class="${tone}" style="--jc-width:${ratio(value, total) ?? 0}%"></i>`
      ).join("")}</div>
      <dl class="jc-legend">${items.map(([label, value, tone]) =>
        `<div><dt><i class="${tone}" aria-hidden="true"></i>${label}</dt><dd><bdi>${format(value)}</bdi></dd></div>`
      ).join("")}</dl>
    </div>`;
  }

  function rows(items, scale, showPercent = false) {
    return `<ul class="jc-rows">${items.map(({ label, value, total = scale, attrs = "" }) => {
      const width = ratio(value, total);
      const content = `<span>${label}</span>${track(width)}<strong><bdi>${showPercent
        ? width === null ? "—" : percent.format(width) + "%"
        : format(value)}</bdi></strong>${showPercent ? `<small><bdi>${format(value)} / ${format(total)}</bdi></small>` : ""}`;
      return `<li>${attrs ? `<button type="button" ${attrs}>${content}</button>` : `<div>${content}</div>`}</li>`;
    }).join("")}</ul>`;
  }

  function surveyChart(model) {
    const years = model.years.map(year => ({
      label: `<bdi>${escape(year)}</bdi>`,
      value: model.surveyByYear(year),
      attrs: `data-jy-year="${escape(year)}" aria-pressed="${year === model.year}"`
    }));
    return card("الاستبيانات حسب السنة", "الأطوال تقارن القيم السنوية. قد يظهر الشخص في أكثر من سنة.",
      rows(years, Math.max(0, ...years.map(year => year.value ?? 0))));
  }

  function testsChart(model) {
    const groups = Object.keys(series).filter(key => model.kind === "all" || model.kind === key);
    const analytics = groups.map(key => [key, model.tests[key]]);
    const hasAnalytics = analytics.some(([, data]) => data);
    const result = analytics.map(([key, data]) => {
      const base = model.cohort?.tests?.[key];
      const detail = `<h5><bdi>${series[key]}</bdi></h5>`;
      const statuses = data ? split([
        ["نتيجة مسجّلة", data.recorded, "teal"],
        ["نُفّذ بلا نتيجة", data.awaiting, "blue"],
        ["لم يُنفّذ", data.notPerformed, "amber"]
      ], data.opened) : "";
      const counts = data ? "" : `<dl class="jc-legend">${metric("مطلوب", base?.requested)}${metric("بتنفيذ مسجّل", base?.executedPeople)}${metric("لديه نتيجة", base?.resultPeople)}</dl>`;
      return `<div class="jc-chart-group">${detail}${statuses}${counts}${data ? `<p class="jc-note">المفتوح <bdi>${format(data.opened)}</bdi></p>` : ""}</div>`;
    }).join("");
    return card("التحاليل", hasAnalytics ? "توزيع السجلات المفتوحة حسب المرحلة، لكل نوع تحليل." : "أعداد الأشخاص حسب المرحلة في الملخص الأساسي.", result, "jc-lane-tests");
  }

  function clinicalChart(model) {
    const items = Object.entries(model.services).map(([key, label]) => {
      const service = model.cohort?.services?.[key];
      return {
        label: escape(label), value: service?.completed, total: service?.people,
        attrs: `data-jy-service="${key}" aria-pressed="${key === model.focusService}"`
      };
    });
    return card("الفحوصات والمتابعة", "نسبة المكتمل من الأشخاص المسجّلين لكل خدمة. قد يظهر الشخص في أكثر من خدمة.",
      rows(items, null, true), "jc-lane-clinical");
  }

  function labsChart(model) {
    const coverage = model.labMetric === "coverage";
    const filtered = model.providers.filter(provider => model.provider === "all" || provider.key === model.provider);
    const items = filtered.map(({ key, label, data }) => ({
      label: escape(label), value: data?.recorded, total: coverage ? data?.opened : undefined,
      attrs: `data-jy-provider="${key}" aria-pressed="${key === model.provider}"`
    })).sort((first, second) => {
      const firstValue = coverage ? ratio(first.value, first.total) : first.value;
      const secondValue = coverage ? ratio(second.value, second.total) : second.value;
      return (secondValue ?? -1) - (firstValue ?? -1);
    });
    return card(coverage ? "نسبة تسجيل النتائج حسب الجهة" : "النتائج المسجّلة حسب الجهة",
      model.hasAnalytics ? "نفس نطاق سنة فتح التحليل." : "توزيع الجهات يحتاج تفاصيل إضافية من بوابة MOH.",
      model.hasAnalytics ? rows(items, Math.max(0, ...items.map(item => item.value ?? 0)), coverage) : "",
      "jc-lane-labs");
  }

  function resultsChart(model) {
    const keys = Object.keys(series).filter(key => model.kind === "all" || model.kind === key);
    const groups = keys.map(key => {
      const data = model.tests[key];
      return data ? `<div class="jc-chart-group"><h5><bdi>${series[key]}</bdi></h5>${split([
        ["سلبي / ضمن الحد", data.negative, "teal"],
        ["إيجابي / مرتفع", data.positive, "amber"],
        ["مراجعة", data.review, "purple"]
      ], data.recorded)}</div>` : "";
    }).join("");
    return groups ? card("توزيع النتائج المسجّلة", "كل شريط يمثّل جميع النتائج المسجّلة لنوع التحليل.", groups) : "";
  }

  function details(page, model) {
    const charts = {
      survey: () => surveyChart(model),
      tests: () => `<div class="jc-grid">${testsChart(model)}${resultsChart(model)}</div>`,
      clinical: () => clinicalChart(model),
      labs: () => labsChart(model)
    };
    return charts[page] ? `<div class="jc-report jc-detail">${charts[page]()}</div>` : "";
  }

  window.OPMJourneyCharts = Object.freeze({ details });
})();
