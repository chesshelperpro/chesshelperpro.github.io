const LANG_STORAGE_KEY = "chp_site_lang";

function detectInitialLang() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get("lang") || "").toLowerCase();
    if (q === "en" || q === "ru") return q;
  } catch {}
  try {
    const saved = (localStorage.getItem(LANG_STORAGE_KEY) || "").toLowerCase();
    if (saved === "en" || saved === "ru") return saved;
  } catch {}
  try {
    const nav = (navigator.language || "ru").toLowerCase();
    if (/^(ru|be|uk|kk)\b/.test(nav)) return "ru";
    return "en";
  } catch {
    return "ru";
  }
}

let currentLang = detectInitialLang();

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  const next = lang === "en" ? "en" : "ru";
  currentLang = next;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {}
  applyStaticTranslations();
  window.dispatchEvent(new CustomEvent("chp-lang-change", { detail: { lang: next } }));
}

export const STATIC_STRINGS = {
  ru: {
    page_title: "ChessHelper Pro (Чессхелпер Про) — Шахматный ИИ-оверлей для Chess.com, Lichess и StepChess",
    nav_demo: "Песочница",
    nav_platforms: "Платформы",
    nav_updates: "Обновления",
    nav_features: "123 функции",
    nav_free_demo: "Демо",
    nav_download: "Скачать",
    nav_faq: "FAQ",
    nav_buy_funpay: "Купить на FunPay",
    nav_download_loader: "Скачать лоадер",
    nav_login: "Войти",

    platform_notice_badge: "ВАЖНО",
    platform_notice_html:
      'На данный момент <strong>ChessHelper Pro</strong> работает <strong>ТОЛЬКО на ПК (Windows) + расширение для браузера</strong> (Chrome / Edge / Firefox). Для Android доступна <strong>тестовая версия в формате .zip расширения</strong> (для Kiwi / Mises / Lemur Browser).',

    hero_eyebrow: "ТОЛЬКО ПК (Windows) + расширение (Chrome, Edge, Firefox) · Тестовая Android .zip · Невидим на записи экрана",
    hero_h1_html: 'Умный шахматный<br /><span class="grad-text">помощник поверх доски</span><br />с живой игрой',
    hero_sub:
      "Показывает подсказки прямо поверх доски на Chess.com, Lichess и StepChess.ru, играет естественно под ваш уровень, страхует от грубых зевков, выглядит красиво с 11 стилями оформления и остаётся полностью невидимым при записи экрана и стримах.",
    hero_cta_buy: "Купить ключ на FunPay",
    hero_cta_demo: "Демо версия (Бесплатно)",
    hero_cta_download: "Скачать · 0.7.7.1",
    hero_cta_try: "Попробовать на сайте",
    metric_1_val: "123",
    metric_1_lbl: "полезные функции для игры и анализа",
    metric_2_val: "11 стилей",
    metric_2_lbl: "оформления с плавными анимациями",
    metric_3_val: "Невидим",
    metric_3_lbl: "для OBS, Discord и записи экрана",
    hud_best_move: "Лучший ход",
    hud_alt_move: "2-я линия",
    hud_phase: "Дебют / Фаза",
    hud_delivery: "Выдача",
    hud_delivery_val: "FunPay Бот",

    sandbox_kicker: "Интерактивная демонстрация",
    sandbox_title: "Настрой оверлей и проверь в реальном времени",
    sandbox_desc:
      "Выбирай готовые профили, переключай позиции на доске, контроль времени, точность, число стрелок, тему HUD и режим скрытной точки — все изменения и шкала напряжённости мгновенно обновляются на доске.",
    ctrl_position: "Позиция на доске",
    ctrl_mode: "Режим движка (5 движков + гибриды)",
    mode_hybrid: "Гибрид (SF16 + Maia)",
    mode_stockfish: "Stockfish 16 Pro",
    mode_maia: "Maia (Человек)",
    mode_lc0: "Lc0 (Нейросеть)",
    mode_rodent: "Rodent IV (Персоналии)",
    mode_patricia: "Patricia (Атака)",
    mode_tri_engine: "3-в-1 Контент",
    ctrl_speed: "Контроль времени (Советник задержки)",
    speed_rapid: "Рапид",
    speed_blitz: "Блиц",
    speed_bullet: "Пуля",
    speed_ultrabullet: "Ультрапуля",
    speed_human: "Человек",
    ctrl_accuracy: "Целевая точность",
    ctrl_arrows: "Количество стрелок",
    ctrl_theme: "Стиль оформления",
    ctrl_display: "Опции отображения",
    tog_stealth: "Stealth Dot (точка)",
    tog_ponder: "Стрелка ответа (Ponder)",
    tog_threat: "Угроза врага (Threat)",
    tog_coords: "Координаты a–h / 1–8",
    ctrl_profiles: "11 готовых профилей (классические + мульти-движковые)",
    demo_top1: "Топ-1 (Основной)",
    demo_top2: "Топ-2 (Анти-бан)",
    demo_eval_motif: "Оценка / Мотив",
    demo_risk_profile: "Риск-профиль",

    platforms_kicker: "Состав пакета · Пока только ПК + расширение (+ тест Android .zip)",
    platforms_title: "Настольный оверлей (ПК) + расширение Chrome, Edge и Firefox",
    platforms_desc_html:
      'Сейчас основная версия работает <strong>только на ПК (Windows) в связке с браузерным расширением</strong> (<strong>Google Chrome</strong>, <strong>Microsoft Edge</strong> и <strong>Mozilla Firefox</strong>). Для Android отдельно доступна <strong>тестовая .zip версия</strong> расширения.',
    plat_win_title: "Программа для ПК (Windows)",
    plat_win_desc: "Основная платформа. Аккуратные подсказки поверх доски без задержек — вы видите их на экране, а зрители и запись экрана нет.",
    plat_win_li1: "5 стилей игры на выбор: от спокойного человеческого до острой атаки и гроссмейстера",
    plat_win_li2: "Умная страховка от случайных зевков и уверенный дожим выигранных партий",
    plat_win_li3: "11 стилей оформления окна и оверлея с плавными анимациями",
    plat_win_li4: "Полная невидимость в OBS, Discord и при записи экрана",
    plat_win_li5: "Естественный автоход с паузами под сложность позиции и учётом времени",
    plat_win_li6: "Голосовые подсказки и гибкий режим планового проигрыша каждые 1–12 партий",

    plat_ext_title: "Расширение для ПК (Chrome, Edge, Firefox)",
    plat_ext_desc: "Обязательная часть связки с ПК-программой. Мгновенно подключается к Chess.com, Lichess.org и StepChess.ru.",
    plat_ext_li1: "Работает в Google Chrome, Microsoft Edge и Mozilla Firefox (и браузерах на их основе)",
    plat_ext_li2: "Все настройки, стили и профили сразу синхронизируются между браузером и программой",
    plat_ext_li3: "Быстрая проверка соперника и оценка безопасности вашей игры",
    plat_ext_li4: "Удобная боковая панель с графиком партии, списком ходов и отключаемой оценкой качества",
    plat_ext_li5: "Подсказки по дебютам, ловушкам и окончаниям прямо во время партии",
    plat_ext_li6: "Точное выравнивание подсказок поверх доски при любом масштабе страницы",

    plat_and_title: "Android (Тестовая .zip версия)",
    plat_and_desc: "Экспериментальная / тестовая сборка в виде .zip-расширения для мобильных браузеров (Kiwi, Mises, Lemur). Нативного APK-приложения пока нет.",
    plat_and_li1: "Статус: тестовая сборка (.zip расширение для мобильного браузера)",
    plat_and_li2: "Компактный интерфейс, адаптированный под экран телефона",
    plat_and_li3: "Поддержка Chess.com и Lichess.org прямо в браузере",
    plat_and_li4: "Для полного функционала, 5 движков и Anti-OBS используйте ПК + расширение",

    updates_kicker: "Обновление 0.7.7.1",
    updates_title: "Идеальная Автопартия, Автосдача с подтверждением, клик реальной мышью и фикс Anti-OBS",
    updates_desc:
      "В версии 0.7.7.1 устранено самопроизвольное отключение Автопартии, починено подтверждение Автосдачи на Chess.com, Lichess и StepChess.ru, добавлен человечный клик реальной мышью по кнопкам, а также восстановлена гарантированная работа скрытия от записи экрана (Anti-OBS).",

    features_kicker: "Полный каталог",
    features_title: "Все 123 функции в одном окне",
    features_desc: "Фильтруй модули по категориям или ищи нужную функцию по названию и горячей клавише.",
    features_search_ph: "Поиск среди 123 функций (например: анти-бан, Maia, проигрывать, Alt+H)...",
    features_shown_lbl: "Показано модулей:",

    dl_kicker: "Загрузка · 0.7.7.1",
    dl_title: "Скачать установщик ChessHelper Pro",
    dl_desc:
      "Введите ваш ключ от бота FunPay — после проверки сразу начнётся загрузка программы для ПК (Windows + расширение) или тестовой .zip версии для Android.",
    dl_box_title: "Скачать для ПК (Windows + расширение) или тест Android (.zip)",
    dl_box_desc_html:
      'Введите лицензионный ключ ниже, чтобы загрузить установщик версии <strong>0.7.7.1</strong> (только ПК Windows 7/8/8.1/10/11 + расширение Chrome/Edge/Firefox; также доступна тестовая Android .zip).',
    dl_key_label: "Лицензионный ключ (FunPay)",
    dl_btn_win: "Скачать для ПК Windows (0.7.7.1)",
    dl_btn_beta_loader: "🧪 Скачать BETA Loader",
    dl_btn_beta_ext: "🧩 BETA Расширение (.zip)",
    dl_btn_android: "🧪 Тест Android (.zip)",
    dl_btn_buy: "Купить на FunPay",
    dl_steps_title: "Как установить за 3 шага",
    dl_step_1: "Оплатите заказ на FunPay — бот сразу пришлёт ваш личный ключ в чат.",
    dl_step_2: "Вставьте ключ слева и нажмите «Скачать для ПК Windows (0.7.7.1)».",
    dl_step_3: "Запустите скачанный файл — установщик сам поставит программу и подскажет, как подключить расширение в Chrome, Edge или Firefox.",
    dl_step_4: "Для телефона доступна только тестовая версия Android (.zip) — архив расширения для Kiwi / Mises / Lemur Browser.",

    demo_tag: "Бесплатно · Без ключа · Скоро в Chrome Web Store",
    demo_title: "Демо версия — Расширение для ПК (Chrome / Edge)",
    demo_desc_html:
      'Облегчённая бесплатная версия в виде браузерного расширения для ПК на <strong>Chess.com</strong> и <strong>Lichess.org</strong>. Оставлены только движки <strong>Stockfish 16</strong> и <strong>Maia</strong> и все <strong>10 дизайнов + 5 стилей стрелок</strong>. Обратите внимание: демо-версия рисуется прямо в браузере (более заметна, без Anti-OBS, без Автохода, без Антибана и без движков Lc0 / Rodent IV / Patricia).',
    demo_btn_dl: "⬇ Скачать Демо версию (.zip)",
    demo_btn_unlock: "🔓 РАЗБЛОКИРОВАТЬ ВСЕ ФУНКЦИИ",
    demo_btn_tg: "✈ Присоединиться в Telegram канал",
    demo_steps_title: "Установка Демо версии (до выхода в Chrome Web Store)",
    demo_step_1_html: "Скачайте и распакуйте архив <strong>ChessHelper_Free_Demo_Ext.zip</strong> в любую папку.",
    demo_step_2_html: "Откройте в браузере <code>chrome://extensions</code> (или <code>edge://extensions</code>) и включите <strong>Режим разработчика</strong>.",
    demo_step_3_html: "Нажмите <strong>«Загрузить распакованное расширение»</strong> и выберите распакованную папку.",
    demo_step_4_html: "Откройте Chess.com или Lichess — выберите движок (Stockfish / Maia) и любимый дизайн в окне расширения.",

    guides_kicker: "База знаний · Скриншоты со стрелками",
    guides_title: "Инструкции и частые вопросы",
    guides_desc: "Пошаговые инструкции с реальными скриншотами ChessHelper Pro, быстрый поиск по проблеме и ответы на частые вопросы. Нажмите на любой скриншот, чтобы увеличить его.",
    guides_search_ph: "Поиск по инструкциям и FAQ (например: оверлей, паника, Alt+H, мост, OBS, автоход, ключ)...",
    guides_found_lbl: "Найдено инструкций и ответов:",

    auth_kicker: "Аккаунт Google (Gmail)",
    auth_title_guest: "Вход и регистрация",
    auth_title_user: "Профиль аккаунта",
    auth_guest_desc_html:
      "Войдите или зарегистрируйтесь в 1 клик через ваш Google (Gmail) аккаунт. Пользователи со статусом <strong>Бета-тестер</strong> могут скачивать BETA-версии без лицензионного ключа, а <strong>Администраторы</strong> получают доступ к панели управления.",
    auth_beta_active: "🧪 Доступ Бета-тестера активен",
    auth_beta_active_sub: "Вы можете скачивать BETA Loader и BETA Расширение без ввода ключа.",
    auth_admin_btn: "🛡️ Открыть админ-панель",
    auth_logout: "Выйти",

    footer_sub: "Умный шахматный помощник (ПК Windows + расширение · тест Android .zip)",
    footer_new: "Новые функции",
    footer_demo: "Демо версия",
    footer_guides: "Инструкции и FAQ",
  },
  en: {
    page_title: "ChessHelper Pro — AI Chess Overlay for Chess.com, Lichess & StepChess (PC + Extension)",
    nav_demo: "Sandbox",
    nav_platforms: "Platforms",
    nav_updates: "Updates",
    nav_features: "123 Features",
    nav_free_demo: "Free Demo",
    nav_download: "Download",
    nav_faq: "FAQ",
    nav_buy_funpay: "Buy on FunPay",
    nav_download_loader: "Download Loader",
    nav_login: "Sign in",

    platform_notice_badge: "IMPORTANT",
    platform_notice_html:
      'Currently, <strong>ChessHelper Pro</strong> works <strong>ONLY on PC (Windows) + browser extension</strong> (Chrome / Edge / Firefox). For Android, there is a <strong>test .zip extension version</strong> (for Kiwi / Mises / Lemur mobile browsers).',

    hero_eyebrow: "PC ONLY (Windows) + Extension (Chrome, Edge, Firefox) · Test Android .zip · Anti-OBS Invisible",
    hero_h1_html: 'Smart chess<br /><span class="grad-text">overlay assistant</span><br />with human-like play',
    hero_sub:
      "Displays live move hints right over the board on Chess.com, Lichess, and StepChess.ru, plays naturally at your skill level, prevents blunders, features 11 visual themes, and stays completely invisible to OBS, Discord, and screen recording.",
    hero_cta_buy: "Buy Key on FunPay",
    hero_cta_demo: "Free Demo Version",
    hero_cta_download: "Download · 0.7.7.1",
    hero_cta_try: "Try Live Sandbox",
    metric_1_val: "123",
    metric_1_lbl: "built-in modules for play & analysis",
    metric_2_val: "11 themes",
    metric_2_lbl: "HUD styles with smooth animations",
    metric_3_val: "Invisible",
    metric_3_lbl: "to OBS, Discord & screen capture",
    hud_best_move: "Best Move",
    hud_alt_move: "2nd Line",
    hud_phase: "Opening / Phase",
    hud_delivery: "Delivery",
    hud_delivery_val: "FunPay Bot 24/7",

    sandbox_kicker: "Interactive Live Demo",
    sandbox_title: "Customize the overlay and test it in real time",
    sandbox_desc:
      "Pick ready-made presets, switch board positions, time control, target accuracy, arrow count, HUD theme, and Stealth Dot mode — every setting and the tension meter update live on the board.",
    ctrl_position: "Board Position",
    ctrl_mode: "Engine Mode (5 Engines + Hybrids)",
    mode_hybrid: "Hybrid (SF16 + Maia)",
    mode_stockfish: "Stockfish 16 Pro",
    mode_maia: "Maia (Human)",
    mode_lc0: "Lc0 (Neural Net)",
    mode_rodent: "Rodent IV (Personalities)",
    mode_patricia: "Patricia (Attack)",
    mode_tri_engine: "3-in-1 Blend",
    ctrl_speed: "Time Control (Delay Advisor)",
    speed_rapid: "Rapid",
    speed_blitz: "Blitz",
    speed_bullet: "Bullet",
    speed_ultrabullet: "UltraBullet",
    speed_human: "Human",
    ctrl_accuracy: "Target Accuracy",
    ctrl_arrows: "Number of Arrows",
    ctrl_theme: "Visual Theme",
    ctrl_display: "Display Options",
    tog_stealth: "Stealth Dot Mode",
    tog_ponder: "Opponent Reply (Ponder)",
    tog_threat: "Enemy Threat Arrow",
    tog_coords: "Coordinates a–h / 1–8",
    ctrl_profiles: "11 Ready Presets (Classic + Multi-Engine)",
    demo_top1: "Top-1 (Primary)",
    demo_top2: "Top-2 (Anti-Ban)",
    demo_eval_motif: "Eval / Motif",
    demo_risk_profile: "Risk Profile",

    platforms_kicker: "What's Included · PC + Extension Only (+ Test Android .zip)",
    platforms_title: "PC Desktop Overlay + Chrome, Edge & Firefox Extension",
    platforms_desc_html:
      'Currently, the main version works <strong>ONLY on PC (Windows) paired with the browser extension</strong> (<strong>Google Chrome</strong>, <strong>Microsoft Edge</strong>, and <strong>Mozilla Firefox</strong>). A separate <strong>test Android .zip extension</strong> is also available.',
    plat_win_title: "Windows PC Application",
    plat_win_desc: "Main platform. Crisp zero-lag hints rendered over the board — visible to you, completely hidden from viewers and screen capture.",
    plat_win_li1: "5 engines to choose from: calm human play (Maia) up to sharp attack (Patricia) and GM strength (SF16)",
    plat_win_li2: "Smart Anti-Blunder guard and reliable conversion of winning positions",
    plat_win_li3: "11 window & overlay visual themes with smooth animations",
    plat_win_li4: "100% invisible in OBS Studio, Discord, and Windows screen capture (Anti-OBS)",
    plat_win_li5: "Human-like Auto-Move with Bezier mouse curves, complexity pauses, and clock awareness",
    plat_win_li6: "Voice coach announcements and optional planned-loss mode every 1–12 games",

    plat_ext_title: "PC Browser Extension (Chrome, Edge, Firefox)",
    plat_ext_desc: "Required companion for the Windows PC app. Instantly bridges Chess.com, Lichess.org, and StepChess.ru.",
    plat_ext_li1: "Works in Google Chrome, Microsoft Edge, and Mozilla Firefox (plus Chromium/Gecko forks)",
    plat_ext_li2: "Instant two-way sync of settings, styles, and profiles with the PC overlay",
    plat_ext_li3: "Quick opponent scouting and real-time match safety / risk monitoring",
    plat_ext_li4: "Side drawer with live eval graph, move log, and toggleable move-quality badges",
    plat_ext_li5: "Opening book, traps radar, and 7-piece Syzygy endgame tablebase hints",
    plat_ext_li6: "Pixel-accurate board alignment at any zoom level or window size",

    plat_and_title: "Android (Test .zip Version)",
    plat_and_desc: "Experimental / test .zip browser extension for Android browsers that support extensions (Kiwi, Mises, Lemur). No native APK app yet.",
    plat_and_li1: "Status: test build (.zip extension for mobile browsers only)",
    plat_and_li2: "Compact UI adapted for phone screens",
    plat_and_li3: "Supports Chess.com and Lichess.org directly in the mobile browser",
    plat_and_li4: "For full features, 5 engines, Auto-Move & Anti-OBS, use PC + Extension",

    updates_kicker: "Update 0.7.7.1",
    updates_title: "Flawless Auto-Game, Auto-Resign Confirmation, Real Mouse Click & Anti-OBS Fix",
    updates_desc:
      "Version 0.7.7.1 fixes unexpected Auto-Game stops, repairs Auto-Resign confirmation on Chess.com, Lichess & StepChess.ru, adds real Bezier mouse clicks for UI buttons, and restores rock-solid Anti-OBS screen capture hiding.",

    features_kicker: "Complete Catalog",
    features_title: "All 123 Features in One View",
    features_desc: "Filter modules by category or search by name, parameter, or hotkey.",
    features_search_ph: "Search 123 features (e.g. Maia, anti-ban, Alt+H, automove)...",
    features_shown_lbl: "Modules shown:",

    dl_kicker: "Download · 0.7.7.1",
    dl_title: "Download ChessHelper Pro Installer",
    dl_desc:
      "Enter your license key from the FunPay bot — after verification, your PC Windows (+ extension) installer or test Android .zip download starts immediately.",
    dl_box_title: "Download for PC (Windows + Extension) or Test Android (.zip)",
    dl_box_desc_html:
      'Enter your license key below to download version <strong>0.7.7.1</strong> (currently PC Windows 7/8/8.1/10/11 + Chrome/Edge/Firefox extension only; a test Android .zip is also available).',
    dl_key_label: "License Key (FunPay)",
    dl_btn_win: "Download for Windows PC (0.7.7.1)",
    dl_btn_beta_loader: "🧪 Download BETA Loader",
    dl_btn_beta_ext: "🧩 BETA Extension (.zip)",
    dl_btn_android: "🧪 Test Android (.zip)",
    dl_btn_buy: "Buy on FunPay",
    dl_steps_title: "How to install in 3 steps",
    dl_step_1: "Complete your order on FunPay — the bot instantly sends your personal key in chat 24/7.",
    dl_step_2: "Paste your key on the left and click «Download for Windows PC (0.7.7.1)».",
    dl_step_3: "Run the downloaded loader — it installs the PC app and guides you to load the Chrome, Edge, or Firefox extension.",
    dl_step_4: "On mobile, only a test Android (.zip) extension archive is available (for Kiwi / Mises / Lemur Browser).",

    demo_tag: "Free · No Key Needed · Coming Soon to Chrome Web Store",
    demo_title: "Free Demo — PC Browser Extension (Chrome / Edge)",
    demo_desc_html:
      'Lightweight free browser extension demo for PC on <strong>Chess.com</strong> and <strong>Lichess.org</strong>. Includes <strong>Stockfish 16</strong> & <strong>Maia</strong> plus all <strong>10 visual themes & 5 arrow styles</strong>. Note: the demo renders inside the browser (no Anti-OBS, no Auto-Move, no Anti-Ban, and no Lc0 / Rodent IV / Patricia engines).',
    demo_btn_dl: "⬇ Download Free Demo (.zip)",
    demo_btn_unlock: "🔓 UNLOCK ALL FEATURES",
    demo_btn_tg: "✈ Join Telegram Channel",
    demo_steps_title: "Free Demo Installation (before Chrome Web Store release)",
    demo_step_1_html: "Download and extract <strong>ChessHelper_Free_Demo_Ext.zip</strong> into any folder.",
    demo_step_2_html: "Open <code>chrome://extensions</code> (or <code>edge://extensions</code>) and enable <strong>Developer mode</strong>.",
    demo_step_3_html: "Click <strong>«Load unpacked»</strong> and select the extracted folder.",
    demo_step_4_html: "Open Chess.com or Lichess — pick your engine (Stockfish / Maia) and visual theme in the extension popup.",

    guides_kicker: "Knowledge Base · Annotated Screenshots",
    guides_title: "Guides & Frequently Asked Questions",
    guides_desc: "Step-by-step guides with real ChessHelper Pro screenshots, instant search, and answers to common questions. Click any screenshot to zoom in.",
    guides_search_ph: "Search guides & FAQ (e.g. overlay, panic, Alt+H, bridge, OBS, automove, key)...",
    guides_found_lbl: "Guides & answers found:",

    auth_kicker: "Google Account (Gmail)",
    auth_title_guest: "Sign In / Register",
    auth_title_user: "Account Profile",
    auth_guest_desc_html:
      "Sign in with 1 click using your Google (Gmail) account. Users with the <strong>Beta Tester</strong> role can download BETA builds without a license key, and <strong>Admins</strong> get access to the admin panel.",
    auth_beta_active: "🧪 Beta Tester Access Active",
    auth_beta_active_sub: "You can download BETA Loader and BETA Extension without entering a key.",
    auth_admin_btn: "🛡️ Open Admin Panel",
    auth_logout: "Sign Out",

    footer_sub: "Smart Chess Assistant (PC Windows + Extension · Test Android .zip)",
    footer_new: "What's New",
    footer_demo: "Free Demo",
    footer_guides: "Guides & FAQ",
  },
};

export function t(key) {
  const dict = STATIC_STRINGS[currentLang] || STATIC_STRINGS.ru;
  if (key in dict) return dict[key];
  return STATIC_STRINGS.ru[key] || key;
}

export function applyStaticTranslations() {
  document.documentElement.lang = currentLang;
  document.title = t("page_title");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (k) el.textContent = t(k);
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const k = el.getAttribute("data-i18n-html");
    if (k) el.innerHTML = t(k);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const k = el.getAttribute("data-i18n-placeholder");
    if (k) el.setAttribute("placeholder", t(k));
  });

  const langBtn = document.getElementById("nav-lang-toggle");
  if (langBtn) {
    langBtn.querySelectorAll("[data-lang-opt]").forEach((span) => {
      span.classList.toggle("active", span.getAttribute("data-lang-opt") === currentLang);
    });
  }
}

export function initLanguageSwitcher() {
  const btn = document.getElementById("nav-lang-toggle");
  if (btn) {
    btn.addEventListener("click", () => {
      setLang(currentLang === "ru" ? "en" : "ru");
    });
  }
  applyStaticTranslations();
}
