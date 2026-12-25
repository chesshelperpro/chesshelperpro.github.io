import { SITE_CONFIG } from "./config.js?v=0.7.5-3";

const AUTH_KEY = "ch_user_session";
const LANG_KEY = "chp_site_lang";
const BLOCKED_CALLBACK_PORTS = new Set([8765, 8787]);

function detectLang() {
  try {
    const q = (new URLSearchParams(window.location.search).get("lang") || "").toLowerCase();
    if (q === "en" || q === "ru") return q;
  } catch {}
  try {
    const saved = (localStorage.getItem(LANG_KEY) || "").toLowerCase();
    if (saved === "en" || saved === "ru") return saved;
  } catch {}
  try {
    return /^(ru|be|uk|kk)\b/.test((navigator.language || "ru").toLowerCase()) ? "ru" : "en";
  } catch {
    return "ru";
  }
}

let currentLang = detectLang();
const isEn = () => currentLang === "en";

const DA_STR = {
  ru: {
    page_title: "Вход в приложение ChessHelper Pro — Google (Gmail)",
    title: "Вход в приложение и загрузчик",
    home: "На сайт",
    desc: 'Авторизуйтесь через Google (Gmail). Аккаунты со статусом <strong>Бета-тестер</strong> могут скачивать и запускать BETA-версию без лицензионного ключа.',
    loading: "Инициализация Google Auth...",
    beta_warn: 'У этого аккаунта пока нет статуса <strong>Бета-тестера</strong>. Попросите администратора выдать его в админ-панели, иначе вход в BETA без ключа будет отклонён.',
    send_to_app: "Передать вход в приложение →",
    copy_token: "Скопировать токен входа",
    switch_acc: "Сменить аккаунт",
  },
  en: {
    page_title: "Sign in to ChessHelper Pro — Google (Gmail)",
    title: "Sign in to App & Loader",
    home: "Website",
    desc: 'Sign in with Google (Gmail). Accounts with <strong>Beta Tester</strong> status can download and launch the BETA version without a license key.',
    loading: "Initializing Google Auth...",
    beta_warn: 'This account does not have <strong>Beta Tester</strong> status yet. Ask an administrator to grant it in the admin panel, otherwise BETA sign-in without a key will be declined.',
    send_to_app: "Send sign-in to app →",
    copy_token: "Copy sign-in token",
    switch_acc: "Switch account",
  },
};

function applyLang() {
  const dict = DA_STR[currentLang] || DA_STR.ru;
  document.documentElement.lang = currentLang;
  document.title = dict.page_title;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (k && dict[k]) el.textContent = dict[k];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const k = el.getAttribute("data-i18n-html");
    if (k && dict[k]) el.innerHTML = dict[k];
  });
  const toggleBtn = document.getElementById("da-lang-toggle");
  if (toggleBtn) toggleBtn.textContent = isEn() ? "EN / ru" : "RU / en";
}

let lastUser = null;
const params = new URLSearchParams(window.location.search);
const rawPort = (params.get("port") || "").trim();
const portNum = /^\d{4,5}$/.test(rawPort) ? Number(rawPort) : 0;
const stateVal = (params.get("state") || "").trim();
const validCallback =
  Number.isInteger(portNum) &&
  portNum >= 1024 &&
  portNum <= 65535 &&
  !BLOCKED_CALLBACK_PORTS.has(portNum) &&
  /^[A-Za-z0-9_-]{16,128}$/.test(stateVal);

const base = (SITE_CONFIG.workerBaseUrl || "").replace(/\/+$/, "");
const viewLoading = document.getElementById("view-loading");
const viewGuest = document.getElementById("view-guest");
const viewUser = document.getElementById("view-user");
const statusEl = document.getElementById("status-msg");
const portHintEl = document.getElementById("callback-port-hint");

let googleClientId = "";
let currentToken = localStorage.getItem(AUTH_KEY) || "";
let gsiInited = false;
let gsiPollTimer = null;

function safeImageUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const u = new URL(trimmed);
    return u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
}

async function safeReadJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function showStatus(text, kind = "") {
  if (!text) {
    statusEl.className = "loader-status";
    statusEl.textContent = "";
    return;
  }
  statusEl.textContent = text;
  statusEl.className = `loader-status show ${kind}`;
}

function sendTokenToDesktop(token) {
  if (!validCallback) {
    showStatus(
      isEn()
        ? "Open this page from the «Sign in with Google» button inside the app or loader (or copy the token manually)."
        : "Откройте эту страницу из кнопки «Войти через Google» внутри приложения или загрузчика (или скопируйте токен вручную).",
      "err"
    );
    return;
  }
  showStatus(
    isEn()
      ? `Sending sign-in to the app (127.0.0.1:${portNum})...`
      : `Отправка авторизации в приложение (127.0.0.1:${portNum})...`,
    "ok"
  );
  const form = document.getElementById("callback-form");
  form.action = `http://127.0.0.1:${portNum}/callback`;
  document.getElementById("cb-state").value = stateVal;
  document.getElementById("cb-token").value = token;
  form.submit();
}

function renderUser(user) {
  lastUser = user;
  viewLoading.className = "loader-status";
  viewGuest.hidden = true;
  viewUser.hidden = false;

  const av = document.getElementById("u-avatar");
  const safePic = safeImageUrl(user.picture);
  if (safePic) {
    av.src = safePic;
    av.hidden = false;
  } else {
    av.removeAttribute("src");
    av.hidden = true;
  }

  document.getElementById("u-name").textContent = user.name || user.email || (isEn() ? "Account" : "Аккаунт");
  document.getElementById("u-email").textContent = user.email || "";

  const chips = [];
  if (user.role === "owner") chips.push(`<span class="role-chip owner">${isEn() ? "👑 Owner" : "👑 Владелец"}</span>`);
  else if (user.role === "admin") chips.push(`<span class="role-chip admin">${isEn() ? "🛡️ Admin" : "🛡️ Администратор"}</span>`);
  else chips.push(`<span class="role-chip">${isEn() ? "👤 User" : "👤 Пользователь"}</span>`);
  if (user.beta_tester || user.role === "owner") {
    chips.push(`<span class="role-chip beta">${isEn() ? "🧪 Beta Tester" : "🧪 Бета-тестер"}</span>`);
  }
  document.getElementById("u-badges").innerHTML = chips.join("");
  document.getElementById("u-beta-warning").hidden = Boolean(user.can_download_beta);

  const sendBtn = document.getElementById("btn-send-to-app");
  sendBtn.hidden = !validCallback;
  if (portHintEl) {
    if (validCallback) {
      portHintEl.textContent = isEn()
        ? `Sign-in will be sent to local port 127.0.0.1:${portNum}.`
        : `Вход будет передан на локальный порт 127.0.0.1:${portNum}.`;
      portHintEl.hidden = false;
    } else {
      portHintEl.hidden = true;
    }
  }
}

function renderGuest() {
  lastUser = null;
  viewLoading.className = "loader-status";
  viewUser.hidden = true;
  viewGuest.hidden = false;
  if (portHintEl) portHintEl.hidden = true;
  ensureGsiRendered();
}

async function onGoogleCredential(resp) {
  const credential = resp?.credential;
  if (!credential) {
    showStatus(isEn() ? "Google did not return a sign-in token." : "Google не вернул токен входа.", "err");
    return;
  }
  showStatus(isEn() ? "Verifying Google account..." : "Проверка Google-аккаунта на сервере...", "");
  try {
    const res = await fetch(`${base}/api/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok || !data.token) {
      showStatus(isEn() ? `Sign-in error: ${data?.err || res.status}` : `Ошибка входа: ${data?.err || res.status}`, "err");
      return;
    }
    currentToken = data.token;
    localStorage.setItem(AUTH_KEY, currentToken);
    renderUser(data.user);
    if (validCallback) {
      if (data.user?.is_admin) {
        showStatus(
          isEn()
            ? `Signed in! Confirm sending admin access to the local app (127.0.0.1:${portNum}) by clicking the button above.`
            : `Вход выполнен! Подтвердите передачу прав администратора в локальное приложение (127.0.0.1:${portNum}), нажав кнопку выше.`,
          "ok"
        );
      } else {
        sendTokenToDesktop(currentToken);
      }
    } else {
      showStatus(
        isEn()
          ? "Signed in! Copy the token below if you opened this page manually."
          : "Вход выполнен! Скопируйте токен ниже, если открывали страницу вручную.",
        "ok"
      );
    }
  } catch {
    showStatus(isEn() ? "Could not reach the authentication server." : "Ошибка связи с сервером авторизации.", "err");
  }
}

function tryRenderGsi() {
  const box = document.getElementById("google-signin-btn");
  if (!googleClientId) {
    showStatus(isEn() ? "Google Client ID is not configured on the server." : "Google Client ID не настроен на сервере.", "err");
    return true;
  }
  const gsi = window.google?.accounts?.id;
  if (!gsi) return false;
  if (!gsiInited) {
    gsi.initialize({
      client_id: googleClientId,
      callback: onGoogleCredential,
      ux_mode: "popup",
    });
    gsiInited = true;
  }
  box.innerHTML = "";
  gsi.renderButton(box, {
    theme: "filled_black",
    size: "large",
    shape: "pill",
    text: "continue_with",
    locale: isEn() ? "en" : "ru",
    width: 310,
  });
  return true;
}

function ensureGsiRendered() {
  if (gsiPollTimer) {
    clearInterval(gsiPollTimer);
    gsiPollTimer = null;
  }
  if (tryRenderGsi()) return;
  let tries = 0;
  gsiPollTimer = setInterval(() => {
    tries++;
    if (tryRenderGsi() || tries >= 25) {
      clearInterval(gsiPollTimer);
      gsiPollTimer = null;
      if (tries >= 25 && !window.google?.accounts?.id) {
        showStatus(isEn() ? "Could not load Google Sign-In." : "Не удалось загрузить Google Sign-In.", "err");
      }
    }
  }, 200);
}

document.getElementById("da-lang-toggle")?.addEventListener("click", () => {
  currentLang = isEn() ? "ru" : "en";
  try { localStorage.setItem(LANG_KEY, currentLang); } catch {}
  applyLang();
  if (lastUser) renderUser(lastUser);
  else if (gsiInited) tryRenderGsi();
});

applyLang();

document.getElementById("btn-send-to-app").addEventListener("click", () => {
  if (currentToken) sendTokenToDesktop(currentToken);
});

document.getElementById("btn-copy-token").addEventListener("click", async () => {
  if (!currentToken) return;
  try {
    if (!navigator.clipboard?.writeText) {
      throw new Error("clipboard_unavailable");
    }
    await navigator.clipboard.writeText(currentToken);
    showStatus(
      isEn()
        ? "Sign-in token copied! You can paste it into the key field in the app or loader."
        : "Токен входа скопирован! Его можно вставить в поле ключа в приложении или загрузчике.",
      "ok"
    );
  } catch {
    showStatus(
      isEn()
        ? "Could not copy the token to clipboard automatically."
        : "Не удалось автоматически скопировать токен в буфер обмена.",
      "err"
    );
  }
});

document.getElementById("btn-switch-acc").addEventListener("click", () => {
  currentToken = "";
  localStorage.removeItem(AUTH_KEY);
  showStatus("", "");
  renderGuest();
});

(async () => {
  try {
    const cfgRes = await fetch(`${base}/api/auth/config`);
    if (cfgRes.ok) {
      const d = await safeReadJson(cfgRes);
      googleClientId = (d?.googleClientId || SITE_CONFIG.googleClientId || "").trim();
    }
  } catch {}
  if (!googleClientId) {
    googleClientId = (SITE_CONFIG.googleClientId || "").trim();
  }

  if (currentToken) {
    try {
      const meRes = await fetch(`${base}/api/auth/me`, {
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      if (meRes.ok) {
        const me = await safeReadJson(meRes);
        if (me?.ok && me.user) {
          renderUser(me.user);
          return;
        }
      } else if (meRes.status === 401 || meRes.status === 403) {
        currentToken = "";
        localStorage.removeItem(AUTH_KEY);
      } else {
        showStatus(
          isEn()
            ? "Temporary server error. Please try refreshing the page."
            : "Временная ошибка сервера. Попробуйте обновить страницу.",
          "err"
        );
        return;
      }
    } catch {
      showStatus(
        isEn()
          ? "Could not reach the server to verify your session."
          : "Не удалось связаться с сервером для проверки сессии.",
        "err"
      );
      return;
    }
  }
  renderGuest();
})();
