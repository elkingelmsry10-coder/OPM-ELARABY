(() => {
  'use strict';

  if (window.__OPM_SALAWAT_TOAST_V1__) return;
  window.__OPM_SALAWAT_TOAST_V1__ = true;

  const SHOWN_KEY = 'opm:salawat:splash:v3';
  const ADHKAR_DAY_KEY = 'opm:adhkar:morning:v1:';
  const DISPLAY_MS = 6000; // Extended serene 6-second duration

  const MORNING_ADHKAR = [
    {
      id: 'kursi',
      title: 'آية الكرسي',
      text: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ.',
      count: 1,
      virtue: 'من قالها حين يصبح أُجير من الجن حتى يمسي'
    },
    {
      id: 'ikhlas',
      title: 'سورة الإخلاص',
      text: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ.',
      count: 3,
      virtue: 'تكفيك من كل شيء مع المعوذتين'
    },
    {
      id: 'falaq',
      title: 'سورة الفلق',
      text: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ.',
      count: 3,
      virtue: 'حفظٌ ووقاية من كل شر'
    },
    {
      id: 'nas',
      title: 'سورة الناس',
      text: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ.',
      count: 3,
      virtue: 'حفظٌ من وساوس الشيطان'
    },
    {
      id: 'asbahna',
      title: 'أصبحنا وأصبح الملك لله',
      text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ.',
      count: 1,
      virtue: 'بركة اليوم وخيره'
    },
    {
      id: 'sayyid',
      title: 'سيد الاستغفار',
      text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.',
      count: 1,
      virtue: 'من قالها موقنًا بها فمات من يومه دخل الجنة'
    },
    {
      id: 'aafini',
      title: 'دعاء العافية',
      text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ.',
      count: 3,
      virtue: 'عافية في الجسد والسمع والبصر'
    },
    {
      id: 'bismillah',
      title: 'بسم الله الذي لا يضر مع اسمه شيء',
      text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.',
      count: 3,
      virtue: 'لم يضره شيء بإذن الله'
    },
    {
      id: 'raditu',
      title: 'الرضا بالله رباً',
      text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا.',
      count: 3,
      virtue: 'كان حقاً على الله أن يرضيه يوم القيامة'
    },
    {
      id: 'hasbi',
      title: 'حسبي الله',
      text: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.',
      count: 7,
      virtue: 'كفاه الله ما أهمّه من أمر الدنيا والآخرة'
    },
    {
      id: 'hayy',
      title: 'يا حي يا قيوم',
      text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
      count: 3,
      virtue: 'تيسير الشأن كله وتوفيق الله'
    },
    {
      id: 'salawat',
      title: 'الصلاة على النبي ﷺ',
      text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ.',
      count: 10,
      virtue: 'من صلى عليَّ حين يصبح عشرًا أدركته شفاعتي يوم القيامة'
    }
  ];

  const STYLES = `
    /* === Full-Page Instant Salawat Welcome Splash === */
    .opm-salawat-overlay {
      position: fixed;
      inset: 0;
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      direction: rtl;
      font-family: var(--font, 'Cairo', system-ui, sans-serif);
      background:
        radial-gradient(circle at 50% 42%, rgba(15, 107, 96, 0.16) 0%, rgba(200, 155, 60, 0.08) 38%, rgba(244, 248, 246, 0.98) 78%),
        linear-gradient(160deg, #f4f9f7 0%, #eaf3f0 52%, #f7f4ec 100%);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      opacity: 1;
      transition: opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1);
      cursor: pointer;
      overflow: hidden;
    }
    html[data-theme="dark"] .opm-salawat-overlay {
      background:
        radial-gradient(circle at 50% 42%, rgba(20, 148, 132, 0.24) 0%, rgba(212, 175, 85, 0.11) 36%, rgba(7, 17, 23, 0.98) 76%),
        linear-gradient(160deg, #071319 0%, #0b1e26 52%, #09171e 100%);
    }
    .opm-salawat-overlay.is-leaving {
      opacity: 0;
      pointer-events: none;
    }
    .opm-salawat-pattern {
      position: absolute;
      inset: 0;
      opacity: 0.07;
      pointer-events: none;
      color: #0f6b60;
      background-image: radial-gradient(circle at 50% 50%, currentColor 1px, transparent 1px);
      background-size: 32px 32px;
      mask-image: radial-gradient(circle at 50% 50%, black 20%, transparent 75%);
      -webkit-mask-image: radial-gradient(circle at 50% 50%, black 20%, transparent 75%);
    }
    html[data-theme="dark"] .opm-salawat-pattern { opacity: 0.1; color: #5eead4; }
    .opm-salawat-halo {
      position: absolute;
      width: min(560px, 88vw);
      height: min(560px, 88vw);
      border-radius: 50%;
      background: radial-gradient(circle, rgba(200, 155, 60, 0.16) 0%, rgba(15, 107, 96, 0.12) 45%, transparent 72%);
      filter: blur(28px);
      animation: opmSalawatBreath 4.2s ease-in-out infinite;
      pointer-events: none;
    }
    @keyframes opmSalawatBreath {
      0%, 100% { transform: scale(0.95); opacity: 0.78; }
      50% { transform: scale(1.06); opacity: 1; }
    }
    .opm-salawat-stage {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      max-width: 760px;
      width: 100%;
      padding: 36px 28px;
      animation: opmSalawatIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes opmSalawatIn {
      from { opacity: 0.2; transform: translateY(10px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .opm-salawat-crest {
      width: 78px;
      height: 78px;
      border-radius: 24px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 24px;
      background: linear-gradient(145deg, rgba(15, 107, 96, 0.12) 0%, rgba(200, 155, 60, 0.18) 100%);
      border: 1.5px solid rgba(200, 155, 60, 0.42);
      color: #0c564d;
      box-shadow: 0 14px 36px -12px rgba(15, 107, 96, 0.28);
    }
    html[data-theme="dark"] .opm-salawat-crest {
      background: linear-gradient(145deg, rgba(20, 148, 132, 0.2) 0%, rgba(229, 185, 92, 0.2) 100%);
      border-color: rgba(229, 185, 92, 0.46);
      color: #f3d284;
    }
    .opm-salawat-crest svg { width: 40px; height: 40px; }
    .opm-salawat-title {
      margin: 0;
      font-size: clamp(28px, 4.8vw, 48px);
      font-weight: 800;
      line-height: 1.55;
      color: #0a4942;
    }
    html[data-theme="dark"] .opm-salawat-title { color: #f0faf7; }
    .opm-salawat-title .opm-salawat-gold {
      background: linear-gradient(135deg, #0f6b60 0%, #b58425 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    html[data-theme="dark"] .opm-salawat-title .opm-salawat-gold {
      background: linear-gradient(135deg, #5eead4 0%, #f3d284 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .opm-salawat-ornament {
      width: 140px;
      height: 2px;
      margin: 20px 0 16px;
      border-radius: 999px;
      background: linear-gradient(90deg, transparent 0%, #c89b3c 50%, transparent 100%);
      opacity: 0.75;
    }
    .opm-salawat-sub {
      margin: 0 0 28px;
      font-size: clamp(14px, 1.8vw, 17px);
      font-weight: 600;
      color: #526862;
    }
    html[data-theme="dark"] .opm-salawat-sub { color: #9ec0ba; }
    .opm-salawat-cta {
      appearance: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 44px;
      padding: 0 26px;
      border-radius: 999px;
      border: 1.5px solid rgba(15, 107, 96, 0.35);
      background: rgba(255, 255, 255, 0.88);
      color: #0c564d;
      font-family: inherit;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 8px 24px -10px rgba(15, 107, 96, 0.25);
      transition: background 0.18s ease, color 0.18s ease, transform 0.16s ease;
    }
    .opm-salawat-cta:hover { background: #0f6b60; border-color: #0f6b60; color: #ffffff; transform: translateY(-1px); }
    html[data-theme="dark"] .opm-salawat-cta {
      background: rgba(20, 148, 132, 0.18);
      border-color: rgba(94, 234, 212, 0.42);
      color: #e6faf6;
    }
    html[data-theme="dark"] .opm-salawat-cta:hover { background: #149484; border-color: #5eead4; color: #ffffff; }
    .opm-salawat-progress {
      position: fixed;
      bottom: 0; right: 0; left: 0;
      height: 3.5px;
      background: rgba(15, 107, 96, 0.1);
    }
    .opm-salawat-progress i {
      display: block;
      height: 100%;
      width: 100%;
      background: linear-gradient(90deg, #0f6b60 0%, #c89b3c 50%, #0f6b60 100%);
      transform-origin: right center;
      animation: opmSalawatProgress ${DISPLAY_MS}ms linear forwards;
    }
    html[data-theme="dark"] .opm-salawat-progress i {
      background: linear-gradient(90deg, #34d399 0%, #f3d284 50%, #34d399 100%);
    }
    @keyframes opmSalawatProgress { from { transform: scaleX(1); } to { transform: scaleX(0); } }

    /* === Charming Morning Adhkar Button Mounted Directly Above #opmSalawat in Sidebar === */
    .opm-adhkar-fab {
      position: relative;
      appearance: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: calc(100% - 20px);
      margin: 12px auto 8px;
      height: 38px;
      padding: 0 13px;
      border-radius: 11px;
      border: 1px solid rgba(200, 155, 60, 0.42);
      background: linear-gradient(135deg, rgba(15, 107, 96, 0.08) 0%, rgba(200, 155, 60, 0.1) 100%);
      color: #0c564d;
      font-family: var(--font, 'Cairo', system-ui, sans-serif);
      font-size: 12.5px;
      font-weight: 800;
      cursor: pointer;
      direction: rtl;
      transition: transform 0.15s ease, box-shadow 0.16s ease, background 0.16s ease, border-color 0.16s ease;
    }
    .opm-adhkar-fab-left {
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }
    .opm-adhkar-fab:hover {
      transform: translateY(-2px);
      background: #0f6b60;
      border-color: #0f6b60;
      color: #ffffff;
      box-shadow: 0 12px 28px -8px rgba(15, 107, 96, 0.36);
    }
    .opm-adhkar-fab svg {
      width: 16px;
      height: 16px;
      color: #c89b3c;
      transition: color 0.16s ease;
    }
    .opm-adhkar-fab:hover svg { color: #f3d284; }
    .opm-adhkar-fab-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 19px;
      padding: 0 6px;
      border-radius: 999px;
      font-size: 10.5px;
      font-weight: 800;
      background: rgba(15, 107, 96, 0.1);
      color: #0c564d;
    }
    .opm-adhkar-fab:hover .opm-adhkar-fab-badge {
      background: rgba(255, 255, 255, 0.2);
      color: #ffffff;
    }
    html[data-theme="dark"] .opm-adhkar-fab {
      background: rgba(13, 29, 37, 0.92);
      border-color: rgba(243, 210, 132, 0.38);
      color: #e6faf6;
      box-shadow: 0 10px 28px -8px rgba(0, 0, 0, 0.55);
    }
    html[data-theme="dark"] .opm-adhkar-fab .opm-adhkar-fab-badge {
      background: rgba(52, 211, 153, 0.16);
      color: #5eead4;
    }
    html.el-auth-locked .opm-adhkar-fab { display: none !important; }

    /* === Morning Adhkar Interactive Drawer / Modal === */
    .opm-adhkar-backdrop {
      position: fixed;
      inset: 0;
      z-index: 99990;
      background: rgba(7, 17, 23, 0.56);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      direction: rtl;
      font-family: var(--font, 'Cairo', system-ui, sans-serif);
      opacity: 0;
      transition: opacity 0.24s ease;
    }
    .opm-adhkar-backdrop.is-open { opacity: 1; }
    .opm-adhkar-modal {
      width: min(740px, 100%);
      max-height: min(86vh, 780px);
      display: flex;
      flex-direction: column;
      border-radius: 18px;
      background: #f8fbfa;
      border: 1px solid rgba(15, 107, 96, 0.22);
      box-shadow: 0 24px 60px -16px rgba(7, 17, 23, 0.36);
      overflow: hidden;
      transform: translateY(10px) scale(0.98);
      transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .opm-adhkar-backdrop.is-open .opm-adhkar-modal { transform: translateY(0) scale(1); }
    html[data-theme="dark"] .opm-adhkar-modal {
      background: #0c1b23;
      border-color: rgba(52, 211, 153, 0.28);
      color: #e8f6f3;
    }
    .opm-adhkar-head {
      padding: 16px 20px 14px;
      background: linear-gradient(135deg, #0c564d 0%, #147a6e 100%);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .opm-adhkar-head-info {
      display: flex;
      align-items: center;
      gap: 11px;
    }
    .opm-adhkar-head-icon {
      width: 38px;
      height: 38px;
      border-radius: 11px;
      background: rgba(255, 255, 255, 0.16);
      color: #f3d284;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .opm-adhkar-head h2 {
      margin: 0;
      font-size: 17px;
      font-weight: 800;
    }
    .opm-adhkar-head small {
      font-size: 11.5px;
      opacity: 0.88;
    }
    .opm-adhkar-head-actions {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .opm-adhkar-hbtn {
      appearance: none;
      height: 32px;
      padding: 0 11px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.24);
      background: rgba(255, 255, 255, 0.12);
      color: #ffffff;
      font-family: inherit;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .opm-adhkar-hbtn:hover { background: rgba(255, 255, 255, 0.24); }
    .opm-adhkar-meter {
      height: 4px;
      background: rgba(15, 107, 96, 0.14);
      width: 100%;
    }
    .opm-adhkar-meter i {
      display: block;
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #10b981 0%, #c89b3c 100%);
      transition: width 0.25s ease;
    }
    .opm-adhkar-list {
      padding: 14px 16px 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .opm-dhikr-card {
      position: relative;
      border: 1px solid #dce6e2;
      border-radius: 13px;
      background: #ffffff;
      padding: 14px 16px;
      cursor: pointer;
      user-select: none;
      transition: border-color 0.16s ease, transform 0.12s ease, background 0.16s ease, box-shadow 0.16s ease;
    }
    .opm-dhikr-card:hover {
      border-color: #0f6b60;
      box-shadow: 0 4px 14px rgba(15, 107, 96, 0.08);
    }
    .opm-dhikr-card:active { transform: scale(0.992); }
    .opm-dhikr-card.is-done {
      background: #eef8f5;
      border-color: #10b981;
    }
    html[data-theme="dark"] .opm-dhikr-card {
      background: #10232d;
      border-color: #213c47;
    }
    html[data-theme="dark"] .opm-dhikr-card:hover { border-color: #34d399; }
    html[data-theme="dark"] .opm-dhikr-card.is-done {
      background: rgba(16, 185, 129, 0.12);
      border-color: #10b981;
    }
    .opm-dhikr-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 8px;
    }
    .opm-dhikr-title {
      font-size: 13px;
      font-weight: 800;
      color: #0c564d;
    }
    html[data-theme="dark"] .opm-dhikr-title { color: #5eead4; }
    .opm-dhikr-counter {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 54px;
      height: 26px;
      padding: 0 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      background: #eef7f5;
      color: #0c564d;
      border: 1px solid rgba(15, 107, 96, 0.25);
      font-variant-numeric: tabular-nums;
    }
    .opm-dhikr-card.is-done .opm-dhikr-counter {
      background: #10b981;
      border-color: #10b981;
      color: #ffffff;
    }
    html[data-theme="dark"] .opm-dhikr-counter {
      background: rgba(52, 211, 153, 0.14);
      color: #5eead4;
      border-color: rgba(52, 211, 153, 0.3);
    }
    .opm-dhikr-text {
      margin: 0 0 8px;
      font-size: 15px;
      font-weight: 700;
      line-height: 1.9;
      color: #14211e;
    }
    html[data-theme="dark"] .opm-dhikr-text { color: #eaf6f3; }
    .opm-dhikr-virtue {
      margin: 0;
      font-size: 11.5px;
      color: #64746f;
    }
    html[data-theme="dark"] .opm-dhikr-virtue { color: #8fb0ab; }
  `;

  let styleInjected = false;
  function ensureStyles() {
    if (styleInjected) return;
    styleInjected = true;
    const s = document.createElement('style');
    s.id = 'opm-salawat-styles';
    s.textContent = STYLES;
    document.head.appendChild(s);
  }

  function isLocked() {
    const r = document.documentElement;
    return r.classList.contains('el-auth-locked') || r.classList.contains('el-auth-resuming');
  }

  // ================== Full-Page Instant Salawat Splash ==================
  let activeOverlay = null;
  let hideTimer = 0;

  function dismissSplash() {
    clearTimeout(hideTimer);
    hideTimer = 0;
    if (!activeOverlay) return;
    const el = activeOverlay;
    activeOverlay = null;
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 580);
  }

  function showSalawat(force = false) {
    if (isLocked()) return;
    try {
      if (!force && sessionStorage.getItem(SHOWN_KEY) === '1') return;
      sessionStorage.setItem(SHOWN_KEY, '1');
    } catch (_) {}

    if (activeOverlay) dismissSplash();
    ensureStyles();

    const overlay = document.createElement('div');
    overlay.className = 'opm-salawat-overlay';
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.innerHTML = `
      <div class="opm-salawat-pattern" aria-hidden="true"></div>
      <div class="opm-salawat-halo" aria-hidden="true"></div>
      <div class="opm-salawat-stage">
        <div class="opm-salawat-crest" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
            <rect x="11" y="11" width="26" height="26" rx="2"/>
            <rect x="11" y="11" width="26" height="26" rx="2" transform="rotate(45 24 24)"/>
            <circle cx="24" cy="24" r="5"/>
          </svg>
        </div>
        <h1 class="opm-salawat-title">
          اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ<br>
          <span class="opm-salawat-gold">عَلَى سَيِّدِنَا مُحَمَّدٍ ﷺ</span>
        </h1>
        <div class="opm-salawat-ornament" aria-hidden="true"></div>
        <p class="opm-salawat-sub">طابَ يومُكم بالخيرِ والبركة والتوفيق</p>
        <button type="button" class="opm-salawat-cta">عليه الصلاة والسلام</button>
      </div>
      <div class="opm-salawat-progress" aria-hidden="true"><i></i></div>
    `;

    overlay.addEventListener('click', dismissSplash);
    const onKey = e => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismissSplash();
        document.removeEventListener('keydown', onKey);
      }
    };
    document.addEventListener('keydown', onKey);

    document.body.appendChild(overlay);
    activeOverlay = overlay;
    hideTimer = setTimeout(dismissSplash, DISPLAY_MS);
  }

  // ================== Morning Adhkar Interactive Drawer ==================
  function todayKey() {
    const d = new Date();
    return `${ADHKAR_DAY_KEY}${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadAdhkarProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(todayKey()) || 'null');
      if (parsed && typeof parsed === 'object') return parsed;
    } catch (_) {}
    return {};
  }

  function saveAdhkarProgress(map) {
    try { localStorage.setItem(todayKey(), JSON.stringify(map)); } catch (_) {}
  }

  function countCompleted(progress) {
    return MORNING_ADHKAR.filter(d => (Number(progress[d.id]) || 0) >= d.count).length;
  }

  function updateFabBadge() {
    const badge = document.getElementById('opmAdhkarFabBadge');
    if (!badge) return;
    const done = countCompleted(loadAdhkarProgress());
    badge.textContent = `${done}/${MORNING_ADHKAR.length}`;
  }

  function mountAdhkarFab() {
    const salawatBox = document.getElementById('opmSalawat');
    let btn = document.getElementById('opmAdhkarFab');
    if (btn) {
      if (salawatBox && btn.nextElementSibling !== salawatBox) {
        salawatBox.before(btn);
      }
      updateFabBadge();
      return;
    }
    if (!salawatBox) return;
    ensureStyles();
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'opmAdhkarFab';
    btn.className = 'opm-adhkar-fab';
    btn.setAttribute('aria-label', 'فتح أذكار الصباح');
    btn.innerHTML = `
      <span class="opm-adhkar-fab-left">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3v2M5.6 5.6l1.4 1.4M18.4 5.6 17 7M3 13h2M19 13h2"/>
          <path d="M8 13a4 4 0 0 1 8 0"/>
          <path d="M4 17h16M7 20h10"/>
        </svg>
        <span>أذكار الصباح</span>
      </span>
      <span class="opm-adhkar-fab-badge" id="opmAdhkarFabBadge">0/${MORNING_ADHKAR.length}</span>
    `;
    btn.addEventListener('click', openAdhkarModal);
    salawatBox.before(btn);
    updateFabBadge();
  }

  function openAdhkarModal() {
    ensureStyles();
    if (document.getElementById('opmAdhkarBackdrop')) return;

    let progress = loadAdhkarProgress();
    const backdrop = document.createElement('div');
    backdrop.id = 'opmAdhkarBackdrop';
    backdrop.className = 'opm-adhkar-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'أذكار الصباح');

    backdrop.innerHTML = `
      <div class="opm-adhkar-modal">
        <div class="opm-adhkar-head">
          <div class="opm-adhkar-head-info">
            <span class="opm-adhkar-head-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3v2M5.6 5.6l1.4 1.4M18.4 5.6 17 7M3 13h2M19 13h2"/>
                <path d="M8 13a4 4 0 0 1 8 0"/>
                <path d="M4 17h16"/>
              </svg>
            </span>
            <div>
              <h2>أذكار الصباح</h2>
              <small id="opmAdhkarSub">اضغط على أي ذكر لحساب التكرار</small>
            </div>
          </div>
          <div class="opm-adhkar-head-actions">
            <button type="button" class="opm-adhkar-hbtn" id="opmAdhkarReset">إعادة ضبط</button>
            <button type="button" class="opm-adhkar-hbtn" id="opmAdhkarClose" aria-label="إغلاق">✕ إغلاق</button>
          </div>
        </div>
        <div class="opm-adhkar-meter"><i id="opmAdhkarMeterFill"></i></div>
        <div class="opm-adhkar-list" id="opmAdhkarList"></div>
      </div>
    `;

    const closeModal = () => {
      backdrop.classList.remove('is-open');
      setTimeout(() => backdrop.remove(), 240);
      document.removeEventListener('keydown', onEsc);
    };
    const onEsc = e => { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', onEsc);

    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeModal();
    });

    const renderList = () => {
      const doneTotal = countCompleted(progress);
      const pct = Math.round((doneTotal / MORNING_ADHKAR.length) * 100);
      backdrop.querySelector('#opmAdhkarSub').textContent =
        doneTotal === MORNING_ADHKAR.length
          ? 'تقبّل الله منك — أتممت أذكار الصباح بحمد الله ✓'
          : `أتممت ${doneTotal} من ${MORNING_ADHKAR.length} · اضغط على الذكر لحساب التكرار`;
      backdrop.querySelector('#opmAdhkarMeterFill').style.width = `${pct}%`;

      const listEl = backdrop.querySelector('#opmAdhkarList');
      listEl.innerHTML = MORNING_ADHKAR.map(d => {
        const cur = Math.min(d.count, Number(progress[d.id]) || 0);
        const rem = Math.max(0, d.count - cur);
        const done = rem === 0;
        return `<div class="opm-dhikr-card${done ? ' is-done' : ''}" data-dhikr-id="${d.id}" role="button" tabindex="0">
          <div class="opm-dhikr-top">
            <span class="opm-dhikr-title">${d.title}</span>
            <span class="opm-dhikr-counter">${done ? 'تم ✓' : `${rem} / ${d.count}`}</span>
          </div>
          <p class="opm-dhikr-text">${d.text}</p>
          <p class="opm-dhikr-virtue">${d.virtue}</p>
        </div>`;
      }).join('');
      updateFabBadge();
    };

    backdrop.querySelector('#opmAdhkarClose').addEventListener('click', closeModal);
    backdrop.querySelector('#opmAdhkarReset').addEventListener('click', () => {
      progress = {};
      saveAdhkarProgress(progress);
      renderList();
    });

    backdrop.querySelector('#opmAdhkarList').addEventListener('click', e => {
      const card = e.target.closest('[data-dhikr-id]');
      if (!card) return;
      const id = card.dataset.dhikrId;
      const item = MORNING_ADHKAR.find(x => x.id === id);
      if (!item) return;
      const cur = Number(progress[id]) || 0;
      if (cur < item.count) {
        progress[id] = cur + 1;
        saveAdhkarProgress(progress);
        renderList();
      }
    });

    document.body.appendChild(backdrop);
    renderList();
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
  }

  // ================== Instant 0ms Trigger on Login Unlock ==================
  let wasLocked = isLocked();

  // Immediate synchronous trigger on elAuthStateChanged (0ms delay!)
  document.addEventListener('elAuthStateChanged', e => {
    if (e.detail?.locked) {
      wasLocked = true;
      dismissSplash();
      try { sessionStorage.removeItem(SHOWN_KEY); } catch (_) {}
    } else {
      wasLocked = false;
      showSalawat(false);
      mountAdhkarFab();
    }
  });

  // Also watch html classList so the exact millisecond el-auth-locked drops, splash appears with 0ms delay!
  new MutationObserver(() => {
    const nowLocked = isLocked();
    if (wasLocked && !nowLocked) {
      wasLocked = false;
      showSalawat(false);
      mountAdhkarFab();
    } else if (!wasLocked && nowLocked) {
      wasLocked = true;
      dismissSplash();
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  const boot = () => {
    mountAdhkarFab();
    if (!document.getElementById('opmAdhkarFab')) {
      const mo = new MutationObserver(() => {
        if (document.getElementById('opmSalawat')) {
          mountAdhkarFab();
          if (document.getElementById('opmAdhkarFab')) mo.disconnect();
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    if (!isLocked()) {
      showSalawat(false);
    }
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
