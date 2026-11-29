/* ==========================================================================
   OPM · ELARABY — Dedicated Mobile App Controller (v1.0 / Site v6.4.4)
   Adds native Bottom Navigation, "More" Bottom Sheet, Auto Table Wrapping,
   Active Tab Sync, and Scroll-to-Top pill on mobile screens.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__OPM_MOBILE_V1__) return;
  window.__OPM_MOBILE_V1__ = true;

  var NAV_ITEMS = [
    {
      tab: 'overview',
      label: 'نظرة عامة',
      icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>'
    },
    {
      tab: 'survey',
      label: 'الاستبيانات',
      icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>'
    },
    {
      tab: 'tests',
      label: 'التحاليل',
      icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-4.5 8.5A2 2 0 0 0 7.2 21h9.6a2 2 0 0 0 1.7-3.5L14 9V3"/></svg>'
    },
    {
      tab: 'clinical',
      label: 'الفحوصات',
      icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>'
    },
    {
      tab: '__more__',
      label: 'المزيد',
      icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>'
    }
  ];

  function openTabSafe(tab) {
    if (typeof window.openDashboardTab === 'function') {
      window.openDashboardTab(tab);
    } else {
      var btn = document.querySelector('#dashTabs .dash-tab[data-dashboard-tab="' + tab + '"]');
      if (btn) btn.click();
    }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    syncActiveState(tab);
  }

  function clickById(id) {
    var el = document.getElementById(id);
    if (el) el.click();
  }

  function currentActiveTab() {
    var active = document.querySelector('#dashTabs .dash-tab.active');
    return active ? active.getAttribute('data-dashboard-tab') : 'overview';
  }

  function syncActiveState(explicitTab) {
    var tab = explicitTab || currentActiveTab();
    var nav = document.getElementById('opmMobBottomNav');
    if (nav) {
      var isMore = ['dailyLab', 'regionalDaily'].indexOf(tab) >= 0;
      nav.querySelectorAll('.mob-nav-btn').forEach(function (b) {
        var t = b.getAttribute('data-mob-tab');
        var on = (t === tab) || (t === '__more__' && isMore);
        b.classList.toggle('active', on);
        b.setAttribute('aria-current', on ? 'page' : 'false');
      });
    }
    var sheet = document.getElementById('opmMobSheet');
    if (sheet) {
      sheet.querySelectorAll('.mob-sheet-item[data-sheet-tab]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-sheet-tab') === tab);
      });
    }
  }

  function toggleSheet(open) {
    var sheet = document.getElementById('opmMobSheet');
    if (!sheet) return;
    var next = typeof open === 'boolean' ? open : !sheet.classList.contains('open');
    sheet.classList.toggle('open', next);
    sheet.setAttribute('aria-hidden', next ? 'false' : 'true');
  }

  function buildMobileChrome() {
    if (document.getElementById('opmMobBottomNav')) return;

    // 1. Bottom Navigation Bar
    var nav = document.createElement('nav');
    nav.id = 'opmMobBottomNav';
    nav.setAttribute('aria-label', 'التنقل السريع للهاتف');
    nav.innerHTML = NAV_ITEMS.map(function (it) {
      return '<button type="button" class="mob-nav-btn" data-mob-tab="' + it.tab + '">' +
        '<span class="mob-nav-ico">' + it.icon + '</span>' +
        '<span>' + it.label + '</span>' +
      '</button>';
    }).join('');
    document.body.appendChild(nav);

    nav.addEventListener('click', function (e) {
      var btn = e.target.closest('.mob-nav-btn');
      if (!btn) return;
      var t = btn.getAttribute('data-mob-tab');
      if (t === '__more__') {
        toggleSheet(true);
      } else {
        toggleSheet(false);
        openTabSafe(t);
      }
    });

    // 2. "More" Bottom Sheet
    var sheet = document.createElement('div');
    sheet.id = 'opmMobSheet';
    sheet.setAttribute('aria-hidden', 'true');
    sheet.innerHTML =
      '<div class="mob-sheet-bg" data-sheet-close="1"></div>' +
      '<div class="mob-sheet-panel" role="dialog" aria-label="أقسام وخيارات البوابة">' +
        '<div class="mob-sheet-handle"></div>' +
        '<div class="mob-sheet-head">' +
          '<h3>أقسام وإعدادات البوابة</h3>' +
          '<button type="button" class="mob-sheet-close" data-sheet-close="1" aria-label="إغلاق">✕</button>' +
        '</div>' +
        '<div class="mob-sheet-grid">' +
          '<button type="button" class="mob-sheet-item" data-sheet-tab="dailyLab">🔬 متابعة تسجيل المعامل<small>مطابقة تسجيلنا والمعمل</small></button>' +
          '<button type="button" class="mob-sheet-item" data-sheet-tab="regionalDaily">📊 لوحة القيادة التنفيذية<small>الأداء اليومي والمواقع</small></button>' +
          '<button type="button" class="mob-sheet-item" data-sheet-click="opmJourneyNav">🧭 رصد الكشف<small>رحلة العامل والمؤشرات</small></button>' +
          '<button type="button" class="mob-sheet-item" data-sheet-click="ckuBtn">🩺 الدوري والسمعيات<small>الكشف الدوري والمبادرة</small></button><button type="button" class="mob-sheet-item" data-sheet-click="opmQuranFab">📖 المصحف والختمة<small>القرآن كاملًا والوقف والبحث</small></button>' +
        '</div>' +
        '<div class="mob-sheet-actions">' +
          '<button type="button" class="mob-sheet-act" data-sheet-click="sheetRefreshBtn">↻ تحديث البيانات</button>' +
          '<button type="button" class="mob-sheet-act" data-sheet-click="themeToggleBtn">◐ تبديل المظهر</button>' +
          '<button type="button" class="mob-sheet-act danger" data-sheet-click="el-auth-logout">⎋ تسجيل خروج</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(sheet);

    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-sheet-close]')) {
        toggleSheet(false);
        return;
      }
      var tabBtn = e.target.closest('[data-sheet-tab]');
      if (tabBtn) {
        toggleSheet(false);
        openTabSafe(tabBtn.getAttribute('data-sheet-tab'));
        return;
      }
      var clickBtn = e.target.closest('[data-sheet-click]');
      if (clickBtn) {
        toggleSheet(false);
        clickById(clickBtn.getAttribute('data-sheet-click'));
      }
    });

    // 3. Scroll-to-Top Floating Pill
    var topBtn = document.createElement('button');
    topBtn.id = 'opmMobTopBtn';
    topBtn.type = 'button';
    topBtn.setAttribute('aria-label', 'العودة لأعلى الصفحة');
    topBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>';
    topBtn.addEventListener('click', function () {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    });
    document.body.appendChild(topBtn);

    window.addEventListener('scroll', function () {
      topBtn.classList.toggle('show', window.scrollY > 320);
    }, { passive: true });

    // Close sheet on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') toggleSheet(false);
    });
  }

  function init() {
    buildMobileChrome();
    syncActiveState();

    var dashTabs = document.getElementById('dashTabs');
    if (dashTabs) {
      dashTabs.addEventListener('click', function () {
        setTimeout(function () { syncActiveState(); }, 40);
      });
      try {
        new MutationObserver(function () { syncActiveState(); })
          .observe(dashTabs, { attributes: true, subtree: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
