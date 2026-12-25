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
    page_title: "ChessHelper Pro (Чессхелпер Про) — Спокойный шахматный помощник для Chess.com, Lichess и StepChess",
    intro_brilliant: "Бриллиантовый ход",
    intro_sound_on: "🔊 Звук хода",
    intro_sub: "Спокойный помощник для живых шахмат",
    intro_skip: "Пропустить",

    nav_demo: "Пример",
    nav_platforms: "Платформы",
    nav_updates: "Новое",
    nav_features: "123 функции",
    nav_free_demo: "Демо",
    nav_download: "Скачать",
    nav_faq: "FAQ",
    nav_support: "Поддержка",
    nav_buy_funpay: "Купить на FunPay",
    nav_download_loader: "Скачать",
    nav_login: "Войти",

    platform_notice_badge: "Важно знать",
    platform_notice_html:
      'Сейчас <strong>ChessHelper Pro</strong> работает на <strong>компьютере с Windows</strong> вместе с расширением для Chrome, Edge или Firefox. Для Android есть отдельная <strong>тестовая версия (.zip)</strong> для браузеров Kiwi, Mises и Lemur.',

    hero_eyebrow: "Windows + Chrome, Edge, Firefox · Невидим на записи экрана",
    hero_h1_html: 'Спокойный шахматный <span class="grad-text">помощник</span> прямо поверх доски',
    hero_sub:
      "Подсказывает сильные и естественные ходы на Chess.com, Lichess и StepChess.ru. Подстраивается под ваш уровень, страхует от обидных зевков и остаётся полностью невидимым для OBS, Discord и записи экрана.",
    hero_cta_buy: "Купить ключ на FunPay",
    hero_cta_demo: "Попробовать бесплатно",
    hero_cta_download: "Скачать · 0.7.7.2",
    hero_cta_try: "Покрутить доску ниже",
    metric_1_val: "123",
    metric_1_lbl: "настройки для игры, анализа и защиты",
    metric_2_val: "5 движков",
    metric_2_lbl: "от живого человеческого стиля до гроссмейстера",
    metric_3_val: "Невидим",
    metric_3_lbl: "для OBS, Discord и любой записи экрана",
    hud_best_move: "Главный ход",
    hud_alt_move: "Запасной ход",
    hud_phase: "Стадия партии",
    hud_delivery: "Выдача ключа",
    hud_delivery_val: "Бот FunPay 24/7",

    sandbox_kicker: "Интерактивный пример",
    sandbox_title: "Посмотрите, как подсказки выглядят на доске",
    sandbox_desc:
      "Попробуйте поменять позицию, стиль игры, точность или оформление — доска справа сразу обновится и покажет, какие стрелки и советы вы увидите во время реальной партии.",
    ctrl_position: "Позиция на доске",
    ctrl_mode: "Стиль игры (5 движков)",
    mode_hybrid: "Гибрид (живой + точный)",
    mode_stockfish: "Stockfish 16 (максимум)",
    mode_maia: "Maia (как человек)",
    mode_lc0: "Lc0 (интуиция)",
    mode_rodent: "Rodent IV (Таль / Карпов)",
    mode_patricia: "Patricia (острая атака)",
    mode_tri_engine: "Смешанный 3-в-1",
    ctrl_speed: "Контроль времени (подсказка пауз)",
    speed_rapid: "Рапид",
    speed_blitz: "Блиц",
    speed_bullet: "Пуля",
    speed_ultrabullet: "Ультрапуля",
    speed_human: "Спокойный темп",
    ctrl_accuracy: "Уровень игры (точность)",
    ctrl_arrows: "Сколько вариантов показывать",
    ctrl_arrow_style: "Вид стрелок на доске",
    arrow_chesscom: "Chess.com",
    arrow_classic: "Классика",
    arrow_minimal: "Минимал",
    ctrl_theme: "Оформление верхней панели",
    ctrl_display: "Дополнительные подсказки",
    tog_stealth: "Только точка вместо стрелки",
    tog_ponder: "Ответ соперника",
    tog_threat: "Угроза соперника",
    tog_coords: "Подписи клеток a–h",
    ctrl_profiles: "Готовые наборы настроек в 1 клик",
    demo_top1: "Основной ход",
    demo_top2: "Безопасная альтернатива",
    demo_eval_motif: "Идея позиции",
    demo_risk_profile: "Уровень заметности",

    platforms_kicker: "Как это устроено",
    platforms_title: "Программа на компьютер + лёгкое расширение для браузера",
    platforms_desc_html:
      'Основная версия работает на <strong>Windows</strong> вместе с расширением для <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong> или <strong>Mozilla Firefox</strong>. Для Android есть отдельная <strong>тестовая сборка (.zip)</strong>.',
    plat_win_title: "Программа для Windows",
    plat_win_desc: "Главное приложение: рисует аккуратные стрелки прямо поверх доски без тормозов — вы всё видите, а зрители на стриме и записи экрана нет.",
    plat_win_li1: "5 разных стилей игры — от спокойного любителя до острой атаки и гроссмейстера",
    plat_win_li2: "Защита от обидных зевков и уверенное доведение выигранных партий",
    plat_win_li3: "11 тем оформления окна и оверлея с плавными анимациями",
    plat_win_li4: "Полная невидимость в OBS, Discord и при записи экрана",
    plat_win_li5: "Естественный автоход с человеческими паузами и учётом ваших часов",
    plat_win_li6: "Голосовые подсказки и возможность иногда специально уступать для естественной статистики",

    plat_ext_title: "Расширение для браузера",
    plat_ext_desc: "Связывает сайт с программой на ПК. Поддерживает Chess.com, Lichess.org и StepChess.ru сразу после установки.",
    plat_ext_li1: "Работает в Chrome, Edge и Firefox (а также в браузерах на их основе)",
    plat_ext_li2: "Мгновенно передаёт позицию с доски в программу — без задержек",
    plat_ext_li3: "Показывает статистику соперника и следит за безопасностью вашей партии",
    plat_ext_li4: "Удобная боковая панель с графиком перевеса и историей ходов",
    plat_ext_li5: "Подсказывает названия дебютов, ловушки и точные окончания",
    plat_ext_li6: "Точно подстраивает стрелки под любой размер окна и масштаб страницы",

    plat_and_title: "Android (тестовая версия)",
    plat_and_desc: "Облегчённое расширение в формате .zip для мобильных браузеров Kiwi, Mises и Lemur. Отдельного APK-приложения пока нет.",
    plat_and_li1: "Статус: тестовая сборка в виде расширения для браузера телефона",
    plat_and_li2: "Компактное меню, удобное для небольшого экрана",
    plat_and_li3: "Работает на Chess.com и Lichess.org прямо в мобильном браузере",
    plat_and_li4: "Если нужны все 5 движков, автоход и невидимость на записи — используйте версию для ПК",

    updates_kicker: "Обновление 0.7.7.2",
    updates_title: "Что улучшили в последних версиях",
    updates_desc:
      "Мы убрали всё, что могло мешать во время игры: починили автопартию и автосдачу, сделали нажатия кнопок похожими на живого человека, улучшили стрелки и укрепили невидимость на записи экрана.",

    upd_1_tag: "0.7.7.2 · Главное в этом обновлении",
    upd_1_title: "Точный оверлей на любом DPI, стабильная связь и автопартия в расширении",
    upd_1_desc: "Исправлены все причины смещения оверлея и обрыва связи с браузером — стрелки ложатся ровно на доску при любом масштабе экрана (100–200%), а автопартия работает прямо в расширении.",
    upd_1_li1_html: "<strong>Точное наложение на доску (DPI 125–200%)</strong> — устранён рассинхрон координат Windows DPI между окном и оверлеем, стрелки и калибратор больше не смещаются",
    upd_1_li2_html: "<strong>Без обрывов связи с браузером</strong> — устранён цикл фоновой перезагрузки расширения, отключавший чтение доски, улучшен поиск доски и работа в F11",
    upd_1_li3_html: "<strong>Автономная автопартия в расширении</strong> — управление и клики прямо из попапа Chrome/Edge/Firefox + надёжная автосдача на Chess.com, Lichess и StepChess.ru",
    upd_1_li4_html: "<strong>Гарантированная невидимость (Anti-OBS)</strong> — скрытие подсказок и панели от OBS, Discord и скриншотов перепроверяется сразу после открытия окна",

    upd_2_tag: "0.7.6 · Аккуратные стрелки и оценки",
    upd_2_title: "Ровные стрелки без стыков и 6 понятных значков оценки",
    upd_2_desc: "Каждая стрелка теперь рисуется целиком, включая ход конём буквой «Г», а рядом сразу видно, насколько хорош или опасен ход.",
    upd_2_li1_html: "<strong>Чистый стиль Chess.com по умолчанию</strong> — спокойная полупрозрачная стрелка без лишних кругов и визуального шума",
    upd_2_li2_html: "<strong>6 значков оценки ходов</strong> — блестящий (<code>!!</code>), отличный (<code>!</code>), лучший (<code>★</code>), неточность (<code>?</code>), упущение (<code>×</code>) и зевок (<code>??</code>)",
    upd_2_li3_html: "<strong>Режим 3 стрелок сразу</strong> — зелёная (лучший ход), жёлтая (средний) и красная (опасная ошибка)",
    upd_2_li4_html: "<strong>Шансы на победу и язык RU / EN</strong> — наглядная полоса вероятностей и переключение интерфейса на русский или английский",

    upd_3_tag: "0.7.6 · Премувы и контроль угроз",
    upd_3_title: "Гибкие премувы, радар мата и 90+ дебютных гамбитов",
    upd_3_desc: "Больше контроля над темпом игры и мгновенные предупреждения, когда на доске появляется скрытый мат.",
    upd_3_li1_html: "<strong>Настройка частоты премувов (0–100%)</strong> — можно выбрать, как часто программа делает быстрый предход, или полностью выключить его",
    upd_3_li2_html: "<strong>Радар мата (от 1 до 8 ходов)</strong> — заранее предупреждает, если мат грозит вам или вы сами можете заматовать соперника",
    upd_3_li3_html: "<strong>База из 90+ гамбитов и ловушек</strong> — аккуратная плашка в углу доски подскажет, какой дебют сейчас разыгран",
    upd_3_li4_html: "<strong>Чистая работа на всех трёх сайтах</strong> — Chess.com, Lichess.org и StepChess.ru без срабатываний в задачах и анализе",

    upd_4_tag: "Удобство и скорость",
    upd_4_title: "Быстрые профили в 1 клик и режим для слабых ноутбуков",
    upd_4_desc: "Не нужно разбираться в десятках ползунков — выберите готовый сценарий под свой компьютер и стиль игры.",
    upd_4_li1_html: "<strong>4 быстрые кнопки настройки</strong> — «Слабый ноутбук», «Ультрапуля», «Максимальная защита» и «Включить лучшее»",
    upd_4_li2_html: "<strong>Бережный режим для ноутбука</strong> — снижает нагрузку на процессор и отключает лишние анимации в один клик",
    upd_4_li3_html: "<strong>Поддержка всех версий Windows</strong> — работает на Windows 7, 8, 8.1, 10 и 11 с браузерами Chrome, Edge и Firefox",

    aria_close: "Закрыть",
    aria_support: "Поддержка",
    aria_theme_to_light: "Включить светлую тему",
    aria_theme_to_dark: "Включить тёмную тему",

    features_kicker: "Полный список возможностей",
    features_title: "Все 123 функции — найдите нужную за секунду",
    features_desc: "Выбирайте раздел или просто напишите в поиске, что вам нужно — например, «зевки», «автоход», «OBS» или горячую клавишу.",
    features_search_ph: "Найти функцию (например: зевки, Maia, автоход, Alt+H)...",
    features_shown_lbl: "Показано функций:",

    dl_kicker: "Установка · версия 0.7.7.2",
    dl_title: "Скачать ChessHelper Pro",
    dl_desc:
      "Вставьте ключ, который прислал бот FunPay — сразу начнётся загрузка установщика для Windows (или тестовой версии для Android).",
    dl_box_title: "Загрузка по вашему ключу",
    dl_box_desc_html:
      'Введите ключ ниже, чтобы скачать установщик версии <strong>0.7.7.2</strong> для Windows 7/8/8.1/10/11 (внутри сразу есть программа и расширение для Chrome, Edge и Firefox).',
    dl_key_label: "Ваш ключ с FunPay",
    dl_btn_win: "Скачать для Windows (0.7.7.2)",
    dl_btn_beta_loader: "BETA для Windows",
    dl_btn_beta_ext: "BETA расширение (.zip)",
    dl_btn_android: "Тест Android (.zip)",
    dl_btn_buy: "Купить на FunPay",
    dl_steps_title: "Установка за 3 простых шага",
    dl_step_1: "Оплатите заказ на FunPay — бот автоматически пришлёт ключ в чат за пару секунд.",
    dl_step_2: "Вставьте ключ в поле слева и нажмите «Скачать для Windows».",
    dl_step_3: "Запустите скачанный файл — он сам установит программу и по шагам покажет, как подключить расширение в вашем браузере.",
    dl_step_4: "Для телефона можно скачать тестовый архив Android (.zip) — он устанавливается в Kiwi, Mises или Lemur Browser.",

    demo_tag: "Бесплатно · Без ключа · Можно проверить прямо сейчас",
    demo_title: "Бесплатное демо для Chrome и Edge",
    demo_desc_html:
      'Хотите сначала посмотреть, как всё работает? Скачайте бесплатное расширение для <strong>Chess.com</strong> и <strong>Lichess.org</strong>. Внутри доступны движки <strong>Stockfish 16</strong> и <strong>Maia</strong>, а также все темы оформления. Обратите внимание: в демо нет невидимости от записи экрана (Anti-OBS), автохода и части расширенных функций.',
    demo_btn_dl: "Скачать бесплатное демо (.zip)",
    demo_btn_unlock: "Открыть полную версию",
    demo_btn_tg: "Наш Telegram-канал",
    demo_steps_title: "Как поставить демо за минуту",
    demo_step_1_html: "Скачайте и распакуйте архив <strong>ChessHelper_Free_Demo_Ext.zip</strong> в любую удобную папку.",
    demo_step_2_html: "Откройте в браузере страницу <code>chrome://extensions</code> (или <code>edge://extensions</code>) и включите <strong>Режим разработчика</strong>.",
    demo_step_3_html: "Нажмите <strong>«Загрузить распакованное расширение»</strong> и укажите распакованную папку.",
    demo_step_4_html: "Откройте Chess.com или Lichess — выберите стиль игры и оформление прямо в окне расширения.",

    guides_kicker: "Помощь с картинками",
    guides_title: "Понятные инструкции и ответы на вопросы",
    guides_desc: "Собрали ответы на самые частые вопросы с наглядными скриншотами. Нажмите на любую картинку, чтобы открыть её крупнее.",
    guides_search_ph: "Найти ответ (например: нет стрелок, паника, OBS, автоход, ключ)...",
    guides_found_lbl: "Найдено ответов:",

    auth_kicker: "Вход через Google",
    auth_title_guest: "Ваш аккаунт",
    auth_title_user: "Профиль аккаунта",
    auth_guest_desc_html:
      "Войдите в 1 клик через ваш аккаунт Google (Gmail). Если у вас есть статус <strong>Бета-тестера</strong>, вы сможете скачивать новые тестовые сборки без ввода ключа.",
    auth_beta_active: "Доступ Бета-тестера активен",
    auth_beta_active_sub: "Можно скачивать BETA для Windows и расширение без ключа.",
    auth_admin_btn: "Открыть админ-панель",
    auth_logout: "Выйти",

    footer_sub: "Спокойный шахматный помощник для Windows + браузера",
    footer_replay_intro: "Повторить анимацию",
    footer_new: "Что нового",
    footer_demo: "Бесплатное демо",
    footer_guides: "Помощь и FAQ",

    support_fab: "Поддержка",
    support_kicker: "Мы на связи",
    support_title: "Написать в поддержку",
    support_tab_write: "Новое сообщение",
    support_tab_history: "Мои обращения",
    support_topic_lbl: "О чём вопрос",
    sup_t_help: "Вопрос",
    sup_t_overlay: "Оверлей / стрелки",
    sup_t_key: "Ключ и оплата",
    sup_t_bug: "Ошибка",
    sup_t_idea: "Идея",
    support_name_lbl: "Имя (необязательно)",
    support_name_ph: "Александр",
    support_contact_lbl: "Telegram / Email / FunPay *",
    support_contact_ph: "@username или почта",
    support_msg_lbl: "Сообщение *",
    support_msg_ph: "Опишите проблему или вопрос — мы получим сообщение сразу и ответим сюда или в ваш контакт.",
    support_send: "Отправить сообщение",
    support_hist_note: "Здесь появятся ваши сообщения и ответы.",
    support_refresh: "Обновить",
    support_alt_tg: "Нужен быстрый ответ?",
  },
  en: {
    page_title: "ChessHelper Pro — Calm Chess Assistant for Chess.com, Lichess & StepChess",
    intro_brilliant: "Brilliant move",
    intro_sound_on: "🔊 Move sound",
    intro_sub: "A calm assistant for natural chess",
    intro_skip: "Skip",

    nav_demo: "Preview",
    nav_platforms: "Platforms",
    nav_updates: "Updates",
    nav_features: "123 Features",
    nav_free_demo: "Free Demo",
    nav_download: "Download",
    nav_faq: "FAQ",
    nav_support: "Support",
    nav_buy_funpay: "Buy on FunPay",
    nav_download_loader: "Download",
    nav_login: "Sign in",

    platform_notice_badge: "Good to know",
    platform_notice_html:
      'Currently, <strong>ChessHelper Pro</strong> runs on <strong>Windows PC</strong> together with our Chrome, Edge, or Firefox extension. A separate <strong>test Android (.zip)</strong> extension is available for Kiwi, Mises, and Lemur browsers.',

    hero_eyebrow: "Windows + Chrome, Edge, Firefox · Invisible on screen capture",
    hero_h1_html: 'A calm chess <span class="grad-text">assistant</span> right over your board',
    hero_sub:
      "Suggests strong, natural moves on Chess.com, Lichess, and StepChess.ru. Adapts to your rating, protects against blunders, and stays completely invisible to OBS, Discord, and screen recording.",
    hero_cta_buy: "Buy Key on FunPay",
    hero_cta_demo: "Try Free Demo",
    hero_cta_download: "Download · 0.7.7.2",
    hero_cta_try: "Try the board below",
    metric_1_val: "123",
    metric_1_lbl: "settings for play, analysis & safety",
    metric_2_val: "5 engines",
    metric_2_lbl: "from human-like play to grandmaster strength",
    metric_3_val: "Invisible",
    metric_3_lbl: "to OBS, Discord & any screen capture",
    hud_best_move: "Main Move",
    hud_alt_move: "Alternative",
    hud_phase: "Game Phase",
    hud_delivery: "Key Delivery",
    hud_delivery_val: "FunPay Bot 24/7",

    sandbox_kicker: "Interactive Preview",
    sandbox_title: "See how hints look right on the board",
    sandbox_desc:
      "Switch positions, play styles, accuracy, or panel themes — the board on the right updates instantly so you can see exactly what you get during a real game.",
    ctrl_position: "Board Position",
    ctrl_mode: "Play Style (5 Engines)",
    mode_hybrid: "Hybrid (Human + Accurate)",
    mode_stockfish: "Stockfish 16 (Max)",
    mode_maia: "Maia (Human-like)",
    mode_lc0: "Lc0 (Intuition)",
    mode_rodent: "Rodent IV (Tal / Karpov)",
    mode_patricia: "Patricia (Sharp Attack)",
    mode_tri_engine: "3-in-1 Blend",
    ctrl_speed: "Time Control (Pause Advisor)",
    speed_rapid: "Rapid",
    speed_blitz: "Blitz",
    speed_bullet: "Bullet",
    speed_ultrabullet: "UltraBullet",
    speed_human: "Calm Pace",
    ctrl_accuracy: "Skill Level (Accuracy)",
    ctrl_arrows: "Move Suggestions Shown",
    ctrl_arrow_style: "Board Arrow Style",
    arrow_chesscom: "Chess.com",
    arrow_classic: "Classic",
    arrow_minimal: "Minimal",
    ctrl_theme: "Top Panel Theme",
    ctrl_display: "Extra Hints",
    tog_stealth: "Subtle dot instead of arrow",
    tog_ponder: "Expected opponent reply",
    tog_threat: "Opponent's main threat",
    tog_coords: "Square labels a–h",
    ctrl_profiles: "One-Click Ready Presets",
    demo_top1: "Primary Move",
    demo_top2: "Safe Alternative",
    demo_eval_motif: "Position Idea",
    demo_risk_profile: "Visibility Level",

    platforms_kicker: "How It Works",
    platforms_title: "Windows desktop app + lightweight browser extension",
    platforms_desc_html:
      'The main version runs on <strong>Windows</strong> paired with the extension for <strong>Google Chrome</strong>, <strong>Microsoft Edge</strong>, or <strong>Mozilla Firefox</strong>. A separate <strong>test Android (.zip)</strong> build is also available.',
    plat_win_title: "Windows Desktop App",
    plat_win_desc: "The main app draws clean arrows right over your board with zero lag — visible to you, invisible to viewers and recordings.",
    plat_win_li1: "5 distinct play styles — from relaxed human play to sharp attack and GM strength",
    plat_win_li2: "Blunder protection and confident conversion of winning positions",
    plat_win_li3: "11 window & overlay themes with smooth animations",
    plat_win_li4: "Completely invisible in OBS, Discord, and Windows screen capture",
    plat_win_li5: "Natural auto-move with human pauses and clock awareness",
    plat_win_li6: "Voice hints and optional planned-loss mode for natural stats",

    plat_ext_title: "Browser Extension",
    plat_ext_desc: "Connects the website to the Windows app. Works on Chess.com, Lichess.org, and StepChess.ru right away.",
    plat_ext_li1: "Supports Chrome, Edge, and Firefox (plus compatible browsers)",
    plat_ext_li2: "Instantly sends the board state to the desktop app with no delay",
    plat_ext_li3: "Shows opponent stats and monitors game safety in real time",
    plat_ext_li4: "Handy side panel with evaluation graph and move history",
    plat_ext_li5: "Opening names, traps radar, and exact endgame guidance",
    plat_ext_li6: "Aligns arrows accurately at any window size or zoom level",

    plat_and_title: "Android (Test Version)",
    plat_and_desc: "Lightweight .zip extension for mobile browsers (Kiwi, Mises, Lemur). No native APK app yet.",
    plat_and_li1: "Status: test build as a mobile browser extension",
    plat_and_li2: "Compact menu tailored for smaller phone screens",
    plat_and_li3: "Works on Chess.com and Lichess.org directly in the browser",
    plat_and_li4: "For all 5 engines, auto-move, and Anti-OBS, use the Windows version",

    updates_kicker: "Update 0.7.7.2",
    updates_title: "What we improved in recent updates",
    updates_desc:
      "We ironed out everything that could interrupt a game: fixed auto-game and auto-resign, added natural mouse clicks for buttons, refined arrows, and strengthened screen-capture hiding.",

    upd_1_tag: "0.7.7.2 · Highlights in this update",
    upd_1_title: "Pixel-accurate overlay at any DPI, rock-solid bridge & built-in extension auto-game",
    upd_1_desc: "Fixed overlay misalignment on scaled Windows displays and bridge drops — arrows align cleanly on 100–200% DPI screens, and auto-game runs natively inside the extension.",
    upd_1_li1_html: "<strong>Exact board alignment (125–200% DPI)</strong> — fixed Windows DPI coordinate mismatch between the main window and overlay so arrows and calibration never drift",
    upd_1_li2_html: "<strong>Zero bridge disconnects</strong> — fixed the background extension reload loop that broke board reading, improved board detection and F11 fullscreen support",
    upd_1_li3_html: "<strong>Extension-native auto-game</strong> — full controls and direct clicking from the Chrome/Edge/Firefox popup plus reliable auto-resign on Chess.com, Lichess, and StepChess.ru",
    upd_1_li4_html: "<strong>Guaranteed invisibility (Anti-OBS)</strong> — hiding hints and the panel from OBS, Discord, and screenshots is re-verified right after the window opens",

    upd_2_tag: "0.7.6 · Seamless arrows & ratings",
    upd_2_title: "Smooth seamless arrows & 6 clear move-quality badges",
    upd_2_desc: "Every arrow is now drawn as one seamless shape — including L-shaped knight moves — with instant feedback on how strong or risky a move is.",
    upd_2_li1_html: "<strong>Clean Chess.com style by default</strong> — calm translucent arrows with no extra circles or visual clutter",
    upd_2_li2_html: "<strong>6 move-quality badges</strong> — brilliant (<code>!!</code>), great (<code>!</code>), best (<code>★</code>), inaccuracy (<code>?</code>), miss (<code>×</code>), and blunder (<code>??</code>)",
    upd_2_li3_html: "<strong>3-arrow mode at once</strong> — green (best move), yellow (average), and red (dangerous mistake)",
    upd_2_li4_html: "<strong>Win chances & RU / EN interface</strong> — clear probability bar plus instant switching between Russian and English",

    upd_3_tag: "0.7.6 · Premoves & threat control",
    upd_3_title: "Flexible premoves, mate radar & 90+ opening gambits",
    upd_3_desc: "More control over game tempo and instant alerts whenever a hidden checkmate appears on the board.",
    upd_3_li1_html: "<strong>Premove frequency (0–100%)</strong> — choose how often quick premoves are played, or turn them off completely",
    upd_3_li2_html: "<strong>Mate radar (1 to 8 moves)</strong> — warns in advance when you face mate or have a forced mate yourself",
    upd_3_li3_html: "<strong>90+ gambits & traps database</strong> — a neat corner pill tells you which opening is currently on the board",
    upd_3_li4_html: "<strong>Clean operation across all 3 sites</strong> — Chess.com, Lichess.org, and StepChess.ru with zero false triggers in puzzles or analysis",

    upd_4_tag: "Ease & speed",
    upd_4_title: "One-click quick presets & low-spec laptop mode",
    upd_4_desc: "No need to tweak dozens of sliders — pick a ready-made setup tailored to your PC and playstyle.",
    upd_4_li1_html: "<strong>4 quick setup buttons</strong> — «Low-Spec Laptop», «UltraBullet», «Maximum Safety», and «Enable Best»",
    upd_4_li2_html: "<strong>Laptop-friendly mode</strong> — lowers CPU load and turns off extra animations in one click",
    upd_4_li3_html: "<strong>Full Windows support</strong> — works on Windows 7, 8, 8.1, 10, and 11 with Chrome, Edge, and Firefox",

    aria_close: "Close",
    aria_support: "Support",
    aria_theme_to_light: "Switch to light theme",
    aria_theme_to_dark: "Switch to dark theme",

    features_kicker: "Full Feature List",
    features_title: "All 123 features — find what you need in a second",
    features_desc: "Filter by category or search in plain words — like blunders, automove, OBS, or a hotkey.",
    features_search_ph: "Search features (e.g. Maia, automove, OBS, Alt+H)...",
    features_shown_lbl: "Features shown:",

    dl_kicker: "Setup · Version 0.7.7.2",
    dl_title: "Download ChessHelper Pro",
    dl_desc:
      "Paste the key from the FunPay bot — your Windows installer (or test Android .zip) will start downloading immediately.",
    dl_box_title: "Download with your key",
    dl_box_desc_html:
      'Enter your key below to download version <strong>0.7.7.2</strong> for Windows 7/8/8.1/10/11 (includes both the app and the Chrome/Edge/Firefox extension).',
    dl_key_label: "Your FunPay Key",
    dl_btn_win: "Download for Windows (0.7.7.2)",
    dl_btn_beta_loader: "BETA for Windows",
    dl_btn_beta_ext: "BETA Extension (.zip)",
    dl_btn_android: "Test Android (.zip)",
    dl_btn_buy: "Buy on FunPay",
    dl_steps_title: "Install in 3 simple steps",
    dl_step_1: "Complete your order on FunPay — the bot sends your key in chat within seconds 24/7.",
    dl_step_2: "Paste the key on the left and click «Download for Windows».",
    dl_step_3: "Run the downloaded file — it installs the app and guides you through enabling the browser extension.",
    dl_step_4: "On mobile, you can download the test Android (.zip) extension for Kiwi, Mises, or Lemur Browser.",

    demo_tag: "Free · No Key Needed · Try Right Now",
    demo_title: "Free Demo for Chrome & Edge",
    demo_desc_html:
      'Want to see how it feels first? Download the free browser extension for <strong>Chess.com</strong> and <strong>Lichess.org</strong>. Includes <strong>Stockfish 16</strong>, <strong>Maia</strong>, and all themes. Note: the free demo does not include Anti-OBS invisibility, Auto-Move, or advanced engines.',
    demo_btn_dl: "Download Free Demo (.zip)",
    demo_btn_unlock: "Unlock Full Version",
    demo_btn_tg: "Our Telegram Channel",
    demo_steps_title: "Install the demo in one minute",
    demo_step_1_html: "Download and unzip <strong>ChessHelper_Free_Demo_Ext.zip</strong> into any folder.",
    demo_step_2_html: "Open <code>chrome://extensions</code> (or <code>edge://extensions</code>) and enable <strong>Developer mode</strong>.",
    demo_step_3_html: "Click <strong>«Load unpacked»</strong> and choose the extracted folder.",
    demo_step_4_html: "Open Chess.com or Lichess — pick your play style and theme right in the extension popup.",

    guides_kicker: "Visual Help",
    guides_title: "Clear guides & answers to common questions",
    guides_desc: "We gathered step-by-step answers with annotated screenshots. Click any image to zoom in.",
    guides_search_ph: "Search answers (e.g. no arrows, panic, OBS, automove, key)...",
    guides_found_lbl: "Answers found:",

    auth_kicker: "Google Sign-In",
    auth_title_guest: "Your Account",
    auth_title_user: "Account Profile",
    auth_guest_desc_html:
      "Sign in in 1 click with your Google (Gmail) account. If you have <strong>Beta Tester</strong> status, you can download test builds without entering a key.",
    auth_beta_active: "Beta Tester Access Active",
    auth_beta_active_sub: "You can download BETA for Windows and the extension without a key.",
    auth_admin_btn: "Open Admin Panel",
    auth_logout: "Sign Out",

    footer_sub: "Calm chess assistant for Windows + browser",
    footer_replay_intro: "Replay animation",
    footer_new: "What's New",
    footer_demo: "Free Demo",
    footer_guides: "Help & FAQ",

    support_fab: "Support",
    support_kicker: "We're here to help",
    support_title: "Contact Support",
    support_tab_write: "New Message",
    support_tab_history: "My Tickets",
    support_topic_lbl: "Topic",
    sup_t_help: "Question",
    sup_t_overlay: "Overlay / arrows",
    sup_t_key: "Key & payment",
    sup_t_bug: "Bug",
    sup_t_idea: "Idea",
    support_name_lbl: "Name (optional)",
    support_name_ph: "Alex",
    support_contact_lbl: "Telegram / Email / FunPay *",
    support_contact_ph: "@username or email",
    support_msg_lbl: "Message *",
    support_msg_ph: "Describe your issue or question — we'll receive it right away and reply here or to your contact.",
    support_send: "Send Message",
    support_hist_note: "Your sent messages and replies appear here.",
    support_refresh: "Refresh",
    support_alt_tg: "Need a quick chat?",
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

  document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const k = el.getAttribute("data-i18n-aria-label");
    if (k) el.setAttribute("aria-label", t(k));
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
