/* Screening journey: source verification, survey, analysis, clinical and lab reports. */
(function () {
  'use strict';
  const panel = document.getElementById('opmJourneyPanel');
  const initiatives = document.getElementById('initiativeActions');
  if (!panel || !initiatives) return;

  const serviceNames = {
    scope: 'منظار القولون',
    prostate: 'فحص تأكيد البروستاتا',
    cervix: 'فحص عنق الرحم',
    lung: 'الأشعة المقطعية للرئة',
    smoking: 'الإقلاع عن التدخين'
  };
  const messages = {
    bad_op: 'تحديث البوابة مطلوب لتفعيل قراءة MOH.',
    wrong_protocol: 'تحديث البوابة مطلوب لتفعيل قراءة MOH.',
    moh_missing: 'تبويب MOH غير موجود في المصنف المرتبط.',
    moh_schema: 'ترتيب الأعمدة في MOH غير مطابق لبنية بيانات الرحلة.',
    moh_empty: 'تعذر العثور على سجلات استبيان صالحة في MOH.',
    moh_reconciliation: 'فشل تدقيق تطابق الإجماليات بالمصدر؛ لم نعرض أرقامًا غير متطابقة.',
    busy: 'جارٍ تجهيز ملخص MOH.',
    moh_verifying: 'جارٍ التحقق من تبويب MOH. آخر ملخص مؤكد متاح للعرض.',
    moh_changed: 'البيانات قيد التحديث في MOH. جارٍ إعادة المحاولة.',
    moh_read_failed: 'البوابة متصلة، وتعذرت قراءة تبويب MOH. جرّب التحديث أو شغّل اختبار الرحلة في البوابة.',
    gateway_config: 'رابط نشر بوابة Google Apps Script غير مهيأ.',
    gateway_response: 'رابط النشر لم يرجع بيانات الرحلة. راجع رابط البوابة وإعدادات النشر.',
    source_delayed: 'التحقق من MOH يستغرق وقتًا أطول. المحاولة التالية تلقائية.',
    timeout: 'استغرقت قراءة ملخص MOH وقتًا أطول من المعتاد. يمكنك إعادة التحديث.',
    offline: 'الاتصال غير متاح حاليًا.',
    network: 'تعذر التحقق من MOH حاليًا.'
  };
  const number = new Intl.NumberFormat('en-US');
  const decimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
  const cairoTime = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    timeZone: 'Africa/Cairo', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'
  });
  const icons = {
    refresh: '<path d="M20 10a8 8 0 0 0-14-5L3 8m0 0h5M3 8V3m1 11a8 8 0 0 0 14 5l3-3m0 0h-5m5 0v5"/>',
    chart: '<path d="M3 19V5m0 14h18M7 15v-4m5 4V7m5 8v-5"/>',
    survey: '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V2h6v2M9 10h6m-6 4h6m-6 4h3"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',
    lab: '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M7 16h10"/>',
    clinical: '<path d="M4 13h4l2-5 3 9 2-4h5"/><rect x="2" y="3" width="20" height="18" rx="5"/>',
    people: '<circle cx="10" cy="7" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 4a3 3 0 0 1 0 6m3 10v-2a5 5 0 0 0-2-4"/>',
    chevrons: '<path d="m12 6-6 6 6 6m6-12-6 6 6 6"/>',
    building: '<path d="M3 21h18M5 21V9h5v12m1 0V4h8v17M14 8h2m-2 4h2m-2 4h2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 5h6"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    arrow: '<path d="M19 12H5m6-6-6 6 6 6"/>',
    alert: '<path d="M12 8v4m0 4h.01M10.4 4.9 3.2 18a1.3 1.3 0 0 0 1.2 2h15.2a1.3 1.3 0 0 0 1.2-2L13.6 4.9a1.8 1.8 0 0 0-3.2 0Z"/>'
  };
  const VERIFY_MS = 60000;
  const transientReasons = new Set(['busy','moh_verifying','moh_changed']);
  const SUMMARY_TIMEOUT_MS = 85000;
  const SLOW_NOTICE_MS = 15000;
  const RETAIN_MS = 72 * 3600000;
  const CACHE_PREFIX = 'opm:journey:moh:last-verified:';
  function initialState() {
    return {
      data: null, analytics: null, focusService: 'scope', page: 'executive', year: 'all',
      provider: 'all', kind: 'all', labKind: 'all', clinicalTime: 'cohort', clinicalFinding: '', labMetric: 'volume', matrix: null, resultTrendYear: '',
      flowFocus: '', overviewExam: 'all', testRingMode: 'outcomes',
      hash: '', checkedAt: '', verifiedAt: '', error: '', nextCheck: 0, failures: 0, pendingSince: 0, requestedPeek: false
    };
  }

  const state = initialState();
  let timer, flight, view, renderedData, endpoint = '', slow = false, leaving = false;
  let navReady = document.readyState !== 'loading';

  function isAdmin() {
    const html = document.documentElement;
    return html.dataset.elAuthRole === 'admin' && !html.classList.contains('el-auth-locked');
  }

  function isOpen() {
    const { activeTab, activeInitiative, checkupsOpen } = document.body.dataset;
    return isAdmin() && activeTab === 'journey' && activeInitiative !== 'chronic' && checkupsOpen !== '1';
  }

  function count(value) {
    return Number.isSafeInteger(value) && value >= 0;
  }

  function fmt(value) {
    return count(value) ? number.format(value) : '—';
  }

  function validSnapshot(data) {
    if (data?.schema !== 3 || data.mode !== 'aggregated' ||
        !Array.isArray(data.years) || !data.years.length || !data.events) return false;
    return [data.overall, ...data.years.map(year => /^\d{4}$/.test(year) && data.cohorts?.[year])]
      .every(cohort => cohort && count(cohort.surveyPeople) && count(cohort.surveyRecords) &&
        count(cohort.follow?.highTotalPersons) && count(cohort.follow?.documented) &&
        count(cohort.follow?.withoutEvidence) &&
        cohort.follow.documented + cohort.follow.withoutEvidence === cohort.follow.highTotalPersons &&
        cohort.tests?.fit && cohort.tests?.psa && Object.keys(serviceNames).every(key => count(cohort.services?.[key]?.people)) &&
        cohort.follow.fit && cohort.follow.psa);
  }

  function validReceipt(hash, checkedAt) {
    const age = Date.now() - Date.parse(checkedAt);
    return /^[0-9a-f]{64}$/.test(hash || '') && age >= -120000 && age <= RETAIN_MS;
  }

  function validMOH(data) {
    return data?.metadata?.sourceSheet === 'MOH' && data.metadata.source === 'Google Sheets' && validSnapshot(data);
  }

  function storageKey() {
    return CACHE_PREFIX + endpoint;
  }

  function reportRevision(analytics) {
    return Number.isSafeInteger(analytics?.analysis?.rulesRevision) ? analytics.analysis.rulesRevision : 0;
  }

  function storedSnapshot(storage) {
    try {
      const record = JSON.parse(window[storage].getItem(storageKey()) || 'null');
      const checked = Date.parse(record?.checkedAt);
      if (!record || !/^[0-9a-f]{64}$/.test(record.hash || '') ||
          !Number.isFinite(checked) || checked > Date.now() + 120000 || !validMOH(record.data)) return null;
      const analytics = validAnalytics(record.data.analytics) ? record.data.analytics : null;
      return {...record, analytics, revision: reportRevision(analytics)};
    } catch (_) { return null; }
  }

  function restoreSnapshot() {
    if (!endpoint || state.data) return;
    const records = ['localStorage','sessionStorage'].map(storedSnapshot).filter(Boolean);
    records.sort((a,b) => b.revision - a.revision || Date.parse(b.checkedAt) - Date.parse(a.checkedAt));
    const record = records[0];
    if (!record) return;
    const prior = Date.parse(record.verifiedAt);
    const verifiedAt = Number.isFinite(prior) && prior <= Date.now() + 120000 && prior >= Date.parse(record.checkedAt)
      ? record.verifiedAt : record.checkedAt;
    Object.assign(state, {data:record.data,analytics:record.analytics,hash:record.hash,checkedAt:record.checkedAt,verifiedAt,error:'moh_verifying'});
  }

  function setEndpoint() {
    const configured = String(window.OPM_GATEWAY_URL || window.OPM_CONFIG?.gateway || '');
    if (configured === endpoint) return;
    flight?.abort();
    endpoint = configured;
    Object.assign(state, {data:null,analytics:null,hash:'',checkedAt:'',verifiedAt:'',error:'',nextCheck:0,failures:0,pendingSince:0,requestedPeek:false});
    restoreSnapshot();
  }

  function saveSnapshot() {
    if (!endpoint || !state.data || !state.hash) return;
    const record = JSON.stringify({hash:state.hash,checkedAt:state.checkedAt,verifiedAt:state.verifiedAt,data:state.data});
    for (const storage of ['localStorage','sessionStorage']) {
      const existing = storedSnapshot(storage);
      const revision = reportRevision(state.analytics);
      if (existing && (existing.revision > revision || existing.revision === revision && Date.parse(existing.checkedAt) > Date.parse(state.checkedAt))) continue;
      try { window[storage].setItem(storageKey(), record); } catch (_) {}
    }
  }

  const pages = {
    executive: { title: 'الملخص التنفيذي', icon: 'chart' },
    survey: { title: 'الاستبيانات', icon: 'survey' },
    tests: { title: 'التحاليل', icon: 'lab' },
    clinical: { title: 'الفحوصات والمتابعة', icon: 'clinical' },
    labs: { title: 'المعامل', icon: 'building' }
  };

  const serviceOutcomes = {
    scope: [['نتيجة منظار طبيعية', 'normal'], ['اشتباه مسجّل', 'suspect']],
    prostate: [['نتيجة طبيعية مسجّلة', 'normal'], ['اشتباه أو نتيجة غير طبيعية', 'suspect']],
    cervix: [['نتيجة سلبية', 'negative'], ['نتيجة إيجابية', 'positive']],
    lung: [['أشعة طبيعية', 'normal'], ['اشتباه أو نتيجة غير طبيعية', 'suspect']],
    smoking: [['تلقّوا خدمة', 'smokingServed'], ['تحويل لعيادة حسب النتيجة', 'smokingReferred']]
  };

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char =>
      ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  }

  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      icons[name] + '</svg>';
  }

  function analysisIcon(key, fallback) {
    return window.__opmAnalysisMetricIcon?.(key) || icon(fallback);
  }

  function clinicalIcon(key) {
    return typeof window.__opmClinicalFollowup?.icon === 'function' ? window.__opmClinicalFollowup.icon(key) : icon('clinical');
  }

  function createView() {
    panel.innerHTML = `
      <header class="jy-header">
        <div class="jy-heading"><span class="jy-icon">${icon('chart')}</span><h2 id="journeyTitle" tabindex="-1">رصد الكشف</h2></div>
        <div class="jy-source">
          <div class="jy-source-status" id="journeySourceStatus" role="status">
            <span class="jy-source-dot" aria-hidden="true"></span>
            <div><strong id="journeySourceLabel"></strong><small id="journeySourceDate"></small></div>
          </div>
          <button type="button" class="jy-button" id="journeyRefresh" title="تحديث سجل MOH">${icon('refresh')}<span>تحديث</span></button>
        </div>
      </header>
      <div id="journeyToolbar" class="jy-toolbar">
        <div class="jy-nav" id="journeyPages" role="group" aria-label="صفحات رصد الكشف">
          ${Object.entries(pages).map(([key, entry]) => `
            <button type="button" data-jy-page="${key}" aria-pressed="false">
              ${icon(entry.icon)}<span>${entry.title}</span>
            </button>`).join('')}
        </div>
      </div>
      <p class="jy-notice" id="journeyNotice" role="status" hidden></p>
      <header id="journeyReportHead" class="jy-report-head">
        <div class="jy-report-identity">
          <span class="jy-icon" id="journeyReportIcon" aria-hidden="true"></span>
          <h3 id="journeyReportTitle" tabindex="-1"></h3>
        </div>
        <div class="jy-years" id="journeyYears">
          <label for="journeyYear" id="journeyYearLabel">السنة</label><select id="journeyYear"></select>
        </div>
      </header>
      <div class="jy-empty" id="journeyEmpty" role="status" hidden></div>
      <div id="journeyCanvas"></div>`;
    view = Object.fromEntries([...panel.querySelectorAll('[id]')].map(element => [element.id, element]));
  }

  function renderSource() {
    if (!view) return;
    const pending = transientReasons.has(state.error);
    const delayed = state.error && !pending;
    const checking = !!flight || pending;
    const label = state.error === 'offline' ? 'الاتصال غير متاح' : checking ? 'جارٍ التحقق' : delayed ? 'التحديث مؤجّل' : 'سجل MOH';
    const time = Date.parse(state.verifiedAt || state.checkedAt);
    const date = Number.isFinite(time) ? 'آخر تحقق ' + cairoTime.format(time) : '';
    const source = view.journeySourceStatus;
    source.dataset.state = checking ? 'checking' : delayed ? 'delayed' : state.data ? 'live' : 'loading';
    source.dataset.refreshing = String(!!flight);
    if (view.journeySourceLabel.textContent !== label) view.journeySourceLabel.textContent = label;
    if (view.journeySourceDate.textContent !== date) view.journeySourceDate.textContent = date;
    view.journeyRefresh.disabled = !!flight || navigator.onLine === false;
    view.journeyRefresh.setAttribute('aria-busy', String(!!flight));
    view.journeyRefresh.title = flight ? 'جارٍ التحقق من سجل MOH' : 'تحديث بيانات رصد الكشف';
    const notice = state.data && delayed && !checking ? (messages[state.error] || messages.network) : '';
    view.journeyNotice.hidden = !notice;
    if (view.journeyNotice.textContent !== notice) view.journeyNotice.textContent = notice;
  }

  function cohort() {
    return state.year === 'all' ? state.data?.overall : state.data?.cohorts?.[state.year];
  }

  function ratio(part, total) {
    return count(part) && count(total) && part <= total && total ? 100 * part / total : null;
  }

  function percent(part, total) {
    const share = ratio(part, total);
    return share === null ? '—' : decimal.format(share) + '%';
  }

  function meter(value, scale, tone = 'var(--brand)') {
    const width = count(value) && count(scale) && scale ? Math.min(100, 100 * value / scale) : 0;
    return `<span class="jy-meter" aria-hidden="true"><i style="width:${width.toFixed(2)}%;background:${tone}"></i></span>`;
  }

  function kpi(label, value, symbol, note = '', tone = '') {
    return `<article class="jy-kpi ${tone ? 'jy-tone-' + tone : ''}">
      <div class="jy-kpi-label"><span class="jy-icon">${symbol}</span><strong>${label}</strong></div>
      <bdi class="jy-kpi-value">${fmt(value)}</bdi>
      ${note ? `<small>${note}</small>` : ''}
    </article>`;
  }

  function sectionHeading(title, note = '', action = '') {
    return `<header class="jy-section-head"><div><h3>${title}</h3>${note ? `<p>${note}</p>` : ''}</div>${action}</header>`;
  }

  function originalLink(tab, label) {
    return `<button type="button" class="jy-button" data-jy-original="${tab}">${label}</button>`;
  }

  function table(headers, rows, label) {
    return `<div class="jy-table-scroll" tabindex="0" role="region" aria-label="${label}">
      <table class="jy-table"><thead><tr>${headers.map(title => `<th scope="col">${title}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([title, ...cells]) => `<tr><th scope="row">${title}</th>
        ${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>
    </div>`;
  }

  const baselineYears = ['2023', '2024', '2025', '2026'];
  const laboratories = {
    mokhtabar: { label: 'معامل المختبر', tone: 'teal' },
    borg: { label: 'معامل البرج', tone: 'amber' },
    ministry: { label: 'فرق الوزارة', tone: 'blue' },
    elaraby: { label: 'مجموعة شركات العربي', tone: 'violet' },
    unattributed: { label: 'جهة غير مسجلة', tone: 'slate' }
  };
  const labKeys = Object.keys(laboratories);
  const namedLabKeys = labKeys.filter(key=>key!=='unattributed');
  const kinds = ['fit', 'psa'];
  const measureKeys = ['opened', 'performed', 'recorded', 'negative', 'positive', 'review', 'undated', 'before', 'missingProvider'];
  function validSurvey(report) {
    if (!report || !['people', 'inside', 'outside'].every(key => count(report[key])) ||
        !count(report.questionnaires) || report.questionnaires !== report.inside + report.outside || !report.frequency) return false;
    const items = Object.entries(report.frequency);
    return items.every(([days, people]) => /^[1-9]\d*$/.test(days) && count(people)) &&
      items.reduce((sum, [, people]) => sum + people, 0) === report.people;
  }

  function validMeasures(report, openingYear) {
    if (!report || !measureKeys.every(key => count(report[key])) || !report.published ||
        report.opened < report.performed || report.performed < report.recorded || report.opened < report.missingProvider ||
        report.recorded !== report.negative + report.positive + report.review) return false;
    const entries = Object.entries(report.published);
    const reasons = Object.entries(report.reviewReasons || {});
    if (report.reviewReasons && (!reasons.every(([key,value]) => Object.hasOwn(reviewLabels,key) && count(value)) ||
        reasons.reduce((n,[,value]) => n+value,0) !== report.review)) return false;
    return entries.every(([year, value]) => /^\d{4}$/.test(year) && year >= openingYear && count(value)) &&
      entries.reduce((sum, [, n]) => sum + n, report.undated + report.before) === report.recorded;
  }

  function validAnalytics(report) {
    if (report?.version !== 2 || !Array.isArray(report.years) || !validSurvey(report.survey?.total)) return false;
    const years = report.years;
    const annual = report.survey?.annual || {};
    const summary = report.reconciliation || {};
    return new Set(years).size === years.length &&
      years.every(year => /^\d{4}$/.test(year) && validSurvey(annual[year]) &&
        labKeys.every(key => kinds.every(kind => {
          const cell = report.analysis?.cells?.[year]?.[key]?.[kind];
          return validMeasures(cell,year) && (reportRevision(report) < 3 || !!cell.reviewReasons);
        }))) &&
      years.reduce((sum,year)=>sum+annual[year].people,0) === report.survey.total.questionnaires &&
      report.period?.people === report.survey.total.people &&
      report.period?.questionnaires === report.survey.total.questionnaires &&
      summary.annualInsideOutside === true && summary.totalInsideOutside === true &&
      summary.labPerformedWithinOpened === true && summary.labResultsWithinPerformed === true &&
      Object.entries(report.survey.total.frequency).reduce((sum,[years,people]) => sum + Number(years)*people,0) === report.survey.total.questionnaires &&
      count(report.survey.total.uniqueInside) && count(report.survey.total.uniqueOutside) &&
      report.survey.total.uniqueInside + report.survey.total.uniqueOutside === report.survey.total.people &&
      years.every(year => annual[year].questionnaires === annual[year].people && count(annual[year].firstTime) &&
        count(annual[year].returning) && annual[year].firstTime + annual[year].returning === annual[year].people);
  }

  function reportYears() {
    return [...new Set([...baselineYears, ...(state.analytics?.years || state.data?.years || [])])].sort();
  }

  function historicalUnavailable() {
    const explanation = state.data?.analytics ? 'وصل ملخص غير مكتمل من مصدر MOH.' :
      state.data ? 'ملخص MOH الأساسي متاح؛ تفاصيل هذا المؤشر تحتاج إصدار البوابة الجديد.' : 'بانتظار قراءة MOH.';
    return `<div class="jy-card jy-unavailable"><span class="jy-icon">${icon('chart')}</span>
      <div><h3>بيانات الرحلة التاريخية</h3><p>${explanation}</p></div></div>`;
  }

  /* Read-only fallback for the verified schema-3 MOH summary already served by the
     site's original gateway. Values are never inferred from demo/test data. */
  function legacyBasis() {
    return `<p class="jy-legacy-note"><strong>بيانات MOH الأساسية:</strong> المؤشرات أدناه من الملخص المعتمد الحالي. الإسناد التفصيلي للمعامل، وعدّ الاستبيان الأول للشخص، وتكرار ارتفاعه عبر السنوات لا يمكن استنتاجها من هذا الملخص؛ تحتاج بوابة V12 المرفقة.</p>`;
  }
  function legacyYear(year) { return state.data?.cohorts?.[year] || null; }
  function legacyCurrent() { return state.year === 'all' ? state.data?.overall || null : legacyYear(state.year); }
  function legacyAnnual(label, extractor, hint) {
    const years = reportYears();
    const vals = years.map(y=>({year:y,value:legacyYear(y) ? extractor(legacyYear(y)) : null}));
    const maximum = Math.max(1,...vals.map(x=>count(x.value)?x.value:0));
    return `<section class="jy-card jy-v13-trend">${sectionHeading(label,hint)}<div class="jy-v13-rows">${vals.map(x=>
      `<button type="button" class="jy-v13-row" data-jy-year="${x.year}" aria-pressed="${state.year === x.year}">
      <bdi>${x.year}</bdi><span class="jy-v13-track"><i style="width:${count(x.value)?Math.max(x.value/maximum*100,x.value?1.5:0):0}%"></i></span><strong><bdi>${fmt(x.value)}</bdi></strong>
      </button>`).join('')}</div></section>`;
  }
  function legacyNavWarning(detail) {
    return `<div class="jy-card jy-v13-limited"><span class="jy-icon">${icon('alert')}</span><div>
      <strong>تفاصيل تتطلب تحديث البوابة</strong><p>${detail}</p></div></div>`;
  }
  function renderLegacySurvey() {
    const row = legacyCurrent();
    return `${reportControls('survey','سجلات الاستبيانات')}
      ${legacyBasis()}<div class="jy-kpis jy-kpis-three">
        ${kpi('أشخاص لديهم استبيان',row?.surveyPeople,icon('survey'),'الفريدون في النطاق المختار','teal')}
        ${kpi('سجلات الاستبيانات',row?.surveyRecords,icon('chart'),'قد تتكرر سجلات الشخص','blue')}
        ${kpi('مصنفون داخل المجموعة',row?.insidePeople,icon('building'),'وفق حقول الملخص الأساسي','teal')}
      </div><div class="jy-columns jy-columns-wide">
        ${legacyAnnual('أشخاص لديهم استبيان لكل سنة',r=>r.surveyPeople,'الأشخاص داخل كل سنة؛ لا تُجمع هذه القيم لاستخراج الأشخاص الفريدين عبر الفترة.')}
        ${legacyAnnual('سجلات الاستبيانات لكل سنة',r=>r.surveyRecords,'عدد السجلات وليس عدد الموظفين الفريدين.')}
      </div>${legacyNavWarning('تصنيف الاستبيانات المعتمدة لأول مرة داخل/خارج المجموعة وتكرار سنوات الفرد يحتاج ملخص التحليلات الجديد. والمتبقي المرحّل يحتاج مستهدفات سنوية موثقة.')}`;
  }
  function legacyAnalysisCard(key) {
    const current=legacyCurrent()?.tests?.[key];
    return `<section class="jy-card jy-analysis-card">${sectionHeading(`<bdi>${key.toUpperCase()}</bdi>`,key==='fit'?'الدم الخفي في البراز':'تحليل البروستاتا')}
    <dl class="jy-analysis-stats">${[
      ['requested','مطلوب لأشخاص'],['executedPeople','أشخاص بتنفيذ مسجّل'],['resultPeople','أشخاص ظهرت نتائجهم'],['awaiting','أشخاص بانتظار النتيجة'],
      ['highPeople','أشخاص بنتيجة مرتفعة'],['highEvents','نتائج مرتفعة مسجّلة']
    ].map(([field,name])=>`<div><dt>${name}</dt><dd><bdi>${fmt(current?.[field])}</bdi></dd></div>`).join('')}</dl>
    <div class="jy-test-outcomes">${[
      ['normalEvents','طبيعي','teal'],['highEvents','مرتفع','amber'],['reviewEvents','مراجعة','violet']
    ].map(([field,name,tone])=>`<span class="jy-source-name jy-ink-${tone}"><i aria-hidden="true"></i>${name}<bdi>${fmt(current?.[field])}</bdi></span>`).join('')}</div></section>`;
  }
  function renderLegacyTests() {
    return `${reportControls('tests','سجلات التحاليل')}
    ${legacyBasis()}<div class="jy-columns">${legacyAnalysisCard('fit')}${legacyAnalysisCard('psa')}</div>
    <div class="jy-columns jy-columns-wide">
      ${legacyAnnual('نتائج FIT المرتفعة حسب سنة الاستبيان',r=>r.tests.fit.highEvents,'عدد النتائج؛ يمكن أن يظهر الشخص أكثر من مرة.')}
      ${legacyAnnual('نتائج PSA المرتفعة حسب سنة الاستبيان',r=>r.tests.psa.highEvents,'عدد النتائج؛ ليس عدد الأشخاص الذين ارتفعت نتيجتهم مرارًا.')}
    </div>${legacyNavWarning('عدد الأشخاص الذين ارتفعت نتيجتهم مرتين أو أكثر، وربط ظهور النتيجة بسنتها الفعلية، يحتاج السجلات التاريخية في ملخص V12 وليس هذه المجاميع.')}`;
  }
  function renderLegacyLabs() {
    const row=legacyCurrent();
    return `${reportControls('dailyLab','سجلات المعامل')}
    ${legacyBasis()}<div class="jy-kpis jy-kpis-three">
      ${kpi('FIT · أشخاص بنتائج مسجّلة',row?.tests?.fit?.resultPeople,icon('lab'),'من ملخص MOH','teal')}
      ${kpi('PSA · أشخاص بنتائج مسجّلة',row?.tests?.psa?.resultPeople,icon('lab'),'من ملخص MOH','blue')}
      ${kpi('مجموع النتائج المسجلة',count(row?.tests?.fit?.resultEvents)&&count(row?.tests?.psa?.resultEvents)?row.tests.fit.resultEvents+row.tests.psa.resultEvents:null,icon('chart'),'عدد النتائج لا الأشخاص','amber')}
    </div><div class="jy-columns jy-columns-wide">
    ${legacyAnnual('نتائج FIT المسجّلة عبر السنوات',r=>r.tests.fit.resultEvents,'حسب سنة الاستبيان في ملخص MOH الأساسي')}
    ${legacyAnnual('نتائج PSA المسجّلة عبر السنوات',r=>r.tests.psa.resultEvents,'حسب سنة الاستبيان في ملخص MOH الأساسي')}
    </div>${legacyNavWarning('الملخص الأساسي لا يتضمن حقل جهة التحليل. لا يمكن توزيع الإجماليات على البرج والمختبر وفرق الوزارة ومجموعة شركات العربي قبل وصول ملخص V12؛ زر متابعة المعامل يعرض بيانات التشغيل المتاحة أصلًا.')}`;
  }
  function renderLegacyExecutive() {
    const row = legacyCurrent();
    return `<section class="jy-report jd-dashboard jd-v23 jv-dashboard j30-executive">
      ${executiveCards([
        ['survey',fmt(row?.surveyPeople),'شخص لديه استبيان'],
        ['tests',fmt(row?.resultAny),'شخص لديه نتيجة تحليل'],
        ['clinical',fmt(clinicalTotal(row,['result'])),'حالة بنتيجة مسجّلة'],
        ['labs','—','نسبة تسجيل النتائج بالمعامل']
      ])}
      ${legacyAnnual('المشاركة في الاستبيانات عبر السنوات',r=>r.surveyPeople,'عدد الأشخاص في كل سنة')}
      ${legacyBasis()}
    </section>`;
  }
  function renderAwaitingData() {
    if (!state.error || flight || transientReasons.has(state.error)) {
      return `<section class="jy-loading" role="status" aria-label="تحميل بيانات رصد الكشف">
        <div class="jy-loading-title"><span class="jy-loading-ring" aria-hidden="true"></span>
          <div><h3>جارٍ تحميل بيانات رصد الكشف</h3><p>${slow ? 'ما زلنا بانتظار رد المصدر.' : 'تجهيز أحدث ملخص من MOH.'}</p></div></div>
        <div class="jy-loading-grid" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      </section>`;
    }
    const link = state.page === 'survey' ? 'survey' : state.page === 'tests' ? 'tests' :
      state.page === 'clinical' ? 'clinical' : state.page === 'labs' ? 'dailyLab' : 'overview';
    return `<section class="jy-card jy-load-error" role="status"><span class="jy-icon">${icon('refresh')}</span>
      <div><h3>تعذّر تحميل الملخص الآن</h3><p>${messages[state.error] || messages.network}</p>
        ${originalLink(link, 'عرض البيانات المتاحة في الموقع')}</div></section>`;
  }

  function reportControls(original, label, filters = '') {
    return `<div class="jy-report-controls">${filters}${originalLink(original,label)}</div>`;
  }

  function scopeYears() {
    if (state.year === 'all') return state.analytics.years;
    return state.analytics.years.includes(state.year) ? [state.year] : [];
  }

  function measures(years, provider = 'all', kind = 'all') {
    if (!years.length) return null;
    const result = { published: {}, reviewReasons: {}, pending: 0, later: 0 };
    for (const key of measureKeys) result[key] = 0;
    const groupKeys = provider === 'all' ? labKeys : [provider];
    const testKeys = kind === 'all' ? kinds : [kind];
    for (const year of years) {
      for (const group of groupKeys) {
        for (const type of testKeys) {
          const sums = state.analytics.analysis.cells[year][group][type];
          for (const key of measureKeys) result[key] += sums[key];
          for (const [reason, amount] of Object.entries(sums.reviewReasons || {})) {
            if (Object.hasOwn(reviewLabels,reason)) result.reviewReasons[reason] = (result.reviewReasons[reason] || 0) + amount;
          }
          for (const [published, number] of Object.entries(sums.published)) {
            result.published[published] = (result.published[published] || 0) + number;
            if (published > year) result.later += number;
          }
        }
      }
    }
    result.pending = result.opened - result.recorded;
    result.awaiting = result.performed - result.recorded;
    result.notPerformed = result.opened - result.performed;
    return result;
  }

  const surveyDate = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
  });
  const durationPalette = ['var(--sv20-mint)','var(--sv20-navy)','var(--sv20-green)','var(--sv20-stone)','#8d9170','#698196'];
  const chartIcons = {
    layers:'<path d="m12 2 10 5.5L12 13 2 7.5 12 2ZM2 12l10 5.5 10-5.5M2 16.5 12 22l10-5.5"/>',
    bars:'<rect x="2.5" y="13" width="4" height="8" rx=".5"/><rect x="10" y="8" width="4" height="13" rx=".5"/><rect x="17.5" y="3" width="4" height="18" rx=".5"/>',
    link:'<path d="m10 13.5 4-4M8.3 15.1l-1 1a2.8 2.8 0 0 1-4-4l3.5-3.5a2.8 2.8 0 0 1 4 0m2.9.3 1-1a2.8 2.8 0 0 1 4 4L15.2 15.4a2.8 2.8 0 0 1-4 0"/>',
    interval:'<path d="M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4"/>'
  };

  function surveyIcon(name) {
    return chartIcons[name] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${chartIcons[name]}</svg>` : icon(name);
  }

  function surveyDay(value) {
    const stamp = Date.parse(`${value}T12:00:00Z`);
    return Number.isFinite(stamp) ? surveyDate.format(stamp) : '—';
  }

  function surveyTitle(title, id, symbol) {
    return `<header class="sv20-title">${surveyIcon(symbol)}<h3 id="${id}">${title}</h3></header>`;
  }

  function surveyRing(entries, total, label) {
    const radius=96, length=2*Math.PI*radius;
    let offset=0;
    const drawable=entries.filter(entry => entry.value > 0 && total > 0);
    return `<figure class="sv20-ring">
      <svg viewBox="0 0 248 248" aria-hidden="true">
        <circle cx="124" cy="124" r="${radius}" fill="none" stroke="var(--sv20-line)" stroke-width="32"/>
        ${drawable.map(entry => {
          const arc=entry.value/total*length, start=offset;
          offset+=arc;
          return `<circle cx="124" cy="124" r="${radius}" fill="none" stroke="${entry.fill}" stroke-width="32" stroke-dasharray="${arc.toFixed(4)} ${length.toFixed(4)}" stroke-dashoffset="${(-start).toFixed(4)}" transform="rotate(-90 124 124)"/>`;
        }).join('')}
      </svg>
      <figcaption><bdi>${fmt(total)}</bdi><span>${label}</span></figcaption>
    </figure>`;
  }

  function surveySummaryBody(year) {
    const {firstDate,lastDate}=state.analytics.period;
    const all=year==='all';
    const report=all ? state.analytics.survey.total : state.analytics.survey.annual[year];
    const total=report.questionnaires;
    const series=[{label:'داخل المجموعة',value:report.inside,fill:'var(--sv20-navy)'},
      {label:'خارج المجموعة',value:report.outside,fill:'var(--sv20-green)'}];
    return `<div class="sv20-summary-grid">
        <div class="sv20-scope-info">
          <p class="sv20-period-label">${all?'جميع السنوات':`السنة <bdi>${year}</bdi>`}</p>
          <dl class="sv20-scope">${series.map(item=>`<div>
            <dt><i aria-hidden="true" style="--sv20-swatch:${item.fill}"></i>${item.label}</dt>
            <dd><bdi>${fmt(item.value)}</bdi><small><bdi>${percent(item.value,total)}</bdi></small></dd>
          </div>`).join('')}</dl>
          <div class="sv20-people">${surveyIcon('people')}<span>عدد الأشخاص</span><bdi>${fmt(report.people)}</bdi></div>
        </div>
        ${surveyRing(series,total,'استبيان معتمد')}
      </div>
      <div class="sv20-period" title="فترة السجل كاملة" aria-label="فترة السجل كاملة">${surveyIcon('calendar')}
        <time datetime="${escapeHtml(firstDate)}">${surveyDay(firstDate)}</time>${surveyIcon('interval')}<time datetime="${escapeHtml(lastDate)}">${surveyDay(lastDate)}</time>
      </div>`;
  }

  function surveySummary() {
    return `<section id="sv20Summary" class="sv20-card sv20-summary" aria-labelledby="sv20SummaryTitle">
      ${surveyTitle('إجمالي وتوزيع الاستبيانات حسب المنفذ','sv20SummaryTitle','layers')}
      <div class="sv20-summary-body" data-sv-display-year="${state.year}">
        ${surveySummaryBody(state.year)}
      </div>
    </section>`;
  }

  function surveyNiceStep(max) {
    const target=Math.max(1,max/6);
    const order=10**Math.floor(Math.log10(target));
    return [1,2,2.5,5,10].map(multiplier=>multiplier*order).find(step=>step>=target) || 1;
  }

  function surveySmoothLine(points) {
    if (!points.length) return '';
    let path=`M${points[0].x},${points[0].y}`;
    for (let i=1; i<points.length; i++) {
      const left=points[i-1], right=points[i], center=(left.x+right.x)/2;
      path+=` C${center},${left.y} ${center},${right.y} ${right.x},${right.y}`;
    }
    return path;
  }

  function surveyAnnualActivity(annual, years) {
    const points=years.map(year=>({year, ...annual[year]}));
    const max=Math.max(1,...points.map(point=>point.questionnaires));
    const step=surveyNiceStep(max), ceiling=step*Math.ceil(max/step);
    const width=Math.max(720,years.length*115+110), left=104, right=28, axis=221, top=37;
    const band=(width-left-right)/points.length;
    const size=Math.min(110,band*.76);
    const y=value=>axis-(axis-top)*value/ceiling;
    const coords=points.map((point,index)=>({x:left+(index+.5)*band,y:y(point.questionnaires)}));
    const line=surveySmoothLine(coords);
    const area=`${line} L${coords[coords.length-1].x},${axis} L${coords[0].x},${axis} Z`;
    const tickCount=Math.round(ceiling/step);
    const ticks=Array.from({length:tickCount+1},(_,index)=>index*step);
    const columns=points.map((point,index)=>{
      const cx=coords[index].x, cy=coords[index].y, x=cx-size/2, boundary=y(point.outside);
      const show=state.year===point.year;
      const label=(value,topY,bottomY)=> value && value!==point.questionnaires && bottomY-topY>=28 ?
        `<text class="sv20-segment-number" x="${cx}" y="${(topY+bottomY)/2}" text-anchor="middle" dominant-baseline="central">${fmt(value)}</text>`:'';
      const barHeight=axis-cy;
      const corner=Math.min(11,barHeight/2);
      return `<g class="sv20-column${show?' is-chosen':''}" data-sv-bar-year="${point.year}">
        <rect class="sv20-chart-selected" x="${cx-band*.47}" y="8" width="${band*.94}" height="242" rx="8"/>
        <clipPath id="sv20Column${point.year}"><rect x="${x}" y="${cy}" width="${size}" height="${barHeight}" rx="${corner}"/></clipPath>
        <g clip-path="url(#sv20Column${point.year})">
          <rect class="sv20-annual-in" x="${x}" y="${cy}" width="${size}" height="${boundary-cy}"/>
          <rect class="sv20-annual-out" x="${x}" y="${boundary}" width="${size}" height="${axis-boundary}"/>
        </g>
        ${label(point.inside,cy,boundary)}
        ${label(point.outside,boundary,axis)}
        <text class="sv20-annual-total" x="${cx}" y="${Math.max(21,cy-21)}" text-anchor="middle">${fmt(point.questionnaires)}</text>
        <text class="sv20-axis-year" x="${cx}" y="246" text-anchor="middle">${point.year}</text>
      </g>`;
    });
    return `<section id="sv20Activity" class="sv20-card sv20-activity" aria-labelledby="sv20ActivityTitle">
      ${surveyTitle('نشاط الاستبيانات عبر السنوات','sv20ActivityTitle','bars')}
      <div class="sv20-chart-scroll"${years.length>5?' tabindex="0"':''}>
        <div class="sv20-annual-plot" dir="ltr" style="--sv20-chart-width:${width};--sv20-chart-min:${Math.max(292,years.length*86)}px">
          <svg viewBox="0 0 ${width} 254" aria-hidden="true">
            <defs>
              <linearGradient id="sv20Area" x2="0" y2="1"><stop stop-color="var(--brand)" stop-opacity=".15"/><stop offset="1" stop-color="var(--brand)" stop-opacity=".015"/></linearGradient>
            </defs>
            <path d="${area}" fill="url(#sv20Area)"/>
            <g class="sv20-axis"><path d="M${left} ${top}V${axis}H${width-right}"/>
              ${ticks.map(value=>`<path d="M${left-5} ${y(value)}h5"/><text x="${left-12}" y="${y(value)+5}" text-anchor="end">${fmt(value)}</text>`).join('')}
              <text transform="translate(18,131) rotate(-90)" text-anchor="middle">عدد الاستبيانات</text>
            </g>
            ${columns.join('')}
            <path d="${line}" class="sv20-trend" fill="none"/>
            ${coords.map(({x,y:topY},index)=>`<circle class="sv20-trend-point${state.year===points[index].year?' is-chosen':''}" cx="${x}" cy="${topY}" r="5.7"/>`).join('')}
          </svg>
          ${points.map((point,index)=> {
            const label=`${point.year}، إجمالي ${fmt(point.questionnaires)}، داخل المجموعة ${fmt(point.inside)}، خارج المجموعة ${fmt(point.outside)}`;
            return `<button class="sv20-column-target" type="button" data-jy-year="${point.year}" data-jy-chart="annual" aria-controls="sv20Summary" aria-pressed="${state.year===point.year}" aria-label="${label}"
              style="--sv20-left:${100*(coords[index].x-band/2)/width}%;--sv20-hit:${100*band/width}%"></button>`;
          }).join('')}
        </div>
      </div>
      <div class="sv20-legend"><span><i aria-hidden="true" style="--sv20-swatch:var(--sv20-navy)"></i>داخل المجموعة</span><span><i aria-hidden="true" style="--sv20-swatch:var(--sv20-green)"></i>خارج المجموعة</span></div>
    </section>`;
  }

  function surveyDurationLabel(years) {
    return years===1 ? 'سنة واحدة' : years===2 ? 'سنتان' : `${fmt(years)} ${years<=10?'سنوات':'سنة'}`;
  }

  function surveyParticipation() {
    const {people,frequency}=state.analytics.survey.total;
    const rows=Object.entries(frequency).sort(([a],[b])=>Number(a)-Number(b)).map(([year,value],index)=>({
      label:surveyDurationLabel(Number(year)),value,fill:durationPalette[index%durationPalette.length]
    }));
    return `<section class="sv20-card sv20-participation" aria-labelledby="sv20ParticipationTitle">
      ${surveyTitle('هيكل المشاركين حسب عدد سنوات المشاركة','sv20ParticipationTitle','people')}
      <div class="sv20-participation-grid">
        <dl class="sv20-duration">${rows.map(row=>`<div><dt><i aria-hidden="true" style="--sv20-swatch:${row.fill}"></i>${row.label}</dt>
          <dd><bdi>${fmt(row.value)}</bdi><small><bdi>${percent(row.value,people)}</bdi></small></dd></div>`).join('')}</dl>
        ${surveyRing(rows,people,'إجمالي المشاركين')}
      </div>
    </section>`;
  }

  function surveyReturnChart(annual,years) {
    const rows=years.map(year=>({year,first:annual[year].firstTime,repeat:annual[year].returning}));
    const maximum=Math.max(1,...rows.flatMap(row=>[row.first,row.repeat]));
    return `<section class="sv20-card sv20-return" aria-labelledby="sv20ReturnTitle">
      ${surveyTitle('أول مشاركة مقابل إعادة المشاركة','sv20ReturnTitle','refresh')}
      <div class="sv20-legend sv20-return-legend"><span><i aria-hidden="true" style="--sv20-swatch:var(--sv20-navy)"></i>أول مشاركة</span><span><i aria-hidden="true" style="--sv20-swatch:var(--sv20-green)"></i>إعادة مشاركة</span></div>
      <div class="sv20-return-rows">${rows.map(({year,first,repeat})=>{
        const label=`${year}، أول مشاركة ${fmt(first)}، إعادة مشاركة ${fmt(repeat)}`;
        return `<button class="sv20-return-row" type="button" data-jy-year="${year}" data-jy-chart="return" aria-label="${label}" aria-pressed="${state.year===year}" dir="ltr">
          <span class="sv20-return-half sv20-return-repeat"><bdi>${fmt(repeat)}</bdi><i aria-hidden="true" style="--sv20-fraction:${repeat/maximum}"></i></span>
          <bdi class="sv20-return-year">${year}</bdi>
          <span class="sv20-return-half sv20-return-first"><i aria-hidden="true" style="--sv20-fraction:${first/maximum}"></i><bdi>${fmt(first)}</bdi></span>
        </button>`;
      }).join('')}</div>
    </section>`;
  }

  function renderSurvey() {
    if (!state.analytics) return renderLegacySurvey();
    const {annual}=state.analytics.survey, years=state.analytics.years.slice().sort();
    if (!years.length) return renderLegacySurvey();
    const all=state.year==='all', latest=years[years.length-1];
    const linkLabel=all?`عرض أحدث سنة ${latest}`:'عرض جميع السنوات';
    return `<section class="jy-report sv-workspace sv20">
      <div class="sv20-grid">
        <div class="sv20-overview-pair" data-sv-linked="${!all}">
          ${surveySummary()}
          <div class="sv20-bridge"><button type="button" class="sv20-bridge-button" data-jy-chart="bridge" data-jy-year="${all?latest:'all'}" aria-controls="sv20Summary sv20Activity" aria-label="${linkLabel}" title="${linkLabel}">${surveyIcon(all?'link':'refresh')}</button></div>
          ${surveyAnnualActivity(annual,years)}
        </div>
        ${surveyParticipation()}
        ${surveyReturnChart(annual,years)}
      </div>
      <details class="jr-method sv20-method"><summary>كيف تُحسب الاستبيانات؟</summary>
        <p>نحتسب أول تسجيل معتمد لكل رقم قومي صحيح في السنة. داخل المجموعة يُنسب إلى «مجموعة شركات العربي» في التسجيل المعتمد، وبقية الجهات خارجها. هيكل المشاركين والفترة المسجّلة يتناولان كل سنوات المصدر. اختيار سنة يحدّث الإجمالي وتوزيعه داخل المجموعة وخارجها.</p>
      </details>
    </section>`;
  }

  function previewSurveyYear(year) {
    const pair=panel.querySelector('.sv20-overview-pair');
    if (!pair || state.page!=='survey' || !state.analytics) return;
    const body=pair.querySelector('.sv20-summary-body');
    const shown=year || state.year;
    if (body.dataset.svDisplayYear===shown) return;
    body.innerHTML=surveySummaryBody(shown);
    body.dataset.svDisplayYear=shown;
    pair.classList.toggle('is-previewing',!!year && year!==state.year);
    for (const column of pair.querySelectorAll('[data-sv-bar-year]')) {
      column.classList.toggle('is-preview',!!year && column.dataset.svBarYear===year);
    }
  }

  function reportTrack(entries, maximum, className = '') {
    return `<span class="jd-bar-track j28-track ${className}" aria-hidden="true">${chartParts(entries, Math.max(1, maximum))}</span>`;
  }

  function executiveCards(cards) {
    return `<div class="j30-summary" aria-label="ملخص المؤشرات">${cards.map(([page,value,unit,attributes=''])=>
      `<button class="j30-summary-card" type="button" data-jy-page="${page}" data-jy-drill ${attributes}>
        <span class="j30-summary-label"><span class="j30-kpi-icon">${icon(pages[page].icon)}</span>${page==='clinical'?'الفحوصات':pages[page].title}</span>
        <strong><bdi>${value}</bdi></strong>
        <small>${unit}</small>
      </button>`).join('')}</div>`;
  }

  function clinicalTotal(cohort, fields) {
    if (!cohort) return null;
    const data = Object.keys(serviceNames).flatMap(service=>fields.map(key=>cohort.services[service][key]));
    return data.every(count) ? data.reduce((sum,n)=>sum+n,0) : null;
  }

  /* ==================== V33 Shared SVG Chart Primitives (sv20-guided) ==================== */
  const v33LabPalette = {
    mokhtabar: 'var(--sv20-navy)',
    borg: 'var(--sv20-green)',
    ministry: 'var(--sv20-mint)',
    elaraby: 'var(--jd-violet)',
    unattributed: 'var(--sv20-stone)'
  };

  function v33StackedSvgChart(cfg) {
    const {
      id, title, symbol, points, series, yLabel,
      percentMode = false, selectedYear = state.year,
      previewScope = '', targetAttr = 'data-jy-year',
      ariaControls = '', headerAction = '', emptyText = 'لا توجد بيانات كافية للعرض',
      footerNote = '', clickable = true
    } = cfg;
    if (!points.length || points.every(p => !p.total && !percentMode)) {
      return `<section id="${id}" class="sv20-card jv33-chart-card" aria-labelledby="${id}Title">
        <header class="jv33-card-head">${surveyTitle(title, id + 'Title', symbol)}${headerAction}</header>
        ${dashboardEmpty(emptyText)}
      </section>`;
    }
    const maxVal = percentMode ? 100 : Math.max(1, ...points.map(p => p.total || 0));
    const step = percentMode ? 25 : surveyNiceStep(maxVal);
    const ceiling = percentMode ? 100 : step * Math.ceil(maxVal / step);
    const width = Math.max(660, points.length * 112 + 118);
    const left = 96, right = 26, axis = 218, top = 36;
    const band = (width - left - right) / points.length;
    const barW = Math.min(96, band * 0.68);
    const y = val => axis - (axis - top) * Math.max(0, Math.min(ceiling, val || 0)) / ceiling;
    const fmtTick = val => percentMode ? `${val}%` : fmt(val);
    const fmtTop = p => percentMode
      ? (p.value === null ? '—' : `${decimal.format(p.value)}%`)
      : fmt(p.total);
    const coords = points.map((p, idx) => ({
      x: left + (idx + 0.5) * band,
      y: y(percentMode ? (p.value ?? 0) : p.total),
      valid: percentMode ? p.value !== null : true
    }));
    const validCoords = coords.filter(c => c.valid);
    const line = validCoords.length > 1 ? surveySmoothLine(validCoords) : '';
    const area = line ? `${line} L${validCoords[validCoords.length - 1].x},${axis} L${validCoords[0].x},${axis} Z` : '';
    const tickCount = Math.round(ceiling / step);
    const ticks = Array.from({ length: tickCount + 1 }, (_, i) => i * step);
    const gradId = `${id}AreaGrad`;

    const columns = points.map((p, idx) => {
      const cx = coords[idx].x;
      const topY = coords[idx].y;
      const x = cx - barW / 2;
      const totalH = Math.max(0, axis - topY);
      const corner = Math.min(10, totalH / 2);
      const isChosen = selectedYear === p.key;
      const clipId = `${id}Col${idx}`;
      let curBottom = axis;
      const rects = [];
      const insideLabels = [];
      for (const seg of p.segments) {
        if (!seg.value || seg.value <= 0) continue;
        const segH = (axis - top) * seg.value / ceiling;
        const segTop = Math.max(topY, curBottom - segH);
        const drawH = Math.max(0, curBottom - segTop);
        rects.push(`<rect x="${x.toFixed(2)}" y="${segTop.toFixed(2)}" width="${barW.toFixed(2)}" height="${drawH.toFixed(2)}" fill="${seg.fill}"/>`);
        if (drawH >= 26 && seg.value !== p.total) {
          insideLabels.push(`<text class="sv20-segment-number" x="${cx.toFixed(2)}" y="${((segTop + curBottom) / 2).toFixed(2)}" text-anchor="middle" dominant-baseline="central">${percentMode ? decimal.format(seg.value) + '%' : fmt(seg.value)}</text>`);
        }
        curBottom = segTop;
      }
      return `<g class="sv20-column${isChosen ? ' is-chosen' : ''}" data-v33-bar-key="${escapeHtml(p.key)}">
        <rect class="sv20-chart-selected" x="${(cx - band * 0.46).toFixed(2)}" y="8" width="${(band * 0.92).toFixed(2)}" height="238" rx="8"/>
        ${totalH > 0 ? `<clipPath id="${clipId}"><rect x="${x.toFixed(2)}" y="${topY.toFixed(2)}" width="${barW.toFixed(2)}" height="${totalH.toFixed(2)}" rx="${corner.toFixed(2)}"/></clipPath>
        <g clip-path="url(#${clipId})">${rects.join('')}</g>` : ''}
        ${insideLabels.join('')}
        <text class="sv20-annual-total" x="${cx.toFixed(2)}" y="${Math.max(20, topY - 16).toFixed(2)}" text-anchor="middle">${fmtTop(p)}</text>
        <text class="sv20-axis-year" x="${cx.toFixed(2)}" y="244" text-anchor="middle">${escapeHtml(p.label)}</text>
      </g>`;
    }).join('');

    const targets = clickable ? points.map((p, idx) => {
      const hitLeft = (100 * (coords[idx].x - band / 2) / width).toFixed(4);
      const hitW = (100 * band / width).toFixed(4);
      const previewAttr = previewScope ? ` data-v33-preview-scope="${previewScope}" data-v33-preview-key="${escapeHtml(p.key)}"` : '';
      return `<button class="sv20-column-target jv33-col-target" type="button" ${targetAttr}="${escapeHtml(p.key)}"${previewAttr}${ariaControls ? ` aria-controls="${ariaControls}"` : ''} aria-pressed="${selectedYear === p.key}" aria-label="${escapeHtml(p.ariaLabel)}" style="--sv20-left:${hitLeft}%;--sv20-hit:${hitW}%"></button>`;
    }).join('') : '';

    const legendHtml = series.length ? `<div class="sv20-legend">${series.map(s =>
      `<span><i aria-hidden="true" style="--sv20-swatch:${s.fill}"></i>${s.label}</span>`).join('')}</div>` : '';

    return `<section id="${id}" class="sv20-card sv20-activity jv33-chart-card" aria-labelledby="${id}Title">
      <header class="jv33-card-head">${surveyTitle(title, id + 'Title', symbol)}${headerAction}</header>
      <div class="sv20-chart-scroll"${points.length > 5 ? ' tabindex="0"' : ''}>
        <div class="sv20-annual-plot" dir="ltr" style="--sv20-chart-width:${width};--sv20-chart-min:${Math.max(292, points.length * 86)}px">
          <svg viewBox="0 0 ${width} 254" aria-hidden="true">
            <defs>
              <linearGradient id="${gradId}" x2="0" y2="1">
                <stop stop-color="var(--brand)" stop-opacity=".14"/>
                <stop offset="1" stop-color="var(--brand)" stop-opacity=".015"/>
              </linearGradient>
            </defs>
            ${area ? `<path d="${area}" fill="url(#${gradId})"/>` : ''}
            <g class="sv20-axis">
              <path d="M${left} ${top}V${axis}H${width - right}"/>
              ${ticks.map(val => `<path d="M${left - 5} ${y(val).toFixed(2)}h5"/><text x="${left - 11}" y="${(y(val) + 5).toFixed(2)}" text-anchor="end">${fmtTick(val)}</text>`).join('')}
              <text transform="translate(17,128) rotate(-90)" text-anchor="middle">${escapeHtml(yLabel)}</text>
            </g>
            ${columns}
            ${line ? `<path d="${line}" class="sv20-trend" fill="none"/>` : ''}
            ${coords.map((c, i) => c.valid ? `<circle class="sv20-trend-point${selectedYear === points[i].key ? ' is-chosen' : ''}" cx="${c.x.toFixed(2)}" cy="${c.y.toFixed(2)}" r="5.2"/>` : '').join('')}
          </svg>
          ${targets}
        </div>
      </div>
      ${legendHtml}
      ${footerNote ? `<p class="jv33-foot-note">${footerNote}</p>` : ''}
    </section>`;
  }

  function v33Bridge(controls, yearTarget, label, linked) {
    return `<div class="sv20-bridge"><button type="button" class="sv20-bridge-button" data-jy-chart="bridge" data-jy-year="${yearTarget}" aria-controls="${controls}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${surveyIcon(linked ? 'refresh' : 'link')}</button></div>`;
  }

  /* ==================== Executive Overview (sv20-guided) ==================== */
  const examBranches = [
    ['afterHigh','فحص بعد نتيجة مرتفعة'],
    ['noTests','فحص دون تحليل مسجّل'],
    ['unclearTiming','ارتفاع وتوقيت غير محسوم'],
    ['otherTests','تحليل موجود، دون رابط مؤكد']
  ];
  const examPaths = ['scope','prostate','cervix','lung'];

  function overviewScope(survey, values, forYear = state.year) {
    const overview = state.analytics.overview;
    const item = forYear==='all' ? overview?.total : overview?.annual?.[forYear];
    if (overview?.version!==1 || typeof overview.sexColumnAvailable!=='boolean' || !item?.sex ||
        !count(item.withTests) || item.withTests>Math.min(survey.people,values.opened) ||
        !count(item.withHigh) || item.withHigh>Math.min(item.withTests,values.positive)) return null;
    const sexes = [item.sex.men,item.sex.women,item.sex.unknown];
    if (!sexes.every(count) || sexes.reduce((sum,value)=>sum+value,0)!==survey.people ||
        (!overview.sexColumnAvailable&&(item.sex.men||item.sex.women))) return null;
    const validGroups = group => {
      let total = 0;
      for (const [key] of examBranches) {
        const part = group?.[key];
        if (!part || ![part.people,part.completed,part.results].every(count) ||
            part.results>part.completed || part.completed>part.people ||
            (key==='afterHigh'&&part.completed!==part.people) ||
            (key==='noTests'&&part.people>survey.people-item.withTests)) return false;
        total += part.people;
      }
      return total<=survey.people;
    };
    return validGroups(item.exams)&&examPaths.every(key=>validGroups(item.paths?.[key])) ? item : null;
  }

  function execSummaryBody(year) {
    const all = year === 'all';
    const years = all ? state.analytics.years : [year];
    const values = measures(years);
    const survey = all ? state.analytics.survey.total : state.analytics.survey.annual[year];
    const currentCohort = all ? state.data?.overall : state.data?.cohorts?.[year];
    const clinicalCases = clinicalTotal(currentCohort, ['people']);
    const series = [
      { label: 'نتائج مسجّلة', value: values.recorded, fill: 'var(--sv20-green)' },
      { label: 'بانتظار النتيجة', value: values.awaiting, fill: 'var(--jd-amber)' },
      { label: 'لم تُنفّذ', value: values.notPerformed, fill: 'var(--sv20-stone)' }
    ];
    return `<div class="sv20-summary-grid">
      <div class="sv20-scope-info">
        <p class="sv20-period-label">${all ? 'جميع السنوات' : `السنة <bdi>${year}</bdi>`}</p>
        <dl class="sv20-scope">${series.map(item => `<div>
          <dt><i aria-hidden="true" style="--sv20-swatch:${item.fill}"></i>${item.label}</dt>
          <dd><bdi>${fmt(item.value)}</bdi><small><bdi>${percent(item.value, values.opened)}</bdi></small></dd>
        </div>`).join('')}</dl>
        <div class="jv33-mini-links">
          <button type="button" class="jv33-mini-pill" data-jy-page="survey" data-jy-drill>
            <span>استبيانات</span><strong><bdi>${fmt(survey?.questionnaires)}</bdi></strong>
          </button>
          <button type="button" class="jv33-mini-pill jv33-mini-warn" data-jy-page="tests" data-jy-drill data-jy-flow="positive">
            <span>نتائج مرتفعة</span><strong><bdi>${fmt(values.positive)}</bdi></strong>
          </button>
          <button type="button" class="jv33-mini-pill" data-jy-page="clinical" data-jy-drill>
            <span>فحوصات</span><strong><bdi>${fmt(clinicalCases)}</bdi></strong>
          </button>
        </div>
      </div>
      ${surveyRing(series, values.opened, 'تحليل مفتوح')}
    </div>`;
  }

  function execAnnualChart(allYears) {
    const points = allYears.map(year => {
      const m = measures([year]);
      return {
        key: year, label: year, total: m.opened,
        ariaLabel: `${year}، ${fmt(m.opened)} تحليل مفتوح، ${fmt(m.recorded)} نتيجة مسجّلة، ${fmt(m.awaiting)} بانتظار النتيجة`,
        segments: [
          { value: m.recorded, fill: 'var(--sv20-green)' },
          { value: m.awaiting, fill: 'var(--jd-amber)' },
          { value: m.notPerformed, fill: 'var(--sv20-stone)' }
        ]
      };
    });
    return v33StackedSvgChart({
      id: 'jxExecAnnual',
      title: 'نشاط التحاليل عبر السنوات',
      symbol: 'bars',
      points,
      series: [
        { label: 'نتائج مسجّلة', fill: 'var(--sv20-green)' },
        { label: 'بانتظار النتيجة', fill: 'var(--jd-amber)' },
        { label: 'لم تُنفّذ', fill: 'var(--sv20-stone)' }
      ],
      yLabel: 'عدد التحاليل',
      selectedYear: state.year,
      previewScope: 'executive',
      ariaControls: 'jxExecSummary'
    });
  }

  function execClinicalCard(overview, current) {
    const allPaths = ['all', ...examPaths];
    const path = allPaths.includes(state.overviewExam) ? state.overviewExam : 'all';
    const scope = path === 'all' ? overview?.exams : overview?.paths?.[path];
    const filters = `<div class="jd-switch jx-exam-filters" role="group" aria-label="مسار الفحص">
      ${allPaths.map(key => `<button type="button" data-jy-overview-exam="${key}" aria-pressed="${key === path}">${key === 'all' ? 'الكل' : serviceNames[key].replace('فحص تأكيد ', '').replace('الأشعة المقطعية للرئة', 'الرئة').replace('فحص عنق الرحم', 'عنق الرحم').replace('منظار القولون', 'القولون')}</button>`).join('')}
    </div>`;
    let body = '';
    if (scope) {
      let total = 0, withResults = 0, completedNoResult = 0, uncompleted = 0;
      for (const [key] of examBranches) {
        const p = scope[key];
        total += p.people;
        withResults += p.results;
        completedNoResult += (p.completed - p.results);
        uncompleted += (p.people - p.completed);
      }
      const series = [
        { label: 'فحص بنتيجة', value: withResults, fill: 'var(--sv20-green)' },
        { label: 'نُفّذ بلا نتيجة', value: completedNoResult, fill: 'var(--sv20-navy)' },
        { label: 'قيد المتابعة', value: uncompleted, fill: 'var(--sv20-stone)' }
      ];
      body = total ? `<div class="sv20-participation-grid">
        <dl class="sv20-duration">${series.map(r => `<div>
          <dt><i aria-hidden="true" style="--sv20-swatch:${r.fill}"></i>${r.label}</dt>
          <dd><bdi>${fmt(r.value)}</bdi><small><bdi>${percent(r.value, total)}</bdi></small></dd>
        </div>`).join('')}</dl>
        ${surveyRing(series, total, 'فحص مسجّل')}
      </div>` : dashboardEmpty('لا توجد فحوصات مسجّلة في هذا النطاق');
    } else if (current) {
      const rows = examPaths.map((key, idx) => ({
        label: serviceNames[key], value: current.services[key].people, fill: durationPalette[idx % durationPalette.length]
      }));
      const total = rows.reduce((s, r) => s + r.value, 0);
      body = total ? `<div class="sv20-participation-grid">
        <dl class="sv20-duration">${rows.map(r => `<div>
          <dt><i aria-hidden="true" style="--sv20-swatch:${r.fill}"></i>${r.label}</dt>
          <dd><bdi>${fmt(r.value)}</bdi><small><bdi>${percent(r.value, total)}</bdi></small></dd>
        </div>`).join('')}</dl>
        ${surveyRing(rows, total, 'فحص مسجّل')}
      </div>` : dashboardEmpty('لا توجد فحوصات مسجّلة');
    } else {
      body = dashboardEmpty('بيانات الفحوصات غير متاحة حاليًا');
    }
    return `<section id="jxExamRoute" class="sv20-card jv33-card" aria-labelledby="jxExamRouteTitle">
      <header class="jv33-card-head">
        ${surveyTitle('مسارات الفحوصات الإكلينيكية', 'jxExamRouteTitle', 'clinical')}
        <button class="jx-page-link" type="button" data-jy-page="clinical" data-jy-drill data-jy-service="${path === 'all' ? 'scope' : path}">التفاصيل ${icon('arrow')}</button>
      </header>
      ${filters}
      ${body}
    </section>`;
  }

  function execProvidersCard(years) {
    const registered = namedLabKeys.map(key => ({ key, report: measures(years, key) })).filter(x => x.report.opened > 0);
    registered.sort((a, b) => b.report.opened - a.report.opened);
    const maximum = Math.max(1, ...registered.map(x => x.report.opened));
    const missing = measures(years, 'unattributed');
    const bars = registered.length ? `<div class="jv33-hbars">${registered.map(({ key, report }) => {
      const entries = [
        { tone: 'green', value: report.recorded },
        { tone: 'amber', value: report.awaiting },
        { tone: 'neutral', value: report.notPerformed }
      ];
      return `<button type="button" class="jv33-hbar-row" data-jy-page="labs" data-jy-drill data-jy-provider="${key}"
        aria-label="${laboratories[key].label}، ${fmt(report.opened)} خدمة، نسبة التسجيل ${percent(report.recorded, report.opened)}">
        <div class="jv33-hbar-top">
          <span><i class="jv33-dot" style="background:${v33LabPalette[key]}"></i>${laboratories[key].label}</span>
          <strong><bdi>${fmt(report.opened)}</bdi><small><bdi>${percent(report.recorded, report.opened)}</bdi></small></strong>
        </div>
        ${reportTrack(entries, maximum, 'jv33-track')}
      </button>`;
    }).join('')}</div>` : dashboardEmpty('لا توجد جهات مسجّلة في النطاق المختار');
    const unassigned = missing.opened ? `<button type="button" class="jv33-subtle-chip" data-jy-page="labs" data-jy-drill data-jy-provider="unattributed">
      <span>جهة غير مسجّلة</span><bdi>${fmt(missing.opened)}</bdi>
    </button>` : '';
    return `<section id="jxLabLinks" class="sv20-card jv33-card" aria-labelledby="jxLabLinksTitle">
      <header class="jv33-card-head">
        ${surveyTitle('جهات التحليل ونسبة الإنجاز', 'jxLabLinksTitle', 'building')}
        <button class="jx-page-link" type="button" data-jy-page="labs" data-jy-drill>المعامل ${icon('arrow')}</button>
      </header>
      ${bars}
      <div class="jv33-hbar-foot">
        <div class="sv20-legend">
          <span><i aria-hidden="true" style="--sv20-swatch:var(--sv20-green)"></i>بنتيجة</span>
          <span><i aria-hidden="true" style="--sv20-swatch:var(--jd-amber)"></i>بانتظارها</span>
          <span><i aria-hidden="true" style="--sv20-swatch:var(--sv20-stone)"></i>لم تُنفّذ</span>
        </div>
        ${unassigned}
      </div>
    </section>`;
  }

  function renderExecutive() {
    if (!state.analytics?.years.length) return renderLegacyExecutive();
    const allYears = state.analytics.years.slice().sort();
    const years = scopeYears();
    const values = measures(years);
    const survey = state.year === 'all' ? state.analytics.survey.total : state.analytics.survey.annual[state.year];
    const overview = overviewScope(survey, values);
    const all = state.year === 'all';
    const latest = allYears[allYears.length - 1];
    const linkLabel = all ? `عرض أحدث سنة ${latest}` : 'عرض جميع السنوات';
    return `<section class="jy-report sv-workspace sv20 jd-dashboard jv33-page jv33-executive">
      <div class="sv20-grid">
        <div class="sv20-overview-pair" data-sv-linked="${!all}" data-v33-pair="executive">
          <section id="jxExecSummary" class="sv20-card sv20-summary" aria-labelledby="jxExecSummaryTitle">
            ${surveyTitle('مسار الفرز وموقف التحاليل', 'jxExecSummaryTitle', 'layers')}
            <div class="sv20-summary-body" data-v33-display-key="${state.year}">
              ${execSummaryBody(state.year)}
            </div>
          </section>
          ${v33Bridge('jxExecSummary jxExecAnnual', all ? latest : 'all', linkLabel, !all)}
          ${execAnnualChart(allYears)}
        </div>
        ${execClinicalCard(overview, cohort())}
        ${execProvidersCard(years)}
      </div>
    </section>`;
  }

  function valueWithPeople(values, overview) {
    return overview ? {...values,withTests:overview.withTests,withHigh:overview.withHigh} : values;
  }

  const reviewLabels = {
    value:'قيمة أو صيغة غير واضحة', interval:'مدى يتداخل مع حد الفرز',
    conflict:'نتائج متعارضة للخدمة', testType:'نوع فرعي يحتاج مرجعًا',
    unit:'وحدة غير متوافقة', reference:'مرجع معمل غير واضح'
  };
  const serviceStatus = [
    ['recorded','ظهرت نتيجة','green'],
    ['awaiting','منفذة بانتظار النتيجة','amber'],
    ['notPerformed','لم تُنفّذ','neutral']
  ];
  const labOutcomes = [
    ['negative','سلبي / ضمن الحد','green'],
    ['positive','إيجابي / مرتفع','amber'],
    ['review','تحتاج مراجعة','violet']
  ];

  function dashboardFilters(field, selected) {
    return '<div class="jd-switch" role="group" aria-label="نوع التحليل">'+
      [['all','كل التحاليل'],['fit','FIT'],['psa','PSA']].map(([key,label])=>
        `<button type="button" data-jy-${field}="${key}" aria-pressed="${selected===key}"><bdi>${label}</bdi></button>`).join('')+'</div>';
  }

  function dashboardCard(id, title, symbol, body, action = '') {
    return `<section class="jd-card" id="${id}" aria-labelledby="${id}Title">
      <header class="jd-card-head"><div class="jd-card-title">${surveyIcon(symbol)}<h4 id="${id}Title">${title}</h4></div>${action}</header>
      ${body}
    </section>`;
  }

  function dashboardEmpty(label) {
    return `<p class="jd-empty">${icon('chart')}<span>${label}</span></p>`;
  }

  function chartEntries(data, definitions) {
    return definitions.map(([field,label,tone])=>({label,tone,value:data[field]}));
  }

  function chartParts(entries, maximum) {
    return entries.filter(({value})=>value>0).map(({value,tone})=>
      `<i class="jd-${tone}" style="--jd-part:${Math.min(100,100*value/maximum)}%"></i>`).join('');
  }

  function chartKey(entries) {
    return `<div class="jd-key">${entries.map(({label,tone})=>
      `<span><i class="jd-${tone}" aria-hidden="true"></i>${label}</span>`).join('')}</div>`;
  }

  function compactFacts(items) {
    return `<dl class="jd-facts">${items.map(([name,value])=>`<div><dt>${name}</dt><dd><bdi>${fmt(value)}</bdi></dd></div>`).join('')}</dl>`;
  }

  const testFlowLabels = {
    opened:'تحاليل مفتوحة',performed:'تحاليل نُفّذت',recorded:'نتائج مسجّلة',
    awaiting:'بانتظار النتيجة',notPerformed:'لم تُنفّذ',negative:'سليمة / ضمن الحد',
    positive:'مرتفعة / اشتباه',review:'تحتاج مراجعة'
  };

  function compareControl(metric) {
    return `<div class="jd-switch jd-compare-switch" role="group" aria-label="المؤشر المعروض">
      ${[['volume','عدد الخدمات'],['coverage','نسبة التسجيل']].map(([key,label])=>
        `<button type="button" data-jy-metric="${key}" aria-pressed="${metric===key}">${label}</button>`).join('')}
    </div>`;
  }

  function outcomeReview(values) {
    const reasons=Object.entries(values.reviewReasons).filter(([key,amount])=>reviewLabels[key]&&amount);
    if (!values.review || !reasons.length) return '';
    return `<details class="jd-inside-details" data-jy-disclosure="result-review"><summary>أسباب المراجعة</summary>
      ${compactFacts(reasons.map(([key,amount])=>[reviewLabels[key],amount]))}
    </details>`;
  }

  function timingDetail(years) {
    const {opening,published}=state.matrix || {};
    if (!years.includes(opening)) return '';
    const recorded=measures([opening],'all',state.kind).published[published] || 0;
    if (!recorded) return '';
    const detail=state.kind==='all' ? kinds.map(kind=>`<span><bdi>${kind.toUpperCase()}</bdi> <strong><bdi>${fmt(measures([opening],'all',kind).published[published] || 0)}</bdi></strong></span>`).join('') : '';
    return `<div id="journeyMatrixDetail" class="jd-timing-detail" role="status">
      <span>فتح <bdi>${opening}</bdi> <span aria-hidden="true">←</span> نتيجة <bdi>${published}</bdi></span>
      ${detail}<strong><bdi>${fmt(recorded)}</bdi> نتيجة</strong>
    </div>`;
  }

  function timingPartition(years, totals) {
    const same = years.reduce((sum,year)=>sum+(measures([year],'all',state.kind).published[year]||0),0);
    const groups = [
      {label:'في سنة الفتح',tone:'green',fill:'var(--sv20-green)',value:same},
      {label:'في سنة لاحقة',tone:'violet',fill:'var(--jd-violet)',value:totals.later},
      {label:'بلا تاريخ صالح',tone:'neutral',fill:'var(--sv20-stone)',value:totals.undated+totals.before}
    ];
    return groups.filter(({tone,value})=>tone!=='neutral'||value>0);
  }

  function resultTiming(years, totals) {
    const rows=years.map(year=>[year,measures([year],'all',state.kind)]);
    const published=[...new Set(rows.flatMap(([,stats])=>Object.keys(stats.published).filter(year=>stats.published[year]>0)))].sort();
    const max=Math.max(1,...rows.flatMap(([,stats])=>Object.values(stats.published)));
    const tbl=published.length ? `<div class="jd-scroll jd-heat-scroll" tabindex="0" role="region" aria-label="سنة الفتح وسنة تسجيل النتيجة">
      <table class="jd-heat"><thead>
        <tr><th scope="col">سنة الفتح</th>${published.map(year=>`<th scope="col"><bdi>${year}</bdi></th>`).join('')}</tr></thead>
        <tbody>${rows.map(([opening,stats])=>`<tr><th scope="row"><bdi>${opening}</bdi></th>${published.map(year=>{
          const amount=stats.published[year] || 0;
          if (!amount) return `<td class="jd-idle-cell">${year<opening?'—':'0'}</td>`;
          const intensity=Math.round(12+47*Math.sqrt(amount/max));
          return `<td><button type="button" class="jd-heat-cell ${year===opening?'jd-in-year':'jd-later-year'}" data-jy-opening="${opening}" data-jy-published="${year}"
            aria-label="فتح ${opening}، نتيجة ${year}، ${fmt(amount)} نتيجة" aria-pressed="${state.matrix?.opening===opening&&state.matrix?.published===year}"
            style="--jd-intensity:${intensity}%"><bdi>${fmt(amount)}</bdi></button></td>`;
        }).join('')}</tr>`).join('')}</tbody></table>
    </div>` : dashboardEmpty('لا توجد نتائج بتاريخ تسجيل في النطاق المختار');
    return `<div class="jv33-appendix-block">${tbl}${timingDetail(years)}</div>`;
  }

  function repeatedHighSummary(activeKinds) {
    const repeat = state.analytics.analysis.repeat;
    const scope = state.year === 'all' ? repeat?.total : repeat?.annual?.[state.year];
    const buckets = [['1','مرة'],['2','مرتان'],['3','3 مرات'],['4plus','4+']];
    const rows = activeKinds.map(kind => {
      const stats = scope?.[kind];
      const valid = !!stats && buckets.every(([k]) => count(stats[k]));
      return { kind, stats: valid ? stats : null, people: valid ? stats['2'] + stats['3'] + stats['4plus'] : null };
    }).filter(r => r.people !== null);
    return rows;
  }

  /* ==================== Tests Page (sv20-guided) ==================== */
  function testsSummaryBody(year) {
    const all = year === 'all';
    const years = all ? state.analytics.years : [year];
    const values = measures(years, 'all', state.kind);
    const isStatus = state.testRingMode === 'status';
    const series = isStatus
      ? [
          { key: 'recorded', label: 'ظهرت نتيجة', value: values.recorded, fill: 'var(--sv20-green)' },
          { key: 'awaiting', label: 'بانتظار النتيجة', value: values.awaiting, fill: 'var(--jd-amber)' },
          { key: 'notPerformed', label: 'لم تُنفّذ', value: values.notPerformed, fill: 'var(--sv20-stone)' }
        ]
      : [
          { key: 'negative', label: 'سليمة / ضمن الحد', value: values.negative, fill: 'var(--sv20-green)' },
          { key: 'positive', label: 'مرتفعة / اشتباه', value: values.positive, fill: 'var(--jd-amber)' },
          { key: 'review', label: 'تحتاج مراجعة', value: values.review, fill: 'var(--jd-violet)' }
        ];
    const total = isStatus ? values.opened : values.recorded;
    const ringUnit = isStatus ? 'تحليل مفتوح' : 'نتيجة مسجّلة';
    const kindLabel = state.kind === 'all' ? 'FIT و PSA' : state.kind.toUpperCase();
    return `<div class="sv20-summary-grid">
      <div class="sv20-scope-info">
        <p class="sv20-period-label">${all ? 'جميع السنوات' : `السنة <bdi>${year}</bdi>`} · <bdi>${kindLabel}</bdi></p>
        <div class="jv33-ring-legend" role="group" aria-label="تصفية حسب الفئة">
          ${series.map(item => `<button type="button" class="jv33-ring-row" data-jy-flow="${item.key}" aria-pressed="${state.flowFocus === item.key}">
            <span class="jv33-ring-label"><i aria-hidden="true" style="--sv20-swatch:${item.fill}"></i>${item.label}</span>
            <span class="jv33-ring-val"><bdi>${fmt(item.value)}</bdi><small><bdi>${percent(item.value, total)}</bdi></small></span>
          </button>`).join('')}
        </div>
        <div class="sv20-people">${surveyIcon('check')}<span>نسبة ظهور النتائج</span><bdi>${percent(values.recorded, values.opened)}</bdi></div>
      </div>
      ${surveyRing(series, total, ringUnit)}
    </div>`;
  }

  function testsAnnualChart(allYears) {
    const focus = state.flowFocus;
    const isStatus = state.testRingMode === 'status';
    const focusSingle = Object.hasOwn(testFlowLabels, focus) && focus !== 'opened';
    const series = focusSingle
      ? [{ label: testFlowLabels[focus], fill: focus === 'positive' || focus === 'awaiting' ? 'var(--jd-amber)' : focus === 'review' ? 'var(--jd-violet)' : focus === 'notPerformed' ? 'var(--sv20-stone)' : 'var(--sv20-green)' }]
      : state.kind === 'all'
        ? [{ label: 'FIT', fill: 'var(--sv20-navy)' }, { label: 'PSA', fill: 'var(--sv20-green)' }]
        : isStatus
          ? [{ label: 'بنتيجة', fill: 'var(--sv20-green)' }, { label: 'بانتظارها', fill: 'var(--jd-amber)' }, { label: 'لم تُنفّذ', fill: 'var(--sv20-stone)' }]
          : [{ label: 'سليمة', fill: 'var(--sv20-green)' }, { label: 'مرتفعة', fill: 'var(--jd-amber)' }, { label: 'مراجعة', fill: 'var(--jd-violet)' }];

    const points = allYears.map(year => {
      const m = measures([year], 'all', state.kind);
      if (focusSingle) {
        const v = m[focus] || 0;
        return {
          key: year, label: year, total: v,
          ariaLabel: `${year}، ${testFlowLabels[focus]} ${fmt(v)}`,
          segments: [{ value: v, fill: series[0].fill }]
        };
      }
      if (state.kind === 'all') {
        const metricKey = isStatus ? 'opened' : 'recorded';
        const f = measures([year], 'all', 'fit')[metricKey];
        const p = measures([year], 'all', 'psa')[metricKey];
        return {
          key: year, label: year, total: f + p,
          ariaLabel: `${year}، إجمالي ${fmt(f + p)}، FIT ${fmt(f)}، PSA ${fmt(p)}`,
          segments: [
            { value: f, fill: 'var(--sv20-navy)' },
            { value: p, fill: 'var(--sv20-green)' }
          ]
        };
      }
      if (isStatus) {
        return {
          key: year, label: year, total: m.opened,
          ariaLabel: `${year}، مفتوحة ${fmt(m.opened)}، بنتيجة ${fmt(m.recorded)}، بانتظارها ${fmt(m.awaiting)}`,
          segments: [
            { value: m.recorded, fill: 'var(--sv20-green)' },
            { value: m.awaiting, fill: 'var(--jd-amber)' },
            { value: m.notPerformed, fill: 'var(--sv20-stone)' }
          ]
        };
      }
      return {
        key: year, label: year, total: m.recorded,
        ariaLabel: `${year}، نتائج ${fmt(m.recorded)}، سليمة ${fmt(m.negative)}، مرتفعة ${fmt(m.positive)}`,
        segments: [
          { value: m.negative, fill: 'var(--sv20-green)' },
          { value: m.positive, fill: 'var(--jd-amber)' },
          { value: m.review, fill: 'var(--jd-violet)' }
        ]
      };
    });

    const chartTitle = focusSingle
      ? `${testFlowLabels[focus]} عبر السنوات`
      : isStatus ? 'التحاليل المفتوحة عبر السنوات' : 'النتائج المسجّلة عبر السنوات';

    return v33StackedSvgChart({
      id: 'jxTestAnnual',
      title: chartTitle,
      symbol: 'bars',
      points,
      series,
      yLabel: isStatus ? 'عدد التحاليل' : 'عدد النتائج',
      selectedYear: state.year,
      previewScope: 'tests',
      ariaControls: 'jxTestSummary',
      headerAction: focusSingle ? `<button type="button" class="jd-small-button" data-jy-flow="${focus}">إظهار الكل</button>` : ''
    });
  }

  function testsButterflyCard(byKind) {
    const stages = [
      ['opened', 'مفتوحة'],
      ['performed', 'نُفّذت'],
      ['recorded', 'بنتيجة'],
      ['positive', 'مرتفعة']
    ];
    const maxVal = Math.max(1, ...stages.flatMap(([k]) => [byKind.fit[k], byKind.psa[k]]));
    return `<section id="jxTestCompare" class="sv20-card sv20-return" aria-labelledby="jxTestCompareTitle">
      ${surveyTitle('مقارنة FIT مقابل PSA', 'jxTestCompareTitle', 'link')}
      <div class="sv20-legend sv20-return-legend">
        <button type="button" class="jv33-legend-btn" data-jy-kind="${state.kind === 'fit' ? 'all' : 'fit'}" aria-pressed="${state.kind === 'fit'}"><i aria-hidden="true" style="--sv20-swatch:var(--sv20-navy)"></i>FIT</button>
        <button type="button" class="jv33-legend-btn" data-jy-kind="${state.kind === 'psa' ? 'all' : 'psa'}" aria-pressed="${state.kind === 'psa'}"><i aria-hidden="true" style="--sv20-swatch:var(--sv20-green)"></i>PSA</button>
      </div>
      <div class="sv20-return-rows">${stages.map(([key, label]) => {
        const fitV = byKind.fit[key], psaV = byKind.psa[key];
        const aria = `${label}، FIT ${fmt(fitV)}، PSA ${fmt(psaV)}`;
        return `<button class="sv20-return-row jv33-butterfly-row" type="button" data-jy-flow="${key}" aria-label="${aria}" aria-pressed="${state.flowFocus === key}" dir="ltr">
          <span class="sv20-return-half sv20-return-repeat"><bdi>${fmt(psaV)}</bdi><i aria-hidden="true" style="--sv20-fraction:${psaV / maxVal}"></i></span>
          <span class="sv20-return-year jv33-stage-pill">${label}</span>
          <span class="sv20-return-half sv20-return-first"><i aria-hidden="true" style="--sv20-fraction:${fitV / maxVal}"></i><bdi>${fmt(fitV)}</bdi></span>
        </button>`;
      }).join('')}</div>
    </section>`;
  }

  function testsTimingCard(years, totals, activeKinds) {
    const groups = timingPartition(years, totals);
    const repeatRows = repeatedHighSummary(activeKinds);
    const repeatChip = repeatRows.length
      ? `<div class="sv20-people jv33-repeat-strip">${surveyIcon('refresh')}<span>ارتفاع متكرر (مرتين+)</span><bdi>${repeatRows.map(r => `${r.kind.toUpperCase()} ${fmt(r.people)}`).join(' · ')}</bdi></div>`
      : '';
    return `<section id="jxTestTiming" class="sv20-card sv20-participation" aria-labelledby="jxTestTimingTitle">
      ${surveyTitle('توقيت تسجيل النتائج', 'jxTestTimingTitle', 'calendar')}
      ${totals.recorded ? `<div class="sv20-participation-grid">
        <div class="jv33-timing-col">
          <dl class="sv20-duration">${groups.map(g => `<div>
            <dt><i aria-hidden="true" style="--sv20-swatch:${g.fill}"></i>${g.label}</dt>
            <dd><bdi>${fmt(g.value)}</bdi><small><bdi>${percent(g.value, totals.recorded)}</bdi></small></dd>
          </div>`).join('')}</dl>
          ${repeatChip}
        </div>
        ${surveyRing(groups, totals.recorded, 'نتيجة مسجّلة')}
      </div>` : dashboardEmpty('لا توجد نتائج مسجّلة في النطاق المختار')}
    </section>`;
  }

  function renderTests() {
    if (!state.analytics?.years.length) return renderLegacyTests();
    const allYears = state.analytics.years.slice().sort();
    const years = scopeYears();
    const values = measures(years, 'all', state.kind);
    const byKind = Object.fromEntries(kinds.map(kind => [kind, measures(years, 'all', kind)]));
    const activeKinds = state.kind === 'all' ? kinds : [state.kind];
    const all = state.year === 'all';
    const latest = allYears[allYears.length - 1];
    const linkLabel = all ? `عرض أحدث سنة ${latest}` : 'عرض جميع السنوات';
    const modeSwitch = `<div class="jd-switch jv33-mini-switch" role="group" aria-label="عرض الدائرة">
      <button type="button" data-jy-ring-mode="outcomes" aria-pressed="${state.testRingMode !== 'status'}">النتائج</button>
      <button type="button" data-jy-ring-mode="status" aria-pressed="${state.testRingMode === 'status'}">التنفيذ</button>
    </div>`;
    const auditItems = [
      ['تسجيلات مكررة دُمجت', state.analytics.analysis.audit?.mergedRows],
      ['خدمات بلا تاريخ فتح موثّق', state.analytics.analysis.audit?.missingOpening],
      ['صفوف تعذّر تعيين خدمتها', state.analytics.analysis.audit?.ambiguousLinks],
      ['نتائج متعارضة', state.analytics.analysis.audit?.conflictingResults],
      ['تعارض جهة التحليل', state.analytics.analysis.audit?.providerConflicts]
    ].filter(([, v]) => count(v) && v > 0);

    return `<section class="jy-report sv-workspace sv20 jd-dashboard jv33-page jv33-tests">
      ${reportControls('tests', 'سجلات التحاليل', dashboardFilters('kind', state.kind))}
      ${reportRevision(state.analytics) < 4 && state.kind !== 'fit' ? '<p class="jd-compat-notice">تصنيف PSA وفق ملخص MOH المتاح.</p>' : ''}
      <div class="sv20-grid">
        <div class="sv20-overview-pair" data-sv-linked="${!all || !!state.flowFocus}" data-v33-pair="tests">
          <section id="jxTestSummary" class="sv20-card sv20-summary" aria-labelledby="jxTestSummaryTitle">
            <header class="jv33-card-head">
              ${surveyTitle(state.testRingMode === 'status' ? 'موقف تنفيذ التحاليل' : 'تصنيف النتائج المسجّلة', 'jxTestSummaryTitle', 'layers')}
              ${modeSwitch}
            </header>
            <div class="sv20-summary-body" data-v33-display-key="${state.year}">
              ${testsSummaryBody(state.year)}
            </div>
          </section>
          ${v33Bridge('jxTestSummary jxTestAnnual', all ? latest : 'all', linkLabel, !all)}
          ${testsAnnualChart(allYears)}
        </div>
        ${testsButterflyCard(byKind)}
        ${testsTimingCard(years, values, activeKinds)}
      </div>
      <details class="jr-method sv20-method" data-jy-disclosure="test-details">
        <summary>مصفوفة سنة الفتح × سنة النتيجة وتدقيق البيانات</summary>
        ${resultTiming(years, values)}
        ${outcomeReview(values)}
        ${auditItems.length ? `<div class="jv33-audit-wrap">${compactFacts(auditItems)}</div>` : ''}
      </details>
    </section>`;
  }

  /* ==================== Laboratories Page (sv20-guided) ==================== */
  function labProvidersCard(years) {
    const coverage = state.labMetric === 'coverage';
    const reports = namedLabKeys.map(key => ({ key, values: measures(years, key, state.labKind) }));
    const rank = s => coverage ? (ratio(s.recorded, s.opened) ?? -1) : s.opened;
    reports.sort((a, b) => rank(b.values) - rank(a.values) || b.values.opened - a.values.opened);
    const maximum = Math.max(1, ...reports.map(r => r.values.opened));
    const missing = measures(years, 'unattributed', state.labKind);

    const rows = reports.map(({ key, values }) => {
      const name = laboratories[key].label;
      const entries = coverage
        ? [{ tone: 'green', value: values.recorded }]
        : chartEntries(values, serviceStatus);
      return `<button type="button" class="jv33-hbar-row" data-jy-provider="${key}" aria-pressed="${state.provider === key}"
        aria-controls="jxLabAnnual jxLabOutcomes jxLabShare"
        aria-label="${name}، ${fmt(values.opened)} خدمة، ${fmt(values.recorded)} نتيجة">
        <div class="jv33-hbar-top">
          <span><i class="jv33-dot" style="background:${v33LabPalette[key]}"></i>${name}</span>
          <strong><bdi>${coverage ? percent(values.recorded, values.opened) : fmt(values.opened)}</bdi><small><bdi>${coverage ? fmt(values.recorded) + ' نتيجة' : percent(values.recorded, values.opened)}</bdi></small></strong>
        </div>
        ${reportTrack(entries, coverage ? Math.max(1, values.opened) : maximum, 'jv33-track')}
      </button>`;
    }).join('');

    return `<section id="jxLabProviders" class="sv20-card sv20-summary jv33-card" aria-labelledby="jxLabProvidersTitle">
      <header class="jv33-card-head">
        ${surveyTitle('مقارنة جهات التحليل', 'jxLabProvidersTitle', 'building')}
        ${state.provider !== 'all' ? '<button type="button" class="jd-small-button" data-jy-provider="all">كل الجهات</button>' : ''}
      </header>
      <div class="sv20-summary-body" data-v33-display-key="${state.year}">
        <p class="sv20-period-label">${state.year === 'all' ? 'جميع السنوات' : `السنة <bdi>${state.year}</bdi>`} · ${laboratories[state.provider]?.label || 'جميع الجهات'}</p>
        <div class="jv33-hbars">${rows}</div>
        <div class="jv33-hbar-foot">
          ${coverage ? '' : `<div class="sv20-legend">
            <span><i aria-hidden="true" style="--sv20-swatch:var(--sv20-green)"></i>بنتيجة</span>
            <span><i aria-hidden="true" style="--sv20-swatch:var(--jd-amber)"></i>بانتظارها</span>
            <span><i aria-hidden="true" style="--sv20-swatch:var(--sv20-stone)"></i>لم تُنفّذ</span>
          </div>`}
          ${missing.opened || state.provider === 'unattributed' ? `<button type="button" class="jv33-subtle-chip" data-jy-provider="unattributed" aria-pressed="${state.provider === 'unattributed'}">
            <span>جهة غير مسجّلة</span><bdi>${fmt(missing.opened)}</bdi>
          </button>` : ''}
        </div>
      </div>
    </section>`;
  }

  function labAnnualChart(allYears) {
    const coverage = state.labMetric === 'coverage';
    const providerLabel = laboratories[state.provider]?.label || 'جميع الجهات';
    const points = allYears.map(year => {
      const s = measures([year], state.provider, state.labKind);
      const rate = ratio(s.recorded, s.opened);
      return {
        key: year, label: year,
        total: coverage ? (rate ?? 0) : s.opened,
        value: coverage ? rate : s.opened,
        ariaLabel: `${year}، ${providerLabel}، ${fmt(s.opened)} خدمة، ${fmt(s.recorded)} نتيجة (${percent(s.recorded, s.opened)})`,
        segments: coverage
          ? [{ value: rate ?? 0, fill: 'var(--sv20-green)' }]
          : [
              { value: s.recorded, fill: 'var(--sv20-green)' },
              { value: s.awaiting, fill: 'var(--jd-amber)' },
              { value: s.notPerformed, fill: 'var(--sv20-stone)' }
            ]
      };
    });
    return v33StackedSvgChart({
      id: 'jxLabAnnual',
      title: coverage ? `نسبة التسجيل عبر السنوات — ${providerLabel}` : `أداء الجهة عبر السنوات — ${providerLabel}`,
      symbol: 'bars',
      points,
      series: coverage
        ? [{ label: 'نسبة ظهور النتائج', fill: 'var(--sv20-green)' }]
        : [
            { label: 'نتائج مسجّلة', fill: 'var(--sv20-green)' },
            { label: 'بانتظار النتيجة', fill: 'var(--jd-amber)' },
            { label: 'لم تُنفّذ', fill: 'var(--sv20-stone)' }
          ],
      yLabel: coverage ? 'نسبة التسجيل %' : 'عدد الخدمات',
      percentMode: coverage,
      selectedYear: state.year,
      previewScope: 'labs',
      ariaControls: 'jxLabOutcomes'
    });
  }

  function labOutcomesBody(year) {
    const years = year === 'all' ? state.analytics.years : [year];
    const stats = measures(years, state.provider, state.labKind);
    const providerLabel = laboratories[state.provider]?.label || 'جميع الجهات';
    const series = [
      { label: 'سلبي / ضمن الحد', value: stats.negative, fill: 'var(--sv20-green)' },
      { label: 'إيجابي / مرتفع', value: stats.positive, fill: 'var(--jd-amber)' },
      { label: 'تحتاج مراجعة', value: stats.review, fill: 'var(--jd-violet)' }
    ];
    if (!stats.recorded) return dashboardEmpty('لا توجد نتائج مسجّلة في النطاق المختار');
    return `<div class="sv20-participation-grid">
      <div class="jv33-timing-col">
        <p class="sv20-period-label">${year === 'all' ? 'جميع السنوات' : `السنة <bdi>${year}</bdi>`} · ${providerLabel}</p>
        <dl class="sv20-duration">${series.map(r => `<div>
          <dt><i aria-hidden="true" style="--sv20-swatch:${r.fill}"></i>${r.label}</dt>
          <dd><bdi>${fmt(r.value)}</bdi><small><bdi>${percent(r.value, stats.recorded)}</bdi></small></dd>
        </div>`).join('')}</dl>
        <div class="sv20-people">${surveyIcon('check')}<span>نسبة إنجاز النتائج</span><bdi>${percent(stats.recorded, stats.opened)}</bdi></div>
      </div>
      ${surveyRing(series, stats.recorded, 'نتيجة مسجّلة')}
    </div>`;
  }

  function labShareCard(years) {
    const items = namedLabKeys.map(key => ({
      key,
      label: laboratories[key].label,
      value: measures(years, key, state.labKind).opened,
      fill: v33LabPalette[key]
    })).filter(x => x.value > 0).sort((a, b) => b.value - a.value);
    const total = items.reduce((s, x) => s + x.value, 0);
    return `<section id="jxLabShare" class="sv20-card sv20-participation" aria-labelledby="jxLabShareTitle">
      ${surveyTitle('توزيع الحصة بين الجهات', 'jxLabShareTitle', 'layers')}
      ${total ? `<div class="sv20-participation-grid">
        <div class="jv33-ring-legend" role="group" aria-label="اختر جهة التحليل">
          ${items.map(item => `<button type="button" class="jv33-ring-row" data-jy-provider="${item.key}" aria-pressed="${state.provider === item.key}">
            <span class="jv33-ring-label"><i aria-hidden="true" style="--sv20-swatch:${item.fill}"></i>${item.label}</span>
            <span class="jv33-ring-val"><bdi>${fmt(item.value)}</bdi><small><bdi>${percent(item.value, total)}</bdi></small></span>
          </button>`).join('')}
        </div>
        ${surveyRing(items, total, 'خدمة مسجّلة')}
      </div>` : dashboardEmpty('لا توجد خدمات مسجّلة في النطاق المختار')}
    </section>`;
  }

  function providerAnnualMatrix(years) {
    const coverage=state.labMetric==='coverage';
    const reports=namedLabKeys.map(key=>[key,years.map(year=>({year,values:measures([year],key,state.labKind)}))]);
    const maximum=coverage?100:Math.max(1,...reports.flatMap(([,rows])=>rows.map(({values})=>values.opened)));
    const heading=coverage?'نسبة ظهور النتائج حسب المعمل والسنة':'الخدمات المفتوحة حسب المعمل والسنة';
    return `<div class="jd-scroll jv-lab-matrix-scroll" data-jy-scroll="lab-matrix" tabindex="0" role="region" aria-label="${heading}">
      <table class="jv-lab-matrix"><thead><tr><th scope="col">المعمل</th>
        ${years.map(year=>`<th scope="col" class="${state.year===year?'is-current':''}"><bdi>${year}</bdi></th>`).join('')}
      </tr></thead><tbody>${reports.map(([key,rows])=>`<tr><th scope="row">${laboratories[key].label}</th>
        ${rows.map(({year,values})=>{
          const rate=ratio(values.recorded,values.opened);
          const text=coverage?percent(values.recorded,values.opened):fmt(values.opened);
          const intensity=coverage?rate:100*values.opened/maximum;
          return `<td><button type="button" class="jv-lab-year${state.year===year?' is-current':''}" data-jy-provider="${key}" data-jy-year="${year}"
            data-jy-origin="lab-matrix" aria-pressed="${state.year===year&&state.provider===key}" aria-label="${laboratories[key].label}، ${year}، ${text} ${coverage?'نسبة ظهور النتائج':'خدمة مفتوحة'}"
            style="--jv-intensity:${intensity?Math.round(9+.46*intensity):0}%"><bdi>${text}</bdi></button></td>`;
        }).join('')}</tr>`).join('')}</tbody></table>
    </div>`;
  }

  function providerYearDetails() {
    const years=scopeYears();
    const sources=state.provider==='all' ? labKeys : [state.provider];
    const body=years.slice().sort().flatMap(year=>sources.map(group=>{
      const stats=measures([year],group,state.labKind);
      if (group==='unattributed' && !stats.opened && state.provider!=='unattributed') return null;
      return [`<bdi>${year}</bdi>`,laboratories[group].label,
        ...['opened','performed','recorded','pending','negative','positive','review'].map(key=>`<bdi>${fmt(stats[key])}</bdi>`)];
    }).filter(Boolean));
    return table(['سنة الفتح','الجهة','مفتوحة','منفذة','نتائج','بلا نتيجة','سلبي / ضمن الحد','إيجابي / مرتفع','مراجعة'],
      body,'الأرقام السنوية لكل جهة تحليل');
  }

  function renderLabs() {
    if (!state.analytics?.years.length) return renderLegacyLabs();
    const allYears = state.analytics.years.slice().sort();
    const years = scopeYears();
    const all = state.year === 'all';
    const latest = allYears[allYears.length - 1];
    const linked = !all || state.provider !== 'all';
    const linkLabel = all ? `عرض أحدث سنة ${latest}` : 'عرض جميع السنوات';
    const filters = `<div class="jv33-control-group">${dashboardFilters('labkind', state.labKind)}${compareControl(state.labMetric)}</div>`;

    return `<section class="jy-report sv-workspace sv20 jd-dashboard jv33-page jv33-labs">
      ${reportControls('dailyLab', 'سجلات المعامل', filters)}
      <div class="sv20-grid">
        <div class="sv20-overview-pair" data-sv-linked="${linked}" data-v33-pair="labs">
          ${labProvidersCard(years)}
          ${v33Bridge('jxLabProviders jxLabAnnual', all ? latest : 'all', linkLabel, !all)}
          ${labAnnualChart(allYears)}
        </div>
        <section id="jxLabOutcomes" class="sv20-card sv20-participation" aria-labelledby="jxLabOutcomesTitle">
          ${surveyTitle('تصنيف النتائج المسجّلة', 'jxLabOutcomesTitle', 'check')}
          <div class="sv20-summary-body" data-v33-display-key="${state.year}">
            ${labOutcomesBody(state.year)}
          </div>
        </section>
        ${labShareCard(years)}
      </div>
      <details class="jr-method sv20-method" data-jy-disclosure="lab-matrix-details">
        <summary>الجدول السنوي والمصفوفة التفصيلية للجهات</summary>
        <div class="jv33-appendix-block">${providerAnnualMatrix(allYears)}</div>
        <div class="jv33-appendix-block">${providerYearDetails()}</div>
      </details>
    </section>`;
  }

  /* ==================== Clinical Follow-up Page (sv20-guided) ==================== */
  function clinicalPaths(current) {
    return `<section id="jdClinicalPaths" class="jv33-service-pills" aria-label="مسارات الفحص">
      ${Object.entries(serviceNames).map(([key, label]) => {
        const record = current.services[key];
        return `<button class="jv33-service-pill" type="button" data-jy-service="${key}" aria-pressed="${key === state.focusService}"
          aria-controls="jxClinSummary jxClinAnnual jxClinOutcomes jxClinOutcomeYears">
          <span class="jv33-pill-icon">${clinicalIcon(key)}</span>
          <span class="jv33-pill-name">${label}</span>
          <bdi class="jv33-pill-count">${fmt(record.people)}</bdi>
        </button>`;
      }).join('')}
    </section>`;
  }

  function clinicalStages(record) {
    const groups = [
      ['result','ظهرت نتيجة','var(--sv20-green)',['result']],
      ['follow','قيد المتابعة','var(--jd-amber)',['required','referral','active']],
      ['executed','نُفّذ بلا نتيجة','var(--sv20-navy)',['executed']],
      ['other','حالات أخرى','var(--sv20-stone)',['refused','unfit','unknown']]
    ];
    if (!groups.every(([, , , keys]) => keys.every(key => count(record[key])))) return null;
    const rows = groups.map(([key, label, fill, keys]) => ({ key, label, fill, value: keys.reduce((sum, f) => sum + record[f], 0) }));
    return rows.reduce((sum, { value }) => sum + value, 0) === record.people ? rows : null;
  }

  function displayedClinicalStages(record) {
    const grouped = clinicalStages(record);
    if (grouped) return grouped.filter(({ key, value }) => key !== 'other' || value > 0);
    if (count(record.result) && record.result <= record.people) {
      return [
        { key: 'result', label: 'ظهرت نتيجة', fill: 'var(--sv20-green)', value: record.result },
        { key: 'unrecorded', label: 'بلا نتيجة مسجّلة', fill: 'var(--sv20-stone)', value: record.people - record.result }
      ];
    }
    return [];
  }

  function clinicalSummaryBody(year) {
    const c = year === 'all' ? state.data?.overall : state.data?.cohorts?.[year];
    const record = c?.services?.[state.focusService];
    if (!record) return dashboardEmpty('لا تتوفر بيانات متابعة لهذا النطاق');
    const entries = displayedClinicalStages(record);
    return `<div class="sv20-summary-grid">
      <div class="sv20-scope-info">
        <p class="sv20-period-label">${year === 'all' ? 'جميع السنوات' : `السنة <bdi>${year}</bdi>`} · ${serviceNames[state.focusService]}</p>
        <dl class="sv20-scope">${entries.map(item => `<div>
          <dt><i aria-hidden="true" style="--sv20-swatch:${item.fill}"></i>${item.label}</dt>
          <dd><bdi>${fmt(item.value)}</bdi><small><bdi>${percent(item.value, record.people)}</bdi></small></dd>
        </div>`).join('')}</dl>
        <div class="sv20-people">${surveyIcon('check')}<span>نسبة ظهور النتائج</span><bdi>${percent(record.result, record.people)}</bdi></div>
      </div>
      ${surveyRing(entries, record.people, 'حالة مسجّلة')}
    </div>`;
  }

  function clinicalAnnualChart() {
    const key = state.focusService;
    const byResult = state.clinicalTime === 'result';
    const events = state.data.events;
    const years = (byResult ? Object.keys(events).filter(y => /^\d{4}$/.test(y)) : state.data.years).slice().sort();
    const toggles = `<div class="jd-switch jv33-mini-switch" role="group" aria-label="أساس السنة للفحوصات">
      ${[['cohort','سنة الاستبيان'],['result','سنة النتيجة']].map(([value, label]) =>
        `<button type="button" data-jy-clinical-time="${value}" aria-pressed="${state.clinicalTime === value}">${label}</button>`).join('')}
    </div>`;

    const points = years.flatMap(year => {
      if (byResult) {
        const total = events[year]?.services?.[key]?.results;
        if (!count(total)) return [];
        return [{
          key: year, label: year, total,
          ariaLabel: `${year}، ${fmt(total)} نتيجة`,
          segments: [{ value: total, fill: 'var(--sv20-green)' }]
        }];
      }
      const record = state.data.cohorts[year]?.services?.[key];
      if (!record) return [];
      const res = count(record.result) ? record.result : 0;
      const rem = Math.max(0, record.people - res);
      return [{
        key: year, label: year, total: record.people,
        ariaLabel: `${year}، ${fmt(record.people)} حالة، ظهرت نتيجة لـ ${fmt(res)}`,
        segments: [
          { value: res, fill: 'var(--sv20-green)' },
          { value: rem, fill: 'var(--sv20-navy)' }
        ]
      }];
    });

    const unknown = events.unknown?.services?.[key]?.results;
    return v33StackedSvgChart({
      id: 'jxClinAnnual',
      title: byResult ? 'النتائج حسب سنة التسجيل' : 'تطور الحالات عبر السنوات',
      symbol: 'bars',
      points,
      series: byResult
        ? [{ label: 'نتائج مسجّلة', fill: 'var(--sv20-green)' }]
        : [{ label: 'ظهرت نتيجة', fill: 'var(--sv20-green)' }, { label: 'قيد المتابعة / أخرى', fill: 'var(--sv20-navy)' }],
      yLabel: byResult ? 'عدد النتائج' : 'عدد الحالات',
      selectedYear: byResult ? '' : state.year,
      previewScope: byResult ? '' : 'clinical',
      ariaControls: 'jxClinSummary',
      headerAction: toggles,
      clickable: !byResult,
      footerNote: byResult && unknown > 0 ? `يوجد ${fmt(unknown)} نتيجة بلا تاريخ تسجيل محدد.` : ''
    });
  }

  function clinicalFindingChoices() {
    return [...serviceOutcomes[state.focusService], ['نتائج غير مصنّفة', 'resultUnclassified']]
      .map(([label, key], index) => ({
        key, label,
        fill: ['var(--sv20-green)', 'var(--jd-amber)', 'var(--sv20-stone)'][index]
      }));
  }

  function clinicalFindingCount(record, key) {
    return count(record.result) && count(record[key]) && record[key] <= record.result ? record[key] : null;
  }

  function clinicalOutcomesCard(record, choices, selected) {
    const stats = choices.map(c => ({ ...c, value: clinicalFindingCount(record, c.key) }));
    const hasData = count(record.result) && record.result > 0 && stats.some(s => count(s.value));
    const biopsy = state.focusService === 'scope' && record.histology > 0
      ? `<div class="sv20-people jv33-repeat-strip">${surveyIcon('lab')}<span>نتائج الأنسجة (${fmt(record.histology)})</span><bdi>${[count(record.benign) ? 'حميد ' + fmt(record.benign) : '', count(record.malignant) ? 'خبيث ' + fmt(record.malignant) : ''].filter(Boolean).join(' · ')}</bdi></div>`
      : '';
    return `<section id="jxClinOutcomes" class="sv20-card sv20-participation" aria-labelledby="jxClinOutcomesTitle">
      ${surveyTitle(`تصنيف النتائج — ${serviceNames[state.focusService]}`, 'jxClinOutcomesTitle', 'check')}
      ${hasData ? `<div class="sv20-participation-grid">
        <div class="jv33-timing-col">
          <div class="jv33-ring-legend" role="group" aria-label="اختر تصنيف النتيجة">
            ${stats.map(item => `<button type="button" class="jv33-ring-row" data-jy-finding="${item.key}" aria-pressed="${item.key === selected.key}" aria-controls="jxClinOutcomeYears">
              <span class="jv33-ring-label"><i aria-hidden="true" style="--sv20-swatch:${item.fill}"></i>${item.label}</span>
              <span class="jv33-ring-val"><bdi>${fmt(item.value)}</bdi><small><bdi>${percent(item.value, record.result)}</bdi></small></span>
            </button>`).join('')}
          </div>
          ${biopsy}
        </div>
        ${surveyRing(stats.map(s => ({ label: s.label, value: s.value || 0, fill: s.fill })), record.result, 'نتيجة مسجّلة')}
      </div>` : dashboardEmpty(record.result === 0 ? 'لا توجد نتائج مسجّلة لهذا الفحص' : 'تصنيف النتائج غير متاح في هذا الملخص')}
    </section>`;
  }

  function clinicalOutcomeYearsCard(finding) {
    const key = state.focusService;
    const years = state.data.years.slice().sort();
    const points = years.flatMap(year => {
      const record = state.data.cohorts[year]?.services?.[key];
      if (!record) return [];
      const part = clinicalFindingCount(record, finding.key);
      const share = ratio(part, record.result);
      return [{
        key: year, label: year,
        total: share ?? 0,
        value: share,
        ariaLabel: `${year}، ${finding.label} ${share === null ? 'غير متاح' : `${fmt(part)} من ${fmt(record.result)} (${decimal.format(share)}%)`}`,
        segments: share === null ? [] : [{ value: share, fill: finding.fill }]
      }];
    });
    return v33StackedSvgChart({
      id: 'jxClinOutcomeYears',
      title: `نسبة «${finding.label}» عبر السنوات`,
      symbol: 'chart',
      points,
      series: [{ label: finding.label, fill: finding.fill }],
      yLabel: 'النسبة من النتائج %',
      percentMode: true,
      selectedYear: state.year,
      ariaControls: 'jxClinOutcomes'
    });
  }

  function renderClinical() {
    const current = cohort();
    const controls = reportControls('clinical', 'سجلات الفحوصات');
    if (!current) {
      return `<section class="jy-report sv-workspace sv20 jd-dashboard jv33-page jv33-clinical">${controls}${dashboardEmpty('لا تتوفر فحوصات لهذا النطاق في ملخص MOH')}</section>`;
    }
    const record = current.services[state.focusService];
    const choices = clinicalFindingChoices();
    const selected = choices.find(c => c.key === state.clinicalFinding) || choices[0];
    const years = state.data.years.slice().sort();
    const all = state.year === 'all';
    const latest = years[years.length - 1];
    const linkLabel = all ? `عرض أحدث سنة ${latest}` : 'عرض جميع السنوات';

    return `<section class="jy-report sv-workspace sv20 jd-dashboard jv33-page jv33-clinical">
      ${controls}
      ${clinicalPaths(current)}
      <div class="sv20-grid">
        <div class="sv20-overview-pair" data-sv-linked="${!all}" data-v33-pair="clinical">
          <section id="jxClinSummary" class="sv20-card sv20-summary" aria-labelledby="jxClinSummaryTitle">
            ${surveyTitle('موقف المتابعة', 'jxClinSummaryTitle', 'clinical')}
            <div class="sv20-summary-body" data-v33-display-key="${state.year}">
              ${clinicalSummaryBody(state.year)}
            </div>
          </section>
          ${v33Bridge('jxClinSummary jxClinAnnual', all ? latest : 'all', linkLabel, !all)}
          ${clinicalAnnualChart()}
        </div>
        ${clinicalOutcomesCard(record, choices, selected)}
        ${clinicalOutcomeYearsCard(selected)}
      </div>
    </section>`;
  }

  function previewLinkedYear(scope, year) {
    if (!scope || !state.data) return;
    const pair = panel.querySelector(`[data-v33-pair="${scope}"]`);
    if (!pair) return;
    const shown = year || state.year;
    if (scope === 'executive' && state.page === 'executive' && state.analytics) {
      const body = pair.querySelector('#jxExecSummary .sv20-summary-body');
      if (body && body.dataset.v33DisplayKey !== shown) {
        body.innerHTML = execSummaryBody(shown);
        body.dataset.v33DisplayKey = shown;
      }
    } else if (scope === 'tests' && state.page === 'tests' && state.analytics) {
      const body = pair.querySelector('#jxTestSummary .sv20-summary-body');
      if (body && body.dataset.v33DisplayKey !== shown) {
        body.innerHTML = testsSummaryBody(shown);
        body.dataset.v33DisplayKey = shown;
      }
    } else if (scope === 'clinical' && state.page === 'clinical') {
      const body = pair.querySelector('#jxClinSummary .sv20-summary-body');
      if (body && body.dataset.v33DisplayKey !== shown) {
        body.innerHTML = clinicalSummaryBody(shown);
        body.dataset.v33DisplayKey = shown;
      }
    } else if (scope === 'labs' && state.page === 'labs' && state.analytics) {
      const outBody = panel.querySelector('#jxLabOutcomes .sv20-summary-body');
      if (outBody && outBody.dataset.v33DisplayKey !== shown) {
        outBody.innerHTML = labOutcomesBody(shown);
        outBody.dataset.v33DisplayKey = shown;
      }
    }
    pair.classList.toggle('is-previewing', !!year && year !== state.year);
    for (const col of pair.querySelectorAll('[data-v33-bar-key]')) {
      col.classList.toggle('is-preview', !!year && col.dataset.v33BarKey === year);
    }
  }


  /* ==================== v36 Executive Visual Suite: Airy Sankey Map, Tapered Funnel, Butterfly, Donut & RTL Bubble Matrix ==================== */
  function labLabel(key) {
    const entry = laboratories[key];
    return typeof entry === 'string' ? entry : (entry?.label || key);
  }

  function ensureV35Styles() {
    if (typeof document === 'undefined' || document.getElementById('opm-jv35-css')) return;
    const st = document.createElement('style');
    st.id = 'opm-jv35-css';
    st.textContent = `
      .jv35-wrap{display:flex;flex-direction:column;gap:18px;font-family:'Cairo',system-ui,sans-serif}
      .jv35-card{background:var(--surface,#ffffff);border:1px solid rgba(15,23,42,.08);border-radius:22px;padding:22px 24px;box-shadow:0 6px 26px rgba(15,23,42,.04)}
      html[data-theme="dark"] .jv35-card{background:#0d1624;border-color:#1e2d42;box-shadow:0 10px 32px rgba(0,0,0,.4)}
      .jv35-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}
      .jv35-h3{margin:0;font-size:16.5px;font-weight:800;color:#0a2e38;letter-spacing:-.01em}
      html[data-theme="dark"] .jv35-h3{color:#f1f5f9}
      .jv35-cap{margin-top:3px;font-size:12px;color:#64748b;font-weight:600}
      html[data-theme="dark"] .jv35-cap{color:#94a3b8}
      .jv35-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
      .jv35-grid64{display:grid;grid-template-columns:1.5fr 1fr;gap:18px}
      @media(max-width:960px){.jv35-grid2,.jv35-grid64{grid-template-columns:1fr}}

      .jv35-pills{display:inline-flex;flex-wrap:wrap;gap:4px;background:rgba(15,76,92,.06);padding:4px;border-radius:12px}
      html[data-theme="dark"] .jv35-pills{background:rgba(148,163,184,.12)}
      .jv35-pill{border:none;background:transparent;color:inherit;font:700 12px/1.2 inherit;padding:5px 12px;border-radius:9px;cursor:pointer;opacity:.7;transition:all .15s}
      .jv35-pill:hover{opacity:1}
      .jv35-pill[aria-pressed="true"]{background:#0a3a40;color:#fff;opacity:1;box-shadow:0 2px 8px rgba(10,58,64,.25)}
      html[data-theme="dark"] .jv35-pill[aria-pressed="true"]{background:#14b8a6;color:#042f2e}

      .jv35-svg{width:100%;height:auto;display:block;overflow:visible}
      .jv35-sankey-node{cursor:pointer;transition:transform .15s,opacity .15s}
      .jv35-sankey-node:hover rect.jv35-nbox{stroke-width:2.2;filter:drop-shadow(0 6px 14px rgba(15,23,42,.12))}
      .jv35-sankey-link{transition:fill-opacity .18s}
      .jv35-sankey-link:hover{fill-opacity:.42}
      .jv35-nbox{fill:#ffffff;stroke:#e2e8f0;stroke-width:1.3}
      html[data-theme="dark"] .jv35-nbox{fill:#111c2d;stroke:#26354d}
      .jv35-ntitle{fill:#475569;font-size:11.5px;font-weight:800}
      html[data-theme="dark"] .jv35-ntitle{fill:#94a3b8}
      .jv35-nval{fill:#0f172a;font-size:21px;font-weight:900}
      html[data-theme="dark"] .jv35-nval{fill:#f8fafc}
      .jv35-nsub{fill:#64748b;font-size:10.5px;font-weight:700}
      html[data-theme="dark"] .jv35-nsub{fill:#94a3b8}
      .jv35-bpill{fill:#ffffff;stroke:#e2e8f0;stroke-width:1.2}
      html[data-theme="dark"] .jv35-bpill{fill:#0f172a;stroke:#334155}

      .jv35-leg{display:flex;flex-wrap:wrap;gap:14px;align-items:center;font-size:12px;font-weight:700;color:#475569}
      html[data-theme="dark"] .jv35-leg{color:#cbd5e1}
      .jv35-dot{width:9px;height:9px;border-radius:50%;display:inline-block;margin-inline-end:6px;vertical-align:middle}

      /* Clean Executive Balance Card */
      .jv35-bal{display:flex;flex-direction:column;gap:18px;justify-content:center;height:100%}
      .jv35-bal-hd{display:flex;justify-content:space-between;align-items:baseline;font-size:12.5px;font-weight:800;margin-bottom:7px;color:var(--ink,#0f172a)}
      html[data-theme="dark"] .jv35-bal-hd{color:#f1f5f9}
      .jv35-bal-hd small{font-weight:700;color:#64748b;font-size:11.5px}
      .jv35-bar{display:flex;height:12px;border-radius:999px;overflow:hidden;gap:2px;background:rgba(148,163,184,.16)}
      .jv35-seg{height:100%}
      .jv35-mini-labs{display:flex;flex-direction:column;gap:7px}
      .jv35-mlab{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:10px;border:1px solid rgba(15,23,42,.06);background:transparent;cursor:pointer;font-family:inherit;color:inherit;font-size:12.5px;font-weight:700;transition:background .12s}
      html[data-theme="dark"] .jv35-mlab{border-color:#1e2d42}
      .jv35-mlab:hover{background:rgba(15,118,110,.07)}

      /* Clinical Radial Cards */
      .jv35-gauges{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
      @media(max-width:1020px){.jv35-gauges{grid-template-columns:repeat(3,minmax(0,1fr))}}
      @media(max-width:600px){.jv35-gauges{grid-template-columns:repeat(2,minmax(0,1fr))}}
      .jv35-gcard{background:var(--surface,#fff);border:1.5px solid rgba(15,23,42,.08);border-radius:18px;padding:14px 10px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;font-family:inherit;color:inherit;transition:all .16s}
      html[data-theme="dark"] .jv35-gcard{background:#0d1624;border-color:#1e2d42}
      .jv35-gcard:hover{transform:translateY(-2px);border-color:var(--gc,#0f766e)}
      .jv35-gcard[aria-pressed="true"]{border-color:var(--gc,#0f766e);box-shadow:0 8px 22px rgba(15,118,110,.15);background:linear-gradient(180deg,color-mix(in srgb,var(--gc,#0f766e) 6%,transparent),transparent)}
      .jv35-gname{font-size:12.5px;font-weight:800;text-align:center}
      .jv35-gsub{font-size:11px;font-weight:700;color:#64748b}

      /* Interactive Donut & RTL Bubble Matrix */
      .jv35-donut-wrap{display:grid;grid-template-columns:210px 1fr;gap:22px;align-items:center}
      @media(max-width:680px){.jv35-donut-wrap{grid-template-columns:1fr;justify-items:center}}
      .jv35-dlist{display:flex;flex-direction:column;gap:8px;width:100%}
      .jv35-drow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:12px;border:1px solid rgba(15,23,42,.07);background:transparent;cursor:pointer;font-family:inherit;color:inherit;transition:all .14s;text-align:right}
      html[data-theme="dark"] .jv35-drow{border-color:#1e2d42}
      .jv35-drow:hover,.jv35-drow[aria-pressed="true"]{background:rgba(15,118,110,.07);border-color:#0f766e}

      .jv35-bm-grid{display:grid;grid-template-columns:165px 1fr;align-items:center;gap:6px 14px}
      @media(max-width:640px){.jv35-bm-grid{grid-template-columns:115px 1fr}}
      .jv35-bm-lbl{font-size:13px;font-weight:800;text-align:right;color:var(--ink,#0f172a);padding:4px 0}
      html[data-theme="dark"] .jv35-bm-lbl{color:#f1f5f9}
      .jv35-bm-yrs{display:grid;text-align:center;font-size:12.5px;font-weight:800;color:#64748b;padding-bottom:6px}
      /* v40 Swiss Editorial Executive Bento */
      .jv40-root{display:flex;flex-direction:column;gap:14px;font-variant-numeric:tabular-nums}
      .jv40-topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
      .jv40-title{margin:0;font-size:17px;font-weight:900;color:#0a2e38;letter-spacing:-.015em}
      html[data-theme="dark"] .jv40-title{color:#f8fafc}
      .jv40-sub{font-size:12px;font-weight:600;color:#64748b;margin-top:2px}
      html[data-theme="dark"] .jv40-sub{color:#94a3b8}

      /* Narrative Stepper Spine */
      .jv40-spine{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;background:rgba(10,58,64,.035);border:1px solid rgba(15,23,42,.07);border-radius:16px;padding:8px}
      html[data-theme="dark"] .jv40-spine{background:rgba(148,163,184,.06);border-color:#1e2d42}
      @media(max-width:900px){.jv40-spine{grid-template-columns:repeat(2,minmax(0,1fr))}}
      .jv40-step{position:relative;border:1px solid transparent;border-radius:12px;padding:10px 14px;background:var(--surface,#fff);cursor:pointer;font-family:inherit;color:inherit;text-align:right;display:flex;align-items:center;justify-content:space-between;gap:8px;box-shadow:0 1px 4px rgba(15,23,42,.03);transition:all .16s ease}
      html[data-theme="dark"] .jv40-step{background:#0f1929;border-color:#1e2d42}
      .jv40-step:hover{border-color:rgba(15,118,110,.35);transform:translateY(-1px);box-shadow:0 6px 16px rgba(15,23,42,.06)}
      .jv40-step-k{font-size:11px;font-weight:800;color:#64748b;display:flex;align-items:center;gap:6px}
      html[data-theme="dark"] .jv40-step-k{color:#94a3b8}
      .jv40-step-idx{width:19px;height:19px;border-radius:6px;background:rgba(10,58,64,.09);color:#0a3a40;font-size:10.5px;font-weight:900;display:inline-flex;align-items:center;justify-content:center}
      html[data-theme="dark"] .jv40-step-idx{background:rgba(45,212,191,.16);color:#5eead4}
      .jv40-step-v{font-size:20px;font-weight:900;color:#0a2e38;line-height:1.15;margin-top:3px}
      html[data-theme="dark"] .jv40-step-v{color:#f8fafc}
      .jv40-step-tag{font-size:10.5px;font-weight:800;padding:3px 8px;border-radius:999px;background:rgba(15,118,110,.09);color:#0f766e;white-space:nowrap}
      html[data-theme="dark"] .jv40-step-tag{background:rgba(45,212,191,.14);color:#5eead4}

      /* 2-Row Asymmetric Bento Grid */
      .jv40-bento{display:grid;grid-template-columns:1.05fr 1.45fr;gap:14px}
      @media(max-width:1020px){.jv40-bento{grid-template-columns:1fr}}
      .jv40-panel{background:var(--surface,#fff);border:1px solid rgba(15,23,42,.08);border-radius:20px;padding:20px 22px;box-shadow:0 4px 20px rgba(15,23,42,.03);display:flex;flex-direction:column;gap:16px}
      html[data-theme="dark"] .jv40-panel{background:#0f1929;border-color:#1e2d42;box-shadow:0 8px 26px rgba(0,0,0,.35)}
      .jv40-phd{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .jv40-ptitle{font-size:14px;font-weight:900;color:#0a2e38;display:flex;align-items:center;gap:8px}
      html[data-theme="dark"] .jv40-ptitle{color:#f1f5f9}
      .jv40-plink{border:none;background:transparent;font-family:inherit;font-size:11.5px;font-weight:800;color:#0f766e;cursor:pointer;padding:4px 8px;border-radius:8px;transition:background .14s}
      .jv40-plink:hover{background:rgba(15,118,110,.08)}
      html[data-theme="dark"] .jv40-plink{color:#5eead4}

      /* Panel 1: Survey Arc & Demographics */
      .jv40-arc-wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:6px 4px 4px}
      @media(max-width:540px){.jv40-arc-wrap{flex-direction:column;align-items:flex-start}}
      .jv40-big{font-size:36px;font-weight:900;color:#0a3a40;line-height:1.05;letter-spacing:-.02em}
      html[data-theme="dark"] .jv40-big{color:#f8fafc}
      .jv40-big-cap{font-size:12px;font-weight:700;color:#64748b;margin-top:4px}
      html[data-theme="dark"] .jv40-big-cap{color:#94a3b8}
      .jv40-meta-list{display:flex;flex-direction:column;gap:12px;padding-top:12px;border-top:1px solid rgba(15,23,42,.07)}
      html[data-theme="dark"] .jv40-meta-list{border-top-color:#1e2d42}
      .jv40-mrow{display:flex;flex-direction:column;gap:5px}
      .jv40-mrow-top{display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:#334155}
      html[data-theme="dark"] .jv40-mrow-top{color:#cbd5e1}
      .jv40-splitbar{height:7px;border-radius:999px;background:rgba(148,163,184,.18);overflow:hidden;display:flex;gap:2px}

      /* Panel 2: Split FIT & PSA Diagnostic Matrix */
      .jv40-split2{display:grid;grid-template-columns:1fr 1fr;gap:14px;flex:1}
      @media(max-width:680px){.jv40-split2{grid-template-columns:1fr}}
      .jv40-diag{border:1px solid rgba(15,23,42,.08);border-radius:16px;padding:16px 18px;background:rgba(248,250,252,.65);cursor:pointer;font-family:inherit;color:inherit;text-align:right;display:flex;flex-direction:column;justify-content:space-between;gap:12px;transition:all .16s ease}
      html[data-theme="dark"] .jv40-diag{background:rgba(15,23,42,.45);border-color:#1e2d42}
      .jv40-diag:hover{background:var(--surface,#fff);border-color:var(--dc,#0a3a40);box-shadow:0 8px 20px rgba(15,23,42,.07);transform:translateY(-1px)}
      .jv40-diag-hd{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .jv40-diag-code{font-size:11px;font-weight:900;padding:3px 9px;border-radius:7px;background:var(--dc,#0a3a40);color:#fff;letter-spacing:.04em}
      .jv40-diag-lbl{font-size:13px;font-weight:900;color:#0a2e38}
      html[data-theme="dark"] .jv40-diag-lbl{color:#f1f5f9}
      .jv40-diag-val{font-size:32px;font-weight:900;color:var(--dc,#0a3a40);line-height:1}
      html[data-theme="dark"] .jv40-diag-val{color:#f8fafc}
      .jv40-diag-open{font-size:11.5px;font-weight:700;color:#64748b;margin-top:4px}
      html[data-theme="dark"] .jv40-diag-open{color:#94a3b8}
      .jv40-diag-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:10px;border-top:1px solid rgba(15,23,42,.07);flex-wrap:wrap}
      html[data-theme="dark"] .jv40-diag-foot{border-top-color:#1e2d42}
      .jv40-chip-ok{font-size:11.5px;font-weight:800;color:#047857}
      html[data-theme="dark"] .jv40-chip-ok{color:#6ee7b7}
      .jv40-chip-hi{font-size:11.5px;font-weight:900;padding:3px 9px;border-radius:999px}
      .jv40-hi-red{background:#fef2f2;color:#dc2626}
      .jv40-hi-amb{background:#fffbeb;color:#b45309}
      html[data-theme="dark"] .jv40-hi-red{background:rgba(220,38,38,.2);color:#fca5a5}
      html[data-theme="dark"] .jv40-hi-amb{background:rgba(217,119,6,.2);color:#fcd34d}

      /* Panel 3: Refined Lab Ranking Bars */
      .jv40-lab-list{display:flex;flex-direction:column;gap:10px;flex:1;justify-content:center}
      .jv40-lab-row{border:none;background:transparent;padding:7px 8px;border-radius:11px;cursor:pointer;font-family:inherit;color:inherit;text-align:right;display:flex;flex-direction:column;gap:6px;transition:background .14s}
      .jv40-lab-row:hover{background:rgba(15,118,110,.06)}
      .jv40-lab-hd{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800}
      .jv40-lab-name{color:#0f172a;display:flex;align-items:center;gap:7px}
      html[data-theme="dark"] .jv40-lab-name{color:#f1f5f9}
      .jv40-lab-nums{display:flex;align-items:baseline;gap:8px;font-size:12px;color:#64748b}
      html[data-theme="dark"] .jv40-lab-nums{color:#94a3b8}
      .jv40-lab-nums strong{font-size:14.5px;font-weight:900;color:#0a2e38}
      html[data-theme="dark"] .jv40-lab-nums strong{color:#f8fafc}
      .jv40-lab-track{height:7px;border-radius:999px;background:rgba(148,163,184,.16);overflow:hidden}
      .jv40-lab-fill{height:100%;border-radius:999px}

      /* Panel 4: 2x2 Clinical Outcome Matrix */
      .jv40-cgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;flex:1}
      @media(max-width:640px){.jv40-cgrid{grid-template-columns:1fr}}
      .jv40-ccard{border:1px solid rgba(15,23,42,.08);border-radius:15px;padding:14px 16px;background:rgba(248,250,252,.6);cursor:pointer;font-family:inherit;color:inherit;text-align:right;display:flex;flex-direction:column;justify-content:space-between;gap:10px;transition:all .16s ease}
      html[data-theme="dark"] .jv40-ccard{background:rgba(15,23,42,.45);border-color:#1e2d42}
      .jv40-ccard:hover{background:var(--surface,#fff);border-color:var(--cc,#0f766e);box-shadow:0 6px 18px rgba(15,23,42,.07);transform:translateY(-1px)}
      .jv40-ctop{display:flex;align-items:center;justify-content:space-between;gap:10px}
      .jv40-cname{font-size:13px;font-weight:900;color:#0a2e38}
      html[data-theme="dark"] .jv40-cname{color:#f1f5f9}
      .jv40-cnum{font-size:23px;font-weight:900;color:var(--cc,#0a3a40);line-height:1.1;margin-top:2px}
      html[data-theme="dark"] .jv40-cnum{color:#f8fafc}
      .jv40-csub{font-size:11px;font-weight:700;color:#64748b}
      html[data-theme="dark"] .jv40-csub{color:#94a3b8}
      .jv40-cpills{display:flex;flex-wrap:wrap;gap:5px}
      .jv40-op{font-size:10.5px;font-weight:800;padding:2.5px 8px;border-radius:999px}
      .jv40-ok{background:#ecfdf5;color:#047857}
      .jv40-info{background:#eff6ff;color:#1d4ed8}
      .jv40-warn{background:#fffbeb;color:#b45309}
      .jv40-bad{background:#fef2f2;color:#dc2626}
      .jv40-mute{background:rgba(148,163,184,.15);color:#64748b}
      html[data-theme="dark"] .jv40-ok{background:rgba(16,185,129,.18);color:#6ee7b7}
      html[data-theme="dark"] .jv40-info{background:rgba(59,130,246,.18);color:#93c5fd}
      html[data-theme="dark"] .jv40-warn{background:rgba(245,158,11,.18);color:#fcd34d}
      html[data-theme="dark"] .jv40-bad{background:rgba(239,68,68,.18);color:#fca5a5}
      html[data-theme="dark"] .jv40-mute{background:rgba(148,163,184,.16);color:#94a3b8}
    `;
    document.head.appendChild(st);
  }

  function v35Pills(allYears) {
    const items = [['all', 'الكل'], ...allYears.map(y => [y, y])];
    return `<div class="jv35-pills" role="group" aria-label="تصفية السنة">${items.map(([k, lbl]) =>
      `<button type="button" class="jv35-pill" data-jy-year="${escapeHtml(k)}" aria-pressed="${state.year === k}">${escapeHtml(lbl)}</button>`
    ).join('')}</div>`;
  }

  function v35SplineSvg(years, series, H = 220) {
    const W = 600, pL = 46, pR = 24, pT = 26, pB = 34;
    const pw = W - pL - pR, ph = H - pT - pB;
    const maxV = Math.max(1, ...series.flatMap(s => s.values));
    const step = surveyNiceStep(maxV / 4), ceil = Math.max(step * 4, maxV);
    const xAt = i => years.length === 1 ? pL + pw / 2 : pL + (i / (years.length - 1)) * pw;
    const yAt = v => pT + ph - (v / ceil) * ph;

    let grid = '';
    for (let g = 0; g <= 4; g++) {
      const val = Math.round((ceil / 4) * g), y = yAt(val);
      grid += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="currentColor" stroke-opacity=".08"/>`;
      grid += `<text x="${pL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="currentColor" opacity=".5" font-weight="700">${fmt(val)}</text>`;
    }
    const defs = series.map((s, i) =>
      `<linearGradient id="jv35a_${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${s.color}" stop-opacity=".20"/><stop offset="100%" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`
    ).join('');
    let body = '';
    series.forEach((s, i) => {
      const pts = s.values.map((v, idx) => ({ x: xAt(idx), y: yAt(v), v, yr: years[idx] }));
      const d = surveySmoothLine(pts);
      if (pts.length > 1) body += `<path d="${d} L ${pts[pts.length - 1].x} ${pT + ph} L ${pts[0].x} ${pT + ph} Z" fill="url(#jv35a_${i})"/>`;
      body += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="3" stroke-linecap="round"/>`;
      pts.forEach(p => {
        const active = state.year === p.yr;
        body += `<circle cx="${p.x}" cy="${p.y}" r="${active ? 6.5 : 4.5}" fill="${s.color}" stroke="#fff" stroke-width="2.2"><title>${escapeHtml(s.label)} (${p.yr}): ${fmt(p.v)}</title></circle>`;
        body += `<text x="${p.x}" y="${p.y - 10}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${s.color}">${fmt(p.v)}</text>`;
      });
    });
    const xLbl = years.map((yr, i) => {
      const active = state.year === yr;
      return `<text x="${xAt(i)}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="${active ? 900 : 700}" fill="${active ? '#0f766e' : 'currentColor'}" opacity="${active ? 1 : .7}">${yr}</text>`;
    }).join('');
    return `<svg class="jv35-svg" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${grid}${body}${xLbl}</svg>`;
  }

  /* ==================== 1. EXECUTIVE (v38): AIRY 4-COLUMN MASTER MAP (SURVEY -> FIT/PSA -> LABS -> CLINICAL RESULTS) ==================== */
  function renderExecutiveV35() {
    ensureV35Styles();
    if (!state.analytics?.years.length) return renderLegacyExecutive();
    const allYears = state.analytics.years.slice().sort();
    const years = scopeYears();
    const values = measures(years);
    const fitM = measures(years, 'all', 'fit');
    const psaM = measures(years, 'all', 'psa');
    const survey = state.year === 'all' ? state.analytics.survey.total : state.analytics.survey.annual[state.year];
    const overview = overviewScope(survey, values);
    const current = cohort();

    const totalPeople = survey?.people || 0;
    const uniqueIn = state.year === 'all' ? (survey?.uniqueInside ?? survey?.inside ?? 0) : (survey?.inside || 0);
    const uniqueOut = state.year === 'all' ? (survey?.uniqueOutside ?? survey?.outside ?? 0) : (survey?.outside || 0);
    const scopeTot = Math.max(1, uniqueIn + uniqueOut);
    const inPct = Math.round((uniqueIn / scopeTot) * 100);
    const sex = overview?.sex || { men: 0, women: 0, unknown: 0 };
    const sexTot = Math.max(1, sex.men + sex.women + sex.unknown);
    const menPct = Math.round((sex.men / sexTot) * 100);
    const womenPct = Math.max(0, 100 - menPct);

    const withTests = overview?.withTests || 0;
    const convPctNum = totalPeople ? Math.min(100, Math.max(0, (withTests / totalPeople) * 100)) : 0;

    // Precision Semi-Circle Conversion Gauge (132x76)
    const rArc = 50, halfC = Math.PI * rArc;
    const arcDash = (convPctNum / 100) * halfC;
    const arcSvg = `<svg width="132" height="76" viewBox="0 0 132 76" aria-hidden="true" style="flex-shrink:0">
      <path d="M 16 66 A 50 50 0 0 1 116 66" fill="none" stroke="rgba(148,163,184,.2)" stroke-width="10" stroke-linecap="round"/>
      <path d="M 16 66 A 50 50 0 0 1 116 66" fill="none" stroke="#0f766e" stroke-width="10" stroke-linecap="round" stroke-dasharray="${arcDash.toFixed(1)} ${halfC.toFixed(1)}"/>
      <text x="66" y="54" text-anchor="middle" fill="#0a3a40" font-size="18" font-weight="900">${percent(withTests, totalPeople)}</text>
      <text x="66" y="70" text-anchor="middle" fill="#64748b" font-size="10" font-weight="700">تحويل للتحاليل</text>
    </svg>`;

    // Labs sorted descending
    const labCols = { borg: '#0a3a40', mokhtabar: '#0f766e', ministry: '#d97706', elaraby: '#2563eb' };
    const labs = labKeys.filter(k => k !== 'unattributed').map(k => {
      const m = measures(years, k);
      return { key: k, name: labLabel(k), val: m?.recorded || 0, pos: m?.positive || 0, color: labCols[k] || '#64748b' };
    }).sort((a, b) => b.val - a.val);
    const labsTot = Math.max(1, labs.reduce((s, x) => s + x.val, 0));
    const maxLab = Math.max(1, labs[0]?.val || 1);

    // Clinical 4 paths with crisp outcome pills + completion micro-ring
    function outcomePills(key, rec) {
      if (!rec || !rec.people) return `<span class="jv40-op jv40-mute">لا توجد حالات</span>`;
      const out = [];
      if (key === 'scope') {
        if (rec.normal)    out.push(`<span class="jv40-op jv40-ok">طبيعي ${fmt(rec.normal)}</span>`);
        if (rec.benign)    out.push(`<span class="jv40-op jv40-info">حميد ${fmt(rec.benign)}</span>`);
        if (rec.suspect)   out.push(`<span class="jv40-op jv40-warn">اشتباه ${fmt(rec.suspect)}</span>`);
        if (rec.malignant) out.push(`<span class="jv40-op jv40-bad">خبيث ${fmt(rec.malignant)}</span>`);
      } else if (key === 'cervix') {
        if (rec.negative)  out.push(`<span class="jv40-op jv40-ok">سلبي ${fmt(rec.negative)}</span>`);
        if (rec.positive)  out.push(`<span class="jv40-op jv40-bad">إيجابي ${fmt(rec.positive)}</span>`);
      } else {
        if (rec.normal)    out.push(`<span class="jv40-op jv40-ok">طبيعي ${fmt(rec.normal)}</span>`);
        if (rec.suspect)   out.push(`<span class="jv40-op jv40-warn">اشتباه ${fmt(rec.suspect)}</span>`);
      }
      if (!out.length) out.push(`<span class="jv40-op jv40-mute">بانتظار النتائج</span>`);
      return out.join('');
    }

    function microRing(pctNum, color) {
      const r = 16, c = 2 * Math.PI * r;
      const cl = Math.max(0, Math.min(100, pctNum));
      const dash = (cl / 100) * c;
      const txt = cl > 0 && cl < 1 ? '<1%' : `${Math.round(cl)}%`;
      return `<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true" style="flex-shrink:0">
        <circle cx="21" cy="21" r="${r}" fill="none" stroke="rgba(148,163,184,.2)" stroke-width="4"/>
        <circle cx="21" cy="21" r="${r}" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="${dash.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 21 21)" stroke-linecap="round"/>
        <text x="21" y="24.5" text-anchor="middle" fill="currentColor" font-size="9.5" font-weight="900">${txt}</text>
      </svg>`;
    }

    const clinDefs = [
      { key: 'scope',    label: 'منظار القولون',    color: '#0a3a40' },
      { key: 'prostate', label: 'تأكيد البروستاتا', color: '#2563eb' },
      { key: 'cervix',   label: 'فحص عنق الرحم',    color: '#db2777' },
      { key: 'lung',     label: 'أشعة الرئة',       color: '#d97706' }
    ].map(d => {
      const rec = current?.services?.[d.key] || { people: 0, completed: 0 };
      const pctNum = rec.people ? (rec.completed / rec.people) * 100 : 0;
      return { ...d, people: rec.people || 0, completed: rec.completed || 0, pctNum, pills: outcomePills(d.key, rec) };
    });
    const clinTotPeople = clinDefs.reduce((s, x) => s + x.people, 0);
    const clinTotDone = clinDefs.reduce((s, x) => s + x.completed, 0);

    const fitRecPct = fitM.opened ? Math.min(100, (fitM.recorded / fitM.opened) * 100) : 0;
    const psaRecPct = psaM.opened ? Math.min(100, (psaM.recorded / psaM.opened) * 100) : 0;
    const totalPos = (fitM.positive || 0) + (psaM.positive || 0);

    const yearBar = `<div class="jv35-pills" role="group" aria-label="تصفية السنة">
      <button type="button" class="jv35-pill" data-jy-year="all" aria-pressed="${state.year === 'all'}">الكل</button>
      ${allYears.map(y => `<button type="button" class="jv35-pill" data-jy-year="${y}" aria-pressed="${state.year === y}">${y}</button>`).join('')}
    </div>`;

    return `<section class="jy-report jv40-root">
      <!-- TOP HEADER -->
      <div class="jv40-topbar">
        <div>
          <h3 class="jv40-title">الملخص التنفيذي لرحلة الكشف</h3>
          <div class="jv40-sub">نظرة موحّدة تربط الاستبيانات والتحاليل والمعامل ونتائج الفحوصات — اضغط على أي جزء لفتح تفاصيله</div>
        </div>
        ${yearBar}
      </div>

      <!-- EXECUTIVE NARRATIVE SPINE -->
      <div class="jv40-spine">
        <button type="button" class="jv40-step" data-jy-page="survey">
          <div>
            <div class="jv40-step-k"><span class="jv40-step-idx">1</span> الاستبيانات</div>
            <div class="jv40-step-v">${fmt(totalPeople)}</div>
          </div>
          <span class="jv40-step-tag">${percent(withTests, totalPeople)} بتحاليل</span>
        </button>

        <button type="button" class="jv40-step" data-jy-page="tests">
          <div>
            <div class="jv40-step-k"><span class="jv40-step-idx">2</span> نتائج التحاليل</div>
            <div class="jv40-step-v">${fmt(values?.recorded || 0)}</div>
          </div>
          <span class="jv40-step-tag" style="background:rgba(220,38,38,.1);color:#dc2626">${fmt(totalPos)} مرتفع</span>
        </button>

        <button type="button" class="jv40-step" data-jy-page="labs">
          <div>
            <div class="jv40-step-k"><span class="jv40-step-idx">3</span> المعامل المنفّذة</div>
            <div class="jv40-step-v">${labs.length} جهات</div>
          </div>
          <span class="jv40-step-tag">${escapeHtml(labs[0]?.name || '')} ${percent(labs[0]?.val || 0, labsTot)}</span>
        </button>

        <button type="button" class="jv40-step" data-jy-page="clinical">
          <div>
            <div class="jv40-step-k"><span class="jv40-step-idx">4</span> الفحوصات السريرية</div>
            <div class="jv40-step-v">${fmt(clinTotPeople)}</div>
          </div>
          <span class="jv40-step-tag">${fmt(clinTotDone)} مكتمل</span>
        </button>
      </div>

      <!-- ROW 1: SURVEY CONVERSION + FIT & PSA SPLIT -->
      <div class="jv40-bento">
        <div class="jv40-panel">
          <div class="jv40-phd">
            <div class="jv40-ptitle">قاعدة الاستبيانات والتحويل</div>
            <button type="button" class="jv40-plink" data-jy-page="survey">التفاصيل ◂</button>
          </div>
          <div class="jv40-arc-wrap">
            <div>
              <div class="jv40-big">${fmt(totalPeople)}</div>
              <div class="jv40-big-cap">مشارك موثّق · منهم <strong style="color:#0f766e">${fmt(withTests)}</strong> بتحاليل</div>
            </div>
            ${arcSvg}
          </div>
          <div class="jv40-meta-list">
            <div class="jv40-mrow">
              <div class="jv40-mrow-top">
                <span>داخل العربي: <strong>${fmt(uniqueIn)}</strong> (${inPct}%)</span>
                <span>خارج العربي: <strong>${fmt(uniqueOut)}</strong> (${100 - inPct}%)</span>
              </div>
              <div class="jv40-splitbar">
                <div style="width:${inPct}%;background:#0a3a40;border-radius:999px"></div>
                <div style="width:${100 - inPct}%;background:#94a3b8;border-radius:999px"></div>
              </div>
            </div>
            <div class="jv40-mrow">
              <div class="jv40-mrow-top">
                <span>ذكور: <strong>${fmt(sex.men)}</strong> (${menPct}%)</span>
                <span>إناث: <strong>${fmt(sex.women)}</strong> (${womenPct}%)</span>
              </div>
              <div class="jv40-splitbar">
                <div style="width:${menPct}%;background:#0f766e;border-radius:999px"></div>
                <div style="width:${womenPct}%;background:#ec4899;border-radius:999px"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="jv40-panel">
          <div class="jv40-phd">
            <div class="jv40-ptitle">تحاليل الفرز — FIT &amp; PSA</div>
            <button type="button" class="jv40-plink" data-jy-page="tests">التفاصيل ◂</button>
          </div>
          <div class="jv40-split2">
            <button type="button" class="jv40-diag" style="--dc:#0a3a40" data-jy-page="tests" data-jy-kind="fit">
              <div class="jv40-diag-hd">
                <span class="jv40-diag-lbl">فحص القولون</span>
                <span class="jv40-diag-code">FIT</span>
              </div>
              <div>
                <div class="jv40-diag-val">${fmt(fitM.recorded)}</div>
                <div class="jv40-diag-open">مسجّل من ${fmt(fitM.opened)} مفتوح (${percent(fitM.recorded, fitM.opened)})</div>
              </div>
              <div class="jv40-splitbar">
                <div style="width:${fitRecPct.toFixed(1)}%;background:#0a3a40;border-radius:999px"></div>
              </div>
              <div class="jv40-diag-foot">
                <span class="jv40-chip-ok">سلبي: ${fmt(fitM.negative)}</span>
                <span class="jv40-chip-hi jv40-hi-red">مرتفع ≥117: ${fmt(fitM.positive)} (${percent(fitM.positive, fitM.recorded)})</span>
              </div>
            </button>

            <button type="button" class="jv40-diag" style="--dc:#0f766e" data-jy-page="tests" data-jy-kind="psa">
              <div class="jv40-diag-hd">
                <span class="jv40-diag-lbl">فحص البروستاتا</span>
                <span class="jv40-diag-code">PSA</span>
              </div>
              <div>
                <div class="jv40-diag-val">${fmt(psaM.recorded)}</div>
                <div class="jv40-diag-open">مسجّل من ${fmt(psaM.opened)} مفتوح (${percent(psaM.recorded, psaM.opened)})</div>
              </div>
              <div class="jv40-splitbar">
                <div style="width:${psaRecPct.toFixed(1)}%;background:#0f766e;border-radius:999px"></div>
              </div>
              <div class="jv40-diag-foot">
                <span class="jv40-chip-ok">سلبي: ${fmt(psaM.negative)}</span>
                <span class="jv40-chip-hi jv40-hi-amb">مرتفع ≥4: ${fmt(psaM.positive)} (${percent(psaM.positive, psaM.recorded)})</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <!-- ROW 2: LAB RANKING BARS + 2x2 CLINICAL OUTCOMES -->
      <div class="jv40-bento">
        <div class="jv40-panel">
          <div class="jv40-phd">
            <div class="jv40-ptitle">توزيع المعامل المنفّذة</div>
            <button type="button" class="jv40-plink" data-jy-page="labs">التفاصيل ◂</button>
          </div>
          <div class="jv40-lab-list">
            ${labs.map(l => `<button type="button" class="jv40-lab-row" data-jy-page="labs" data-jy-provider="${l.key}">
              <div class="jv40-lab-hd">
                <span class="jv40-lab-name"><span class="jv35-dot" style="background:${l.color};margin:0"></span>${escapeHtml(l.name)}</span>
                <span class="jv40-lab-nums"><strong>${fmt(l.val)}</strong> <span>(${percent(l.val, labsTot)})</span> · <span style="color:#d97706">مرتفع ${fmt(l.pos)}</span></span>
              </div>
              <div class="jv40-lab-track">
                <div class="jv40-lab-fill" style="width:${((l.val / maxLab) * 100).toFixed(1)}%;background:${l.color}"></div>
              </div>
            </button>`).join('')}
          </div>
        </div>

        <div class="jv40-panel">
          <div class="jv40-phd">
            <div class="jv40-ptitle">الفحوصات السريرية ونتائجها</div>
            <button type="button" class="jv40-plink" data-jy-page="clinical">التفاصيل ◂</button>
          </div>
          <div class="jv40-cgrid">
            ${clinDefs.map(c => `<button type="button" class="jv40-ccard" style="--cc:${c.color}" data-jy-page="clinical" data-jy-service="${c.key}">
              <div class="jv40-ctop">
                <div>
                  <div class="jv40-cname">${escapeHtml(c.label)}</div>
                  <div class="jv40-cnum">${fmt(c.people)}</div>
                  <div class="jv40-csub">مكتمل ${fmt(c.completed)} من ${fmt(c.people)}</div>
                </div>
                ${microRing(c.pctNum, c.color)}
              </div>
              <div class="jv40-cpills">${c.pills}</div>
            </button>`).join('')}
          </div>
        </div>
      </div>
    </section>`;
  }

  /* ==================== 2. TESTS: TAPERED SVG FUNNEL + BUTTERFLY CHART + DUAL SPLINE ==================== */
  function v35TaperedFunnelSvg(steps) {
    const W = 520, H = 260, rowH = 44, gap = 7;
    const maxV = Math.max(1, steps[0].val);
    let svg = '';
    steps.forEach((st, i) => {
      const y = 8 + i * (rowH + gap);
      const wTop = Math.max(125, (st.val / maxV) * 370);
      const nextVal = i < steps.length - 1 ? steps[i + 1].val : st.val * 0.85;
      const wBot = Math.max(105, (nextVal / maxV) * 370);
      const cx = 260;
      const pts = `${(cx - wTop / 2).toFixed(1)},${y} ${(cx + wTop / 2).toFixed(1)},${y} ${(cx + wBot / 2).toFixed(1)},${y + rowH} ${(cx - wBot / 2).toFixed(1)},${y + rowH}`;
      svg += `<polygon points="${pts}" fill="${st.color}"/>`;
      svg += `<text x="${cx}" y="${y + 20}" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="800">${escapeHtml(st.label)}</text>`;
      svg += `<text x="${cx}" y="${y + 36}" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700" opacity=".92">${fmt(st.val)} (${escapeHtml(st.pct)})</text>`;
    });
    return `<svg class="jv35-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="قمع التحاليل">${svg}</svg>`;
  }

  function v35ButterflySvg(rows) {
    const W = 520, H = 250, mid = 260, half = 175, rowH = 44, gap = 14;
    const maxV = Math.max(1, ...rows.flatMap(r => [r.fit, r.psa]));
    let svg = `<line x1="${mid}" y1="24" x2="${mid}" y2="${H - 12}" stroke="currentColor" stroke-opacity=".15" stroke-width="1.5"/>`;
    svg += `<text x="${mid + 85}" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#0a3a40">FIT (القولون)</text>`;
    svg += `<text x="${mid - 85}" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#0f766e">PSA (البروستاتا)</text>`;
    rows.forEach((r, i) => {
      const y = 32 + i * (rowH + gap);
      const fw = Math.max(6, (r.fit / maxV) * half);
      const pw = Math.max(6, (r.psa / maxV) * half);
      svg += `<rect x="${mid + 36}" y="${y + 6}" width="${fw.toFixed(1)}" height="24" rx="7" fill="#0a3a40"/>`;
      svg += `<text x="${(mid + 42 + fw).toFixed(1)}" y="${y + 22}" text-anchor="start" font-size="11.5" font-weight="800" fill="#0a3a40">${fmt(r.fit)}</text>`;
      svg += `<rect x="${(mid - 36 - pw).toFixed(1)}" y="${y + 6}" width="${pw.toFixed(1)}" height="24" rx="7" fill="#0f766e"/>`;
      svg += `<text x="${(mid - 42 - pw).toFixed(1)}" y="${y + 22}" text-anchor="end" font-size="11.5" font-weight="800" fill="#0f766e">${fmt(r.psa)}</text>`;
      svg += `<text x="${mid}" y="${y + 22}" text-anchor="middle" font-size="12" font-weight="800" fill="currentColor">${escapeHtml(r.label)}</text>`;
    });
    return `<svg class="jv35-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="مقارنة FIT و PSA">${svg}</svg>`;
  }

  function renderTestsV35() {
    ensureV35Styles();
    if (!state.analytics?.years.length) return renderLegacyTests();
    const allYears = state.analytics.years.slice().sort();
    const years = scopeYears();
    const values = measures(years, 'all', state.kind);
    const fitM = measures(years, 'all', 'fit');
    const psaM = measures(years, 'all', 'psa');
    const activeKinds = state.kind === 'all' ? kinds : [state.kind];

    const funnelSteps = [
      { label: 'تحاليل مفتوحة', val: values.opened, pct: '100%', color: '#0a3a40' },
      { label: 'تم التنفيذ', val: values.performed, pct: percent(values.performed, values.opened), color: '#0f766e' },
      { label: 'نتائج مسجّلة', val: values.recorded, pct: percent(values.recorded, values.performed), color: '#059669' },
      { label: 'نتائج سلبية', val: values.negative, pct: percent(values.negative, values.recorded), color: '#2563eb' },
      { label: 'نتائج مرتفعة', val: values.positive, pct: percent(values.positive, values.recorded), color: '#e11d48' }
    ];
    const butterflyRows = [
      { label: 'مفتوحة', fit: fitM.opened, psa: psaM.opened },
      { label: 'منفّذة', fit: fitM.performed, psa: psaM.performed },
      { label: 'مسجّلة', fit: fitM.recorded, psa: psaM.recorded },
      { label: 'مرتفعة', fit: fitM.positive, psa: psaM.positive }
    ];
    const dualSeries = [
      { label: 'FIT مسجّلة', color: '#0a3a40', values: allYears.map(y => measures([y], 'all', 'fit')?.recorded || 0) },
      { label: 'PSA مسجّلة', color: '#0f766e', values: allYears.map(y => measures([y], 'all', 'psa')?.recorded || 0) }
    ];

    return `<section class="jy-report jv35-wrap">
      ${reportControls('tests', 'سجلات التحاليل', dashboardFilters('kind', state.kind))}
      <div class="jv35-grid2">
        <section class="jv35-card">
          <div class="jv35-hd"><div><h3 class="jv35-h3">قمع تنفيذ التحاليل</h3><div class="jv35-cap">بانتظار النتيجة: ${fmt(values.awaiting)} · لم تُنفّذ: ${fmt(values.notPerformed)}</div></div>${v35Pills(allYears)}</div>
          ${v35TaperedFunnelSvg(funnelSteps)}
        </section>
        <section class="jv35-card">
          <div class="jv35-hd"><div><h3 class="jv35-h3">مقارنة متقابلة: FIT مقابل PSA</h3><div class="jv35-cap">نسبة الارتفاع — FIT: ${percent(fitM.positive, fitM.recorded)} · PSA: ${percent(psaM.positive, psaM.recorded)}</div></div></div>
          ${v35ButterflySvg(butterflyRows)}
        </section>
      </div>
      <div class="jv35-grid64">
        <section class="jv35-card">
          <div class="jv35-hd"><div><h3 class="jv35-h3">تطور التحاليل المسجّلة سنويًا</h3><div class="jv35-cap">مقارنة خطية بين FIT وPSA</div></div><div class="jv35-leg">${dualSeries.map(s => `<span><i class="jv35-dot" style="background:${s.color}"></i>${s.label}</span>`).join('')}</div></div>
          ${v35SplineSvg(allYears, dualSeries, 215)}
        </section>
        ${testsTimingCard(years, values, activeKinds)}
      </div>
      <details class="jr-method sv20-method" data-jy-disclosure="test-details">
        <summary>مصفوفة سنة الفتح × سنة النتيجة وتدقيق البيانات</summary>
        ${resultTiming(years, values)}
        ${outcomeReview(values)}
      </details>
    </section>`;
  }

  /* ==================== 3. LABS: INTERACTIVE DONUT + ZERO-OVERLAP RTL BUBBLE MATRIX ==================== */
  function v35DonutSvg(items, total) {
    const r = 74, cx = 100, cy = 100, circ = 2 * Math.PI * r;
    let offset = 0, arcs = '';
    items.forEach(it => {
      if (!it.val) return;
      const frac = it.val / Math.max(1, total);
      const len = frac * circ;
      arcs += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${it.color}" stroke-width="24" stroke-dasharray="${Math.max(1, len - 2).toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"><title>${escapeHtml(it.name)}: ${fmt(it.val)} (${percent(it.val, total)})</title></circle>`;
      offset += len;
    });
    return `<svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label="توزيع المعامل">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".08" stroke-width="24"/>
      ${arcs}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="22" font-weight="900" fill="currentColor">${fmt(total)}</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#64748b">نتيجة مسجّلة</text>
    </svg>`;
  }

  function v35BubbleMatrixHtml(provs, years, colors) {
    const allVals = provs.flatMap(p => years.map(y => measures([y], p.key, state.labKind)?.recorded || 0));
    const maxV = Math.max(1, ...allVals);
    const W = 560, rowH = 60, colW = W / Math.max(1, years.length);

    const headerYrs = `<div class="jv35-bm-yrs" style="grid-template-columns:repeat(${years.length},1fr)">${years.map(y => `<span>${y}</span>`).join('')}</div>`;
    const rowsHtml = provs.map(p => {
      let rowSvg = `<line x1="20" y1="30" x2="${W - 20}" y2="30" stroke="currentColor" stroke-opacity=".09"/>`;
      years.forEach((y, ci) => {
        const cx = ci * colW + colW / 2;
        const v = measures([y], p.key, state.labKind)?.recorded || 0;
        if (!v) {
          rowSvg += `<circle cx="${cx.toFixed(1)}" cy="30" r="3.5" fill="currentColor" opacity=".18"/>`;
        } else {
          const rad = 13 + Math.sqrt(v / maxV) * 15;
          rowSvg += `<circle cx="${cx.toFixed(1)}" cy="30" r="${rad.toFixed(1)}" fill="${colors[p.key] || '#0f766e'}" fill-opacity=".9"><title>${escapeHtml(p.name)} (${y}): ${fmt(v)}</title></circle>`;
          rowSvg += `<text x="${cx.toFixed(1)}" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">${fmt(v)}</text>`;
        }
      });
      return `<div class="jv35-bm-lbl"><i class="jv35-dot" style="background:${colors[p.key] || '#0f766e'}"></i>${escapeHtml(p.name)}</div>
              <svg class="jv35-svg" viewBox="0 0 ${W} ${rowH}" role="img" aria-label="${escapeHtml(p.name)}">${rowSvg}</svg>`;
    }).join('');

    return `<div class="jv35-bm-grid"><div></div>${headerYrs}${rowsHtml}</div>`;
  }

  function renderLabsV35() {
    ensureV35Styles();
    if (!state.analytics?.years.length) return renderLegacyLabs();
    const allYears = state.analytics.years.slice().sort();
    const years = scopeYears();
    const filters = `<div class="jv33-control-group">${dashboardFilters('labkind', state.labKind)}</div>`;
    const colors = { borg: '#0a3a40', mokhtabar: '#0f766e', ministry: '#d97706', elaraby: '#2563eb', unattributed: '#94a3b8' };

    const activeProvs = labKeys.filter(k => k !== 'unattributed').map(k => {
      const m = measures(years, k, state.labKind);
      return { key: k, name: labLabel(k), val: m.recorded, m, rate: m.recorded ? (m.positive / m.recorded) * 100 : 0, color: colors[k] };
    }).sort((a, b) => b.val - a.val);
    const totalRec = activeProvs.reduce((s, p) => s + p.val, 0);

    const donutCard = `<section class="jv35-card">
      <div class="jv35-hd"><div><h3 class="jv35-h3">حصة المعامل من النتائج المسجّلة</h3><div class="jv35-cap">اضغط على أي معمل لتصفية التفاصيل</div></div>${v35Pills(allYears)}</div>
      <div class="jv35-donut-wrap">
        ${v35DonutSvg(activeProvs, totalRec)}
        <div class="jv35-dlist">
          ${activeProvs.map(p => `<button type="button" class="jv35-drow" data-jy-provider="${p.key}" aria-pressed="${state.provider === p.key}">
            <span><i class="jv35-dot" style="background:${p.color}"></i><b>${escapeHtml(p.name)}</b></span>
            <span><b>${fmt(p.val)}</b> <small style="color:#64748b">(${percent(p.val, totalRec)}) · ارتفاع ${p.rate.toFixed(1)}%</small></span>
          </button>`).join('')}
        </div>
      </div>
    </section>`;

    const bubbleCard = `<section class="jv35-card">
      <div class="jv35-hd"><div><h3 class="jv35-h3">خريطة الفقاعات: نشاط المعامل عبر السنوات</h3><div class="jv35-cap">حجم كل دائرة يعكس حجم النتائج المسجّلة في تلك السنة</div></div></div>
      ${v35BubbleMatrixHtml(activeProvs, allYears, colors)}
    </section>`;

    return `<section class="jy-report jv35-wrap">
      ${reportControls('dailyLab', 'سجلات المعامل', filters)}
      ${donutCard}
      ${bubbleCard}
      <details class="jr-method sv20-method" data-jy-disclosure="lab-matrix-details">
        <summary>الجدول السنوي والمصفوفة التفصيلية للجهات</summary>
        <div class="jv33-appendix-block">${providerAnnualMatrix(allYears)}</div>
        <div class="jv33-appendix-block">${providerYearDetails()}</div>
      </details>
    </section>`;
  }

  /* ==================== 4. CLINICAL: 5 RADIAL RINGS + GROUPED LABELED COLUMNS + STAGE DONUT ==================== */
  function v35RadialSvg(pct, color) {
    const c = Math.max(0, Math.min(100, pct || 0)), r = 34, circ = 2 * Math.PI * r;
    const dash = (c / 100) * circ;
    return `<svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
      <circle cx="42" cy="42" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".1" stroke-width="8"/>
      <circle cx="42" cy="42" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 42 42)"/>
      <text x="42" y="47" text-anchor="middle" font-size="15" font-weight="900" fill="currentColor">${Math.round(c)}%</text>
    </svg>`;
  }

  function v35GroupedBarsSvg(years, series) {
    const W = 560, H = 230, pL = 42, pR = 16, pT = 28, pB = 34;
    const pw = W - pL - pR, ph = H - pT - pB;
    const maxV = Math.max(1, ...series.flatMap(s => s.values));
    const step = surveyNiceStep(maxV / 4), ceil = Math.max(step * 4, maxV);
    const yAt = v => pT + ph - (v / ceil) * ph;
    const gW = pw / Math.max(1, years.length), bW = Math.min(24, (gW - 22) / series.length);

    let grid = '';
    for (let g = 0; g <= 4; g++) {
      const val = Math.round((ceil / 4) * g), y = yAt(val);
      grid += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="currentColor" stroke-opacity=".08"/>`;
      grid += `<text x="${pL - 6}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="currentColor" opacity=".5" font-weight="700">${fmt(val)}</text>`;
    }
    let bars = '';
    years.forEach((yr, yi) => {
      const gx = pL + yi * gW + gW / 2;
      const totW = bW * series.length + (series.length - 1) * 5;
      series.forEach((s, si) => {
        const v = s.values[yi] || 0;
        const h = Math.max(v ? 4 : 0, (v / ceil) * ph);
        const x = gx - totW / 2 + si * (bW + 5), y = pT + ph - h;
        bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bW.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${s.color}"><title>${escapeHtml(s.label)} (${yr}): ${fmt(v)}</title></rect>`;
        if (v > 0) bars += `<text x="${(x + bW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${s.color}">${fmt(v)}</text>`;
      });
      bars += `<text x="${gx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="800" fill="${state.year === yr ? '#0f766e' : 'currentColor'}">${yr}</text>`;
    });
    return `<svg class="jv35-svg" viewBox="0 0 ${W} ${H}">${grid}${bars}</svg>`;
  }

  function renderClinicalV35() {
    ensureV35Styles();
    const current = cohort();
    const controls = reportControls('clinical', 'سجلات الفحوصات');
    if (!current) return `<section class="jy-report jv35-wrap">${controls}${dashboardEmpty('لا تتوفر فحوصات لهذا النطاق في ملخص MOH')}</section>`;

    const years = state.data.years.slice().sort();
    const svcKeys = Object.keys(serviceNames);
    const gCols = { scope: '#0a3a40', prostate: '#2563eb', cervix: '#db2777', lung: '#d97706', smoking: '#059669' };

    const gauges = `<div class="jv35-gauges">
      ${svcKeys.map(k => {
        const rec = current.services[k] || { people: 0, completed: 0 };
        const pct = rec.people ? (rec.completed / rec.people) * 100 : 0;
        return `<button type="button" class="jv35-gcard" style="--gc:${gCols[k]}" data-jy-service="${k}" aria-pressed="${state.focusService === k}">
          ${v35RadialSvg(pct, gCols[k])}
          <div class="jv35-gname">${escapeHtml(serviceNames[k])}</div>
          <div class="jv35-gsub">${fmt(rec.completed)} / ${fmt(rec.people)} مكتمل</div>
        </button>`;
      }).join('')}
    </div>`;

    const record = current.services[state.focusService] || { people: 0, result: 0, executed: 0, required: 0, referral: 0, active: 0, refused: 0, unfit: 0 };
    const annualSeries = [
      { label: 'طلبات', color: '#94a3b8', values: years.map(y => state.data.events?.[y]?.services?.[state.focusService]?.requested || 0) },
      { label: 'تنفيذ', color: '#2563eb', values: years.map(y => state.data.events?.[y]?.services?.[state.focusService]?.executed || 0) },
      { label: 'نتائج', color: '#059669', values: years.map(y => state.data.events?.[y]?.services?.[state.focusService]?.results || 0) }
    ];

    const stageItems = [
      { name: 'مكتمل بنتيجة', val: record.result || 0, color: '#059669' },
      { name: 'نُفّذ بلا نتيجة', val: record.executed || 0, color: '#2563eb' },
      { name: 'تحويل / متابعة', val: (record.referral || 0) + (record.active || 0), color: '#d97706' },
      { name: 'مطلوب / جديد', val: record.required || 0, color: '#64748b' },
      { name: 'رفض / غير لائق', val: (record.refused || 0) + (record.unfit || 0), color: '#e11d48' }
    ];
    const stTotal = stageItems.reduce((s, x) => s + x.val, 0);

    return `<section class="jy-report jv35-wrap">
      ${controls}
      ${gauges}
      <div class="jv35-grid64">
        <section class="jv35-card">
          <div class="jv35-hd"><div><h3 class="jv35-h3">تطور ${escapeHtml(serviceNames[state.focusService])} سنويًا</h3><div class="jv35-cap">مقارنة الطلبات والتنفيذ والنتائج</div></div><div class="jv35-leg">${annualSeries.map(s => `<span><i class="jv35-dot" style="background:${s.color}"></i>${s.label}</span>`).join('')}</div></div>
          ${v35GroupedBarsSvg(years, annualSeries)}
        </section>
        <section class="jv35-card">
          <div class="jv35-hd"><div><h3 class="jv35-h3">توزيع مراحل المسار</h3><div class="jv35-cap">إجمالي ${fmt(record.people)} شخصًا</div></div>${v35Pills(years)}</div>
          <div class="jv35-donut-wrap" style="grid-template-columns:1fr;justify-items:center;gap:14px">
            ${v35DonutSvg(stageItems, stTotal)}
            <div class="jv35-leg" style="justify-content:center">${stageItems.filter(s => s.val > 0).map(s => `<span><i class="jv35-dot" style="background:${s.color}"></i>${s.name} (${fmt(s.val)})</span>`).join('')}</div>
          </div>
        </section>
      </div>
    </section>`;
  }

  function renderCanvas() {
    const available = !!state.data;
    view.journeyEmpty.hidden = true;
    view.journeyCanvas.hidden = false;
    let localClinical = false;
    if (state.page === 'clinical' && !available && typeof window.__opmClinicalFollowup?.summary === 'function') {
      try { localClinical = Array.isArray(window.__opmClinicalFollowup.summary()) && window.__opmClinicalFollowup.summary().length > 0; } catch (_) {}
    }
    if (!available && !localClinical) {
      view.journeyCanvas.innerHTML = renderAwaitingData();
      return;
    }
    const render = {
      executive: renderExecutiveV35, survey: renderSurvey, tests: renderTestsV35,
      labs: renderLabsV35, clinical: renderClinicalV35
    };
    const focus = document.activeElement;
    const chartScroll = new Map([...view.journeyCanvas.querySelectorAll('[data-jy-scroll]')]
      .map(region=>[region.dataset.jyScroll,region.scrollLeft]));
    const expanded = new Set([...view.journeyCanvas.querySelectorAll('details[data-jy-disclosure][open]')].map(item=>item.dataset.jyDisclosure));
    const controls = '[data-jy-service],[data-jy-year],[data-jy-kind],[data-jy-labkind],[data-jy-provider],[data-jy-opening],[data-jy-clinical-time],[data-jy-metric],[data-jy-flow],[data-jy-result-year],[data-jy-finding],[data-jy-overview-exam],[data-jy-ring-mode]';
    view.journeyCanvas.innerHTML = render[state.page]();
    if (expanded.size) for (const item of view.journeyCanvas.querySelectorAll('details[data-jy-disclosure]')) {
      if (expanded.has(item.dataset.jyDisclosure)) item.open = true;
    }
    for (const region of view.journeyCanvas.querySelectorAll('[data-jy-scroll]')) {
      region.scrollLeft = chartScroll.get(region.dataset.jyScroll) ?? 0;
    }
    if (focus?.classList.contains('sv20-bridge-button')) {
      view.journeyCanvas.querySelector('.sv20-bridge-button')?.focus({preventScroll:true});
    } else if (focus?.matches(controls)) {
      const key = Object.entries(focus.dataset).filter(([name]) => name.startsWith('jy'));
      const candidates=[...view.journeyCanvas.querySelectorAll(controls)];
      const exact=candidates.find(candidate=>key.every(([name,value])=>candidate.dataset[name]===value));
      exact?.focus({preventScroll:true});
    }
  }

  function renderDashboard() {
    renderedData = state.data;
    view.journeyPages.querySelectorAll('button').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.jyPage === state.page)));
    if (view.journeyReportHead.dataset.page !== state.page) {
      const page = pages[state.page];
      view.journeyReportHead.dataset.page = state.page;
      view.journeyReportTitle.textContent = page.title;
      view.journeyReportIcon.innerHTML = icon(page.icon);
    }
    const years = selectableYears();
    if (state.year !== 'all' && !years.includes(state.year)) state.year = 'all';
    view.journeyYearLabel.textContent = state.page === 'survey' ? 'سنة الاعتماد' :
      ['tests','labs'].includes(state.page) ? 'سنة الفتح' : state.page==='clinical' ? 'سنة الاستبيان' : 'السنة';
    const select = view.journeyYear;
    if (select.dataset.years !== years.join(',')) {
      select.replaceChildren(new Option('جميع السنوات', 'all'), ...years.map(year => new Option(year, year)));
      select.dataset.years = years.join(',');
    }
    select.disabled = !years.length;
    select.value = state.year;
    renderCanvas();
  }

  function selectableYears() {
    if (!state.data) return [];
    if (state.page==='clinical') return [...new Set([...state.data.years,...(state.analytics?.years || [])])].sort();
    if (state.analytics?.years.length) return state.analytics.years.slice().sort();
    return reportYears();
  }

  function chooseYear(year) {
    if ((year !== 'all' && !selectableYears().includes(year)) || state.year === year) return;
    state.year = year;
    state.matrix = null;
    state.resultTrendYear = '';
    renderDashboard();
  }

  function canRefresh() {
    return isAdmin() && navReady && !leaving && !document.hidden && navigator.onLine !== false;
  }

  function schedule() {
    clearTimeout(timer);
    if (!canRefresh() || flight) return;
    if (!isOpen() && state.nextCheck) return;
    const until = Math.max(0, state.nextCheck - Date.now());
    timer = setTimeout(() => refresh(false), isOpen() ? until : 1200);
  }

  function adoptSnapshot(data, analytics, receipt) {
    if (receipt.hash === state.hash && state.data) {
      state.checkedAt = receipt.checkedAt;
      return;
    }
    state.data = data;
    state.analytics = analytics;
    state.hash = receipt.hash;
    state.checkedAt = receipt.checkedAt;
    if (isOpen() && view) renderDashboard();
  }

  function retryDelay(hint) {
    state.failures = Math.min(state.failures + 1, 5);
    return Math.min(120000, Math.max((Number(hint) || 0) * 1000, 6000 * 2 ** (state.failures - 1)));
  }

  async function refresh(force) {
    if (!canRefresh() || flight) return;
    setEndpoint();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint) ||
        typeof window.__opmReadJourneyGateway !== 'function') {
      state.error = 'gateway_config';
      if (isOpen() && view) renderDashboard();
      return;
    }
    clearTimeout(timer);
    const controller = new AbortController();
    const requestedEndpoint = endpoint;
    flight = controller;
    slow = false;
    const slowTimer = setTimeout(() => {
      if (flight !== controller) return;
      slow = true;
      if (isOpen() && view) {
        renderSource();
        if (!state.data) renderCanvas();
      }
    }, SLOW_NOTICE_MS);
    renderSource();
    if (isOpen() && view && !state.data) renderCanvas();
    let nextDelay = VERIFY_MS;
    try {
      const url = new URL(requestedEndpoint);
      const sentHash = state.hash;
      const peek = !force && !sentHash && !state.requestedPeek;
      url.searchParams.set('op', 'journeySummary');
      url.searchParams.set('version', '6');
      if (sentHash) url.searchParams.set('ifHash', sentHash);
      if (peek) {
        state.requestedPeek = true;
        url.searchParams.set('view', '1');
      } else url.searchParams.set('verify', '1');
      if (force) url.searchParams.set('fresh', '1');
      const reply = await window.__opmReadJourneyGateway(url.href, {
        timeout: SUMMARY_TIMEOUT_MS, signal: controller.signal
      });
      if (controller.signal.aborted || !isAdmin() || endpoint !== requestedEndpoint) return;
      const gw = reply?.gw || {};
      const validStamp = validReceipt(gw.hash, gw.checkedAt);
      const older = state.checkedAt && Date.parse(gw.checkedAt) < Date.parse(state.checkedAt);
      const snapshot = validStamp && !older && validMOH(reply?.snapshot) ? reply.snapshot : null;
      const analytics = snapshot && validAnalytics(snapshot.analytics) ? snapshot.analytics : null;
      const compatible = snapshot && (!snapshot.analytics || analytics) &&
        reportRevision(analytics) >= reportRevision(state.analytics) && (!state.analytics || analytics);
      const same = validStamp && !older && reply?.unchanged === true && !reply?.snapshot &&
        !!sentHash && gw.hash === sentHash && state.data && state.hash === sentHash;
      const fresh = reply?.status === 'ok' && !gw.stale && !gw.refreshing && (compatible || same);
      if (fresh) {
        if (compatible) adoptSnapshot(snapshot, analytics, gw);
        else state.checkedAt = gw.checkedAt;
        state.verifiedAt = validReceipt(gw.hash, gw.verifiedAt) && Date.parse(gw.verifiedAt) >= Date.parse(gw.checkedAt)
          ? gw.verifiedAt : gw.checkedAt;
        state.error = '';
        state.pendingSince = 0;
        state.failures = 0;
        nextDelay = gw.retryAfter ? Math.max(4000, Math.min(VERIFY_MS, Number(gw.retryAfter) * 1000 || VERIFY_MS)) : VERIFY_MS;
        saveSnapshot();
      } else {
        if (compatible && gw.stale) {
          adoptSnapshot(snapshot, analytics, gw);
          saveSnapshot();
        }
        const reason = gw.reasonCode || reply?.errors?.[0]?.reason || (reply?.status === 'ok' ? 'wrong_protocol' : 'network');
        if (transientReasons.has(reason)) {
          state.pendingSince ||= Date.now();
          state.error = Date.now() - state.pendingSince >= 75000 ? 'source_delayed' : reason;
          const hint = Number(gw.retryAfter) || 4;
          nextDelay = reason === 'moh_verifying' && peek ? 150 : Math.min(12000, Math.max(2000, hint * 1000));
        } else {
          state.pendingSince = 0;
          state.error = reason;
          nextDelay = retryDelay(gw.retryAfter);
        }
      }
    } catch (error) {
      if (controller.signal.aborted || !isAdmin() || endpoint !== requestedEndpoint) return;
      state.pendingSince = 0;
      state.error = navigator.onLine === false ? 'offline' : ['timeout','gateway_response'].includes(error.code) ? error.code : 'network';
      nextDelay = retryDelay();
    } finally {
      clearTimeout(slowTimer);
      if (flight === controller) {
        flight = null;
        state.nextCheck = controller.signal.aborted ? 0 : Date.now() + nextDelay;
        if (isOpen() && view) {
          renderSource();
          if (!state.data) renderCanvas();
        }
        schedule();
      }
    }
  }

  let wasOpen = false;
  function syncPage() {
    const admin = isAdmin();
    const current = isOpen();
    const nav = document.getElementById('opmJourneyNav');
    if (nav) {
      nav.hidden = !admin || !navReady;
      nav.classList.toggle('active', current);
      nav.setAttribute('aria-pressed', String(current));
      if (current) nav.setAttribute('aria-current', 'page');
      else nav.removeAttribute('aria-current');
    }
    if (!admin) {
      clearTimeout(timer);
      if (view || flight || state.data) {
        flight?.abort();
        flight = null;
        panel.replaceChildren();
        Object.assign(state, initialState());
        endpoint = '';
        view = null;
        renderedData = undefined;
      }
      if (document.body.dataset.activeTab === 'journey' &&
          !document.documentElement.classList.contains('el-auth-locked')) {
        window.openDashboardTab?.('overview');
      }
      wasOpen = false;
      return;
    }
    setEndpoint();
    if (current) {
      if (navigator.onLine === false) state.error = 'offline';
      const oncology = initiatives.querySelector('[data-initiative="oncology"]');
      oncology?.classList.remove('active');
      oncology?.setAttribute('aria-pressed', 'false');
      if (!view) createView();
      if (!wasOpen || renderedData !== state.data) renderDashboard();
      renderSource();
    } else if (document.body.dataset.activeInitiative !== 'chronic' && document.body.dataset.checkupsOpen !== '1') {
      const oncology = initiatives.querySelector('[data-initiative="oncology"]');
      oncology?.classList.add('active');
      oncology?.setAttribute('aria-pressed', 'true');
    }
    wasOpen = current;
    schedule();
  }

  initiatives.addEventListener('click', event => {
    if (!event.target.closest('#opmJourneyNav') || !navReady || !isAdmin()) return;
    if (document.body.dataset.activeInitiative === 'chronic' || document.body.dataset.checkupsOpen === '1') {
      window.setDashboardInitiative?.('oncology');
    }
    window.openDashboardTab?.('journey');
    syncPage();
    view?.journeyTitle.focus({ preventScroll: true });
  });

  panel.addEventListener('click', event => {
    if (!isOpen()) return;
    const button = event.target.closest('button, [data-jy-page]');
    if (!button) return;
    const { jyPage, jyOriginal, jyService, jyYear, jyProvider, jyKind, jyLabkind, jyOpening, jyPublished, jyClinicalTime, jyMetric, jyFlow, jyResultYear, jyFinding, jyOverviewExam, jyRingMode } = button.dataset;
    if (jyPage && Object.hasOwn(pages, jyPage)) {
      if (state.page === jyPage) return;
      const drill=button.hasAttribute('data-jy-drill');
      if (drill) {
        if (jyPage==='tests') {
          state.kind=kinds.includes(jyKind)?jyKind:'all';
          state.matrix=null;
          state.resultTrendYear='';
          state.flowFocus=Object.hasOwn(testFlowLabels,jyFlow)?jyFlow:'';
        }
        if (jyPage==='labs') {
          state.provider=Object.hasOwn(laboratories,jyProvider)?jyProvider:'all';
          state.labKind=kinds.includes(jyLabkind)?jyLabkind:'all';
          if (['volume','coverage'].includes(jyMetric)) state.labMetric=jyMetric;
        }
        if (jyPage==='clinical') {
          state.focusService=Object.hasOwn(serviceNames,jyService)?jyService:'scope';
          state.clinicalTime='cohort';
          state.clinicalFinding='';
        }
      }
      state.page = jyPage;
      renderDashboard();
      if (drill) {
        view.journeyReportTitle.focus({preventScroll:true});
        view.journeyReportTitle.scrollIntoView({block:'nearest'});
      }
      return;
    }
    if (state.page==='executive' && (jyOverviewExam==='all'||examPaths.includes(jyOverviewExam))) {
      if (state.overviewExam!==jyOverviewExam) {
        state.overviewExam=jyOverviewExam;
        renderCanvas();
      }
      return;
    }
    if (jyOriginal && ['survey', 'clinical', 'dailyLab', 'tests', 'overview'].includes(jyOriginal)) {
      window.openDashboardTab?.(jyOriginal);
      return;
    }
    if (state.page==='tests' && ['outcomes','status'].includes(jyRingMode)) {
      if (state.testRingMode!==jyRingMode) {
        state.testRingMode=jyRingMode;
        state.flowFocus='';
        renderCanvas();
      }
      return;
    }
    if (state.page==='tests' && Object.hasOwn(testFlowLabels,jyFlow)) {
      state.flowFocus=state.flowFocus===jyFlow?'':jyFlow;
      renderCanvas();
      return;
    }
    if (jyService && Object.hasOwn(serviceNames,jyService) && state.focusService!==jyService) {
      state.focusService=jyService;
      state.clinicalFinding='';
    }
    if (jyProvider && Object.hasOwn(laboratories,jyProvider) && jyYear) {
      state.provider=jyProvider;
      if (state.year!==jyYear) chooseYear(jyYear);
      else renderCanvas();
      return;
    }
    if (jyYear && state.year !== jyYear) {
      chooseYear(jyYear);
      return;
    }
    if (state.page==='clinical' && jyFinding && clinicalFindingChoices().some(({key})=>key===jyFinding)) {
      if (state.clinicalFinding!==jyFinding) {
        state.clinicalFinding=jyFinding;
        renderCanvas();
      }
      return;
    }
    if (jyService) {
      renderCanvas();
      return;
    }
    if (jyProvider && (jyProvider === 'all' || Object.hasOwn(laboratories, jyProvider))) {
      state.provider = state.provider === jyProvider ? 'all' : jyProvider;
      renderCanvas();
      return;
    }
    if (state.page==='tests' && /^\d{4}$/.test(jyResultYear || '')) {
      state.resultTrendYear=state.resultTrendYear===jyResultYear?'':jyResultYear;
      renderCanvas();
      return;
    }
    if (jyKind && (jyKind === 'all' || kinds.includes(jyKind))) {
      if (state.kind===jyKind) return;
      state.kind = jyKind;
      state.matrix = null;
      state.resultTrendYear = '';
      renderCanvas();
      return;
    }
    if (jyLabkind && (jyLabkind === 'all' || kinds.includes(jyLabkind))) {
      if (state.labKind===jyLabkind) return;
      state.labKind = jyLabkind;
      renderCanvas();
      return;
    }
    if (state.page==='labs' && ['volume','coverage'].includes(jyMetric)) {
      if (state.labMetric!==jyMetric) {
        state.labMetric=jyMetric;
        renderCanvas();
      }
      return;
    }
    if (jyClinicalTime && ['cohort','result'].includes(jyClinicalTime)) {
      if (state.clinicalTime!==jyClinicalTime) {
        state.clinicalTime=jyClinicalTime;
        renderCanvas();
      }
      return;
    }
    if (jyOpening && jyPublished && state.analytics?.years.includes(jyOpening) && /^\d{4}$/.test(jyPublished)) {
      const same = state.matrix?.opening === jyOpening && state.matrix?.published === jyPublished;
      state.matrix = same ? null : {opening: jyOpening, published: jyPublished};
      renderCanvas();
      return;
    }
    if (button.id === 'journeyRefresh') refresh(true);
  });

  panel.addEventListener('change', event => {
    if (isOpen() && event.target.id === 'journeyYear') chooseYear(event.target.value);
  });

  for (const eventName of ['pointerover','pointerout']) {
    panel.addEventListener(eventName, event => {
      if (event.pointerType==='touch') return;
      const src = event.target.closest('.sv20-column-target');
      if (!src) return;
      const next = (eventName==='pointerover' ? event.target : event.relatedTarget)?.closest?.('.sv20-column-target');
      if (src.dataset.v33PreviewScope) {
        previewLinkedYear(src.dataset.v33PreviewScope, next?.dataset.v33PreviewScope === src.dataset.v33PreviewScope ? next.dataset.v33PreviewKey : '');
      } else {
        previewSurveyYear(next?.dataset.jyYear);
      }
    });
  }

  for (const name of ['dataUpdated', 'dashboardRegionChanged', 'oncologyReferenceUpdated', 'referenceWorkforceUpdated']) {
    document.addEventListener(name, () => queueMicrotask(() => {
      if (view && isOpen() && state.page === 'clinical' && state.year === 'all') renderCanvas();
    }));
  }

  document.addEventListener('elAuthStateChanged', syncPage);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('online', () => {
    state.nextCheck = 0;
    schedule();
  });
  window.addEventListener('offline', () => {
    flight?.abort();
    if (state.hash || isOpen()) state.error = 'offline';
    if (isOpen()) renderSource();
    schedule();
  });
  window.addEventListener('pagehide', () => {
    leaving = true;
    clearTimeout(timer);
    flight?.abort();
  });
  window.addEventListener('pageshow', () => { leaving = false; schedule(); });
  const observer = new MutationObserver(syncPage);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-el-auth-role', 'class'] });
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-active-tab', 'data-active-initiative', 'data-checkups-open'] });
  document.addEventListener('DOMContentLoaded', () => {
    navReady = true;
    syncPage();
  }, { once: true });
  syncPage();
})();
