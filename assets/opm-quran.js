!function () {
  "use strict";

  const reciters = Object.freeze({
    alafasy: { name: "مشاري راشد العفاسي", url: "https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/" },
    basit: { name: "عبد الباسط عبد الصمد", url: "https://server7.mp3quran.net/basit/" },
    minshawi: { name: "محمد صديق المنشاوي", url: "https://server10.mp3quran.net/minsh/" },
    husary: { name: "محمود خليل الحصري", url: "https://server13.mp3quran.net/husr/" },
    maher: { name: "ماهر المعيقلي", url: "https://server12.mp3quran.net/maher/" },
    sudais: { name: "عبد الرحمن السديس", url: "https://server11.mp3quran.net/sds/" },
    yasser: { name: "ياسر الدوسري", url: "https://server11.mp3quran.net/yasser/" }
  });
  let readController = null;
  let loadedSurah = null;
  let returnFocus = null;

  function closeQuran() {
    const overlay = document.getElementById("opmQuranOverlay");
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    v(true);
    if (returnFocus?.isConnected && returnFocus.getClientRects().length) returnFocus.focus();
    else document.getElementById("opmQuranFab")?.focus();
    returnFocus = null;
  }
  const reader = () => reciters[s.prefs.reciter] || reciters.alafasy;

  function reciterControls() {
    const options = Object.entries(reciters).map(([key, reciter]) =>
      '<option value="' + key + '"' + (s.prefs.reciter === key ? ' selected' : '') + '>' + reciter.name + '</option>'
    ).join("");
    return '<label class="q-reciter" for="opmQReciter">القارئ <select id="opmQReciter">' + options +
      '</select></label><div id="opmQAudioStatus" class="q-audio-status" role="status"></div>';
  }

  function setAudioStatus(message) {
    s.audioStatus = message;
    const status = document.getElementById("opmQAudioStatus");
    if (status && status.textContent !== message) status.textContent = message;
  }

  function changeReader(event) {
    const key = event.target.value;
    if (!Object.hasOwn(reciters, key) || key === s.prefs.reciter) return;
    const playing = s.playing || s.audioStarting;
    s.prefs.reciter = key;
    p();
    if (playing) y(s.surah);
    else q();
  }

  function audioFailed(audio) {
    if (audio !== s.audio) return;
    q();
    const message = "تعذّر تشغيل التلاوة. جرّب مرة أخرى أو اختر قارئًا آخر.";
    setAudioStatus(message);
    h(message);
  }

  function playAudio(audio) {
    s.audioStarting = true;
    setAudioStatus("جارٍ تحميل تلاوة " + reader().name + "…");
    audio.play().catch(() => audioFailed(audio));
    v(true);
  }

  function toggleAudio() {
    const audio = s.audio;
    if (!audio) return;
    if (s.audioStarting) return q();
    if (audio.paused) playAudio(audio);
    else audio.pause();
  }

  if (window.__OPM_QURAN_V1__) return;
  {
    window.__OPM_QURAN_V1__ = !0;
    var t = "opm:quran:bookmark:v1",
      e = "opm:quran:khatmah:v1",
      a = "opm:quran:prefs:v1",
      n = "opm:quran:s:",
      o = [[1, "الفاتحة", 7, 1, 1], [2, "البقرة", 286, 0, 1], [3, "آل عمران", 200, 0, 3], [4, "النساء", 176, 0, 4], [5, "المائدة", 120, 0, 6], [6, "الأنعام", 165, 1, 7], [7, "الأعراف", 206, 1, 8], [8, "الأنفال", 75, 0, 9], [9, "التوبة", 129, 0, 10], [10, "يونس", 109, 1, 11], [11, "هود", 123, 1, 11], [12, "يوسف", 111, 1, 12], [13, "الرعد", 43, 0, 13], [14, "إبراهيم", 52, 1, 13], [15, "الحجر", 99, 1, 14], [16, "النحل", 128, 1, 14], [17, "الإسراء", 111, 1, 15], [18, "الكهف", 110, 1, 15], [19, "مريم", 98, 1, 16], [20, "طه", 135, 1, 16], [21, "الأنبياء", 112, 1, 17], [22, "الحج", 78, 0, 17], [23, "المؤمنون", 118, 1, 18], [24, "النور", 64, 0, 18], [25, "الفرقان", 77, 1, 18], [26, "الشعراء", 227, 1, 19], [27, "النمل", 93, 1, 19], [28, "القصص", 88, 1, 20], [29, "العنكبوت", 69, 1, 20], [30, "الروم", 60, 1, 21], [31, "لقمان", 34, 1, 21], [32, "السجدة", 30, 1, 21], [33, "الأحزاب", 73, 0, 21], [34, "سبأ", 54, 1, 22], [35, "فاطر", 45, 1, 22], [36, "يس", 83, 1, 22], [37, "الصافات", 182, 1, 23], [38, "ص", 88, 1, 23], [39, "الزمر", 75, 1, 23], [40, "غافر", 85, 1, 24], [41, "فصلت", 54, 1, 24], [42, "الشورى", 53, 1, 25], [43, "الزخرف", 89, 1, 25], [44, "الدخان", 59, 1, 25], [45, "الجاثية", 37, 1, 25], [46, "الأحقاف", 35, 1, 26], [47, "محمد", 38, 0, 26], [48, "الفتح", 29, 0, 26], [49, "الحجرات", 18, 0, 26], [50, "ق", 45, 1, 26], [51, "الذاريات", 60, 1, 26], [52, "الطور", 49, 1, 27], [53, "النجم", 62, 1, 27], [54, "القمر", 55, 1, 27], [55, "الرحمن", 78, 0, 27], [56, "الواقعة", 96, 1, 27], [57, "الحديد", 29, 0, 27], [58, "المجادلة", 22, 0, 28], [59, "الحشر", 24, 0, 28], [60, "الممتحنة", 13, 0, 28], [61, "الصف", 14, 0, 28], [62, "الجمعة", 11, 0, 28], [63, "المنافقون", 11, 0, 28], [64, "التغابن", 18, 0, 28], [65, "الطلاق", 12, 0, 28], [66, "التحريم", 12, 0, 28], [67, "الملك", 30, 1, 29], [68, "القلم", 52, 1, 29], [69, "الحاقة", 52, 1, 29], [70, "المعارج", 44, 1, 29], [71, "نوح", 28, 1, 29], [72, "الجن", 28, 1, 29], [73, "المزمل", 20, 1, 29], [74, "المدثر", 56, 1, 29], [75, "القيامة", 40, 1, 29], [76, "الإنسان", 31, 0, 29], [77, "المرسلات", 50, 1, 29], [78, "النبأ", 40, 1, 30], [79, "النازعات", 46, 1, 30], [80, "عبس", 42, 1, 30], [81, "التكوير", 29, 1, 30], [82, "الانفطار", 19, 1, 30], [83, "المطففين", 36, 1, 30], [84, "الانشقاق", 25, 1, 30], [85, "البروج", 22, 1, 30], [86, "الطارق", 17, 1, 30], [87, "الأعلى", 19, 1, 30], [88, "الغاشية", 26, 1, 30], [89, "الفجر", 30, 1, 30], [90, "البلد", 20, 1, 30], [91, "الشمس", 15, 1, 30], [92, "الليل", 21, 1, 30], [93, "الضحى", 11, 1, 30], [94, "الشرح", 8, 1, 30], [95, "التين", 8, 1, 30], [96, "العلق", 19, 1, 30], [97, "القدر", 5, 1, 30], [98, "البينة", 8, 0, 30], [99, "الزلزلة", 8, 0, 30], [100, "العاديات", 11, 1, 30], [101, "القارعة", 11, 1, 30], [102, "التكاثر", 8, 1, 30], [103, "العصر", 3, 1, 30], [104, "الهمزة", 9, 1, 30], [105, "الفيل", 5, 1, 30], [106, "قريش", 4, 1, 30], [107, "الماعون", 7, 1, 30], [108, "الكوثر", 3, 1, 30], [109, "الكافرون", 6, 1, 30], [110, "النصر", 3, 0, 30], [111, "المسد", 5, 1, 30], [112, "الإخلاص", 4, 1, 30], [113, "الفلق", 5, 1, 30], [114, "الناس", 6, 1, 30]],
      i = [1, 2, 2, 3, 4, 4, 5, 6, 7, 8, 9, 11, 12, 15, 17, 18, 21, 23, 25, 27, 29, 33, 36, 39, 41, 46, 51, 58, 67, 78],
      r = '<svg class="opm-qf-ico" viewBox="0 0 36 36" fill="none" aria-hidden="true"><defs><linearGradient id="opmQGold" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#f6d365"/><stop offset="100%" stop-color="#b8860b"/></linearGradient><linearGradient id="opmQGrn" x1="4" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs><path d="M9 30L18 24L27 30" stroke="url(#opmQGold)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path class="q-page-r" d="M18 10C14.2 8.2 9.2 8.2 5.5 9.8V24.5C9.2 22.9 14.2 22.9 18 24.8V10Z" fill="url(#opmQGrn)" stroke="url(#opmQGold)" stroke-width="1.5" stroke-linejoin="round"/><path class="q-page-l" d="M18 10C21.8 8.2 26.8 8.2 30.5 9.8V24.5C26.8 22.9 21.8 22.9 18 24.8V10Z" fill="url(#opmQGrn)" stroke="url(#opmQGold)" stroke-width="1.5" stroke-linejoin="round"/><path class="q-page-r" d="M8.5 13.5H14.5M8.5 16.8H14.5M8.5 20H13.5" stroke="#fde68a" stroke-width="1.15" stroke-linecap="round" opacity=".85"/><path class="q-page-l" d="M21.5 13.5H27.5M21.5 16.8H27.5M22.5 20H27.5" stroke="#fde68a" stroke-width="1.15" stroke-linecap="round" opacity=".85"/><circle class="q-spark" cx="18" cy="5.5" r="1.8" fill="#fde68a"/></svg>',
      s = {
        tab: "read",
        surah: 1,
        ayahs: [],
        loading: !1,
        bm: null,
        khatmah: {
          doneJuz: [],
          completed: 0,
          days: 30
        },
        prefs: {
          theme: "dark" === document.documentElement.getAttribute("data-theme") ? "dark" : "sepia",
          fontSize: 28,
          autoNext: !0,
          reciter: "alafasy"
        },
        audio: null,
        audioSurah: null,
        playing: !1,
        audioStarting: false,
        audioStatus: "",
        fontLoaded: !1
      },
      u = null,
      l = -1;
    window.OPM_QURAN = {
      open: M,
      isPlaying: function () {
        return !(!s.audio || !s.playing || s.audio.paused);
      },
      isOpen: function () {
        var t = document.getElementById("opmQuranOverlay");
        return !(!t || t.hidden);
      },
      stop: q
    }, "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", A, {
      once: !0
    }) : A();
  }
  function d(t) {
    return String(t || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim();
  }
  function c(t) {
    return String(null == t ? "" : t).replace(/[&<>"']/g, function (t) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[t];
    });
  }
  function m() {
    try {
      localStorage.setItem(e, JSON.stringify(s.khatmah));
    } catch (t) {}
    g();
  }
  function p() {
    try {
      localStorage.setItem(a, JSON.stringify(s.prefs));
    } catch (t) {}
  }
  function h(t) {
    var e = document.getElementById("opmQToast");
    e && (e.textContent = t, e.classList.add("show"), clearTimeout(h._t), h._t = setTimeout(function () {
      e.classList.remove("show");
    }, 2800));
  }
  function b(t) {
    if (!isFinite(t) || t < 0) return "00:00";
    var e = Math.floor(t / 60),
      a = Math.floor(t % 60);
    return (e < 10 ? "0" : "") + e + ":" + (a < 10 ? "0" : "") + a;
  }
  function f() {
    s.prefs.autoNext = !s.prefs.autoNext;
    try {
      localStorage.setItem(a, JSON.stringify(s.prefs));
    } catch (t) {}
    v(!0), h(s.prefs.autoNext ? "تم تفعيل التشغيل التلقائي للسورة التالية" : "تم إيقاف التشغيل التلقائي");
  }
  function v(t) {
    var e = document.getElementById("opmQuranOverlay"),
      a = !(!e || e.hidden);
    if (document.body.classList.toggle("opm-quran-open", a), !t && s.audio) {
      var n = Math.floor(s.audio.currentTime || 0);
      if (n === l) return;
      l = n;
    }
    var i = document.getElementById("opmQuranFab");
    i && i.classList.toggle("is-audio-playing", !(!s.audio || !s.playing));
    const play = document.getElementById("opmQPlayBtn");
    if (play) {
      const current = s.audio && s.audioSurah === s.surah;
      play.textContent = current && s.audioStarting ? "إلغاء التحميل"
        : current && s.playing ? "⏸ إيقاف مؤقت للتلاوة"
        : (current ? "▶ متابعة " : "▶ استماع بصوت ") + reader().name;
    }
    setAudioStatus(s.audioStatus);
    var d = document.getElementById("opmQAutoNextBtn");
    if (d) {
      var c = !1 !== s.prefs.autoNext;
      d.classList.toggle("pri", c), d.setAttribute("aria-pressed", String(c)), d.textContent = c ? "🔁 تلقائي: مفعل" : "🔁 تلقائي: متوقف";
    }
    if (s.audio) {
      var m = function () {
        if (u && u.root && u.root.isConnected) return u;
        var t = document.getElementById("opmQMiniPlayer");
        return t || ((t = document.createElement("div")).id = "opmQMiniPlayer", t.hidden = !0, t.setAttribute("role", "region"), t.setAttribute("aria-label", "مشغل القرآن الكريم المصغر"), t.innerHTML = '<div class="opm-qm-top"><div class="opm-qm-eq" aria-hidden="true"><i></i><i></i><i></i></div><div class="opm-qm-info"><div class="opm-qm-title" id="opmQmTitle">القرآن الكريم</div><div class="opm-qm-sub" id="opmQmSub">00:00</div></div><div class="opm-qm-btns"><button type="button" class="opm-qm-btn is-play" id="opmQmToggle" title="تشغيل / إيقاف مؤقت" aria-label="تشغيل أو إيقاف مؤقت">⏸</button><button type="button" class="opm-qm-btn is-auto" id="opmQmAuto" title="التشغيل التلقائي للسورة التالية" aria-label="التشغيل التلقائي للسورة التالية">🔁</button><button type="button" class="opm-qm-btn" id="opmQmOpen" title="العودة للمصحف" aria-label="العودة للمصحف">📖</button><button type="button" class="opm-qm-btn is-stop" id="opmQmStop" title="إيقاف وإغلاق التلاوة" aria-label="إيقاف وإغلاق التلاوة">×</button></div></div><div class="opm-qm-prog" id="opmQmProg" title="اضغط للتقديم أو التأخير"><i class="opm-qm-prog-fill" id="opmQmFill"></i></div>', document.body.appendChild(t), t.querySelector("#opmQmToggle").addEventListener("click", toggleAudio), t.querySelector("#opmQmAuto").addEventListener("click", f), t.querySelector("#opmQmOpen").addEventListener("click", function () {
          M(s.audioSurah || s.surah);
        }), t.querySelector("#opmQmStop").addEventListener("click", function () {
          q();
        }), t.querySelector("#opmQmProg").addEventListener("click", function (t) {
          if (s.audio && isFinite(s.audio.duration) && !(s.audio.duration <= 0)) {
            var e = t.currentTarget.getBoundingClientRect(),
              a = Math.max(0, Math.min(1, (e.right - t.clientX) / e.width));
            s.audio.currentTime = a * s.audio.duration, v(!0);
          }
        })), u = {
          root: t,
          title: t.querySelector("#opmQmTitle"),
          sub: t.querySelector("#opmQmSub"),
          toggle: t.querySelector("#opmQmToggle"),
          auto: t.querySelector("#opmQmAuto"),
          fill: t.querySelector("#opmQmFill")
        };
      }();
      m.root.hidden = a, m.root.classList.toggle("is-playing", !!s.playing);
      var p = o[(s.audioSurah || 1) - 1] || o[0];
      m.title && (m.title.textContent = "سورة " + p[1]);
      var h = s.audio.currentTime || 0,
        y = s.audio.duration || 0;
      if (m.sub && (m.sub.textContent = reader().name + " · " + b(h) + (y ? " / " + b(y) : "")), m.toggle && (m.toggle.textContent = s.audioStarting ? "×" : s.playing ? "⏸" : "▶"), m.auto) {
        var g = !1 !== s.prefs.autoNext;
        m.auto.classList.toggle("is-on", g), m.auto.title = g ? "التشغيل التلقائي للسورة التالية: مفعل" : "التشغيل التلقائي للسورة التالية: متوقف";
      }
      if (m.fill) {
        var S = y > 0 ? Math.max(0, Math.min(1, h / y)) : 0;
        m.fill.style.transform = "scaleX(" + S.toFixed(4) + ")";
      }
    } else u && u.root && (u.root.hidden = !0, u.root.classList.remove("is-playing"));
  }
  function y(surah) {
    q();
    const number = Math.max(1, Math.min(114, Number(surah) || 1));
    const chapter = s.prefs.reciter === "alafasy" ? String(number) : String(number).padStart(3, "0");
    const audio = new Audio();
    audio.preload = "metadata";
    s.audio = audio;
    s.audioSurah = number;
    audio.addEventListener("timeupdate", () => { if (s.audio === audio) v(false); });
    audio.addEventListener("loadedmetadata", () => { if (s.audio === audio) v(true); });
    audio.addEventListener("pause", () => {
      if (s.audio !== audio) return;
      s.playing = false;
      v(true);
    });
    audio.addEventListener("playing", () => {
      if (s.audio !== audio) return;
      s.audioStarting = false;
      s.playing = true;
      setAudioStatus("");
      v(true);
    });
    audio.addEventListener("error", () => audioFailed(audio));
    audio.addEventListener("ended", () => {
      if (s.audio !== audio) return;
      if (s.prefs.autoNext === false || number === 114) return q();
      const next = number + 1;
      const overlay = document.getElementById("opmQuranOverlay");
      if (overlay && !overlay.hidden && s.surah === number && s.tab === "read") k(next);
      y(next);
      h("تشغيل تلقائي: سورة " + o[next - 1][1]);
    });
    audio.src = reader().url + chapter + ".mp3";
    playAudio(audio);
  }

  function q() {
    const audio = s.audio;
    s.audio = null;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    s.audioSurah = null;
    s.playing = false;
    s.audioStarting = false;
    l = -1;
    setAudioStatus("");
    v(true);
  }
  function g() {
    var t = document.getElementById("opmQuranFabBadge");
    if (t) {
      var e = Math.round(s.khatmah.doneJuz.length / 30 * 100);
      if (e > 0) t.textContent = "الختمة " + e + "%";else if (s.bm && s.bm.surah) {
        var a = o[s.bm.surah - 1];
        t.textContent = a ? a[1] + " " + s.bm.ayah : "المصحف";
      } else t.textContent = "114 سورة";
    }
  }
  function S(t) {
    var e = document.getElementById("opmQSurahList");
    if (e) {
      var a = d(t || ""),
        n = o.filter(function (t) {
          return !a || d(t[1]).indexOf(a) >= 0 || String(t[0]) === a;
        });
      e.innerHTML = n.map(function (t) {
        return '<button type="button" class="q-surah-item' + (t[0] === s.surah && "read" === s.tab ? " on" : "") + '" data-q-surah="' + t[0] + '"><span class="q-snum">' + t[0] + '</span><span class="q-smeta"><b>سورة ' + t[1] + "</b><small>" + (t[3] ? "مكية" : "مدنية") + " · " + t[2] + " آية · جزء " + t[4] + "</small></span></button>";
      }).join("");
    }
  }
  function Q() {
    var t = document.getElementById("opmQBmJump");
    if (t) if (s.bm && s.bm.surah) {
      var e = o[s.bm.surah - 1];
      t.innerHTML = "<div><b>🔖 متابعة من حيث توقفت</b><small>سورة " + (e ? e[1] : s.bm.surah) + " — آية " + s.bm.ayah + "</small></div><span>←</span>", t.hidden = !1;
    } else t.hidden = !0;
  }
  function requestSignal(controller) {
    return typeof AbortSignal.any === "function" && typeof AbortSignal.timeout === "function"
      ? AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]) : controller.signal;
  }

  async function k(t, e) {
    s.surah = Math.max(1, Math.min(114, Number(t) || 1)), s.tab = "read", L(), S(document.getElementById("opmQSideSearch")?.value || "");
    var a = document.getElementById("opmQuranOverlay");
    a && a.classList.remove("side-open");
    var i = document.getElementById("opmQStage");
    if (i) {
      const surah = s.surah;
      if (!e && loadedSurah === surah && i.querySelector("#opmQReciter")) return;
      readController?.abort();
      const controller = new AbortController();
      readController = controller;
      loadedSurah = null;
      const r = o[surah - 1];
      i.innerHTML = '<div class="q-pane"><div class="q-surah-banner"><h3>سورة ' + r[1] + "</h3><p>جارٍ تحميل الآيات الكريمة…</p></div></div>";
      try {
        var u = await async function (t) {
          try {
            var e = JSON.parse(localStorage.getItem(n + t) || "null");
            if (Array.isArray(e) && e.length && e.every((verse, index) => verse.n === index + 1 && typeof verse.t === "string")) return e;
          } catch (t) {}
          try {
            var a = await fetch("https://api.alquran.cloud/v1/surah/" + t + "/quran-uthmani", { signal: requestSignal(controller) });
            if (a.ok) {
              var o = await a.json();
              if (o && o.data && Array.isArray(o.data.ayahs)) {
                var i = o.data.ayahs.map(function (t) {
                  return {
                    n: t.numberInSurah,
                    t: t.text
                  };
                });
                try {
                  localStorage.setItem(n + t, JSON.stringify(i));
                } catch (t) {}
                return i;
              }
            }
          } catch (error) {
            if (controller.signal.aborted) throw error;
          }
          var r = await fetch("https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/chapters/" + t + ".json", { signal: requestSignal(controller) });
          if (!r.ok) throw new Error("تعذر تحميل السورة — تأكد من الاتصال بالإنترنت");
          var s = ((await r.json()).verses || []).map(function (t, index) {
            return {
              n: index + 1,
              t: t.text
            };
          });
          if (!s.length) throw new Error("تعذر قراءة نص السورة");
          try {
            localStorage.setItem(n + t, JSON.stringify(s));
          } catch (t) {}
          return s;
        }(surah);
        if (controller.signal.aborted || s.surah !== surah || s.tab !== "read") return;
        loadedSurah = surah;
        s.ayahs = u;
        var l = 1 !== s.surah && 9 !== s.surah,
          d = u.map(function (t, e) {
            var a,
              n = t.t;
            return l && 0 === e && 0 === n.indexOf("بِسْمِ") && n.length > 42 && (n = n.replace(/^بِسْمِ\s+[^\s]+\s+[^\s]+\s+[^\s]+\s*/, "")), '<span class="q-ayah' + (s.bm && s.bm.surah === s.surah && s.bm.ayah === t.n ? " is-bm" : "") + '" data-q-ayah="' + t.n + '" role="button" tabindex="0" aria-pressed="' + (s.bm?.surah === s.surah && s.bm.ayah === t.n) + '" title="حفظ علامة الوقف هنا">' + c(n) + '<span class="q-ayah-num">﴿' + (a = t.n, String(a).replace(/\d/g, function (t) {
              return "٠١٢٣٤٥٦٧٨٩"[t];
            }) + "﴾</span></span> ");
          }).join("");
        if (i.innerHTML = '<div class="q-pane"><div class="q-surah-banner"><h3>سورة ' + r[1] + "</h3><p>" + (r[3] ? "مكية" : "مدنية") + " · " + r[2] + " آية · الجزء " + r[4] + ' · اضغط على أي آية لحفظ علامة الوقف</p><div class="q-audio-bar"><button type="button" class="q-btn pri" id="opmQPlayBtn">▶ استماع للسورة</button><button type="button" class="q-btn" id="opmQAutoNextBtn" aria-pressed="true" title="تشغيل السورة التالية تلقائياً عند الانتهاء">🔁 تلقائي: مفعل</button><button type="button" class="q-btn" id="opmQMarkJuz">✓ تعليم الجزء ' + r[4] + " كمكتمل</button>" + reciterControls() + "</div></div>" + (l ? '<div class="q-bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : "") + '<div class="q-ayahs" style="--q-font-size:' + s.prefs.fontSize + 'px">' + d + '</div><div class="q-nav-foot"><button type="button" class="q-btn" id="opmQPrevS"' + (s.surah <= 1 ? " disabled" : "") + '>→ السورة السابقة</button><button type="button" class="q-btn pri" id="opmQNextS"' + (s.surah >= 114 ? " disabled" : "") + ">السورة التالية ←</button></div></div>", i.querySelector("#opmQPrevS")?.addEventListener("click", function () {
          s.surah > 1 && k(s.surah - 1);
        }), i.querySelector("#opmQNextS")?.addEventListener("click", function () {
          s.surah < 114 && k(s.surah + 1);
        }), i.querySelector("#opmQMarkJuz")?.addEventListener("click", function () {
          var t = r[4];
          s.khatmah.doneJuz.indexOf(t) < 0 ? (s.khatmah.doneJuz.push(t), m(), h("تم تعليم الجزء " + t + " كمكتمل في الختمة ✓")) : h("الجزء " + t + " مسجّل بالفعل كمكتمل");
        }), v(!0), i.querySelector("#opmQAutoNextBtn")?.addEventListener("click", f), i.querySelector("#opmQReciter")?.addEventListener("change", changeReader), i.querySelector("#opmQPlayBtn")?.addEventListener("click", function () {
          if (s.audio && s.audioSurah === s.surah) toggleAudio();
          else y(s.surah);
        }), e) {
          var p = i.querySelector('[data-q-ayah="' + e + '"]');
          p && setTimeout(function () {
            p.scrollIntoView({
              behavior: "smooth",
              block: "center"
            });
          }, 80);
        } else i.scrollTop = 0;
      } catch (t) {
        if (controller.signal.aborted || s.surah !== surah || s.tab !== "read") return;
        i.innerHTML = '<div class="q-pane"><div class="q-surah-banner"><h3>سورة ' + r[1] + "</h3><p>تعذر تحميل السورة. تأكّد من الاتصال ثم اضغط إعادة المحاولة.</p><button id=\"opmQRetry\" type=\"button\" class=\"q-btn\">إعادة المحاولة</button></div></div>";
        i.querySelector("#opmQRetry")?.addEventListener("click", () => k(surah, e));
      }
    }
  }
  function x() {
    var t = document.getElementById("opmQStage");
    if (t) {
      var e = s.khatmah.doneJuz.length,
        a = Math.round(e / 30 * 100),
        n = Math.max(1, Number(s.khatmah.days) || 30),
        r = Math.max(0, Math.round((30 - e) / 30 * 604)),
        u = Math.max(1, Math.ceil(r / n)),
        l = (u / 5).toFixed(1);
      t.innerHTML = '<div class="q-pane"><div class="q-khatmah-grid"><div class="q-k-card"><small>الأجزاء المكتملة</small><strong>' + e + ' / 30</strong></div><div class="q-k-card"><small>نسبة إنجاز الختمة</small><strong>' + a + '%</strong></div><div class="q-k-card"><small>ختمات مكتملة</small><strong>' + (s.khatmah.completed || 0) + '</strong></div></div><div class="q-prog-track"><div class="q-prog-fill" style="width:' + a + '%"></div></div><div class="q-wird-box"><b>حاسبة الورد اليومي للختمة</b><div class="q-wird-pills">' + [7, 15, 30, 60].map(function (t) {
        return '<button type="button" class="q-btn' + (n === t ? " pri" : "") + '" data-q-days="' + t + '">ختمة في ' + t + " يوم</button>";
      }).join("") + (30 === e ? '<button type="button" class="q-btn pri" id="opmQFinishKh">🎉 تسجيل إتمام الختمة وبدء جديدة</button>' : "") + '</div><div class="q-wird-result">المتبقي لإتمام الختمة: <b>' + r + " صفحة</b> · وردك اليومي المطلوب: <b>" + u + " صفحة يومياً</b> (بمعدل <b>" + l + ' صفحة</b> بعد كل صلاة).</div></div><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>متابعة الأجزاء الـ 30 (اضغط لتعليم الجزء كمكتمل — اضغط مطولاً أو على «قراءة» لفتحه)</b></div><div class="q-juz-grid">' + Array.from({
        length: 30
      }, function (t, e) {
        var a = e + 1,
          n = s.khatmah.doneJuz.indexOf(a) >= 0,
          r = o[i[e] - 1];
        return '<button type="button" class="q-juz-btn' + (n ? " done" : "") + '" data-q-juz="' + a + '"><span>الجزء ' + a + (n ? " ✓" : "") + "</span><small>" + (r ? r[1] : "") + "</small></button>";
      }).join("") + '</div><div class="q-dua-box"><b>دعاء ختم القرآن الكريم</b><p>اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً، اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نُسِّيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ، وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ.</p></div></div>', t.querySelectorAll("[data-q-days]").forEach(function (t) {
        t.onclick = function () {
          s.khatmah.days = Number(t.getAttribute("data-q-days")) || 30, m(), x();
        };
      }), t.querySelectorAll("[data-q-juz]").forEach(function (t) {
        t.onclick = function () {
          var e = Number(t.getAttribute("data-q-juz")),
            a = s.khatmah.doneJuz.indexOf(e);
          a >= 0 ? s.khatmah.doneJuz.splice(a, 1) : s.khatmah.doneJuz.push(e), m(), x();
        };
      });
      var d = t.querySelector("#opmQFinishKh");
      d && (d.onclick = function () {
        s.khatmah.completed = (s.khatmah.completed || 0) + 1, s.khatmah.doneJuz = [], m(), h("تقبّل الله منك! تم تسجيل الختمة رقم " + s.khatmah.completed + " ✓"), x();
      });
    }
  }
  function L() {
    var t = document.getElementById("opmQuranOverlay");
    t && t.querySelectorAll(".q-tab").forEach(function (t) {
      t.classList.toggle("on", t.getAttribute("data-q-tab") === s.tab);
    });
  }
  function M(e) {
    !function () {
      if (!s.fontLoaded) {
        s.fontLoaded = !0;
        var t = document.createElement("link");
        t.rel = "stylesheet", t.href = "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap", document.head.appendChild(t);
      }
    }();
    var a = document.getElementById("opmQuranOverlay");
    if (!a || a.hidden) returnFocus = document.activeElement;
    if (!a) {
      (a = document.createElement("div")).id = "opmQuranOverlay", a.setAttribute("role", "dialog"), a.setAttribute("aria-modal", "true"), a.setAttribute("aria-label", "المصحف الشريف ومتابعة الختمة"), a.setAttribute("data-qtheme", s.prefs.theme || "sepia"), a.innerHTML = '<header class="q-head"><div class="q-brand"><button type="button" class="q-btn q-mob-surah-btn" id="opmQMobSide">☰ السور</button>' + r + '<div><h2>المصحف الشريف</h2><small>القرآن الكريم كاملًا · متابعة الختمة والوقف</small></div></div><div class="q-tabs"><button type="button" class="q-tab on" data-q-tab="read">📖 القراءة</button><button type="button" class="q-tab" data-q-tab="khatmah">🌙 الختمة</button><button type="button" class="q-tab" data-q-tab="search">🔍 بحث شامل</button></div><div class="q-tools"><button type="button" class="q-btn" id="opmQFontMinus" title="تصغير الخط">A−</button><button type="button" class="q-btn" id="opmQFontPlus" title="تكبير الخط">A+</button><button type="button" class="q-btn" id="opmQThemeBtn" title="تبديل وضع القراءة">◐ ورقي</button><button type="button" class="q-btn close" id="opmQClose" aria-label="إغلاق">✕</button></div></header><div class="q-body"><aside class="q-side"><div class="q-side-top"><button type="button" class="q-bm-jump" id="opmQBmJump" hidden></button><input type="search" class="q-search-in" id="opmQSideSearch" placeholder="ابحث عن سورة (114 سورة)..."></div><div class="q-surah-list" id="opmQSurahList"></div></aside><main class="q-stage" id="opmQStage"></main></div><div class="q-toast" id="opmQToast" role="status"></div>', document.body.appendChild(a), a.querySelector("#opmQClose").onclick = closeQuran, a.querySelector("#opmQMobSide").onclick = function () {
        a.classList.toggle("side-open");
      }, a.querySelector("#opmQSideSearch").oninput = function (t) {
        S(t.target.value);
      }, a.querySelector("#opmQBmJump").onclick = function () {
        s.bm && s.bm.surah && k(s.bm.surah, s.bm.ayah);
      }, a.querySelector("#opmQFontPlus").onclick = function () {
        s.prefs.fontSize = Math.min(42, (s.prefs.fontSize || 26) + 2), p();
        var t = a.querySelector(".q-ayahs");
        t && t.style.setProperty("--q-font-size", s.prefs.fontSize + "px");
      }, a.querySelector("#opmQFontMinus").onclick = function () {
        s.prefs.fontSize = Math.max(18, (s.prefs.fontSize || 26) - 2), p();
        var t = a.querySelector(".q-ayahs");
        t && t.style.setProperty("--q-font-size", s.prefs.fontSize + "px");
      };
      var n = a.querySelector("#opmQThemeBtn"),
        i = [["sepia", "◐ ورقي"], ["dark", "☾ ليلي"], ["light", "☀ نهاري"]];
      function u() {
        var t = i.find(function (t) {
          return t[0] === s.prefs.theme;
        }) || i[0];
        a.setAttribute("data-qtheme", t[0]), n.textContent = t[1];
      }
      u(), n.onclick = function () {
        var t = i.findIndex(function (t) {
          return t[0] === s.prefs.theme;
        });
        s.prefs.theme = i[(t + 1) % i.length][0], p(), u();
      }, a.querySelectorAll(".q-tab").forEach(function (t) {
        t.onclick = function () {
          s.tab = t.getAttribute("data-q-tab"), s.tab !== "read" && readController?.abort(), L(), "read" === s.tab ? k(s.surah) : "khatmah" === s.tab ? x() : "search" === s.tab && function () {
            var t = document.getElementById("opmQStage");
            if (t) {
              t.innerHTML = '<div class="q-pane q-search-panel"><div class="q-search-box"><input type="search" id="opmQGlobalIn" class="q-search-in" placeholder="ابحث عن أي كلمة أو آية في القرآن الكريم بالكامل (مثلاً: الصبر، الرحمن، آية الكرسي)..."><button type="button" id="opmQGlobalGo" class="q-btn pri">بحث</button></div><div id="opmQSearchOut"><div class="q-surah-banner"><p>اكتب كلمة أو جزءاً من آية للبحث الفوري في جميع سور القرآن الكريم (6,236 آية).</p></div></div></div>';
              var e = t.querySelector("#opmQGlobalIn"),
                a = t.querySelector("#opmQSearchOut");
              t.querySelector("#opmQGlobalGo").onclick = n, e.addEventListener("keydown", function (t) {
                "Enter" === t.key && n();
              }), e.focus();
            }
            let searchId = 0;
            async function n() {
              const request = ++searchId;
              var t = (e.value || "").trim();
              if (t.length < 2) h("اكتب كلمتين أو حرفين على الأقل للبحث");else {
                a.innerHTML = '<div class="q-surah-banner"><p>جارٍ البحث في آيات القرآن الكريم…</p></div>';
                try {
                  var n = await fetch("https://api.alquran.cloud/v1/search/" + encodeURIComponent(t) + "/all/quran-simple-clean"),
                    o = await n.json(),
                    i = o && o.data && Array.isArray(o.data.matches) ? o.data.matches.slice(0, 40) : [];
                  if (request !== searchId || !a.isConnected) return;
                  if (!n.ok || o?.code >= 400) throw new Error("Search unavailable");
                  if (!i.length) return void (a.innerHTML = '<div class="q-surah-banner"><p>لم يتم العثور على آيات مطابقة لـ «' + c(t) + "».</p></div>");
                  a.innerHTML = '<p style="font-size:12.5px;color:var(--q-muted);margin:0 4px 8px">تم العثور على ' + o.data.count + " نتيجة (عرض أول " + i.length + "):</p>" + i.map(function (t) {
                    return '<button type="button" class="q-res-item" data-q-jump-s="' + t.surah.number + '" data-q-jump-a="' + t.numberInSurah + '"><div class="q-res-meta">' + c(t.surah.name) + " · آية " + t.numberInSurah + '</div><div class="q-res-txt">' + c(t.text) + "</div></button>";
                  }).join("");
                } catch (t) {
                  if (request !== searchId || !a.isConnected) return;
                  a.innerHTML = '<div class="q-surah-banner"><p>تعذر البحث الشامل — تأكد من الاتصال بالإنترنت.</p></div>';
                }
              }
            }
          }();
        };
      }), a.querySelector("#opmQSurahList").addEventListener("click", function (t) {
        var e = t.target.closest("[data-q-surah]");
        e && k(Number(e.getAttribute("data-q-surah")));
      }), a.querySelector("#opmQStage").addEventListener("click", function (e) {
        var n = e.target.closest("[data-q-ayah]");
        if (n) {
          var i = Number(n.getAttribute("data-q-ayah"));
          !function (e, a) {
            s.bm = {
              surah: e,
              ayah: a,
              at: Date.now()
            };
            try {
              localStorage.setItem(t, JSON.stringify(s.bm));
            } catch (t) {}
            g();
          }(s.surah, i), a.querySelectorAll(".q-ayah.is-bm").forEach(function (t) {
            t.classList.remove("is-bm");
            t.setAttribute("aria-pressed", "false");
          }), n.classList.add("is-bm"), n.setAttribute("aria-pressed", "true"), Q();
          var r = o[s.surah - 1];
          h("تم حفظ علامة الوقف: سورة " + (r ? r[1] : s.surah) + " — آية " + i + " 🔖");
        } else {
          var u = e.target.closest("[data-q-jump-s]");
          u && k(Number(u.getAttribute("data-q-jump-s")), Number(u.getAttribute("data-q-jump-a")));
        }
      }), a.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          event.stopPropagation();
          closeQuran();
        }
      });
    }
    a.hidden = !1, a.querySelector("#opmQClose").focus(), v(!0), Q(), k("number" == typeof e && e >= 1 && e <= 114 ? e : s.audioSurah || (s.bm ? s.bm.surah : s.surah), e || s.audioSurah || !s.bm ? null : s.bm.ayah);
  }
  function E() {
    var t = document.querySelector("#uiSidebar .ui-sidebar-bottom");
    if (!t) return !1;
    var e = document.getElementById("opmQuranFab");
    if (e || ((e = document.createElement("button")).type = "button", e.id = "opmQuranFab", e.title = "المصحف الشريف والختمة", e.setAttribute("aria-label", "فتح وضع المصحف الشريف والختمة"), e.innerHTML = r + '<span>المصحف</span><span class="opm-qf-badge" id="opmQuranFabBadge">114 سورة</span>', e.addEventListener("click", M)), e.parentNode !== t) {
      var a = t.querySelector("#opmAdhkarFab") || t.querySelector("#opmSalawat");
      a ? t.insertBefore(e, a) : t.appendChild(e);
    }
    return g(), !0;
  }
  function A() {
    if (function () {
      try {
        s.bm = JSON.parse(localStorage.getItem(t) || "null");
      } catch (t) {
        s.bm = null;
      }
      try {
        var n = JSON.parse(localStorage.getItem(e) || "null");
        n && Array.isArray(n.doneJuz) && (s.khatmah = n);
      } catch (t) {}
      try {
        var o = JSON.parse(localStorage.getItem(a) || "null");
        if (o && o.theme) s.prefs = { ...s.prefs, ...o };
        if (!Object.hasOwn(reciters, s.prefs.reciter)) s.prefs.reciter = "alafasy";
        if (!["sepia", "dark", "light"].includes(s.prefs.theme)) s.prefs.theme = "sepia";
        s.prefs.fontSize = Math.max(18, Math.min(42, Number(s.prefs.fontSize) || 28));
      } catch (t) {}
      s.bm && s.bm.surah && (s.surah = s.bm.surah);
    }(), document.addEventListener("elAuthStateChanged", function (event) {
      if (event.detail?.locked || document.documentElement.classList.contains("el-auth-locked")) {
        readController?.abort();
        const overlay = document.getElementById("opmQuranOverlay");
        if (overlay) overlay.hidden = true;
        q();
      } else setTimeout(E, 60);
    }), !E()) {
      var n = new MutationObserver(function () {
        E() && n.disconnect();
      });
      n.observe(document.body, {
        childList: !0,
        subtree: !0
      });
    }
  }
}();
