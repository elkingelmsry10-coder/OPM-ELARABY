(() => {
  'use strict';

  const VERSION = '2.2.0';
  const CASES_PER_EMPLOYEE = 300;
  const PREVIEW_PAGE_SIZE = 50;
  const STORAGE_KEY = 'opm_survey_dist_rows_v1';

  const QWESNA_EMPLOYEES = [
    'فتوح', 'هشام', 'رامي', 'سمر', 'نيفين',
    'اسراء', 'احمد', 'وليد', 'رحاب'
  ];

  const BANHA_EMPLOYEES = [
    'اكرم', 'سهام', 'فريال', 'مريم', 'نسمة', 'عبير'
  ];

  const ALL_EMPLOYEES = [...QWESNA_EMPLOYEES, ...BANHA_EMPLOYEES];

  const SURVEY_STATUS_OPTIONS = [
    'تم عمل استبيان',
    'رفض الاستبيان',
    'مؤجل',
    'لم يرد',
    'مغلق'
  ];

  const EXCLUDED_LEVEL_MAP = {
    'N-1': 'N-1',
    'N-2': 'N-2',
    'N-3': 'N-3',
    'BOD': 'BOD',
    'SHAREHOLDER': 'Share Holder',
    'SHAREHOLDERS': 'Share Holder',
    'ADVISOR': 'Advisors',
    'ADVISORS': 'Advisors',
    'N': 'N'
  };

  const ICONS = {
    distribute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h8M8 13h5M8 17h3"/><circle cx="17" cy="15" r="2.2"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    equal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h16M4 15h16"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>',
    shieldPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 7v5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V7l-8-4Z"/><path d="M12 9v6M9 12h6"/></svg>'
  };

  const state = {
    ready: false,
    mode: 'monitor', // 'monitor' | 'distribute'
    includeExcluded: false,
    rowsByRegion: {},
    previewOpen: false,
    previewTab: '',
    previewSearch: '',
    previewPage: 1,
    selectedSurveyCard: null, // tracks active interactive card on main Surveys page
    scheduled: false,
    nextRowId: 1
  };

  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
  const numFmt = n => Number(n || 0).toLocaleString('en-US');

  function loadSavedRows() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') state.rowsByRegion = parsed;
      }
    } catch (_) {}
  }

  function saveRows() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state.rowsByRegion));
    } catch (_) {}
  }

  function getRegionKey() {
    const r = (typeof window !== 'undefined' && window.__dashboardRegion)
      || document.body?.getAttribute('data-active-region')
      || 'all';
    if (r === 'قويسنا' || r === 'بنها_قليوب' || r === 'باقي_المواقع') return r;
    return 'all';
  }

  function isDistributionAllowedForRegion(regionKey) {
    return regionKey !== 'باقي_المواقع';
  }

  function getEmployeesForRegion(regionKey) {
    if (regionKey === 'قويسنا') return QWESNA_EMPLOYEES;
    if (regionKey === 'بنها_قليوب') return BANHA_EMPLOYEES;
    return ALL_EMPLOYEES;
  }

  function getSectorLabel(regionKey, empStatusFilter) {
    let base = 'جميع المواقع';
    if (regionKey === 'قويسنا') base = 'قويسنا';
    else if (regionKey === 'بنها_قليوب') base = 'بنها وقليوب';
    else if (regionKey === 'باقي_المواقع') base = 'باقي المواقع';
    return empStatusFilter ? `${base} (${empStatusFilter})` : base;
  }

  function getRawData() {
    try {
      if (typeof DATA !== 'undefined' && Array.isArray(DATA)) return DATA;
      if (Array.isArray(window.DATA)) return window.DATA;
    } catch (_) {}
    return [];
  }

  function isDone(row) {
    try {
      if (typeof done === 'function') return !!done(row);
    } catch (_) {}
    return String(row?.status || '').includes('تم عمل استبيان');
  }

  function isDeferredRow(row) {
    try {
      if (typeof isDeferred === 'function') return !!isDeferred(row);
    } catch (_) {}
    return String(row?.status || '').includes('مؤجل');
  }

  function isDeferredLabsRow(row) {
    try {
      if (typeof isDeferredLabs === 'function') return !!isDeferredLabs(row);
    } catch (_) {}
    return String(row?.status || '').includes('مؤجل وله تحاليل')
      || String(row?.note || '').includes('مطلوب استبيان & تحاليل');
  }

  function isSurveyOpenRow(row) {
    if (typeof window.isSurveyOpen === "function") return !!window.isSurveyOpen(row);
    return !isDone(row) && !isDeferredRow(row) && !isDeferredLabsRow(row);
  }

  function detectExcludedLevel(row) {
    const jobVal = String(row?.jobAr || row?.job || '').replace(/\s+/g, '').toUpperCase();
    const orgVal = String(row?.org || row?.org_depth || '').replace(/\s+/g, '').toUpperCase();
    if (EXCLUDED_LEVEL_MAP[jobVal]) return EXCLUDED_LEVEL_MAP[jobVal];
    if (EXCLUDED_LEVEL_MAP[orgVal]) return EXCLUDED_LEVEL_MAP[orgVal];
    return '';
  }

  function normalizePhone(val) {
    if (typeof window.__normalizePhoneForExport === 'function') {
      return window.__normalizePhoneForExport(val);
    }
    let s = String(val ?? '').trim();
    if (!s || s === '—' || s === '-') return '';
    s = s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^0-9]/g, '');
    if (!s) return '';
    if (s.startsWith('20') && s.length === 12) s = '0' + s.slice(2);
    else if (!s.startsWith('0')) s = '0' + s;
    return s;
  }

  function normalizeId(val) {
    let s = String(val ?? '').trim();
    if (!s || s === '—' || s === '-') return '';
    s = s.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\.0+$/, '');
    return s;
  }

  function getTodayCairo() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Cairo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(new Date());
      const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
      return `${map.year}-${map.month}-${map.day}`;
    } catch (_) {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
  }

  function getEmpStatusFilterValue() {
    const sel = $('surveyProdEmpStatus');
    return sel && !sel.disabled ? String(sel.value || '').trim() : '';
  }

  function ensureRegionRows(regionKey) {
    if (!Array.isArray(state.rowsByRegion[regionKey]) || state.rowsByRegion[regionKey].length === 0) {
      const emps = getEmployeesForRegion(regionKey);
      state.rowsByRegion[regionKey] = [
        { id: `r_${state.nextRowId++}`, name: emps[0] || '', customName: '', isCustom: false, requested: 0 }
      ];
    }
    return state.rowsByRegion[regionKey];
  }

  function computeModel(overrideData, overrideRegion, overrideEmpStatus, overrideIncludeExcluded) {
    const regionKey = overrideRegion || getRegionKey();
    const empStatusFilter = overrideEmpStatus !== undefined ? overrideEmpStatus : getEmpStatusFilterValue();
    const includeExcluded = overrideIncludeExcluded !== undefined ? !!overrideIncludeExcluded : !!state.includeExcluded;
    const sectorLabel = getSectorLabel(regionKey, empStatusFilter);
    const allowedEmployees = getEmployeesForRegion(regionKey);

    let scoped = Array.isArray(overrideData) ? overrideData : getRawData();
    if (empStatusFilter) {
      scoped = scoped.filter(r => String(r?.empStatus || '').trim() === empStatusFilter);
    }

    const openRows = [];
    const excludedRows = [];
    const regularRows = [];
    const seenSap = new Set();

    for (const r of scoped) {
      if (!r || !isSurveyOpenRow(r)) continue;
      const sap = normalizeId(r.sap || r.SAP);
      if (sap && seenSap.has(sap)) continue;
      if (sap) seenSap.add(sap);

      const rec = {
        sap,
        fullname: String(r.name || r.fullname || '').trim(),
        nid: normalizeId(r.nid || r.nationalId),
        work_mob: normalizePhone(r.phone || r.work_mob || r.mobile),
        workplace: String(r.workplace || '').trim(),
        job_ar: String(r.jobAr || r.job || '').trim(),
        org_depth: String(r.org || r.org_depth || '').trim(),
        empStatus: String(r.empStatus || '').trim()
      };

      openRows.push(rec);
      const level = detectExcludedLevel(r);
      if (level) {
        excludedRows.push({ ...rec, excludedLevel: level });
      } else {
        regularRows.push(rec);
      }
    }

    // If user toggled "includeExcluded", append excluded rows to distributable pool
    const availableRows = includeExcluded ? [...regularRows, ...excludedRows] : regularRows;

    const rawRows = ensureRegionRows(regionKey);
    const netAvailable = availableRows.length;
    let runningOffset = 0;
    let totalRequested = 0;
    let totalAssigned = 0;

    const computedRows = rawRows.map((row, idx) => {
      const effectiveName = (row.isCustom ? row.customName : row.name || '').trim();
      const req = Math.max(0, Math.min(CASES_PER_EMPLOYEE, Math.floor(Number(row.requested) || 0)));
      const offset = runningOffset;
      const availableForEmp = Math.max(netAvailable - offset, 0);
      const canDistribute = effectiveName !== '' && req > 0;
      const actualCount = canDistribute ? Math.min(req, availableForEmp) : 0;
      const cases = actualCount > 0 ? availableRows.slice(offset, offset + actualCount) : [];

      if (canDistribute) {
        runningOffset += actualCount;
        totalRequested += req;
        totalAssigned += actualCount;
      }

      let statusType = 'idle';
      let statusText = '—';
      if (effectiveName === '' && req > 0) {
        statusType = 'warn';
        statusText = 'اختر اسم الموظف';
      } else if (effectiveName !== '' && req > 0) {
        if (req > availableForEmp) {
          statusType = 'warn';
          statusText = `المطلوب أكبر من المتاح — هيوصله ${numFmt(actualCount)} فقط`;
        } else {
          statusType = 'ok';
          statusText = 'تمام';
        }
      }

      return {
        index: idx + 1,
        row,
        effectiveName,
        requested: req,
        offset,
        availableForEmp,
        actualCount,
        cases,
        statusType,
        statusText
      };
    });

    return {
      regionKey,
      empStatusFilter,
      includeExcluded,
      sectorLabel,
      allowedEmployees,
      openCount: openRows.length,
      excludedRows,
      availableRows,
      netAvailable,
      totalRequested,
      totalAssigned,
      remaining: Math.max(netAvailable - totalAssigned, 0),
      computedRows
    };
  }

  // ================== Pure-JS OOXML (.xlsx) Builder ==================
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeZip(files) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const file of files) {
      const nameBytes = enc.encode(file.name);
      const dataBytes = typeof file.content === 'string' ? enc.encode(file.content) : file.content;
      const crc = crc32(dataBytes);

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5421, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, dataBytes);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5421, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);

      centralParts.push(ch);
      offset += lh.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((s, b) => s + b.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalLen = offset + centralSize + eocd.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const p of localParts) { out.set(p, pos); pos += p.length; }
    for (const p of centralParts) { out.set(p, pos); pos += p.length; }
    out.set(eocd, pos);
    return out;
  }

  function xmlEsc(val) {
    return String(val ?? '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function colLetter(idx) {
    let s = '';
    let n = idx + 1;
    while (n > 0) {
      const rem = (n - 1) % 26;
      s = String.fromCharCode(65 + rem) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function sanitizeSheetName(name, used) {
    let base = String(name || 'موظف')
      .replace(/[\\/*?:[\]]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 31) || 'موظف';
    let candidate = base;
    let suffix = 2;
    while (used.has(candidate.toLowerCase())) {
      const tag = ` (${suffix++})`;
      candidate = base.slice(0, Math.max(1, 31 - tag.length)) + tag;
    }
    used.add(candidate.toLowerCase());
    return candidate;
  }

  function cellInlineStr(ref, val, styleId) {
    return `<c r="${ref}" t="inlineStr" s="${styleId}"><is><t xml:space="preserve">${xmlEsc(val)}</t></is></c>`;
  }

  function cellNum(ref, val, styleId) {
    return `<c r="${ref}" s="${styleId}"><v>${Number(val || 0)}</v></c>`;
  }

  function cellFormula(ref, formula, cachedVal, styleId, isStringResult) {
    const tAttr = isStringResult ? ' t="str"' : '';
    const vTag = cachedVal !== undefined && cachedVal !== null ? `<v>${xmlEsc(cachedVal)}</v>` : '';
    return `<c r="${ref}"${tAttr} s="${styleId}"><f>${xmlEsc(formula)}</f>${vTag}</c>`;
  }

  function buildStylesXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="3">
    <font><b/><sz val="11"/><color rgb="FF000000"/><name val="Sakkal Majalla"/></font>
    <font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Sakkal Majalla"/></font>
    <font><b/><u/><sz val="11"/><color rgb="FF1155CC"/><name val="Sakkal Majalla"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF365F91"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="3">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FF1F385C"/></left>
      <right style="thin"><color rgb="FF1F385C"/></right>
      <top style="thin"><color rgb="FF1F385C"/></top>
      <bottom style="thin"><color rgb="FF1F385C"/></bottom>
    </border>
    <border>
      <left style="thin"><color rgb="FFD9D9D9"/></left>
      <right style="thin"><color rgb="FFD9D9D9"/></right>
      <top style="thin"><color rgb="FFD9D9D9"/></top>
      <bottom style="thin"><color rgb="FFD9D9D9"/></bottom>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="7">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="49" fontId="0" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="10" fontId="0" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;
  }

  function buildEmployeeSheetXml(item, sectorLabel, todayStr, isFirst) {
    const endRow = Math.max(303, 3 + item.cases.length);
    const colWidths = [15, 26, 18, 16, 14, 18, 22, 14, 18, 18, 15, 18, 22, 4, 14, 14];
    const colsXml = colWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');

    const rowsXml = [];

    const row1Cells = [
      cellInlineStr('A1', 'الموظف:', 1),
      cellInlineStr('B1', item.effectiveName, 1),
      cellInlineStr('C1', '', 1),
      cellInlineStr('D1', '', 1),
      cellInlineStr('E1', 'القطاع:', 1),
      cellInlineStr('F1', sectorLabel, 1),
      cellInlineStr('G1', 'العدد المطلوب:', 1),
      cellNum('H1', item.requested, 2),
      cellInlineStr('I1', 'المتاح فعليًا:', 1),
      cellNum('J1', item.availableForEmp, 2),
      cellInlineStr('K1', 'تم عمل استبيان', 1),
      cellInlineStr('L1', 'رفض الاستبيان', 1),
      cellInlineStr('M1', 'مؤجل', 1),
      cellInlineStr('N1', 'لم يرد', 1),
      cellInlineStr('O1', 'مغلق', 1),
      cellInlineStr('P1', 'نسبة الإنجاز', 1)
    ];
    rowsXml.push(`<row r="1" ht="28" customHeight="1">${row1Cells.join('')}</row>`);

    const row2Cells = [
      cellFormula('K2', `COUNTIF(L4:L${endRow},"تم عمل استبيان")`, 0, 4, false),
      cellFormula('L2', `COUNTIF(L4:L${endRow},"رفض الاستبيان")`, 0, 4, false),
      cellFormula('M2', `COUNTIF(L4:L${endRow},"مؤجل")`, 0, 4, false),
      cellFormula('N2', `COUNTIF(L4:L${endRow},"لم يرد")`, 0, 4, false),
      cellFormula('O2', `COUNTIF(L4:L${endRow},"مغلق")`, 0, 4, false),
      cellFormula('P2', 'IF(ISNUMBER(H1),IF(H1>0,K2/H1,0),0)', 0, 5, false)
    ];
    rowsXml.push(`<row r="2" ht="24" customHeight="1">${row2Cells.join('')}</row>`);

    const tableHeaders = [
      'sap', 'fullname', 'nid', 'work_mob', 'رابط الاتصال',
      'workplace', 'job_ar', 'org_depth', 'القطاع', 'الموظف المسؤول',
      'تاريخ التشغيل', 'موقف الاستبيان', 'ملاحظات'
    ];
    const row3Cells = tableHeaders.map((h, i) => cellInlineStr(`${colLetter(i)}3`, h, 1));
    rowsXml.push(`<row r="3" ht="28" customHeight="1">${row3Cells.join('')}</row>`);

    item.cases.forEach((c, idx) => {
      const r = 4 + idx;
      const hasPhone = !!c.work_mob;
      const cells = [
        cellInlineStr(`A${r}`, c.sap, 3),
        cellInlineStr(`B${r}`, c.fullname, 3),
        cellInlineStr(`C${r}`, c.nid, 3),
        cellInlineStr(`D${r}`, c.work_mob, 3),
        hasPhone
          ? cellFormula(`E${r}`, `IF(D${r}="","",HYPERLINK("tel:"&D${r},"📞 اتصال"))`, '📞 اتصال', 6, true)
          : cellInlineStr(`E${r}`, '', 4),
        cellInlineStr(`F${r}`, c.workplace, 3),
        cellInlineStr(`G${r}`, c.job_ar, 3),
        cellInlineStr(`H${r}`, c.org_depth, 3),
        cellInlineStr(`I${r}`, sectorLabel, 3),
        cellInlineStr(`J${r}`, item.effectiveName, 3),
        cellInlineStr(`K${r}`, todayStr, 3),
        cellInlineStr(`L${r}`, '', 3),
        cellInlineStr(`M${r}`, '', 3)
      ];
      rowsXml.push(`<row r="${r}" ht="22" customHeight="1">${cells.join('')}</row>`);
    });

    const listFormula = `"${SURVEY_STATUS_OPTIONS.join(',')}"`;
    const lastDimRow = Math.max(3, 3 + item.cases.length);

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:P${lastDimRow}"/>
  <sheetViews>
    <sheetView${isFirst ? ' tabSelected="1"' : ''} rightToLeft="1" workbookViewId="0"/>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="22"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml.join('')}</sheetData>
  <mergeCells count="1"><mergeCell ref="B1:D1"/></mergeCells>
  <dataValidations count="1">
    <dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="0" sqref="L4:L${endRow}">
      <formula1>${xmlEsc(listFormula)}</formula1>
    </dataValidation>
  </dataValidations>
</worksheet>`;
  }

  function buildXlsxBytes(model) {
    const activeItems = model.computedRows.filter(x => x.actualCount > 0);
    if (!activeItems.length) return null;

    const todayStr = getTodayCairo();
    const usedNames = new Set();
    const sheets = activeItems.map((item, idx) => ({
      name: sanitizeSheetName(item.effectiveName, usedNames),
      rId: `rId${idx + 1}`,
      sheetId: idx + 1,
      path: `xl/worksheets/sheet${idx + 1}.xml`,
      xml: buildEmployeeSheetXml(item, model.sectorLabel, todayStr, idx === 0)
    }));

    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${sheets.map(s => `<Override PartName="/${s.path}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}
</Types>`;

    const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <workbookPr defaultThemeVersion="166925"/>
  <sheets>
    ${sheets.map(s => `<sheet name="${xmlEsc(s.name)}" sheetId="${s.sheetId}" r:id="${s.rId}"/>`).join('')}
  </sheets>
</workbook>`;

    const stylesRelId = `rId${sheets.length + 1}`;
    const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheets.map(s => `<Relationship Id="${s.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${s.sheetId}.xml"/>`).join('')}
  <Relationship Id="${stylesRelId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    const files = [
      { name: '[Content_Types].xml', content: contentTypesXml },
      { name: '_rels/.rels', content: rootRelsXml },
      { name: 'xl/workbook.xml', content: workbookXml },
      { name: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
      { name: 'xl/styles.xml', content: buildStylesXml() },
      ...sheets.map(s => ({ name: s.path, content: s.xml }))
    ];

    return {
      bytes: makeZip(files),
      filename: `تقرير_توزيع_الاستبيان_${todayStr}.xlsx`,
      sheetCount: sheets.length
    };
  }

  // ================== Toast ==================
  let toastTimer = null;
  function showToast(msg) {
    let el = $('svdToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'svdToast';
      el.className = 'svd-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 3200);
  }

  // ================== Main Surveys Page Interactive Card Selection Highlight ==================
  function clearSurveyCardSelection() {
    state.selectedSurveyCard = null;
    const tree = $('opmSurveyTreeV2');
    if (!tree) return;
    tree.querySelectorAll('.svt-card-selected').forEach(el => {
      el.classList.remove('svt-card-selected');
      el.removeAttribute('aria-pressed');
    });
  }

  function applySurveyCardSelection(modeKey) {
    const tree = $('opmSurveyTreeV2');
    if (!tree) return;
    tree.querySelectorAll('.svt-card-selected').forEach(el => {
      el.classList.remove('svt-card-selected');
      el.removeAttribute('aria-pressed');
    });
    if (!modeKey) {
      state.selectedSurveyCard = null;
      return;
    }
    state.selectedSurveyCard = modeKey;
    const selector = `[data-svt-open-people="${modeKey}"], [data-svt-pending="${modeKey}"]`;
    const match = tree.querySelector(selector);
    if (match) {
      match.classList.add('svt-card-selected');
      match.setAttribute('aria-pressed', 'true');
    }
  }

  let surveyCardWatcherBound = false;
  function bindSurveyCardSelectionWatcher() {
    if (surveyCardWatcherBound) return;
    const tree = $('opmSurveyTreeV2');
    if (!tree) return;
    surveyCardWatcherBound = true;

    tree.addEventListener('click', e => {
      if (e.target.closest('#svtPeopleClose')) {
        clearSurveyCardSelection();
        return;
      }
      if (e.target.closest('#svtShowMonthPeople')) {
        applySurveyCardSelection('month');
        return;
      }
      const openBtn = e.target.closest('[data-svt-open-people]');
      if (openBtn) {
        applySurveyCardSelection(openBtn.dataset.svtOpenPeople);
        return;
      }
      const pendBtn = e.target.closest('[data-svt-pending]');
      if (pendBtn) {
        applySurveyCardSelection(pendBtn.dataset.svtPending);
      }
    });
  }

  // ================== Mount Trigger in #svtSourceSlot ==================
  function ensureSourceSlotButton() {
    const slot = $('svtSourceSlot');
    if (!slot) return false;
    let btn = $('svdOpenTrigger');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'svdOpenTrigger';
      btn.className = 'svd-trigger-btn';
      btn.setAttribute('aria-label', 'فتح توزيع الاستبيان');
      btn.innerHTML = `${ICONS.distribute}<span>توزيع الاستبيان</span><span class="svd-trigger-count" id="svdTriggerCount">0</span>`;
      btn.addEventListener('click', () => {
        if (!isDistributionAllowedForRegion(getRegionKey())) return;
        state.mode = 'distribute';
        render();
      });
      slot.appendChild(btn);
    }
    return true;
  }

  function resetToMonitor() {
    if (state.mode !== 'monitor' || state.previewOpen) {
      state.mode = 'monitor';
      state.previewOpen = false;
      render();
      window.__OPM_SURVEY_TREE_V2__?.refresh?.();
    }
  }

  // ================== UI Rendering ==================
  function render() {
    state.scheduled = false;
    const shell = $('surveyWorkspaceShell');
    const section = $('svDistSection');
    if (!shell || !section) return;

    ensureSourceSlotButton();
    bindSurveyCardSelectionWatcher();

    const regionKey = getRegionKey();
    const allowedHere = isDistributionAllowedForRegion(regionKey);

    // Hide trigger & force monitor mode on "باقي المواقع"
    const triggerBtn = $('svdOpenTrigger');
    if (triggerBtn) triggerBtn.hidden = !allowedHere;
    if (!allowedHere && state.mode === 'distribute') {
      state.mode = 'monitor';
      state.previewOpen = false;
    }

    const model = computeModel();

    const triggerCount = $('svdTriggerCount');
    if (triggerCount) triggerCount.textContent = numFmt(model.netAvailable);

    const isDist = state.mode === 'distribute' && allowedHere;
    shell.classList.toggle('svd-dist-active', isDist);
    document.body?.classList.toggle('svd-dist-page-active', isDist);
    section.hidden = !isDist;

    if (!isDist) {
      // Sync selected card state if people host was closed externally
      const peopleHost = $('svtPeopleHost');
      if (peopleHost && peopleHost.hidden && state.selectedSurveyCard) {
        clearSurveyCardSelection();
      }
      return;
    }

    // Single top bar scope label (no empStatus button)
    $('svdTopScope').textContent = model.sectorLabel;
    $('svdTopSubtitle').textContent = model.includeExcluded
      ? 'الخدمة مفتوحة شاملة المستويات القيادية'
      : 'الخدمة مفتوحة بعد استبعاد المستويات القيادية';

    // Unified KPI strip
    const pct = model.netAvailable > 0 ? Math.min(100, Math.round((model.totalAssigned / model.netAvailable) * 100)) : 0;
    $('svdKpiNet').textContent = numFmt(model.netAvailable);
    $('svdKpiNetSub').textContent = `موزّع ${numFmt(model.totalAssigned)} من ${numFmt(model.netAvailable)} (${pct}%)`;
    $('svdKpiMeterFill').style.width = `${pct}%`;

    $('svdKpiOpen').textContent = numFmt(model.openCount);
    $('svdKpiExcluded').textContent = numFmt(model.excludedRows.length);
    $('svdKpiAssigned').textContent = numFmt(model.totalAssigned);
    $('svdKpiRemaining').textContent = numFmt(model.remaining);

    // Highlight excluded KPI cell when excluded preview table is open or included
    const exclBtn = $('svdKpiExcludedBtn');
    if (exclBtn) {
      exclBtn.classList.toggle('is-selected', state.previewOpen && state.previewTab === '__excluded__');
      exclBtn.classList.toggle('is-included-mode', model.includeExcluded);
      const exclSub = $('svdKpiExcludedSub');
      if (exclSub) {
        exclSub.textContent = model.includeExcluded
          ? 'مضمّنون حالياً في التوزيع'
          : (state.previewOpen && state.previewTab === '__excluded__' ? 'الجدول مفتوح بالأسفل' : 'اضغط لعرض الجدول');
      }
    }

    // Toggle include-excluded button state
    const toggleExclBtn = $('svdIncludeExcludedBtn');
    if (toggleExclBtn) {
      const exclCount = model.excludedRows.length;
      toggleExclBtn.disabled = exclCount === 0 && !model.includeExcluded;
      toggleExclBtn.classList.toggle('is-on', model.includeExcluded);
      toggleExclBtn.setAttribute('aria-pressed', String(model.includeExcluded));
      toggleExclBtn.innerHTML = model.includeExcluded
        ? `${ICONS.check}<span>المستبعدون داخل التوزيع (${numFmt(exclCount)})</span>`
        : `${ICONS.shieldPlus}<span>إدخال المستبعدين للشغل (${numFmt(exclCount)})</span>`;
    }

    // Export button
    const exportBtn = $('svdExportBtn');
    if (exportBtn) {
      exportBtn.disabled = model.totalAssigned === 0;
      exportBtn.innerHTML = model.totalAssigned > 0
        ? `${ICONS.download}<span>تنزيل الإكسيل (${numFmt(model.totalAssigned)} حالة)</span>`
        : `${ICONS.download}<span>تنزيل تقرير الإكسيل (.xlsx)</span>`;
    }

    // Input table
    const tbody = $('svdTableBody');
    const usedNames = new Set(
      model.computedRows
        .map(x => (!x.row.isCustom ? (x.row.name || '').trim() : ''))
        .filter(Boolean)
    );

    if (!model.computedRows.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="svd-empty-row">اضغط على <strong>إضافة موظف</strong> للبدء في توزيع حالات الخدمة المفتوحة.</td></tr>`;
    } else {
      tbody.innerHTML = model.computedRows.map(item => {
        const currentName = (item.row.name || '').trim();
        const optionsHtml = [
          `<option value="">— اختر الموظف —</option>`,
          ...model.allowedEmployees.map(emp => {
            const disabled = usedNames.has(emp) && emp !== currentName;
            const selected = !item.row.isCustom && emp === currentName;
            return `<option value="${esc(emp)}"${selected ? ' selected' : ''}${disabled ? ' disabled' : ''}>${esc(emp)}${disabled ? ' (مختار)' : ''}</option>`;
          }),
          `<option value="__custom__"${item.row.isCustom ? ' selected' : ''}>+ اسم آخر...</option>`
        ].join('');

        const customInputHtml = item.row.isCustom
          ? `<input type="text" class="svd-input svd-input-custom" data-svd-custom="${esc(item.row.id)}" value="${esc(item.row.customName || '')}" placeholder="اكتب الاسم...">`
          : '';

        const statusHtml = item.statusType === 'ok'
          ? `<span class="svd-status-ok">${ICONS.check}<span>${esc(item.statusText)}</span></span>`
          : item.statusType === 'warn'
            ? `<span class="svd-status-warn">${esc(item.statusText)}</span>`
            : `<span class="svd-status-muted">—</span>`;

        return `<tr data-row-id="${esc(item.row.id)}">
          <td><span class="svd-row-idx">${item.index}</span></td>
          <td>
            <div class="svd-emp-cell">
              <select class="svd-select" data-svd-emp="${esc(item.row.id)}" aria-label="اسم الموظف">${optionsHtml}</select>
              ${customInputHtml}
            </div>
          </td>
          <td><span class="svd-sector-tag">${esc(model.sectorLabel)}</span></td>
          <td>
            <input type="number" class="svd-input svd-input-num" data-svd-req="${esc(item.row.id)}"
              min="0" max="${CASES_PER_EMPLOYEE}" step="1"
              value="${item.row.requested || ''}" placeholder="0" aria-label="العدد المطلوب">
          </td>
          <td><span class="svd-num">${numFmt(item.offset)}</span></td>
          <td><span class="svd-num">${numFmt(item.availableForEmp)}</span></td>
          <td><span class="svd-num-pill ${item.actualCount > 0 ? 'is-actual' : 'is-zero'}">${numFmt(item.actualCount)}</span></td>
          <td>${statusHtml}</td>
          <td>
            <div class="svd-row-actions">
              <button type="button" class="svd-icon-btn" data-svd-preview="${esc(item.row.id)}" ${item.actualCount === 0 ? 'disabled' : ''}>${ICONS.eye}<span>معاينة</span></button>
              <button type="button" class="svd-icon-btn is-del" data-svd-del="${esc(item.row.id)}" title="حذف الصف" aria-label="حذف الصف">${ICONS.close}</button>
            </div>
          </td>
        </tr>`;
      }).join('');
    }

    renderPreview(model);
  }

  function renderPreview(model) {
    const card = $('svdPreviewCard');
    const tabsHost = $('svdPreviewTabs');
    const headRow = $('svdPreviewHead');
    const bodyHost = $('svdPreviewBody');
    const pagerHost = $('svdPreviewPager');
    if (!card || !tabsHost || !headRow || !bodyHost) return;

    const assignedItems = model.computedRows.filter(x => x.actualCount > 0);
    const hasExcluded = model.excludedRows.length > 0;

    if (!state.previewOpen || (!assignedItems.length && !hasExcluded)) {
      card.hidden = true;
      return;
    }

    card.hidden = false;

    const validIds = new Set(assignedItems.map(x => x.row.id));
    if (hasExcluded) validIds.add('__excluded__');
    if (!validIds.has(state.previewTab)) {
      state.previewTab = assignedItems.length ? assignedItems[0].row.id : '__excluded__';
      state.previewPage = 1;
    }

    tabsHost.innerHTML = [
      ...assignedItems.map(item =>
        `<button type="button" class="svd-preview-tab${state.previewTab === item.row.id ? ' is-active' : ''}" data-svd-ptab="${esc(item.row.id)}">
          <span>${esc(item.effectiveName)}</span><span>(${numFmt(item.actualCount)})</span>
        </button>`
      ),
      hasExcluded
        ? `<button type="button" class="svd-preview-tab is-excluded-tab${state.previewTab === '__excluded__' ? ' is-active' : ''}" data-svd-ptab="__excluded__">
            <span>مستبعد المستويات</span><span>(${numFmt(model.excludedRows.length)})</span>
          </button>`
        : ''
    ].join('');

    const q = state.previewSearch.trim().toLowerCase();
    const todayStr = getTodayCairo();

    if (state.previewTab === '__excluded__') {
      headRow.innerHTML = `<tr>
        <th>#</th><th>sap</th><th>fullname</th><th>nid</th><th>work_mob</th>
        <th>workplace</th><th>job_ar</th><th>org_depth</th><th>المستوى المستبعد</th>
      </tr>`;
      let list = model.excludedRows;
      if (q) {
        list = list.filter(c =>
          [c.sap, c.fullname, c.nid, c.work_mob, c.workplace, c.job_ar, c.org_depth, c.excludedLevel]
            .some(v => String(v || '').toLowerCase().includes(q))
        );
      }
      const pages = Math.max(1, Math.ceil(list.length / PREVIEW_PAGE_SIZE));
      state.previewPage = Math.min(Math.max(1, state.previewPage), pages);
      const start = (state.previewPage - 1) * PREVIEW_PAGE_SIZE;
      const slice = list.slice(start, start + PREVIEW_PAGE_SIZE);

      bodyHost.innerHTML = slice.length
        ? slice.map((c, idx) => `<tr>
            <td>${start + idx + 1}</td>
            <td>${esc(c.sap || '—')}</td>
            <td>${esc(c.fullname || '—')}</td>
            <td>${esc(c.nid || '—')}</td>
            <td>${esc(c.work_mob || '—')}</td>
            <td>${esc(c.workplace || '—')}</td>
            <td>${esc(c.job_ar || '—')}</td>
            <td>${esc(c.org_depth || '—')}</td>
            <td><span class="svd-status-warn">${esc(c.excludedLevel)}</span></td>
          </tr>`).join('')
        : `<tr><td colspan="9" class="svd-empty-row">لا توجد نتائج مطابقة للبحث.</td></tr>`;

      pagerHost.innerHTML = buildPagerHtml(list.length, state.previewPage, pages);
      return;
    }

    const activeItem = assignedItems.find(x => x.row.id === state.previewTab);
    if (!activeItem) return;

    headRow.innerHTML = `<tr>
      <th>#</th><th>sap</th><th>fullname</th><th>nid</th><th>work_mob</th><th>رابط الاتصال</th>
      <th>workplace</th><th>job_ar</th><th>org_depth</th><th>القطاع</th><th>الموظف المسؤول</th><th>تاريخ التشغيل</th>
    </tr>`;

    let list = activeItem.cases;
    if (q) {
      list = list.filter(c =>
        [c.sap, c.fullname, c.nid, c.work_mob, c.workplace, c.job_ar, c.org_depth]
          .some(v => String(v || '').toLowerCase().includes(q))
      );
    }

    const pages = Math.max(1, Math.ceil(list.length / PREVIEW_PAGE_SIZE));
    state.previewPage = Math.min(Math.max(1, state.previewPage), pages);
    const start = (state.previewPage - 1) * PREVIEW_PAGE_SIZE;
    const slice = list.slice(start, start + PREVIEW_PAGE_SIZE);

    bodyHost.innerHTML = slice.length
      ? slice.map((c, idx) => `<tr>
          <td>${start + idx + 1}</td>
          <td>${esc(c.sap || '—')}</td>
          <td>${esc(c.fullname || '—')}</td>
          <td>${esc(c.nid || '—')}</td>
          <td>${esc(c.work_mob || '—')}</td>
          <td>${c.work_mob ? `<a class="svd-tel-link" href="tel:${esc(c.work_mob)}">${ICONS.phone}<span>اتصال</span></a>` : '—'}</td>
          <td>${esc(c.workplace || '—')}</td>
          <td>${esc(c.job_ar || '—')}</td>
          <td>${esc(c.org_depth || '—')}</td>
          <td>${esc(model.sectorLabel)}</td>
          <td><strong>${esc(activeItem.effectiveName)}</strong></td>
          <td>${esc(todayStr)}</td>
        </tr>`).join('')
      : `<tr><td colspan="12" class="svd-empty-row">لا توجد نتائج مطابقة للبحث.</td></tr>`;

    pagerHost.innerHTML = buildPagerHtml(list.length, state.previewPage, pages);
  }

  function buildPagerHtml(total, page, pages) {
    if (total === 0) return '';
    return `<span>إجمالي المعروض: <strong>${numFmt(total)}</strong> حالة (صفحة ${page} من ${pages})</span>
      <div class="svd-actions">
        <button type="button" class="svd-icon-btn" data-svd-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>السابق</button>
        <button type="button" class="svd-icon-btn" data-svd-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>التالي</button>
      </div>`;
  }

  function schedule() {
    if (!state.ready || state.scheduled) return;
    state.scheduled = true;
    requestAnimationFrame(render);
  }

  // ================== Actions ==================
  function addEmployeeRow() {
    const regionKey = getRegionKey();
    const rows = ensureRegionRows(regionKey);
    const allowed = getEmployeesForRegion(regionKey);
    const used = new Set(rows.map(r => (!r.isCustom ? (r.name || '').trim() : '')).filter(Boolean));
    const nextEmp = allowed.find(e => !used.has(e)) || '';
    rows.push({
      id: `r_${state.nextRowId++}`,
      name: nextEmp,
      customName: '',
      isCustom: false,
      requested: 0
    });
    saveRows();
    render();
  }

  function addAllRegionEmployees() {
    const regionKey = getRegionKey();
    const allowed = getEmployeesForRegion(regionKey);
    const existing = ensureRegionRows(regionKey);
    const used = new Set(existing.map(r => (!r.isCustom ? (r.name || '').trim() : '')).filter(Boolean));
    const missing = allowed.filter(e => !used.has(e));
    if (!missing.length) {
      showToast('كل موظفي هذا القطاع مضافون بالفعل في الجدول');
      return;
    }
    if (existing.length === 1 && !existing[0].name && !existing[0].customName && !existing[0].requested) {
      existing.length = 0;
    }
    missing.forEach(emp => {
      existing.push({
        id: `r_${state.nextRowId++}`,
        name: emp,
        customName: '',
        isCustom: false,
        requested: 0
      });
    });
    saveRows();
    render();
  }

  function distributeEvenly() {
    const model = computeModel();
    const namedRows = model.computedRows.filter(x => x.effectiveName !== '');
    if (!namedRows.length) {
      showToast('اختر موظفاً واحداً على الأقل أولاً');
      return;
    }
    if (model.netAvailable === 0) {
      showToast('لا توجد حالات متاحة للتوزيع حالياً');
      return;
    }
    const count = namedRows.length;
    const base = Math.min(CASES_PER_EMPLOYEE, Math.floor(model.netAvailable / count));
    let rem = model.netAvailable - base * count;
    namedRows.forEach(item => {
      const extra = rem > 0 && base < CASES_PER_EMPLOYEE ? 1 : 0;
      if (extra) rem--;
      item.row.requested = base + extra;
    });
    saveRows();
    render();
    showToast(`تم التوزيع المتساوي على ${count} موظف بدون تكرار`);
  }

  function toggleIncludeExcluded() {
    state.includeExcluded = !state.includeExcluded;
    render();
    showToast(
      state.includeExcluded
        ? 'تم إدخال المستبعدين (المستويات القيادية) ضمن المتاح للتوزيع'
        : 'تم إعادة استبعاد المستويات القيادية من التوزيع'
    );
  }

  function clearTable() {
    const regionKey = getRegionKey();
    const allowed = getEmployeesForRegion(regionKey);
    state.rowsByRegion[regionKey] = [
      { id: `r_${state.nextRowId++}`, name: allowed[0] || '', customName: '', isCustom: false, requested: 0 }
    ];
    state.previewOpen = false;
    state.previewTab = '';
    saveRows();
    render();
  }

  function exportExcel() {
    const model = computeModel();
    if (model.totalAssigned === 0) {
      showToast('لا توجد حالات موزعة لتصديرها');
      return;
    }
    try {
      const result = buildXlsxBytes(model);
      if (!result) return;
      const blob = new Blob([result.bytes], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast(`تم تنزيل تقرير الإكسيل (${result.sheetCount} شيت موظف)`);
    } catch (err) {
      console.error('Survey distribution Excel export failed:', err);
      showToast('حدث خطأ أثناء تجهيز ملف الإكسيل');
    }
  }

  // ================== DOM Mounting ==================
  function init() {
    const shell = $('surveyWorkspaceShell');
    if (!shell) return false;
    if ($('svDistSection')) {
      ensureSourceSlotButton();
      bindSurveyCardSelectionWatcher();
      return true;
    }

    loadSavedRows();

    const section = document.createElement('section');
    section.id = 'svDistSection';
    section.className = 'svd-section';
    section.hidden = true;
    section.innerHTML = `
      <div class="svd-topbar" aria-label="شريط التحكم في توزيع الاستبيانات">
        <div class="svd-topbar-right">
          <button type="button" id="svdBackBtn" class="svd-back-btn">
            ${ICONS.back}
            <span>العودة لصفحة الاستبيانات</span>
          </button>
        </div>

        <div class="svd-topbar-center">
          <h2>توزيع الاستبيانات</h2>
          <small id="svdTopSubtitle">الخدمة مفتوحة بعد استبعاد المستويات القيادية</small>
        </div>

        <div class="svd-topbar-scope">
          <span>النطاق الحالي</span>
          <strong id="svdTopScope">جميع المواقع</strong>
        </div>
      </div>

      <div class="svd-kpi-strip" aria-label="ملخص حالات التوزيع">
        <div class="svd-kpi-cell is-hero">
          <div class="svd-kpi-hero-top">
            <small>المتاح الصافي للتوزيع</small>
            <span class="svd-kpi-sub" id="svdKpiNetSub">موزّع 0 من 0 (0%)</span>
          </div>
          <strong id="svdKpiNet">0</strong>
          <span class="svd-meter"><i id="svdKpiMeterFill"></i></span>
        </div>

        <div class="svd-kpi-cell is-open">
          <small>الخدمة مفتوحة</small>
          <strong id="svdKpiOpen">0</strong>
          <span class="svd-kpi-sub">قبل استبعاد المستويات</span>
        </div>

        <button type="button" class="svd-kpi-cell is-clickable" id="svdKpiExcludedBtn" title="اضغط لفتح أو إغلاق جدول المستبعدين">
          <small>مستبعد (المستويات)</small>
          <strong id="svdKpiExcluded">0</strong>
          <span class="svd-kpi-sub" id="svdKpiExcludedSub">اضغط لعرض الجدول</span>
        </button>

        <div class="svd-kpi-cell is-assigned">
          <small>إجمالي الموزّع</small>
          <strong id="svdKpiAssigned">0</strong>
          <span class="svd-kpi-sub">بدون تكرار</span>
        </div>

        <div class="svd-kpi-cell">
          <small>المتبقي بدون توزيع</small>
          <strong id="svdKpiRemaining">0</strong>
          <span class="svd-kpi-sub">متاح للإضافة</span>
        </div>
      </div>

      <div class="svd-panel">
        <div class="svd-panel-head">
          <div class="svd-panel-title">
            <h3>جدول إدخال وتوزيع الموظفين</h3>
            <span>حدد الموظفين والعدد المطلوب لكل موظف (حد أقصى 300 حالة) مع حساب الإزاحة تلقائياً</span>
          </div>
          <div class="svd-actions">
            <button type="button" class="svd-btn svd-btn-soft" id="svdAddRowBtn">${ICONS.plus}<span>إضافة موظف</span></button>
            <button type="button" class="svd-btn" id="svdAddAllBtn">${ICONS.users}<span>إضافة الكل</span></button>
            <button type="button" class="svd-btn" id="svdEvenBtn">${ICONS.equal}<span>توزيع متساوي</span></button>
            <button type="button" class="svd-btn svd-btn-toggle" id="svdIncludeExcludedBtn" aria-pressed="false">${ICONS.shieldPlus}<span>إدخال المستبعدين للشغل (0)</span></button>
            <button type="button" class="svd-btn svd-btn-ghost" id="svdClearBtn">${ICONS.trash}<span>مسح</span></button>
            <button type="button" class="svd-btn svd-btn-primary" id="svdExportBtn" disabled>${ICONS.download}<span>تنزيل تقرير الإكسيل (.xlsx)</span></button>
          </div>
        </div>

        <div class="svd-table-wrap">
          <table class="svd-table">
            <thead>
              <tr>
                <th>#</th>
                <th>اسم الموظف</th>
                <th>القطاع</th>
                <th>العدد المطلوب</th>
                <th>الإزاحة</th>
                <th>المتاح فعليًا</th>
                <th>سيستلم فعلياً</th>
                <th>الحالة</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody id="svdTableBody"></tbody>
          </table>
        </div>
      </div>

      <div class="svd-panel" id="svdPreviewCard" hidden>
        <div class="svd-preview-head">
          <div class="svd-preview-tabs" id="svdPreviewTabs"></div>
          <div class="svd-actions">
            <div class="svd-search-wrap">
              ${ICONS.search}
              <input type="search" id="svdPreviewSearch" class="svd-search-input" placeholder="بحث بالاسم أو SAP أو الرقم القومي أو التليفون...">
            </div>
            <button type="button" class="svd-icon-btn" id="svdClosePreviewBtn" title="إغلاق المعاينة">${ICONS.close}<span>إغلاق</span></button>
          </div>
        </div>
        <div class="svd-table-wrap">
          <table class="svd-table svd-preview-table">
            <thead id="svdPreviewHead"></thead>
            <tbody id="svdPreviewBody"></tbody>
          </table>
        </div>
        <div class="svd-pager" id="svdPreviewPager"></div>
      </div>
    `;

    shell.prepend(section);
    ensureSourceSlotButton();
    bindSurveyCardSelectionWatcher();

    // Watch #surveyWorkspaceShell for late mounting of #svtSourceSlot / #opmSurveyTreeV2
    if (!$('svdOpenTrigger') || !surveyCardWatcherBound) {
      const slotMo = new MutationObserver(() => {
        const hasBtn = ensureSourceSlotButton();
        bindSurveyCardSelectionWatcher();
        if (hasBtn && surveyCardWatcherBound) {
          slotMo.disconnect();
          schedule();
        }
      });
      slotMo.observe(shell, { childList: true, subtree: true });
      window.addEventListener('pagehide', () => slotMo.disconnect(), { once: true });
    }

    // Events
    $('svdBackBtn').addEventListener('click', resetToMonitor);
    $('svdAddRowBtn').addEventListener('click', addEmployeeRow);
    $('svdAddAllBtn').addEventListener('click', addAllRegionEmployees);
    $('svdEvenBtn').addEventListener('click', distributeEvenly);
    $('svdIncludeExcludedBtn').addEventListener('click', toggleIncludeExcluded);
    $('svdClearBtn').addEventListener('click', clearTable);
    $('svdExportBtn').addEventListener('click', exportExcel);

    // Click excluded KPI: open/toggle table WITHOUT scrolling the page
    $('svdKpiExcludedBtn').addEventListener('click', () => {
      if (state.previewOpen && state.previewTab === '__excluded__') {
        state.previewOpen = false;
        render();
        return;
      }
      state.previewOpen = true;
      state.previewTab = '__excluded__';
      state.previewPage = 1;
      render();
    });

    $('svdClosePreviewBtn').addEventListener('click', () => {
      state.previewOpen = false;
      render();
    });

    $('svdPreviewSearch').addEventListener('input', e => {
      state.previewSearch = e.target.value || '';
      state.previewPage = 1;
      render();
    });

    $('svdTableBody').addEventListener('change', e => {
      const empSel = e.target.closest('[data-svd-emp]');
      if (empSel) {
        const id = empSel.dataset.svdEmp;
        const rows = ensureRegionRows(getRegionKey());
        const row = rows.find(r => r.id === id);
        if (row) {
          if (empSel.value === '__custom__') {
            row.isCustom = true;
            row.name = '';
          } else {
            row.isCustom = false;
            row.name = empSel.value;
            row.customName = '';
          }
          saveRows();
          render();
        }
      }
    });

    $('svdTableBody').addEventListener('input', e => {
      const reqInp = e.target.closest('[data-svd-req]');
      if (reqInp) {
        const id = reqInp.dataset.svdReq;
        const rows = ensureRegionRows(getRegionKey());
        const row = rows.find(r => r.id === id);
        if (row) {
          let val = parseInt(reqInp.value, 10);
          if (isNaN(val) || val < 0) val = 0;
          if (val > CASES_PER_EMPLOYEE) {
            val = CASES_PER_EMPLOYEE;
            reqInp.value = String(CASES_PER_EMPLOYEE);
          }
          row.requested = val;
          saveRows();
          render();
          const fresh = document.querySelector(`[data-svd-req="${id}"]`);
          if (fresh) {
            fresh.focus();
            try { fresh.setSelectionRange(fresh.value.length, fresh.value.length); } catch (_) {}
          }
        }
        return;
      }

      const customInp = e.target.closest('[data-svd-custom]');
      if (customInp) {
        const id = customInp.dataset.svdCustom;
        const rows = ensureRegionRows(getRegionKey());
        const row = rows.find(r => r.id === id);
        if (row) {
          row.customName = customInp.value;
          saveRows();
          render();
          const fresh = document.querySelector(`[data-svd-custom="${id}"]`);
          if (fresh) {
            fresh.focus();
            try { fresh.setSelectionRange(fresh.value.length, fresh.value.length); } catch (_) {}
          }
        }
      }
    });

    $('svdTableBody').addEventListener('click', e => {
      const delBtn = e.target.closest('[data-svd-del]');
      if (delBtn) {
        const id = delBtn.dataset.svdDel;
        const regionKey = getRegionKey();
        const rows = ensureRegionRows(regionKey);
        const idx = rows.findIndex(r => r.id === id);
        if (idx !== -1) rows.splice(idx, 1);
        if (state.previewTab === id) state.previewTab = '';
        saveRows();
        render();
        return;
      }
      const prevBtn = e.target.closest('[data-svd-preview]');
      if (prevBtn) {
        state.previewOpen = true;
        state.previewTab = prevBtn.dataset.svdPreview;
        state.previewPage = 1;
        render();
      }
    });

    $('svdPreviewTabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-svd-ptab]');
      if (!btn) return;
      state.previewTab = btn.dataset.svdPtab;
      state.previewPage = 1;
      render();
    });

    $('svdPreviewPager').addEventListener('click', e => {
      const btn = e.target.closest('[data-svd-page]');
      if (!btn || btn.disabled) return;
      state.previewPage = Number(btn.dataset.svdPage) || 1;
      render();
    });

    // Leaving or re-entering Surveys tab resets cleanly to main Surveys monitoring view
    document.addEventListener('dashboardTabChanged', () => {
      resetToMonitor();
    });
    document.addEventListener('click', e => {
      if (e.target.closest('[data-dashboard-tab], [data-nav-tab], .dash-tab')) {
        resetToMonitor();
      }
    });

    // Clear main survey card highlight when region changes
    document.addEventListener('dashboardRegionChanged', () => {
      clearSurveyCardSelection();
      schedule();
    });

    $('surveyProdEmpStatus')?.addEventListener('change', schedule);
    for (const evt of [
      'dataUpdated',
      'referenceWorkforceUpdated',
      'oncologyReferenceUpdated'
    ]) {
      document.addEventListener(evt, schedule);
    }

    state.ready = true;
    schedule();
    return true;
  }

  const api = Object.freeze({
    version: VERSION,
    QWESNA_EMPLOYEES,
    BANHA_EMPLOYEES,
    ALL_EMPLOYEES,
    isDistributionAllowedForRegion,
    getEmployeesForRegion,
    computeModel,
    buildXlsxBytes,
    refresh: schedule,
    openDistribution: () => {
      if (!isDistributionAllowedForRegion(getRegionKey())) return;
      state.mode = 'distribute';
      render();
    },
    openMonitor: resetToMonitor
  });

  if (typeof window !== 'undefined') {
    window.__OPM_SURVEY_DISTRIBUTION_V1__ = api;
    const start = () => {
      if (init()) return;
      const mo = new MutationObserver(() => { if (init()) mo.disconnect(); });
      const host = document.querySelector('main.wrap') || document.body;
      mo.observe(host, { childList: true, subtree: true });
      window.addEventListener('pagehide', () => mo.disconnect(), { once: true });
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
      start();
    }
  }
})();
