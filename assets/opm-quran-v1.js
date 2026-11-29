/* ==========================================================================
   OPM · ELARABY — Complete Quran & Khatmah Sanctuary Mode (v1.0 / Site v6.5.7)
   114 Surahs (Lazy-Loaded + Cached), Ayah Bookmarking (الوقف), Global & Surah Search,
   30-Juz Khatmah Tracker, Daily Wird Calculator, Optional Audio Recitation, 3 Reading Themes.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__OPM_QURAN_V1__) return;
  window.__OPM_QURAN_V1__ = true;

  var STORE_BM = 'opm:quran:bookmark:v1';
  var STORE_KH = 'opm:quran:khatmah:v1';
  var STORE_PREF = 'opm:quran:prefs:v1';
  var STORE_CACHE = 'opm:quran:s:';

  // Complete 114 Surahs metadata: [number, Arabic name, ayahs, type (1=مكية, 0=مدنية), startJuz]
  var SURAHS = [
    [1,'الفاتحة',7,1,1],[2,'البقرة',286,0,1],[3,'آل عمران',200,0,3],[4,'النساء',176,0,4],[5,'المائدة',120,0,6],
    [6,'الأنعام',165,1,7],[7,'الأعراف',206,1,8],[8,'الأنفال',75,0,9],[9,'التوبة',129,0,10],[10,'يونس',109,1,11],
    [11,'هود',123,1,11],[12,'يوسف',111,1,12],[13,'الرعد',43,0,13],[14,'إبراهيم',52,1,13],[15,'الحجر',99,1,14],
    [16,'النحل',128,1,14],[17,'الإسراء',111,1,15],[18,'الكهف',110,1,15],[19,'مريم',98,1,16],[20,'طه',135,1,16],
    [21,'الأنبياء',112,1,17],[22,'الحج',78,0,17],[23,'المؤمنون',118,1,18],[24,'النور',64,0,18],[25,'الفرقان',77,1,18],
    [26,'الشعراء',227,1,19],[27,'النمل',93,1,19],[28,'القصص',88,1,20],[29,'العنكبوت',69,1,20],[30,'الروم',60,1,21],
    [31,'لقمان',34,1,21],[32,'السجدة',30,1,21],[33,'الأحزاب',73,0,21],[34,'سبأ',54,1,22],[35,'فاطر',45,1,22],
    [36,'يس',83,1,22],[37,'الصافات',182,1,23],[38,'ص',88,1,23],[39,'الزمر',75,1,23],[40,'غافر',85,1,24],
    [41,'فصلت',54,1,24],[42,'الشورى',53,1,25],[43,'الزخرف',89,1,25],[44,'الدخان',59,1,25],[45,'الجاثية',37,1,25],
    [46,'الأحقاف',35,1,26],[47,'محمد',38,0,26],[48,'الفتح',29,0,26],[49,'الحجرات',18,0,26],[50,'ق',45,1,26],
    [51,'الذاريات',60,1,26],[52,'الطور',49,1,27],[53,'النجم',62,1,27],[54,'القمر',55,1,27],[55,'الرحمن',78,0,27],
    [56,'الواقعة',96,1,27],[57,'الحديد',29,0,27],[58,'المجادلة',22,0,28],[59,'الحشر',24,0,28],[60,'الممتحنة',13,0,28],
    [61,'الصف',14,0,28],[62,'الجمعة',11,0,28],[63,'المنافقون',11,0,28],[64,'التغابن',18,0,28],[65,'الطلاق',12,0,28],
    [66,'التحريم',12,0,28],[67,'الملك',30,1,29],[68,'القلم',52,1,29],[69,'الحاقة',52,1,29],[70,'المعارج',44,1,29],
    [71,'نوح',28,1,29],[72,'الجن',28,1,29],[73,'المزمل',20,1,29],[74,'المدثر',56,1,29],[75,'القيامة',40,1,29],
    [76,'الإنسان',31,0,29],[77,'المرسلات',50,1,29],[78,'النبأ',40,1,30],[79,'النازعات',46,1,30],[80,'عبس',42,1,30],
    [81,'التكوير',29,1,30],[82,'الانفطار',19,1,30],[83,'المطففين',36,1,30],[84,'الانشقاق',25,1,30],[85,'البروج',22,1,30],
    [86,'الطارق',17,1,30],[87,'الأعلى',19,1,30],[88,'الغاشية',26,1,30],[89,'الفجر',30,1,30],[90,'البلد',20,1,30],
    [91,'الشمس',15,1,30],[92,'الليل',21,1,30],[93,'الضحى',11,1,30],[94,'الشرح',8,1,30],[95,'التين',8,1,30],
    [96,'العلق',19,1,30],[97,'القدر',5,1,30],[98,'البينة',8,0,30],[99,'الزلزلة',8,0,30],[100,'العاديات',11,1,30],
    [101,'القارعة',11,1,30],[102,'التكاثر',8,1,30],[103,'العصر',3,1,30],[104,'الهمزة',9,1,30],[105,'الفيل',5,1,30],
    [106,'قريش',4,1,30],[107,'الماعون',7,1,30],[108,'الكوثر',3,1,30],[109,'الكافرون',6,1,30],[110,'النصر',3,0,30],
    [111,'المسد',5,1,30],[112,'الإخلاص',4,1,30],[113,'الفلق',5,1,30],[114,'الناس',6,1,30]
  ];

  // Starting surah for each of the 30 Juz
  var JUZ_START = [1,2,2,3,4,4,5,6,7,8,9,11,12,15,17,18,21,23,25,27,29,33,36,39,41,46,51,58,67,78];

  var MUSHAF_SVG =
    '<svg class="opm-qf-ico" viewBox="0 0 36 36" fill="none" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="opmQGold" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#f6d365"/><stop offset="100%" stop-color="#b8860b"/></linearGradient>' +
        '<linearGradient id="opmQGrn" x1="4" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#065f46"/></linearGradient>' +
      '</defs>' +
      '<path d="M9 30L18 24L27 30" stroke="url(#opmQGold)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="q-page-r" d="M18 10C14.2 8.2 9.2 8.2 5.5 9.8V24.5C9.2 22.9 14.2 22.9 18 24.8V10Z" fill="url(#opmQGrn)" stroke="url(#opmQGold)" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path class="q-page-l" d="M18 10C21.8 8.2 26.8 8.2 30.5 9.8V24.5C26.8 22.9 21.8 22.9 18 24.8V10Z" fill="url(#opmQGrn)" stroke="url(#opmQGold)" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path class="q-page-r" d="M8.5 13.5H14.5M8.5 16.8H14.5M8.5 20H13.5" stroke="#fde68a" stroke-width="1.15" stroke-linecap="round" opacity=".85"/>' +
      '<path class="q-page-l" d="M21.5 13.5H27.5M21.5 16.8H27.5M22.5 20H27.5" stroke="#fde68a" stroke-width="1.15" stroke-linecap="round" opacity=".85"/>' +
      '<circle class="q-spark" cx="18" cy="5.5" r="1.8" fill="#fde68a"/>' +
    '</svg>';

  var state = {
    tab: 'read',
    surah: 1,
    ayahs: [],
    loading: false,
    bm: null,
    khatmah: { doneJuz: [], completed: 0, days: 30 },
    prefs: { theme: (document.documentElement.getAttribute('data-theme')==='dark'?'dark':'sepia'), fontSize: 28 },
    audio: null,
    audioSurah: null,
    playing: false,
    fontLoaded: false
  };

  function normAr(s) {
    return String(s || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; });
  }
  function toArNum(n) {
    return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }
  function loadState() {
    try { state.bm = JSON.parse(localStorage.getItem(STORE_BM) || 'null'); } catch (e) { state.bm = null; }
    try {
      var kh = JSON.parse(localStorage.getItem(STORE_KH) || 'null');
      if (kh && Array.isArray(kh.doneJuz)) state.khatmah = kh;
    } catch (e) {}
    try {
      var pr = JSON.parse(localStorage.getItem(STORE_PREF) || 'null');
      if (pr && pr.theme) state.prefs = pr;
    } catch (e) {}
    if (state.bm && state.bm.surah) state.surah = state.bm.surah;
  }
  function saveBM(surah, ayah) {
    state.bm = { surah: surah, ayah: ayah, at: Date.now() };
    try { localStorage.setItem(STORE_BM, JSON.stringify(state.bm)); } catch (e) {}
    updateFabBadge();
  }
  function saveKhatmah() {
    try { localStorage.setItem(STORE_KH, JSON.stringify(state.khatmah)); } catch (e) {}
    updateFabBadge();
  }
  function savePrefs() {
    try { localStorage.setItem(STORE_PREF, JSON.stringify(state.prefs)); } catch (e) {}
  }

  function showToast(msg) {
    var el = document.getElementById('opmQToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }

  function ensureQuranFont() {
    if (state.fontLoaded) return;
    state.fontLoaded = true;
    var lk = document.createElement('link');
    lk.rel = 'stylesheet';
    lk.href = 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap';
    document.head.appendChild(lk);
  }

  async function fetchSurah(num) {
    try {
      var cached = JSON.parse(localStorage.getItem(STORE_CACHE + num) || 'null');
      if (Array.isArray(cached) && cached.length) return cached;
    } catch (e) {}

    // Primary: AlQuran Cloud Uthmani
    try {
      var r = await fetch('https://api.alquran.cloud/v1/surah/' + num + '/quran-uthmani');
      if (r.ok) {
        var j = await r.json();
        if (j && j.data && Array.isArray(j.data.ayahs)) {
          var list = j.data.ayahs.map(function (a) { return { n: a.numberInSurah, t: a.text }; });
          try { localStorage.setItem(STORE_CACHE + num, JSON.stringify(list)); } catch (e) {}
          return list;
        }
      }
    } catch (e) {}

    // Fallback: jsDelivr quran-json
    var r2 = await fetch('https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/chapters/' + num + '.json');
    if (!r2.ok) throw new Error('تعذر تحميل السورة — تأكد من الاتصال بالإنترنت');
    var j2 = await r2.json();
    var list2 = (j2.verses || []).map(function (v) { return { n: v.id, t: v.text }; });
    try { localStorage.setItem(STORE_CACHE + num, JSON.stringify(list2)); } catch (e) {}
    return list2;
  }

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function ensureMiniPlayer() {
    var el = document.getElementById('opmQMiniPlayer');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'opmQMiniPlayer';
    el.hidden = true;
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'مشغل القرآن الكريم المصغر');
    el.innerHTML =
      '<div class="opm-qm-top">' +
        '<div class="opm-qm-eq" aria-hidden="true"><i></i><i></i><i></i></div>' +
        '<div class="opm-qm-info">' +
          '<div class="opm-qm-title" id="opmQmTitle">القرآن الكريم</div>' +
          '<div class="opm-qm-sub" id="opmQmSub">مشاري العفاسي · 00:00</div>' +
        '</div>' +
        '<div class="opm-qm-btns">' +
          '<button type="button" class="opm-qm-btn is-play" id="opmQmToggle" title="تشغيل / إيقاف مؤقت" aria-label="تشغيل أو إيقاف مؤقت">⏸</button>' +
          '<button type="button" class="opm-qm-btn" id="opmQmOpen" title="العودة للمصحف" aria-label="العودة للمصحف">📖</button>' +
          '<button type="button" class="opm-qm-btn is-stop" id="opmQmStop" title="إيقاف وإغلاق التلاوة" aria-label="إيقاف وإغلاق التلاوة">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="opm-qm-prog" id="opmQmProg" title="اضغط للتقديم أو التأخير"><i class="opm-qm-prog-fill" id="opmQmFill"></i></div>';
    document.body.appendChild(el);

    el.querySelector('#opmQmToggle').addEventListener('click', function () {
      if (!state.audio) return;
      if (state.playing) {
        try { state.audio.pause(); } catch (e) {}
        state.playing = false;
      } else {
        state.audio.play().catch(function () {});
        state.playing = true;
      }
      syncAudioUI();
    });
    el.querySelector('#opmQmOpen').addEventListener('click', function () {
      openQuranMode(state.audioSurah || state.surah);
    });
    el.querySelector('#opmQmStop').addEventListener('click', function () {
      stopAudio();
    });
    el.querySelector('#opmQmProg').addEventListener('click', function (ev) {
      if (!state.audio || !isFinite(state.audio.duration) || state.audio.duration <= 0) return;
      var rect = ev.currentTarget.getBoundingClientRect();
      var ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      state.audio.currentTime = ratio * state.audio.duration;
      syncAudioUI();
    });
    return el;
  }

  function syncAudioUI() {
    var ov = document.getElementById('opmQuranOverlay');
    var ovOpen = !!(ov && !ov.hidden);
    var fab = document.getElementById('opmQuranFab');
    if (fab) fab.classList.toggle('is-audio-playing', !!(state.audio && state.playing));

    var playBtn = document.getElementById('opmQPlayBtn');
    if (playBtn) {
      if (state.audio && state.audioSurah === state.surah && state.playing) {
        playBtn.textContent = '⏸ إيقاف مؤقت للتلاوة';
      } else if (state.audio && state.audioSurah === state.surah && !state.playing) {
        playBtn.textContent = '▶ متابعة التلاوة (العفاسي)';
      } else {
        playBtn.textContent = '▶ استماع للسورة (العفاسي)';
      }
    }

    var mp = document.getElementById('opmQMiniPlayer');
    if (!state.audio) {
      if (mp) { mp.hidden = true; mp.classList.remove('is-playing'); }
      return;
    }
    mp = ensureMiniPlayer();
    mp.hidden = ovOpen;
    mp.classList.toggle('is-playing', !!state.playing);
    var meta = SURAHS[(state.audioSurah || 1) - 1] || SURAHS[0];
    var tEl = mp.querySelector('#opmQmTitle');
    var sEl = mp.querySelector('#opmQmSub');
    var bEl = mp.querySelector('#opmQmToggle');
    var fEl = mp.querySelector('#opmQmFill');
    if (tEl) tEl.textContent = 'سورة ' + meta[1];
    var cur = state.audio.currentTime || 0;
    var dur = state.audio.duration || 0;
    if (sEl) sEl.textContent = 'مشاري العفاسي · ' + fmtTime(cur) + (dur ? ' / ' + fmtTime(dur) : '');
    if (bEl) bEl.textContent = state.playing ? '⏸' : '▶';
    if (fEl) fEl.style.width = (dur > 0 ? Math.min(100, (cur / dur) * 100) : 0) + '%';
  }

  function stopAudio() {
    if (state.audio) {
      try { state.audio.pause(); state.audio.currentTime = 0; } catch (e) {}
      state.audio = null;
    }
    state.audioSurah = null;
    state.playing = false;
    syncAudioUI();
  }

  function updateFabBadge() {
    var b = document.getElementById('opmQuranFabBadge');
    if (!b) return;
    var pct = Math.round((state.khatmah.doneJuz.length / 30) * 100);
    if (pct > 0) b.textContent = 'الختمة ' + pct + '%';
    else if (state.bm && state.bm.surah) {
      var sm = SURAHS[state.bm.surah - 1];
      b.textContent = sm ? sm[1] + ' ' + state.bm.ayah : 'المصحف';
    } else b.textContent = '114 سورة';
  }

  function renderSurahList(filter) {
    var box = document.getElementById('opmQSurahList');
    if (!box) return;
    var q = normAr(filter || '');
    var items = SURAHS.filter(function (s) {
      if (!q) return true;
      return normAr(s[1]).indexOf(q) >= 0 || String(s[0]) === q;
    });
    box.innerHTML = items.map(function (s) {
      var on = s[0] === state.surah && state.tab === 'read';
      return '<button type="button" class="q-surah-item' + (on ? ' on' : '') + '" data-q-surah="' + s[0] + '">' +
        '<span class="q-snum">' + s[0] + '</span>' +
        '<span class="q-smeta"><b>سورة ' + s[1] + '</b><small>' + (s[3] ? 'مكية' : 'مدنية') + ' · ' + s[2] + ' آية · جزء ' + s[4] + '</small></span>' +
      '</button>';
    }).join('');
  }

  function renderBookmarkCard() {
    var el = document.getElementById('opmQBmJump');
    if (!el) return;
    if (state.bm && state.bm.surah) {
      var sm = SURAHS[state.bm.surah - 1];
      el.innerHTML = '<div><b>🔖 متابعة من حيث توقفت</b><small>سورة ' + (sm ? sm[1] : state.bm.surah) + ' — آية ' + state.bm.ayah + '</small></div><span>←</span>';
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  async function openSurah(num, scrollToAyah) {
    state.surah = Math.max(1, Math.min(114, num));
    state.tab = 'read';
    syncTabs();
    renderSurahList(document.getElementById('opmQSideSearch')?.value || '');
    var ov = document.getElementById('opmQuranOverlay');
    if (ov) ov.classList.remove('side-open');

    var stage = document.getElementById('opmQStage');
    if (!stage) return;
    var meta = SURAHS[state.surah - 1];
    stage.innerHTML = '<div class="q-pane"><div class="q-surah-banner"><h3>سورة ' + meta[1] + '</h3><p>جارٍ تحميل الآيات الكريمة…</p></div></div>';

    try {
      var ayahs = await fetchSurah(state.surah);
      state.ayahs = ayahs;
      var showBism = state.surah !== 1 && state.surah !== 9;
      var bismStr = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
      var htmlAyahs = ayahs.map(function (a, idx) {
        var txt = a.t;
        if (showBism && idx === 0 && txt.indexOf('بِسْمِ') === 0 && txt.length > 42) {
          txt = txt.replace(/^بِسْمِ\s+[^\s]+\s+[^\s]+\s+[^\s]+\s*/, '');
        }
        var isBm = state.bm && state.bm.surah === state.surah && state.bm.ayah === a.n;
        return '<span class="q-ayah' + (isBm ? ' is-bm' : '') + '" data-q-ayah="' + a.n + '" title="اضغط لحفظ علامة الوقف هنا">' +
          esc(txt) + '<span class="q-ayah-num">﴿' + toArNum(a.n) + '﴾</span></span> ';
      }).join('');

      stage.innerHTML =
        '<div class="q-pane">' +
          '<div class="q-surah-banner">' +
            '<h3>سورة ' + meta[1] + '</h3>' +
            '<p>' + (meta[3] ? 'مكية' : 'مدنية') + ' · ' + meta[2] + ' آية · الجزء ' + meta[4] + ' · اضغط على أي آية لحفظ علامة الوقف</p>' +
            '<div class="q-audio-bar">' +
              '<button type="button" class="q-btn pri" id="opmQPlayBtn">▶ استماع للسورة (العفاسي)</button>' +
              '<button type="button" class="q-btn" id="opmQMarkJuz">✓ تعليم الجزء ' + meta[4] + ' كمكتمل</button>' +
            '</div>' +
          '</div>' +
          (showBism ? '<div class="q-bismillah">' + bismStr + '</div>' : '') +
          '<div class="q-ayahs" style="--q-font-size:' + state.prefs.fontSize + 'px">' + htmlAyahs + '</div>' +
          '<div class="q-nav-foot">' +
            '<button type="button" class="q-btn" id="opmQPrevS"' + (state.surah <= 1 ? ' disabled' : '') + '>→ السورة السابقة</button>' +
            '<button type="button" class="q-btn pri" id="opmQNextS"' + (state.surah >= 114 ? ' disabled' : '') + '>السورة التالية ←</button>' +
          '</div>' +
        '</div>';

      stage.querySelector('#opmQPrevS')?.addEventListener('click', function () { if (state.surah > 1) openSurah(state.surah - 1); });
      stage.querySelector('#opmQNextS')?.addEventListener('click', function () { if (state.surah < 114) openSurah(state.surah + 1); });
      stage.querySelector('#opmQMarkJuz')?.addEventListener('click', function () {
        var j = meta[4];
        if (state.khatmah.doneJuz.indexOf(j) < 0) {
          state.khatmah.doneJuz.push(j);
          saveKhatmah();
          showToast('تم تعليم الجزء ' + j + ' كمكتمل في الختمة ✓');
        } else {
          showToast('الجزء ' + j + ' مسجّل بالفعل كمكتمل');
        }
      });
      syncAudioUI();
      stage.querySelector('#opmQPlayBtn')?.addEventListener('click', function () {
        if (state.audio && state.audioSurah === state.surah) {
          if (state.playing) {
            try { state.audio.pause(); } catch (e) {}
            state.playing = false;
          } else {
            state.audio.play().catch(function () {
              stopAudio();
              showToast('تعذر تشغيل الصوت — تأكد من الاتصال بالإنترنت');
            });
            state.playing = true;
          }
          syncAudioUI();
          return;
        }
        stopAudio();
        var sNum = state.surah;
        state.audio = new Audio('https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/' + sNum + '.mp3');
        state.audioSurah = sNum;
        state.playing = true;
        state.audio.addEventListener('timeupdate', syncAudioUI);
        state.audio.addEventListener('loadedmetadata', syncAudioUI);
        state.audio.addEventListener('pause', function () { if (state.audio) { state.playing = false; syncAudioUI(); } });
        state.audio.addEventListener('play', function () { if (state.audio) { state.playing = true; syncAudioUI(); } });
        state.audio.onended = function () { stopAudio(); };
        syncAudioUI();
        state.audio.play().catch(function () {
          stopAudio();
          showToast('تعذر تشغيل الصوت — تأكد من الاتصال بالإنترنت');
        });
      });

      if (scrollToAyah) {
        var target = stage.querySelector('[data-q-ayah="' + scrollToAyah + '"]');
        if (target) setTimeout(function () { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80);
      } else {
        stage.scrollTop = 0;
      }
    } catch (err) {
      stage.innerHTML = '<div class="q-pane"><div class="q-surah-banner"><h3>سورة ' + meta[1] + '</h3><p>' + esc(err.message) + '</p></div></div>';
    }
  }

  function renderSearchPane() {
    var stage = document.getElementById('opmQStage');
    if (!stage) return;
    stage.innerHTML =
      '<div class="q-pane q-search-panel">' +
        '<div class="q-search-box">' +
          '<input type="search" id="opmQGlobalIn" class="q-search-in" placeholder="ابحث عن أي كلمة أو آية في القرآن الكريم بالكامل (مثلاً: الصبر، الرحمن، آية الكرسي)...">' +
          '<button type="button" id="opmQGlobalGo" class="q-btn pri">بحث</button>' +
        '</div>' +
        '<div id="opmQSearchOut"><div class="q-surah-banner"><p>اكتب كلمة أو جزءاً من آية للبحث الفوري في جميع سور القرآن الكريم (6,236 آية).</p></div></div>' +
      '</div>';

    var inp = stage.querySelector('#opmQGlobalIn');
    var out = stage.querySelector('#opmQSearchOut');
    async function runSearch() {
      var q = (inp.value || '').trim();
      if (q.length < 2) { showToast('اكتب كلمتين أو حرفين على الأقل للبحث'); return; }
      out.innerHTML = '<div class="q-surah-banner"><p>جارٍ البحث في آيات القرآن الكريم…</p></div>';
      try {
        var r = await fetch('https://api.alquran.cloud/v1/search/' + encodeURIComponent(q) + '/all/quran-simple-clean');
        var j = await r.json();
        var matches = (j && j.data && Array.isArray(j.data.matches)) ? j.data.matches.slice(0, 40) : [];
        if (!matches.length) {
          out.innerHTML = '<div class="q-surah-banner"><p>لم يتم العثور على آيات مطابقة لـ «' + esc(q) + '».</p></div>';
          return;
        }
        out.innerHTML = '<p style="font-size:12.5px;color:var(--q-muted);margin:0 4px 8px">تم العثور على ' + j.data.count + ' نتيجة (عرض أول ' + matches.length + '):</p>' +
          matches.map(function (m) {
            return '<button type="button" class="q-res-item" data-q-jump-s="' + m.surah.number + '" data-q-jump-a="' + m.numberInSurah + '">' +
              '<div class="q-res-meta">' + esc(m.surah.name) + ' · آية ' + m.numberInSurah + '</div>' +
              '<div class="q-res-txt">' + esc(m.text) + '</div>' +
            '</button>';
          }).join('');
      } catch (e) {
        out.innerHTML = '<div class="q-surah-banner"><p>تعذر البحث الشامل — تأكد من الاتصال بالإنترنت.</p></div>';
      }
    }
    stage.querySelector('#opmQGlobalGo').onclick = runSearch;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') runSearch(); });
    inp.focus();
  }

  function renderKhatmahPane() {
    var stage = document.getElementById('opmQStage');
    if (!stage) return;
    var done = state.khatmah.doneJuz.length;
    var pct = Math.round((done / 30) * 100);
    var days = Math.max(1, Number(state.khatmah.days) || 30);
    var remPages = Math.max(0, Math.round(((30 - done) / 30) * 604));
    var perDay = Math.max(1, Math.ceil(remPages / days));
    var perPrayer = (perDay / 5).toFixed(1);

    stage.innerHTML =
      '<div class="q-pane">' +
        '<div class="q-khatmah-grid">' +
          '<div class="q-k-card"><small>الأجزاء المكتملة</small><strong>' + done + ' / 30</strong></div>' +
          '<div class="q-k-card"><small>نسبة إنجاز الختمة</small><strong>' + pct + '%</strong></div>' +
          '<div class="q-k-card"><small>ختمات مكتملة</small><strong>' + (state.khatmah.completed || 0) + '</strong></div>' +
        '</div>' +
        '<div class="q-prog-track"><div class="q-prog-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="q-wird-box">' +
          '<b>حاسبة الورد اليومي للختمة</b>' +
          '<div class="q-wird-pills">' +
            [7, 15, 30, 60].map(function (d) {
              return '<button type="button" class="q-btn' + (days === d ? ' pri' : '') + '" data-q-days="' + d + '">ختمة في ' + d + ' يوم</button>';
            }).join('') +
            (done === 30 ? '<button type="button" class="q-btn pri" id="opmQFinishKh">🎉 تسجيل إتمام الختمة وبدء جديدة</button>' : '') +
          '</div>' +
          '<div class="q-wird-result">المتبقي لإتمام الختمة: <b>' + remPages + ' صفحة</b> · وردك اليومي المطلوب: <b>' + perDay + ' صفحة يومياً</b> (بمعدل <b>' + perPrayer + ' صفحة</b> بعد كل صلاة).</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>متابعة الأجزاء الـ 30 (اضغط لتعليم الجزء كمكتمل — اضغط مطولاً أو على «قراءة» لفتحه)</b></div>' +
        '<div class="q-juz-grid">' +
          Array.from({ length: 30 }, function (_, i) {
            var j = i + 1;
            var isDone = state.khatmah.doneJuz.indexOf(j) >= 0;
            var startS = SURAHS[JUZ_START[i] - 1];
            return '<button type="button" class="q-juz-btn' + (isDone ? ' done' : '') + '" data-q-juz="' + j + '">' +
              '<span>الجزء ' + j + (isDone ? ' ✓' : '') + '</span>' +
              '<small>' + (startS ? startS[1] : '') + '</small>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div class="q-dua-box">' +
          '<b>دعاء ختم القرآن الكريم</b>' +
          '<p>اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً، اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نُسِّيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ، وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ.</p>' +
        '</div>' +
      '</div>';

    stage.querySelectorAll('[data-q-days]').forEach(function (b) {
      b.onclick = function () { state.khatmah.days = Number(b.getAttribute('data-q-days')) || 30; saveKhatmah(); renderKhatmahPane(); };
    });
    stage.querySelectorAll('[data-q-juz]').forEach(function (b) {
      b.onclick = function () {
        var j = Number(b.getAttribute('data-q-juz'));
        var ix = state.khatmah.doneJuz.indexOf(j);
        if (ix >= 0) state.khatmah.doneJuz.splice(ix, 1);
        else state.khatmah.doneJuz.push(j);
        saveKhatmah();
        renderKhatmahPane();
      };
    });
    var fin = stage.querySelector('#opmQFinishKh');
    if (fin) {
      fin.onclick = function () {
        state.khatmah.completed = (state.khatmah.completed || 0) + 1;
        state.khatmah.doneJuz = [];
        saveKhatmah();
        showToast('تقبّل الله منك! تم تسجيل الختمة رقم ' + state.khatmah.completed + ' ✓');
        renderKhatmahPane();
      };
    }
  }

  function syncTabs() {
    var ov = document.getElementById('opmQuranOverlay');
    if (!ov) return;
    ov.querySelectorAll('.q-tab').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-q-tab') === state.tab);
    });
  }

  function openQuranMode(targetSurah) {
    ensureQuranFont();
    var ov = document.getElementById('opmQuranOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'opmQuranOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'المصحف الشريف ومتابعة الختمة');
      ov.setAttribute('data-qtheme', state.prefs.theme || 'sepia');
      ov.innerHTML =
        '<header class="q-head">' +
          '<div class="q-brand">' +
            '<button type="button" class="q-btn q-mob-surah-btn" id="opmQMobSide">☰ السور</button>' +
            MUSHAF_SVG +
            '<div><h2>المصحف الشريف</h2><small>القرآن الكريم كاملًا · متابعة الختمة والوقف</small></div>' +
          '</div>' +
          '<div class="q-tabs">' +
            '<button type="button" class="q-tab on" data-q-tab="read">📖 القراءة</button>' +
            '<button type="button" class="q-tab" data-q-tab="khatmah">🌙 الختمة</button>' +
            '<button type="button" class="q-tab" data-q-tab="search">🔍 بحث شامل</button>' +
          '</div>' +
          '<div class="q-tools">' +
            '<button type="button" class="q-btn" id="opmQFontMinus" title="تصغير الخط">A−</button>' +
            '<button type="button" class="q-btn" id="opmQFontPlus" title="تكبير الخط">A+</button>' +
            '<button type="button" class="q-btn" id="opmQThemeBtn" title="تبديل وضع القراءة">◐ ورقي</button>' +
            '<button type="button" class="q-btn close" id="opmQClose" aria-label="إغلاق">✕</button>' +
          '</div>' +
        '</header>' +
        '<div class="q-body">' +
          '<aside class="q-side">' +
            '<div class="q-side-top">' +
              '<button type="button" class="q-bm-jump" id="opmQBmJump" hidden></button>' +
              '<input type="search" class="q-search-in" id="opmQSideSearch" placeholder="ابحث عن سورة (114 سورة)...">' +
            '</div>' +
            '<div class="q-surah-list" id="opmQSurahList"></div>' +
          '</aside>' +
          '<main class="q-stage" id="opmQStage"></main>' +
        '</div>' +
        '<div class="q-toast" id="opmQToast" role="status"></div>';

      document.body.appendChild(ov);

      ov.querySelector('#opmQClose').onclick = function () { ov.hidden = true; syncAudioUI(); };
      ov.querySelector('#opmQMobSide').onclick = function () { ov.classList.toggle('side-open'); };
      ov.querySelector('#opmQSideSearch').oninput = function (e) { renderSurahList(e.target.value); };
      ov.querySelector('#opmQBmJump').onclick = function () {
        if (state.bm && state.bm.surah) openSurah(state.bm.surah, state.bm.ayah);
      };
      ov.querySelector('#opmQFontPlus').onclick = function () {
        state.prefs.fontSize = Math.min(42, (state.prefs.fontSize || 26) + 2);
        savePrefs();
        var a = ov.querySelector('.q-ayahs'); if (a) a.style.setProperty('--q-font-size', state.prefs.fontSize + 'px');
      };
      ov.querySelector('#opmQFontMinus').onclick = function () {
        state.prefs.fontSize = Math.max(18, (state.prefs.fontSize || 26) - 2);
        savePrefs();
        var a = ov.querySelector('.q-ayahs'); if (a) a.style.setProperty('--q-font-size', state.prefs.fontSize + 'px');
      };
      var themeBtn = ov.querySelector('#opmQThemeBtn');
      var themes = [['sepia', '◐ ورقي'], ['dark', '☾ ليلي'], ['light', '☀ نهاري']];
      function syncThemeBtn() {
        var cur = themes.find(function (x) { return x[0] === state.prefs.theme; }) || themes[0];
        ov.setAttribute('data-qtheme', cur[0]);
        themeBtn.textContent = cur[1];
      }
      syncThemeBtn();
      themeBtn.onclick = function () {
        var ix = themes.findIndex(function (x) { return x[0] === state.prefs.theme; });
        state.prefs.theme = themes[(ix + 1) % themes.length][0];
        savePrefs();
        syncThemeBtn();
      };

      ov.querySelectorAll('.q-tab').forEach(function (b) {
        b.onclick = function () {
          state.tab = b.getAttribute('data-q-tab');
          syncTabs();
          if (state.tab === 'read') openSurah(state.surah);
          else if (state.tab === 'khatmah') renderKhatmahPane();
          else if (state.tab === 'search') renderSearchPane();
        };
      });

      ov.querySelector('#opmQSurahList').addEventListener('click', function (e) {
        var b = e.target.closest('[data-q-surah]');
        if (b) openSurah(Number(b.getAttribute('data-q-surah')));
      });

      ov.querySelector('#opmQStage').addEventListener('click', function (e) {
        var ay = e.target.closest('[data-q-ayah]');
        if (ay) {
          var n = Number(ay.getAttribute('data-q-ayah'));
          saveBM(state.surah, n);
          ov.querySelectorAll('.q-ayah.is-bm').forEach(function (x) { x.classList.remove('is-bm'); });
          ay.classList.add('is-bm');
          renderBookmarkCard();
          var sm = SURAHS[state.surah - 1];
          showToast('تم حفظ علامة الوقف: سورة ' + (sm ? sm[1] : state.surah) + ' — آية ' + n + ' 🔖');
          return;
        }
        var jmp = e.target.closest('[data-q-jump-s]');
        if (jmp) {
          openSurah(Number(jmp.getAttribute('data-q-jump-s')), Number(jmp.getAttribute('data-q-jump-a')));
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && ov && !ov.hidden) { ov.hidden = true; syncAudioUI(); }
      });
    }

    ov.hidden = false;
    syncAudioUI();
    renderBookmarkCard();
    renderSurahList('');
    var initSurah = (typeof targetSurah === 'number' && targetSurah >= 1 && targetSurah <= 114)
      ? targetSurah
      : (state.audioSurah || (state.bm ? state.bm.surah : state.surah));
    openSurah(initSurah, (!targetSurah && !state.audioSurah && state.bm) ? state.bm.ayah : null);
  }

  function mountFab() {
    if (document.getElementById('opmQuranFab')) return true;
    var anchor = document.getElementById('opmAdhkarFab') || document.getElementById('opmSalawat');
    if (!anchor) return false;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'opmQuranFab';
    btn.title = 'المصحف الشريف والختمة';
    btn.setAttribute('aria-label', 'فتح وضع المصحف الشريف والختمة');
    btn.innerHTML = MUSHAF_SVG + '<span>المصحف</span><span class="opm-qf-badge" id="opmQuranFabBadge">114 سورة</span>';
    btn.addEventListener('click', openQuranMode);
    anchor.before(btn);
    updateFabBadge();
    return true;
  }

  window.OPM_QURAN = { open: openQuranMode, isPlaying: function () { return !!(state.audio && state.playing && !state.audio.paused); }, isOpen: function () { var ov = document.getElementById("opmQuranOverlay"); return !!(ov && !ov.hidden); }, stop: stopAudio };

  function init() {
    loadState();
    if (!mountFab()) {
      var mo = new MutationObserver(function () { if (mountFab()) mo.disconnect(); });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
