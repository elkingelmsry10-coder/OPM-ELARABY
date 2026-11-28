(() => {
  'use strict';

  if (window.__OPM_EXEC_DASH_V1__) return;
  window.__OPM_EXEC_DASH_V1__ = true;

  const $ = id => document.getElementById(id);
  const num = n => Number(n || 0).toLocaleString('en-US');
  const pct = (part, total) => total > 0 ? Math.min(100, Math.round((part / total) * 1000) / 10) : 0;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));

  // Crisp, spacious SVG column chart with rounded top bars & subtle gradients
  function svgColumns(groups, series, opts = {}) {
    const W = opts.width || 560;
    const H = opts.height || 205;
    const padL = 20, padR = 20, padT = 30, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    let maxVal = 1;
    for (const g of groups) {
      for (const s of series) maxVal = Math.max(maxVal, Number(g[s.key] || 0));
    }

    const groupW = plotW / Math.max(1, groups.length);
    const barGap = 8;
    const maxBarW = series.length === 1 ? 46 : 36;
    const barW = Math.min(maxBarW, Math.max(18, (groupW * 0.7 - barGap * (series.length - 1)) / series.length));

    const gridLines = [0.33, 0.66, 1].map(f => {
      const y = (padT + plotH * (1 - f)).toFixed(1);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="4 4"/>`;
    }).join('');
    const baseLine = `<line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="currentColor" stroke-opacity="0.18"/>`;

    // Optional subtle vertical divider between two clusters (e.g. Periodic vs Initiative+Chronic)
    let dividerSvg = '';
    if (opts.dividerAfter !== undefined && opts.dividerAfter < groups.length - 1) {
      const dx = (padL + groupW * (opts.dividerAfter + 1)).toFixed(1);
      dividerSvg = `<line x1="${dx}" y1="${padT - 8}" x2="${dx}" y2="${padT + plotH}" stroke="currentColor" stroke-opacity="0.16" stroke-dasharray="4 4"/>`;
    }

    const barsSvg = groups.map((g, gi) => {
      const cx = padL + groupW * gi + groupW / 2;
      const totalW = series.length * barW + (series.length - 1) * barGap;
      const startX = cx - totalW / 2;

      const rects = series.map((s, si) => {
        const val = Number(g[s.key] || 0);
        const h = val > 0 ? Math.max(6, (val / maxVal) * plotH) : 0;
        const x = startX + si * (barW + barGap);
        const y = padT + plotH - h;
        const fill = g.color || s.color;
        return `
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${fill}">
            <title>${esc(g.label)} · ${esc(s.label)}: ${num(val)}</title>
          </rect>
          <text class="exv3-val" x="${(x + barW / 2).toFixed(1)}" y="${Math.max(16, y - 8).toFixed(1)}">${num(val)}</text>
        `;
      }).join('');

      return `${rects}<text class="exv3-lbl" x="${cx.toFixed(1)}" y="${H - 10}">${esc(g.label)}</text>`;
    }).join('');

    return `<svg class="exv3-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.aria || 'رسم بياني')}">
      ${gridLines}${baseLine}${dividerSvg}${barsSvg}
    </svg>`;
  }

  function covCard(title, done, total, color) {
    const rate = pct(done, total);
    const rem = Math.max(0, Number(total || 0) - Number(done || 0));
    return `
      <article class="exv3-cov-card">
        <div class="exv3-cov-top">
          <span class="exv3-cov-title">${esc(title)}</span>
          <strong class="exv3-cov-pct" style="color:${color}">${rate}%</strong>
        </div>
        <div class="exv3-cov-track">
          <div class="exv3-cov-fill" style="width:${rate}%;background:${color};"></div>
        </div>
        <div class="exv3-cov-foot">
          <span>المنفذ: ${num(done)}</span>
          <span>المتبقي: ${num(rem)}</span>
          <span>الإجمالي: ${num(total)}</span>
        </div>
      </article>
    `;
  }

  function renderDashboard() {
    const panel = $('dailyRegionalOperationsPanel');
    const report = window.__opmExecutiveReport;
    if (!panel || !report || !report.regions) return;

    let host = $('opmExecDashV1');
    if (!host) {
      host = document.createElement('div');
      host.id = 'opmExecDashV1';
      host.className = 'exv1-root';
      const controls = panel.querySelector('.regional-controls');
      if (controls) controls.after(host);
      else panel.prepend(host);
      panel.classList.add('exv1-mounted');
    }

    const scope = report.scope || 'all';
    const d = report.regions[scope] || report.regions.all || {};

    const oursFit = Number(d.oursFit || 0);
    const oursPsa = Number(d.oursPsa || 0);
    const labFit = Number(d.labFit || 0);
    const labPsa = Number(d.labPsa || 0);

    const periodicBooking = Number(d.periodicBooking || 0);
    const repeatCount = Number(d.repeat || 0);
    const periodicTotal = periodicBooking + repeatCount;

    const initBooking = Number(d.initiativeBooking || 0);
    const chronicCount = Number(d.chronic || 0);
    const initChronicDiff = initBooking - chronicCount;

    const matchRate = pct(d.matched || 0, d.ours || 0);
    const surveyCov = pct(d.surveyCumulative || 0, d.population || 0);
    const periodicShare = pct(periodicBooking, periodicTotal);
    const chronicRate = pct(chronicCount, initBooking);

    // Chart 1: Labs FIT & PSA ONLY (تسجيلنا vs المعمل)
    const labsChart = svgColumns(
      [
        { label: 'FIT', ours: oursFit, lab: labFit },
        { label: 'PSA', ours: oursPsa, lab: labPsa }
      ],
      [
        { key: 'ours', label: 'تسجيلنا', color: '#14b8a6' },
        { key: 'lab', label: 'تسجيل المعمل', color: '#38bdf8' }
      ],
      { width: 540, height: 196, aria: 'مقارنة FIT وPSA بين تسجيلنا والمعمل' }
    );

    // Stacked results bar percentages
    const approved = Number(d.approved || 0);
    const pending = Number(d.pending || 0);
    const missing = Number(d.missing || 0);
    const stackTotal = Math.max(1, approved + pending + missing);
    const wApproved = (approved / stackTotal) * 100;
    const wPending = (pending / stackTotal) * 100;
    const wMissing = (missing / stackTotal) * 100;

    // Chart 2: Total (Periodic+Repeat), Periodic Booking, Repeat | Initiative Booking, Chronic
    const clinicsChart = svgColumns(
      [
        { label: 'إجمالي الدوري والتردد', v: periodicTotal, color: '#14b8a6' },
        { label: 'حجز دوري', v: periodicBooking, color: '#38bdf8' },
        { label: 'تردد', v: repeatCount, color: '#a78bfa' },
        { label: 'حجز المبادرة', v: initBooking, color: '#10b981' },
        { label: 'الأمراض المزمنة', v: chronicCount, color: '#f59e0b' }
      ],
      [{ key: 'v', label: 'العدد', color: '#14b8a6' }],
      { width: 560, height: 196, dividerAfter: 2, aria: 'إجمالي حجز الدوري والتردد ومقارنة حجز المبادرة بالأمراض المزمنة' }
    );

    host.innerHTML = `
      <!-- LAYER 1: 4 Big Executive KPIs with High-Clarity Sub-Chips -->
      <div class="exv3-ribbon">
        <div class="exv3-kpi is-teal">
          <div class="exv3-kpi-top">
            <span class="exv3-kpi-label">الاستبيانات المنفذة</span>
            <span class="exv3-tag">تغطية ${surveyCov}%</span>
          </div>
          <strong class="exv3-kpi-val">${num(d.surveys || 0)}</strong>
          <div class="exv3-kpi-sub">
            <span class="exv3-sub-chip">إجمالي العمالة <b>${num(d.population || 0)}</b></span>
          </div>
        </div>

        <div class="exv3-kpi is-sky">
          <div class="exv3-kpi-top">
            <span class="exv3-kpi-label">تسجيل المعمل / تسجيلنا</span>
            <span class="exv3-tag is-blue">تطابق ${matchRate}%</span>
          </div>
          <strong class="exv3-kpi-val">${num(d.lab || 0)} <span style="font-size:19px;opacity:.68;font-weight:800">/ ${num(d.ours || 0)}</span></strong>
          <div class="exv3-kpi-sub">
            <span class="exv3-sub-chip is-good">مطابق <b>${num(d.matched || 0)}</b></span>
            <span class="exv3-sub-chip is-danger">لم يُسجَّل <b>${num(missing)}</b></span>
          </div>
        </div>

        <div class="exv3-kpi">
          <div class="exv3-kpi-top">
            <span class="exv3-kpi-label">إجمالي الدوري والتردد</span>
            <span class="exv3-tag">دوري ${periodicShare}%</span>
          </div>
          <strong class="exv3-kpi-val">${num(periodicTotal)}</strong>
          <div class="exv3-kpi-sub">
            <span class="exv3-sub-chip">حجز دوري <b>${num(periodicBooking)}</b></span>
            <span class="exv3-sub-chip">تردد <b>${num(repeatCount)}</b></span>
          </div>
        </div>

        <div class="exv3-kpi">
          <div class="exv3-kpi-top">
            <span class="exv3-kpi-label">حجز المبادرة / المزمنة</span>
            <span class="exv3-tag is-amber">ارتباط ${chronicRate}%</span>
          </div>
          <strong class="exv3-kpi-val">${num(initBooking)} <span style="font-size:19px;opacity:.68;font-weight:800">/ ${num(chronicCount)}</span></strong>
          <div class="exv3-kpi-sub">
            <span class="exv3-sub-chip is-warn">الفرق <b>${initChronicDiff > 0 ? '+' : ''}${num(initChronicDiff)}</b></span>
            <span class="exv3-sub-chip">مزمنة <b>${num(chronicCount)}</b></span>
          </div>
        </div>
      </div>

      <!-- LAYER 2: 2 Wide, Spacious Main Chart Cards -->
      <div class="exv3-charts">
        <article class="exv3-card">
          <div class="exv3-card-head">
            <h3>تحليل المعامل والنتائج</h3>
            <div class="exv3-legend">
              <span><i style="background:#14b8a6"></i>تسجيلنا (${num(d.ours || 0)})</span>
              <span><i style="background:#38bdf8"></i>المعمل (${num(d.lab || 0)})</span>
            </div>
          </div>

          <div>${labsChart}</div>

          <div class="exv3-stack-box">
            <div class="exv3-stack-bar" role="img" aria-label="توزيع النتائج">
              ${approved > 0 ? `<div class="exv3-stack-seg" style="width:${wApproved.toFixed(1)}%;background:#10b981;"></div>` : ''}
              ${pending > 0 ? `<div class="exv3-stack-seg" style="width:${wPending.toFixed(1)}%;background:#f59e0b;"></div>` : ''}
              ${missing > 0 ? `<div class="exv3-stack-seg" style="width:${wMissing.toFixed(1)}%;background:#ef4444;"></div>` : ''}
            </div>
            <div class="exv3-stack-legend">
              <span class="exv3-stack-item"><i style="background:#10b981"></i>نتائج ظاهرة <strong>${num(approved)}</strong></span>
              <span class="exv3-stack-item"><i style="background:#f59e0b"></i>لم تظهر بعد <strong>${num(pending)}</strong></span>
              <span class="exv3-stack-item"><i style="background:#ef4444"></i>لم يُسجَّل <strong>${num(missing)}</strong></span>
            </div>
          </div>
        </article>

        <article class="exv3-card">
          <div class="exv3-card-head">
            <h3>الدوري والتردد · المبادرة ⇄ الأمراض المزمنة</h3>
            <span class="exv3-tag">متابعة العيادات</span>
          </div>

          <div>${clinicsChart}</div>

          <div class="exv3-insight-row">
            <div class="exv3-insight">
              <span>إجمالي الدوري والتردد</span>
              <strong>${num(periodicTotal)}</strong>
            </div>
            <div class="exv3-insight">
              <span>الفرق (حجز المبادرة − المزمنة)</span>
              <strong style="color:${initChronicDiff === 0 ? '#10b981' : '#f59e0b'}">${initChronicDiff > 0 ? '+' : ''}${num(initChronicDiff)}</strong>
            </div>
          </div>
        </article>
      </div>

      <!-- LAYER 3: 3 Clean Spacious Cumulative Coverage Cards -->
      <div class="exv3-cov-grid">
        ${covCard('تغطية الاستبيانات التراكمية', d.surveyCumulative || 0, d.population || 0, '#14b8a6')}
        ${covCard('تغطية الكشف الدوري التراكمية', d.periodicCumulative || 0, d.referencePopulation || 0, '#38bdf8')}
        ${covCard('تغطية المبادرة التراكمية', d.initiativeCumulative || 0, d.referencePopulation || 0, '#10b981')}
      </div>
    `;
  }

  let scheduled = false;
  function scheduleRender() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      renderDashboard();
    });
  }

  document.addEventListener('opmExecutiveReportRendered', scheduleRender);
  for (const evt of ['dataUpdated', 'dashboardRegionChanged', 'dashboardTabChanged', 'chronicDataUpdated', 'mohLabUpdated', 'checkupSourcesUpdated']) {
    document.addEventListener(evt, scheduleRender);
  }

  const boot = () => {
    if (window.__opmExecutiveReport) renderDashboard();
    setTimeout(() => { if (window.__opmExecutiveReport) renderDashboard(); }, 900);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();

  window.__OPM_EXEC_DASH_API__ = Object.freeze({ render: renderDashboard });
})();
