(() => {
  'use strict';

  if (window.__OPM_QNS_V9__) return;
  const core = window.OPM_QNS_CORE;
  if (!core) return;
  window.__OPM_QNS_V9__ = true;

  const VERSION = '9.2.0';
  const PAGE_SIZE = 50;

  const ICONS = {
    clinic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M12 9v6M9 12h6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>',
    admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M6 20V8l6-4 6 4v12"/><path d="M9 12h.01M15 12h.01M9 16h.01M15 16h.01"/></svg>',
    vision: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg>',
    panels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m13 2-7 12h5l-1 8 8-13h-5l0-7Z"/></svg>',
    laundry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 7h.01M12 7h.01"/></svg>',
    ac: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M4 12h16M6 6l12 12M18 6 6 18"/></svg>',
    fridge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M7 11h10M10 6v2M10 14v2"/></svg>',
    heater: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2.8 3.2 5 5.8 5 9a5 5 0 1 1-10 0c0-2 1-4.1 2.7-6.2.2 1.7 1.1 2.7 2.3 2.7.2-1.8.1-3.5 0-5.5Z"/></svg>'
  };

  const state = {
    ready: false,
    open: false,
    priorityMode: 'wp_att', // 'att' | 'wp_att' | 'wp'
    userPickedPriority: false,
    autoBalance: true,      // Auto-enabled by default per user request!
    activeClinics: new Set(core.clinics.map(c => c.id)),
    capacities: {},         // clinicId -> positive integer cap
    manualTransfers: [],    // [{ from, to, count }]
    selectedClinicId: '',
    serviceFilter: 'all',
    search: '',
    page: 1,
    scheduled: false
  };

  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
  const numFmt = n => Number(n || 0).toLocaleString('en-US');

  // Building catalog from OPM_QNS_CORE
  function normBuilding(v) {
    return core.norm(v)
      .replace(/^مبن[ىي]\s+/, '')
      .replace(/^ال(?:مبني|مبنى)\s+/, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  }
  const buildingCatalog = new Map(
    (core.buildings || []).map(b => [normBuilding(b.name), b])
  );

  function getRegion() {
    return (typeof window !== 'undefined' && window.__dashboardRegion)
      || document.documentElement?.getAttribute('data-dashboard-region')
      || document.body?.getAttribute('data-active-region')
      || 'all';
  }

  function getRole() {
    try {
      const s = JSON.parse(sessionStorage.getItem('elAuthDemoSessionV1') || localStorage.getItem('elAuthDemoSessionV1') || 'null');
      return s?.role || 'admin';
    } catch (_) {
      return 'admin';
    }
  }

  function isAuthorized() {
    const r = getRole();
    return !r || ['admin', 'quesna', 'qc', 'manager', 'doctor', 'allocator'].includes(r);
  }

  function isQwesnaAllowed() {
    return getRegion() === 'قويسنا' && isAuthorized();
  }

  function clinicLeadership(person) {
    const raw = String(person?.org || person?.org_depth || person?.orgDepth || '')
      .normalize('NFKC')
      .replace(/[\s_\-\u200b-\u200f\uFEFF]/g, '')
      .toUpperCase();
    return /^(?:N|N1|N2|N3|BOD|ADVISORS|SHAREHOLDERS?)$/.test(raw) || /قياد|مساهم/.test(raw);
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

  function resolveBuilding(person) {
    let raw = person?.building || person?.['المبنى'] || person?.['المبني'] || '';
    if (!raw && typeof window.__referencePersonByIds === 'function' && person?.sap) {
      try {
        const ref = window.__referencePersonByIds(person.sap, person.nid, person.workplace);
        if (ref && normalizeId(ref.sap) === normalizeId(person.sap)) {
          raw = ref.building || ref['المبنى'] || '';
        }
      } catch (_) {}
    }
    const clean = String(raw || '').trim();
    const match = clean ? (buildingCatalog.get(normBuilding(clean)) || null) : null;
    return { raw: clean, match };
  }

  function serviceType(p) {
    const f = !!p?.fit;
    const ps = !!p?.psa;
    if (f && ps) return 'both';
    if (f) return 'fit';
    if (ps) return 'psa';
    return 'other';
  }

  function serviceLabel(t) {
    if (t === 'both') return 'FIT + PSA';
    if (t === 'fit') return 'FIT فقط';
    if (t === 'psa') return 'PSA فقط';
    return '—';
  }

  function calcStats(list) {
    const s = { total: 0, fit: 0, psa: 0, both: 0 };
    for (const p of list) {
      s.total++;
      const t = serviceType(p);
      if (t === 'both') s.both++;
      else if (t === 'fit') s.fit++;
      else if (t === 'psa') s.psa++;
    }
    return s;
  }

  // ================== Read 3 Priorities from Portal ==================
  function readSourcePopulations() {
    const api = window.__V50_TEST__;
    if (!api || typeof api.population !== 'function') {
      return { ready: false, message: 'جارٍ تجهيز بيانات مستهدف التحاليل…', counts: { att: null, wp_att: null, wp: null } };
    }

    const attState = window.__ATTENDANCE_STATE__ || {};
    const freshAtt = !!attState.loaded && attState.dayVerified !== false && !attState.loading;

    const p1 = freshAtt ? api.population('att') : null;
    const p2 = freshAtt ? api.population('wp_att') : null;
    const p3 = api.population('wp');

    const filterNonLeader = pop => (pop?.ready?.ok ? (pop.targets || []).filter(x => !clinicLeadership(x)) : null);

    const list1 = filterNonLeader(p1);
    const list2 = filterNonLeader(p2);
    const list3 = filterNonLeader(p3);

    const counts = {
      att: list1 ? list1.length : null,
      wp_att: list2 ? list2.length : null,
      wp: list3 ? list3.length : null
    };

    // If user hasn't picked a priority yet and attendance isn't fresh, default to Priority 3 ('wp')
    if (!state.userPickedPriority) {
      if (list2 !== null) state.priorityMode = 'wp_att';
      else if (list1 !== null) state.priorityMode = 'att';
      else state.priorityMode = 'wp';
    } else if ((state.priorityMode === 'att' && list1 === null) || (state.priorityMode === 'wp_att' && list2 === null)) {
      if (list3 !== null) state.priorityMode = 'wp';
    }

    let chosenList = null;
    let priorityLabel = '';
    let warning = '';

    if (state.priorityMode === 'att') {
      chosenList = list1;
      priorityLabel = 'الأولوية الأولى · الحضور الفعلي بقويسنا';
    } else if (state.priorityMode === 'wp_att') {
      chosenList = list2;
      priorityLabel = 'الأولوية الثانية · العمل والحضور بنفس الموقع';
    } else {
      chosenList = list3;
      priorityLabel = 'الأولوية الثالثة · مستهدف موقع العمل (بدون شرط الحضور)';
      if (!freshAtt) {
        warning = 'تم عرض الأولوية الثالثة (مستهدف موقع العمل) لعدم تحقق حضور اليوم بعد.';
      }
    }

    if (!chosenList) {
      return {
        ready: false,
        message: 'بيانات الأولوية المختارة غير متاحة حالياً.',
        counts,
        freshAtt
      };
    }

    return {
      ready: true,
      people: chosenList,
      priorityMode: state.priorityMode,
      priorityLabel,
      counts,
      freshAtt,
      warning
    };
  }

  // ================== Zero-Duplicate Distribution & Auto-Flexible Balance Engine ==================
  function computeDistribution(rawPeople, options = {}) {
    const activeIds = options.activeClinics
      ? Array.from(options.activeClinics)
      : core.clinics.map(c => c.id).filter(id => state.activeClinics.has(id));
    const effectiveActive = activeIds.length ? activeIds : core.clinics.map(c => c.id);
    const activeSet = new Set(effectiveActive);
    const autoBalance = options.autoBalance !== undefined ? !!options.autoBalance : !!state.autoBalance;
    const capacities = options.capacities || state.capacities || {};
    const manualTransfers = options.manualTransfers || state.manualTransfers || [];

    // 1. Strict deduplication by SAP -> NID -> key
    const uniquePeople = [];
    const seenUid = new Set();
    for (let i = 0; i < (rawPeople || []).length; i++) {
      const p = rawPeople[i];
      if (!p) continue;
      const sap = normalizeId(p.sap || p.SAP);
      const nid = normalizeId(p.nid || p.nationalId);
      const uid = sap || nid || String(p.key || `row_${i}`);
      if (seenUid.has(uid)) continue;
      seenUid.add(uid);

      const b = resolveBuilding(p);
      uniquePeople.push({
        uid,
        sap,
        name: String(p.name || p.fullname || '').trim(),
        nid,
        phone: normalizePhone(p.phone || p.work_mob || p.mobile),
        workplace: String(p.workplace || '').trim(),
        job: String(p.jobAr || p.job || '').trim(),
        org: String(p.org || p.org_depth || '').trim(),
        fit: !!p.fit,
        psa: !!p.psa,
        buildingRaw: b.raw || 'غير محدد',
        buildingName: b.match ? b.match.name : (b.raw || 'غير محدد'),
        matchedClinics: b.match ? (b.match.clinics || []) : [],
        isMatched: !!b.match,
        isSharedBuilding: !!(b.match && b.match.clinics && b.match.clinics.length > 1),
        routeType: 'primary',
        routeReason: 'مبنى أساسي'
      });
    }

    // Initialize buckets for all 7 clinics
    const buckets = new Map();
    for (const c of core.clinics) {
      const hasCap = capacities[c.id] !== undefined && capacities[c.id] !== '' && capacities[c.id] !== null;
      const capRaw = hasCap ? Number(capacities[c.id]) : NaN;
      buckets.set(c.id, {
        clinic: c,
        active: activeSet.has(c.id),
        capacity: (Number.isFinite(capRaw) && capRaw >= 0) ? Math.floor(capRaw) : null,
        people: [],
        baseCount: 0,
        unmatchedAdded: 0,
        movedIn: 0,
        movedOut: 0
      });
    }

    const pickWeakest = (candidateIds, respectCap = true) => {
      let candidates = candidateIds.filter(id => buckets.get(id)?.active);
      if (!candidates.length) candidates = effectiveActive;
      if (respectCap) {
        const underCap = candidates.filter(id => {
          const b = buckets.get(id);
          return b.capacity === null || b.people.length < b.capacity;
        });
        if (underCap.length) candidates = underCap;
      }
      return candidates.reduce((best, id) => {
        if (!best) return id;
        const a = buckets.get(best);
        const c = buckets.get(id);
        return c.people.length < a.people.length ? id : best;
      }, null);
    };

    // 2. Step 1: Assign matched-building people to their primary active clinic (shared -> least loaded eligible)
    const unmatchedQueue = [];
    for (const person of uniquePeople) {
      const eligible = person.matchedClinics.filter(id => activeSet.has(id));
      if (eligible.length === 1) {
        const b = buckets.get(eligible[0]);
        person.routeType = 'primary';
        person.routeReason = `مبنى أساسي (${person.buildingName})`;
        b.people.push(person);
      } else if (eligible.length > 1) {
        const targetId = pickWeakest(eligible, true);
        const b = buckets.get(targetId);
        person.routeType = 'shared';
        person.routeReason = `مبنى مشترك (${person.buildingName})`;
        b.people.push(person);
      } else {
        unmatchedQueue.push(person);
      }
    }

    // Record base building counts (before unmatched routing & balancing)
    for (const b of buckets.values()) {
      b.baseCount = b.people.length;
    }

    // 3. Step 2: Route ALL unmatched / no-location people to the WEAKEST active clinic!
    for (const person of unmatchedQueue) {
      const targetId = pickWeakest(effectiveActive, true);
      const b = buckets.get(targetId);
      person.routeType = 'weakest';
      person.routeReason = person.isMatched
        ? `توجيه للأضعف (عيادة المبنى مغلقة)`
        : `توجيه للعيادة الأضعف (بدون مبنى محدد)`;
      b.people.push(person);
      b.unmatchedAdded++;
    }

    // 4. Step 3: Flexible Auto-Balance & Exact Clinic Targets (higher OR lower!) — true MOVE (never copy)
    const hasExactTargets = effectiveActive.some(id => buckets.get(id).capacity !== null);
    if ((autoBalance || hasExactTargets) && effectiveActive.length > 1 && uniquePeople.length > 0) {
      const targets = new Map();
      const activeBuckets = effectiveActive.map(id => buckets.get(id));
      let remainingTotal = uniquePeople.length;
      const flexibleBuckets = [];

      // Honor exact requested count for any clinic where user typed a specific number (higher OR lower!)
      for (const b of activeBuckets) {
        if (b.capacity !== null) {
          const exact = Math.min(b.capacity, remainingTotal);
          targets.set(b.clinic.id, exact);
          remainingTotal -= exact;
        } else {
          flexibleBuckets.push(b);
        }
      }

      if (flexibleBuckets.length > 0) {
        if (autoBalance) {
          const baseTarget = Math.floor(remainingTotal / flexibleBuckets.length);
          let rem = remainingTotal - baseTarget * flexibleBuckets.length;
          flexibleBuckets.sort((a, b) => b.people.length - a.people.length);
          for (const b of flexibleBuckets) {
            const extra = rem > 0 ? 1 : 0;
            if (extra) rem--;
            targets.set(b.clinic.id, baseTarget + extra);
          }
        } else {
          // If autoBalance is OFF but user pinned exact numbers on some clinics, keep remaining clinics proportional to current counts
          const flexSum = flexibleBuckets.reduce((s, b) => s + b.people.length, 0);
          let allocated = 0;
          flexibleBuckets.forEach((b, idx) => {
            const share = idx === flexibleBuckets.length - 1
              ? Math.max(0, remainingTotal - allocated)
              : (flexSum > 0 ? Math.round((b.people.length / flexSum) * remainingTotal) : Math.floor(remainingTotal / flexibleBuckets.length));
            const clamped = Math.min(share, Math.max(0, remainingTotal - allocated));
            targets.set(b.clinic.id, clamped);
            allocated += clamped;
          });
        }
      } else if (remainingTotal > 0 && activeBuckets.length > 0) {
        // All active clinics had exact numbers whose sum < total: distribute leftover evenly so 0 people are lost!
        const extraBase = Math.floor(remainingTotal / activeBuckets.length);
        let extraRem = remainingTotal - extraBase * activeBuckets.length;
        for (const b of activeBuckets) {
          const add = extraBase + (extraRem > 0 ? 1 : 0);
          if (extraRem > 0) extraRem--;
          targets.set(b.clinic.id, (targets.get(b.clinic.id) || 0) + add);
        }
      }

      // Perform actual moves from donors (above target) to receivers (below target)
      let safety = uniquePeople.length * 2 + 50;
      while (safety-- > 0) {
        let donor = null;
        let receiver = null;
        let maxSurplus = 0;
        let maxDeficit = 0;

        for (const b of activeBuckets) {
          const t = targets.get(b.clinic.id) ?? 0;
          const diff = b.people.length - t;
          if (diff > maxSurplus) {
            maxSurplus = diff;
            donor = b;
          }
          if (-diff > maxDeficit) {
            maxDeficit = -diff;
            receiver = b;
          }
        }

        if (!donor || !receiver || maxSurplus <= 0 || maxDeficit <= 0) break;

        // Pick best movable person from donor: prefer weakest/unmatched -> shared building -> last person
        let pickIdx = donor.people.findIndex(p => p.routeType === 'weakest');
        if (pickIdx === -1) pickIdx = donor.people.findIndex(p => p.routeType === 'shared');
        if (pickIdx === -1) pickIdx = donor.people.length - 1;

        const [movedPerson] = donor.people.splice(pickIdx, 1);
        movedPerson.routeType = 'balanced';
        movedPerson.routeReason = `موازنة تلقائية من ${donor.clinic.name}`;
        receiver.people.push(movedPerson);
        donor.movedOut++;
        receiver.movedIn++;
      }
    }

    // 5. Step 4: Apply any user manual flexible transfers (true MOVE)
    for (const tr of manualTransfers) {
      const fromB = buckets.get(tr.from);
      const toB = buckets.get(tr.to);
      const cnt = Math.max(0, Math.floor(Number(tr.count) || 0));
      if (!fromB || !toB || fromB === toB || !fromB.active || !toB.active || cnt <= 0) continue;
      const actualMove = Math.min(cnt, fromB.people.length);
      for (let i = 0; i < actualMove; i++) {
        const person = fromB.people.pop();
        person.routeType = 'manual';
        person.routeReason = `نقل يدوي من ${fromB.clinic.name}`;
        toB.people.push(person);
        fromB.movedOut++;
        toB.movedIn++;
      }
    }

    // 6. Ironclad Zero-Duplicate Verification
    const verifySet = new Set();
    let totalFinal = 0;
    let duplicateCount = 0;
    const clinicResults = core.clinics.map(c => {
      const b = buckets.get(c.id);
      for (const p of b.people) {
        if (verifySet.has(p.uid)) duplicateCount++;
        verifySet.add(p.uid);
      }
      totalFinal += b.people.length;
      const st = calcStats(b.people);
      return {
        id: c.id,
        name: c.name,
        active: b.active,
        capacity: b.capacity,
        baseCount: b.baseCount,
        unmatchedAdded: b.unmatchedAdded,
        movedIn: b.movedIn,
        movedOut: b.movedOut,
        delta: b.people.length - b.baseCount,
        stats: st,
        people: b.people
      };
    });

    const activeResults = clinicResults.filter(c => c.active);
    const countsArr = activeResults.map(c => c.stats.total);
    const minCount = countsArr.length ? Math.min(...countsArr) : 0;
    const maxCount = countsArr.length ? Math.max(...countsArr) : 0;
    const avgCount = activeResults.length ? Math.round(totalFinal / activeResults.length) : 0;

    return {
      totalTarget: uniquePeople.length,
      totalAssigned: totalFinal,
      unmatchedTotal: unmatchedQueue.length,
      activeCount: activeResults.length,
      totalClinics: core.clinics.length,
      minCount,
      maxCount,
      avgCount,
      duplicateCount,
      isExactMatch: duplicateCount === 0 && totalFinal === uniquePeople.length,
      clinics: clinicResults
    };
  }

  // ================== Pure-JS Multi-Sheet OOXML (.xlsx) Exporter ==================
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

    const out = new Uint8Array(offset + centralSize + eocd.length);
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
    let base = String(name || 'عيادة').replace(/[\\/*?:[\]]/g, ' ').trim().slice(0, 31) || 'عيادة';
    let cand = base;
    let n = 2;
    while (used.has(cand.toLowerCase())) {
      const tag = ` (${n++})`;
      cand = base.slice(0, 31 - tag.length) + tag;
    }
    used.add(cand.toLowerCase());
    return cand;
  }

  function cellStr(ref, val, s) {
    return `<c r="${ref}" t="inlineStr" s="${s}"><is><t xml:space="preserve">${xmlEsc(val)}</t></is></c>`;
  }
  function cellNum(ref, val, s) {
    return `<c r="${ref}" s="${s}"><v>${Number(val || 0)}</v></c>`;
  }
  function cellFormula(ref, formula, cached, s, isStr) {
    const tAttr = isStr ? ' t="str"' : '';
    const vTag = cached !== undefined && cached !== null ? `<v>${xmlEsc(cached)}</v>` : '';
    return `<c r="${ref}"${tAttr} s="${s}"><f>${xmlEsc(formula)}</f>${vTag}</c>`;
  }

  function buildStylesXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="4">
    <font><b/><sz val="11"/><color rgb="FF14211E"/><name val="Sakkal Majalla"/></font>
    <font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Sakkal Majalla"/></font>
    <font><b/><u/><sz val="11"/><color rgb="FF0F6B60"/><name val="Sakkal Majalla"/></font>
    <font><b/><sz val="12"/><color rgb="FF0C564D"/><name val="Sakkal Majalla"/></font>
  </fonts>
  <fills count="4">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F6B60"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEEF7F5"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="3">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FF0C564D"/></left>
      <right style="thin"><color rgb="FF0C564D"/></right>
      <top style="thin"><color rgb="FF0C564D"/></top>
      <bottom style="thin"><color rgb="FF0C564D"/></bottom>
    </border>
    <border>
      <left style="thin"><color rgb="FFD9E2DF"/></left>
      <right style="thin"><color rgb="FFD9E2DF"/></right>
      <top style="thin"><color rgb="FFD9E2DF"/></top>
      <bottom style="thin"><color rgb="FFD9E2DF"/></bottom>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="8">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="49" fontId="0" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="10" fontId="0" fillId="0" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="2" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="10" fontId="3" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;
  }

  function buildSummarySheetXml(dist, priorityLabel, todayStr) {
    const widths = [22, 14, 15, 15, 13, 13, 14, 15];
    const colsXml = widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
    const rows = [];

    // Row 1: Title Banner
    const r1 = [
      cellStr('A1', `توزيع عيادات قويسنا — ${priorityLabel} (${todayStr})`, 1),
      ...['B1', 'C1', 'D1', 'E1', 'F1', 'G1', 'H1'].map(ref => cellStr(ref, '', 1))
    ];
    rows.push(`<row r="1" ht="30" customHeight="1">${r1.join('')}</row>`);

    // Row 2: Headers
    const headers = ['العيادة', 'الحالة', 'قبل المساواة', 'بعد المساواة', 'FIT فقط', 'PSA فقط', 'FIT + PSA', 'نسبة التوزيع'];
    rows.push(`<row r="2" ht="26" customHeight="1">${headers.map((h, i) => cellStr(`${colLetter(i)}2`, h, 1)).join('')}</row>`);

    // Rows 3..9: 7 clinics
    const totalRowIdx = 3 + dist.clinics.length;
    dist.clinics.forEach((c, idx) => {
      const r = 3 + idx;
      const share = dist.totalAssigned > 0 ? c.stats.total / dist.totalAssigned : 0;
      const cells = [
        cellStr(`A${r}`, c.name, 2),
        cellStr(`B${r}`, c.active ? 'نشطة' : 'مغلقة', 2),
        cellNum(`C${r}`, c.baseCount, 3),
        cellNum(`D${r}`, c.stats.total, 3),
        cellNum(`E${r}`, c.stats.fit, 3),
        cellNum(`F${r}`, c.stats.psa, 3),
        cellNum(`G${r}`, c.stats.both, 3),
        cellFormula(`H${r}`, `IF($D$${totalRowIdx}>0,D${r}/$D$${totalRowIdx},0)`, share, 4, false)
      ];
      rows.push(`<row r="${r}" ht="22" customHeight="1">${cells.join('')}</row>`);
    });

    // Total Row with SUM formulas
    const lastDataRow = totalRowIdx - 1;
    const sumCells = [
      cellStr(`A${totalRowIdx}`, 'الإجمالي (صفر تكرار)', 6),
      cellStr(`B${totalRowIdx}`, `${dist.activeCount} / ${dist.totalClinics}`, 6),
      cellFormula(`C${totalRowIdx}`, `SUM(C3:C${lastDataRow})`, dist.clinics.reduce((s, c) => s + c.baseCount, 0), 6, false),
      cellFormula(`D${totalRowIdx}`, `SUM(D3:D${lastDataRow})`, dist.totalAssigned, 6, false),
      cellFormula(`E${totalRowIdx}`, `SUM(E3:E${lastDataRow})`, dist.clinics.reduce((s, c) => s + c.stats.fit, 0), 6, false),
      cellFormula(`F${totalRowIdx}`, `SUM(F3:F${lastDataRow})`, dist.clinics.reduce((s, c) => s + c.stats.psa, 0), 6, false),
      cellFormula(`G${totalRowIdx}`, `SUM(G3:G${lastDataRow})`, dist.clinics.reduce((s, c) => s + c.stats.both, 0), 6, false),
      cellFormula(`H${totalRowIdx}`, `SUM(H3:H${lastDataRow})`, dist.totalAssigned > 0 ? 1 : 0, 7, false)
    ];
    rows.push(`<row r="${totalRowIdx}" ht="26" customHeight="1">${sumCells.join('')}</row>`);

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:H${totalRowIdx}"/>
  <sheetViews><sheetView tabSelected="1" rightToLeft="1" workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="22"/>
  <cols>${colsXml}</cols>
  <sheetData>${rows.join('')}</sheetData>
  <mergeCells count="1"><mergeCell ref="A1:H1"/></mergeCells>
</worksheet>`;
  }

  function buildClinicSheetXml(clinicRes, priorityLabel, todayStr) {
    const widths = [7, 14, 26, 18, 16, 14, 22, 16, 26, 14, 18];
    const colsXml = widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
    const rows = [];

    // Row 1: Clinic Header Banner
    const r1 = [
      cellStr('A1', `${clinicRes.name} — الإجمالي: ${clinicRes.stats.total} (FIT: ${clinicRes.stats.fit} | PSA: ${clinicRes.stats.psa} | الاثنين: ${clinicRes.stats.both}) — ${todayStr}`, 1),
      ...['B1', 'C1', 'D1', 'E1', 'F1', 'G1', 'H1', 'I1', 'J1', 'K1'].map(ref => cellStr(ref, '', 1))
    ];
    rows.push(`<row r="1" ht="28" customHeight="1">${r1.join('')}</row>`);

    // Row 2: Column Headers
    const headers = ['#', 'SAP', 'الاسم', 'الرقم القومي', 'التليفون', 'اتصال', 'المبنى الأصلي', 'التحليل المطلوب', 'طريقة التوجيه', 'التاريخ', 'ملاحظات'];
    rows.push(`<row r="2" ht="26" customHeight="1">${headers.map((h, i) => cellStr(`${colLetter(i)}2`, h, 1)).join('')}</row>`);

    // Rows 3..N
    clinicRes.people.forEach((p, idx) => {
      const r = 3 + idx;
      const cells = [
        cellNum(`A${r}`, idx + 1, 3),
        cellStr(`B${r}`, p.sap, 2),
        cellStr(`C${r}`, p.name, 2),
        cellStr(`D${r}`, p.nid, 2),
        cellStr(`E${r}`, p.phone, 2),
        p.phone
          ? cellFormula(`F${r}`, `IF(E${r}="","",HYPERLINK("tel:"&E${r},"اتصال"))`, 'اتصال', 5, true)
          : cellStr(`F${r}`, '', 2),
        cellStr(`G${r}`, p.buildingName, 2),
        cellStr(`H${r}`, serviceLabel(serviceType(p)), 2),
        cellStr(`I${r}`, p.routeReason, 2),
        cellStr(`J${r}`, todayStr, 2),
        cellStr(`K${r}`, '', 2)
      ];
      rows.push(`<row r="${r}" ht="22" customHeight="1">${cells.join('')}</row>`);
    });

    const lastRow = Math.max(2, 2 + clinicRes.people.length);
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:K${lastRow}"/>
  <sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="22"/>
  <cols>${colsXml}</cols>
  <sheetData>${rows.join('')}</sheetData>
  <mergeCells count="1"><mergeCell ref="A1:K1"/></mergeCells>
</worksheet>`;
  }

  function buildAllClinicsXlsx(dist, priorityLabel) {
    if (!dist || dist.totalAssigned === 0) return null;
    if (!dist.isExactMatch) {
      throw new Error(`Integrity violation: duplicates=${dist.duplicateCount}`);
    }

    const todayStr = getTodayCairo();
    const used = new Set();
    const sheets = [
      {
        name: sanitizeSheetName('ملخص التوزيع', used),
        sheetId: 1,
        rId: 'rId1',
        path: 'xl/worksheets/sheet1.xml',
        xml: buildSummarySheetXml(dist, priorityLabel || '', todayStr)
      }
    ];

    dist.clinics.filter(c => c.people.length > 0).forEach(c => {
      const id = sheets.length + 1;
      sheets.push({
        name: sanitizeSheetName(c.name, used),
        sheetId: id,
        rId: `rId${id}`,
        path: `xl/worksheets/sheet${id}.xml`,
        xml: buildClinicSheetXml(c, priorityLabel || '', todayStr)
      });
    });

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${sheets.map(s => `<Override PartName="/${s.path}" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const wbXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <workbookPr defaultThemeVersion="166925"/>
  <sheets>
    ${sheets.map(s => `<sheet name="${xmlEsc(s.name)}" sheetId="${s.sheetId}" r:id="${s.rId}"/>`).join('')}
  </sheets>
</workbook>`;

    const stylesRelId = `rId${sheets.length + 1}`;
    const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheets.map(s => `<Relationship Id="${s.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${s.sheetId}.xml"/>`).join('')}
  <Relationship Id="${stylesRelId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    const files = [
      { name: '[Content_Types].xml', content: contentTypes },
      { name: '_rels/.rels', content: rootRels },
      { name: 'xl/workbook.xml', content: wbXml },
      { name: 'xl/_rels/workbook.xml.rels', content: wbRels },
      { name: 'xl/styles.xml', content: buildStylesXml() },
      ...sheets.map(s => ({ name: s.path, content: s.xml }))
    ];

    return {
      bytes: makeZip(files),
      filename: `توزيع_عيادات_قويسنا_${todayStr}.xlsx`,
      sheetCount: sheets.length
    };
  }

  // ================== Toast ==================
  let toastTimer = null;
  function showToast(msg) {
    let el = $('qns9Toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'qns9Toast';
      el.className = 'svd-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 3200);
  }

  // ================== Mount Center Trigger in #analysisWorkspaceNav ==================
  function ensureCenterButton() {
    const nav = $('analysisWorkspaceNav');
    if (!nav) return false;
    let btn = $('qns9OpenTrigger');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'qns9OpenTrigger';
      btn.className = 'qns9-nav-trigger';
      btn.innerHTML = `${ICONS.clinic}<span>عيادات قويسنا</span><span class="qns9-nav-badge" id="qns9NavBadge">—</span>`;
      btn.addEventListener('click', openClinics);

      const rightGroup = nav.querySelector('.v98-workspace-buttons');
      if (rightGroup) nav.insertBefore(btn, rightGroup);
      else nav.appendChild(btn);
    }
    return true;
  }

  function openClinics() {
    if (!isQwesnaAllowed()) return;
    state.open = true;
    render();
  }

  function closeClinics() {
    if (!state.open) return;
    state.open = false;
    state.selectedClinicId = '';
    render();
  }

  // ================== UI Rendering ==================
  let lastSource = null;
  let lastDist = null;

  function render() {
    state.scheduled = false;
    const root = $('opmQnsV9');
    const shell = $('analysisWorkspaceShell') || root?.parentElement;
    if (!root) return;

    ensureCenterButton();

    const allowed = isQwesnaAllowed();
    const triggerBtn = $('qns9OpenTrigger');
    if (triggerBtn) triggerBtn.hidden = !allowed;

    if (!allowed && state.open) {
      state.open = false;
      state.selectedClinicId = '';
    }

    const src = allowed ? readSourcePopulations() : null;
    lastSource = src;

    // Update live count on the center trigger button
    const badge = $('qns9NavBadge');
    if (badge && src) {
      const activeCnt = src.ready ? src.people.length : (src.counts?.wp ?? null);
      badge.textContent = activeCnt !== null ? numFmt(activeCnt) : '—';
    }

    shell?.classList.toggle('qns9-open', state.open && allowed);
    document.body?.classList.toggle('qns9-page-open', state.open && allowed);
    root.hidden = !(state.open && allowed);

    if (!state.open || !allowed) return;

    // Update 3-Priority buttons
    const c = src?.counts || { att: null, wp_att: null, wp: null };
    const p1Btn = $('qns9PrioAtt');
    const p2Btn = $('qns9PrioWpAtt');
    const p3Btn = $('qns9PrioWp');

    if (p1Btn) {
      p1Btn.disabled = c.att === null;
      p1Btn.classList.toggle('is-active', state.priorityMode === 'att');
      $('qns9CntAtt').textContent = c.att !== null ? numFmt(c.att) : '—';
    }
    if (p2Btn) {
      p2Btn.disabled = c.wp_att === null;
      p2Btn.classList.toggle('is-active', state.priorityMode === 'wp_att');
      $('qns9CntWpAtt').textContent = c.wp_att !== null ? numFmt(c.wp_att) : '—';
    }
    if (p3Btn) {
      p3Btn.disabled = c.wp === null;
      p3Btn.classList.toggle('is-active', state.priorityMode === 'wp');
      $('qns9CntWp').textContent = c.wp !== null ? numFmt(c.wp) : '—';
    }

    const notice = $('qns9Notice');
    if (!src || !src.ready) {
      if (notice) {
        notice.hidden = false;
        notice.textContent = src?.message || 'جارٍ تحميل البيانات…';
      }
      $('qns9Grid').innerHTML = '';
      $('qns9Detail').hidden = true;
      $('qns9ExportBtn').disabled = true;
      return;
    }

    if (notice) {
      notice.hidden = !src.warning;
      notice.textContent = src.warning || '';
    }

    const dist = computeDistribution(src.people);
    lastDist = dist;

    // KPIs
    $('qns9KpiTotal').textContent = numFmt(dist.totalAssigned);
    $('qns9KpiIntegrity').textContent = dist.isExactMatch ? 'صفر تكرار · مطابقة 100%' : 'تحقق من التوزيع';
    $('qns9KpiClinics').textContent = `${dist.activeCount} / ${dist.totalClinics}`;
    $('qns9KpiUnmatched').textContent = numFmt(dist.unmatchedTotal);
    $('qns9KpiAvg').textContent = numFmt(dist.avgCount);
    $('qns9KpiRange').textContent = `أقل ${numFmt(dist.minCount)} — أعلى ${numFmt(dist.maxCount)}`;

    // Auto-balance toggle pill
    const balBtn = $('qns9AutoBalBtn');
    if (balBtn) {
      balBtn.classList.toggle('is-on', state.autoBalance);
      balBtn.innerHTML = `<span class="qns9-dot"></span><span>المساواة التلقائية: ${state.autoBalance ? 'مفعّلة' : 'متوقفة'}</span>`;
    }

    // Export button
    const expBtn = $('qns9ExportBtn');
    if (expBtn) {
      expBtn.disabled = dist.totalAssigned === 0;
      expBtn.innerHTML = `${ICONS.download}<span>تصدير إكسيل الكل (${numFmt(dist.totalAssigned)})</span>`;
    }

    // Transfer dropdowns
    const fromSel = $('qns9TransferFrom');
    const toSel = $('qns9TransferTo');
    if (fromSel && toSel) {
      const prevFrom = fromSel.value;
      const prevTo = toSel.value;
      const activeOpts = dist.clinics.filter(cl => cl.active).map(cl =>
        `<option value="${esc(cl.id)}">${esc(cl.name)} (${numFmt(cl.stats.total)})</option>`
      ).join('');
      fromSel.innerHTML = activeOpts;
      toSel.innerHTML = activeOpts;
      if (prevFrom && dist.clinics.some(cl => cl.id === prevFrom && cl.active)) fromSel.value = prevFrom;
      if (prevTo && dist.clinics.some(cl => cl.id === prevTo && cl.active)) toSel.value = prevTo;
      else if (toSel.options.length > 1) toSel.selectedIndex = 1;
    }

    // 7 Clinic Cards
    const grid = $('qns9Grid');
    grid.innerHTML = dist.clinics.map(cl => {
      const isSelected = state.selectedClinicId === cl.id;
      const deltaClass = cl.delta > 0 ? 'is-up' : cl.delta < 0 ? 'is-down' : '';
      const deltaText = cl.delta === 0
        ? `الأساسي: ${numFmt(cl.baseCount)}`
        : `قبل المساواة: ${numFmt(cl.baseCount)} (${cl.delta > 0 ? '+' : ''}${numFmt(cl.delta)})`;
      const capVal = state.capacities[cl.id] !== undefined ? state.capacities[cl.id] : '';

      return `<div class="qns9-card${isSelected ? ' is-selected' : ''}${cl.active ? '' : ' is-inactive'}" data-qns-card="${esc(cl.id)}">
        <div class="qns9-card-head">
          <div class="qns9-card-title">
            <span class="qns9-card-icon">${ICONS[cl.id] || ICONS.clinic}</span>
            <h3>${esc(cl.name)}</h3>
          </div>
          <label class="qns9-switch" data-qns-stop="1" title="تفعيل أو إغلاق العيادة">
            <input type="checkbox" data-qns-active="${esc(cl.id)}" ${cl.active ? 'checked' : ''}>
            <span>${cl.active ? 'نشطة' : 'مغلقة'}</span>
          </label>
        </div>

        <div class="qns9-card-metric">
          <span class="qns9-card-count">${numFmt(cl.stats.total)}</span>
          <span class="qns9-delta ${deltaClass}">${esc(deltaText)}</span>
        </div>

        <div class="qns9-chips">
          <span class="qns9-chip">FIT: ${numFmt(cl.stats.fit)}</span>
          <span class="qns9-chip">PSA: ${numFmt(cl.stats.psa)}</span>
          <span class="qns9-chip">الاتنين: ${numFmt(cl.stats.both)}</span>
        </div>

        <div class="qns9-card-foot">
          <label class="qns9-cap-label" data-qns-stop="1">
            <span>العدد:</span>
            <input type="number" class="qns9-cap-input" data-qns-cap="${esc(cl.id)}" min="0" step="1" value="${esc(capVal)}" placeholder="تلقائي" title="اكتب رقماً محدداً لهذه العيادة أو اتركه فارغاً للتوزيع التلقائي">
          </label>
          <span class="qns9-view-hint">${isSelected ? 'الجدول مفتوح' : 'عرض الأسماء'}</span>
        </div>
      </div>`;
    }).join('');

    renderDetail(dist);
  }

  function renderDetail(dist) {
    const panel = $('qns9Detail');
    if (!panel) return;
    if (!state.selectedClinicId) {
      panel.hidden = true;
      return;
    }

    const cl = dist.clinics.find(c => c.id === state.selectedClinicId);
    if (!cl) {
      panel.hidden = true;
      return;
    }

    panel.hidden = false;
    $('qns9DetailTitle').textContent = `${cl.name} (${numFmt(cl.stats.total)} حالة)`;
    $('qns9DetailSub').textContent = `FIT فقط: ${numFmt(cl.stats.fit)} · PSA فقط: ${numFmt(cl.stats.psa)} · الاثنين: ${numFmt(cl.stats.both)}`;

    let list = cl.people;
    if (state.serviceFilter !== 'all') {
      list = list.filter(p => serviceType(p) === state.serviceFilter);
    }
    const q = state.search.trim().toLowerCase();
    if (q) {
      list = list.filter(p =>
        [p.sap, p.name, p.nid, p.phone, p.buildingName, p.routeReason]
          .some(v => String(v || '').toLowerCase().includes(q))
      );
    }

    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    state.page = Math.min(Math.max(1, state.page), pages);
    const start = (state.page - 1) * PAGE_SIZE;
    const slice = list.slice(start, start + PAGE_SIZE);

    $('qns9DetailBody').innerHTML = slice.length
      ? slice.map((p, i) => {
          const rClass = p.routeType === 'weakest' ? 'is-weakest' : (p.routeType === 'balanced' || p.routeType === 'manual' ? 'is-balanced' : '');
          return `<tr>
            <td>${start + i + 1}</td>
            <td>${esc(p.sap || '—')}</td>
            <td><strong>${esc(p.name || '—')}</strong></td>
            <td>${esc(p.nid || '—')}</td>
            <td>${p.phone ? `<a class="svd-tel-link" href="tel:${esc(p.phone)}">${ICONS.phone}<span>${esc(p.phone)}</span></a>` : '—'}</td>
            <td>${esc(p.buildingName)}</td>
            <td>${esc(serviceLabel(serviceType(p)))}</td>
            <td><span class="qns9-reason ${rClass}">${esc(p.routeReason)}</span></td>
          </tr>`;
        }).join('')
      : `<tr><td colspan="8" style="padding:24px;color:var(--muted);">لا توجد حالات مطابقة للبحث.</td></tr>`;

    $('qns9DetailPager').innerHTML = list.length
      ? `<span>إجمالي المعروض: <strong>${numFmt(list.length)}</strong> حالة (صفحة ${state.page} من ${pages})</span>
         <div class="qns9-flex-group">
           <button type="button" class="qns9-btn" data-qns-page="${state.page - 1}" ${state.page <= 1 ? 'disabled' : ''}>السابق</button>
           <button type="button" class="qns9-btn" data-qns-page="${state.page + 1}" ${state.page >= pages ? 'disabled' : ''}>التالي</button>
         </div>`
      : '';
  }

  function schedule() {
    if (!state.ready || state.scheduled) return;
    state.scheduled = true;
    requestAnimationFrame(render);
  }

  // ================== DOM Mounting ==================
  function init() {
    const nav = $('analysisWorkspaceNav');
    const shell = $('analysisWorkspaceShell') || nav?.parentElement;
    if (!nav || !shell) return false;
    if ($('opmQnsV9')) {
      ensureCenterButton();
      return true;
    }

    const root = document.createElement('section');
    root.id = 'opmQnsV9';
    root.className = 'qns9-root';
    root.hidden = true;
    root.innerHTML = `
      <div class="qns9-topbar">
        <button type="button" id="qns9BackBtn" class="qns9-back-btn">
          ${ICONS.back}
          <span>العودة لصفحة التحاليل</span>
        </button>

        <div class="qns9-priorities" role="tablist" aria-label="أولويات توزيع عيادات قويسنا">
          <button type="button" id="qns9PrioAtt" class="qns9-prio-btn" data-qns-prio="att">
            <span>الأولوية 1 · الحضور الفعلي</span>
            <span class="qns9-prio-cnt" id="qns9CntAtt">—</span>
          </button>
          <button type="button" id="qns9PrioWpAtt" class="qns9-prio-btn is-active" data-qns-prio="wp_att">
            <span>الأولوية 2 · العمل والحضور</span>
            <span class="qns9-prio-cnt" id="qns9CntWpAtt">—</span>
          </button>
          <button type="button" id="qns9PrioWp" class="qns9-prio-btn" data-qns-prio="wp">
            <span>الأولوية 3 · بدون شرط الحضور</span>
            <span class="qns9-prio-cnt" id="qns9CntWp">—</span>
          </button>
        </div>

        <button type="button" id="qns9ExportBtn" class="qns9-btn qns9-btn-primary" disabled>
          ${ICONS.download}
          <span>تصدير إكسيل الكل</span>
        </button>
      </div>

      <div class="qns9-notice" id="qns9Notice" hidden></div>

      <div class="qns9-kpis">
        <div class="qns9-kpi is-brand">
          <small>إجمالي المستهدف الموزّع</small>
          <strong id="qns9KpiTotal">0</strong>
          <span class="qns9-integrity-pill" id="qns9KpiIntegrity">صفر تكرار · مطابقة 100%</span>
        </div>
        <div class="qns9-kpi">
          <small>العيادات النشطة</small>
          <strong id="qns9KpiClinics">7 / 7</strong>
          <span>يمكن إغلاق أي عيادة من بطاقتها</span>
        </div>
        <div class="qns9-kpi is-amber">
          <small>غير محددي المكان</small>
          <strong id="qns9KpiUnmatched">0</strong>
          <span>توجيه تلقائي للعيادات الأضعف</span>
        </div>
        <div class="qns9-kpi">
          <small>متوسط العيادة</small>
          <strong id="qns9KpiAvg">0</strong>
          <span id="qns9KpiRange">أقل 0 — أعلى 0</span>
        </div>
        <div class="qns9-kpi">
          <small>حالة المساواة</small>
          <strong style="font-size:16px;color:var(--brand);">تلقائية مرنة</strong>
          <span>تتفعّل تلقائياً مع إمكانية التعديل</span>
        </div>
      </div>

      <div class="qns9-flexbar">
        <div class="qns9-flex-group">
          <button type="button" id="qns9AutoBalBtn" class="qns9-toggle-pill is-on">
            <span class="qns9-dot"></span>
            <span>المساواة التلقائية: مفعّلة</span>
          </button>
          <button type="button" id="qns9ResetBtn" class="qns9-btn">
            ${ICONS.reset}
            <span>إعادة ضبط</span>
          </button>
        </div>

        <div class="qns9-transfer-box">
          <span>نقل مرن:</span>
          <input type="number" id="qns9TransferCount" min="1" step="1" value="10" aria-label="عدد الحالات للنقل">
          <span>من</span>
          <select id="qns9TransferFrom" aria-label="من عيادة"></select>
          <span>إلى</span>
          <select id="qns9TransferTo" aria-label="إلى عيادة"></select>
          <button type="button" id="qns9TransferBtn" class="qns9-btn">
            ${ICONS.swap}
            <span>نقل</span>
          </button>
        </div>
      </div>

      <div class="qns9-grid" id="qns9Grid"></div>

      <div class="qns9-detail" id="qns9Detail" hidden>
        <div class="qns9-detail-head">
          <div class="qns9-detail-title">
            <h3 id="qns9DetailTitle">العيادة</h3>
            <small id="qns9DetailSub"></small>
          </div>
          <div class="qns9-flex-group">
            <select id="qns9ServiceFilter" class="svd-select" style="min-width:120px;height:32px;">
              <option value="all">كل التحاليل</option>
              <option value="fit">FIT فقط</option>
              <option value="psa">PSA فقط</option>
              <option value="both">FIT + PSA</option>
            </select>
            <input type="search" id="qns9Search" class="svd-search-input" style="min-width:210px;height:32px;padding-inline:12px;" placeholder="بحث بالاسم أو SAP أو المبنى...">
            <button type="button" id="qns9DetailClose" class="qns9-btn" style="height:32px;">${ICONS.close}<span>إغلاق</span></button>
          </div>
        </div>
        <div class="qns9-table-wrap">
          <table class="qns9-table">
            <thead>
              <tr>
                <th>#</th>
                <th>SAP</th>
                <th>الاسم</th>
                <th>الرقم القومي</th>
                <th>التليفون</th>
                <th>المبنى الأصلي</th>
                <th>التحليل المطلوب</th>
                <th>طريقة التوجيه</th>
              </tr>
            </thead>
            <tbody id="qns9DetailBody"></tbody>
          </table>
        </div>
        <div class="qns9-pager" id="qns9DetailPager"></div>
      </div>
    `;

    shell.prepend(root);
    ensureCenterButton();

    // Events
    $('qns9BackBtn').addEventListener('click', closeClinics);

    root.querySelectorAll('[data-qns-prio]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        state.userPickedPriority = true;
        state.priorityMode = btn.dataset.qnsPrio;
        state.manualTransfers = [];
        state.page = 1;
        render();
      });
    });

    $('qns9AutoBalBtn').addEventListener('click', () => {
      state.autoBalance = !state.autoBalance;
      render();
      showToast(state.autoBalance ? 'تم تفعيل المساواة التلقائية بين العيادات' : 'تم إيقاف المساواة — عرض التوزيع الأساسي للمباني');
    });

    $('qns9ResetBtn').addEventListener('click', () => {
      state.activeClinics = new Set(core.clinics.map(c => c.id));
      state.capacities = {};
      state.manualTransfers = [];
      state.autoBalance = true;
      render();
      showToast('تمت إعادة ضبط التوزيع والمساواة التلقائية');
    });

    $('qns9TransferBtn').addEventListener('click', () => {
      const from = $('qns9TransferFrom').value;
      const to = $('qns9TransferTo').value;
      const count = parseInt($('qns9TransferCount').value, 10) || 0;
      if (!from || !to || from === to || count <= 0) {
        showToast('اختر عيادتين مختلفتين وعدداً صحيحاً للنقل');
        return;
      }
      state.manualTransfers.push({ from, to, count });
      render();
      showToast(`تم نقل ${numFmt(count)} حالة بدون تكرار`);
    });

    $('qns9ExportBtn').addEventListener('click', () => {
      if (!lastDist || lastDist.totalAssigned === 0) return;
      try {
        const res = buildAllClinicsXlsx(lastDist, lastSource?.priorityLabel || '');
        if (!res) return;
        const blob = new Blob([res.bytes], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = res.filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        showToast(`تم تنزيل الإكسيل (${res.sheetCount} شيت — صفر تكرار)`);
      } catch (err) {
        console.error('Quesna Clinics V9 Excel export failed:', err);
        showToast('حدث خطأ أثناء تصدير الإكسيل');
      }
    });

    // Delegated Clinic Card events
    $('qns9Grid').addEventListener('click', e => {
      if (e.target.closest('[data-qns-stop]')) return;
      const card = e.target.closest('[data-qns-card]');
      if (!card) return;
      const cid = card.dataset.qnsCard;
      state.selectedClinicId = (state.selectedClinicId === cid) ? '' : cid;
      state.page = 1;
      render();
    });

    $('qns9Grid').addEventListener('change', e => {
      const chk = e.target.closest('[data-qns-active]');
      if (chk) {
        const cid = chk.dataset.qnsActive;
        if (chk.checked) {
          state.activeClinics.add(cid);
        } else {
          if (state.activeClinics.size <= 1) {
            chk.checked = true;
            showToast('يجب بقاء عيادة واحدة نشطة على الأقل');
            return;
          }
          state.activeClinics.delete(cid);
        }
        render();
        return;
      }

      const capInp = e.target.closest('[data-qns-cap]');
      if (capInp) {
        const cid = capInp.dataset.qnsCap;
        const raw = String(capInp.value || '').trim();
        if (raw === '') {
          delete state.capacities[cid];
        } else {
          const val = parseInt(raw, 10);
          if (Number.isFinite(val) && val >= 0) state.capacities[cid] = val;
          else delete state.capacities[cid];
        }
        render();
      }
    });

    $('qns9ServiceFilter').addEventListener('change', e => {
      state.serviceFilter = e.target.value || 'all';
      state.page = 1;
      if (lastDist) renderDetail(lastDist);
    });

    $('qns9Search').addEventListener('input', e => {
      state.search = e.target.value || '';
      state.page = 1;
      if (lastDist) renderDetail(lastDist);
    });

    $('qns9DetailClose').addEventListener('click', () => {
      state.selectedClinicId = '';
      render();
    });

    $('qns9DetailPager').addEventListener('click', e => {
      const btn = e.target.closest('[data-qns-page]');
      if (!btn || btn.disabled) return;
      state.page = Number(btn.dataset.qnsPage) || 1;
      if (lastDist) renderDetail(lastDist);
    });

    // Reset to main Tests view when leaving or switching tabs
    document.addEventListener('dashboardTabChanged', closeClinics);
    document.addEventListener('click', e => {
      if (e.target.closest('[data-dashboard-tab], [data-nav-tab], .dash-tab')) {
        closeClinics();
      }
    });

    for (const evt of [
      'dataUpdated',
      'dashboardRegionChanged',
      'attendanceUpdated',
      'referenceWorkforceUpdated',
      'oncologyReferenceUpdated',
      'elAuthStateChanged'
    ]) {
      document.addEventListener(evt, schedule);
    }

    state.ready = true;
    schedule();
    return true;
  }

  window.__OPM_QNS_V9_API__ = Object.freeze({
    version: VERSION,
    computeDistribution,
    buildAllClinicsXlsx,
    open: openClinics,
    close: closeClinics,
    refresh: schedule
  });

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
})();
