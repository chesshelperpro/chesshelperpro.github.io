import { SITE_CONFIG } from "./config.js?v=0.7.5-3";

const AUTH_KEY = "ch_user_session";
const BLOCKED_CALLBACK_PORTS = new Set([8765, 8787]);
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
    showStatus("Откройте эту страницу из кнопки «Войти через Google» внутри приложения или загрузчика (или скопируйте токен вручную).", "err");
    return;
  }
  showStatus(`Отправка авторизации в приложение (127.0.0.1:${portNum})...`, "ok");
  const form = document.getElementById("callback-form");
  form.action = `http://127.0.0.1:${portNum}/callback`;
  document.getElementById("cb-state").value = stateVal;
  document.getElementById("cb-token").value = token;
  form.submit();
}

function renderUser(user) {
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

  document.getElementById("u-name").textContent = user.name || user.email || "Аккаунт";
  document.getElementById("u-email").textContent = user.email || "";

  const chips = [];
  if (user.role === "owner") chips.push('<span class="role-chip owner">👑 Владелец</span>');
  else if (user.role === "admin") chips.push('<span class="role-chip admin">🛡️ Администратор</span>');
  else chips.push('<span class="role-chip">👤 Пользователь</span>');
  if (user.beta_tester || user.role === "owner") {
    chips.push('<span class="role-chip beta">🧪 Бета-тестер</span>');
  }
  document.getElementById("u-badges").innerHTML = chips.join("");
  document.getElementById("u-beta-warning").hidden = Boolean(user.can_download_beta);

  const sendBtn = document.getElementById("btn-send-to-app");
  sendBtn.hidden = !validCallback;
  if (portHintEl) {
    if (validCallback) {
      portHintEl.textContent = `Вход будет передан на локальный порт 127.0.0.1:${portNum}.`;
      portHintEl.hidden = false;
    } else {
      portHintEl.hidden = true;
    }
  }
}

function renderGuest() {
  viewLoading.className = "loader-status";
  viewUser.hidden = true;
  viewGuest.hidden = false;
  if (portHintEl) portHintEl.hidden = true;
  ensureGsiRendered();
}

async function onGoogleCredential(resp) {
  const credential = resp?.credential;
  if (!credential) {
    showStatus("Google не вернул токен входа.", "err");
    return;
  }
  showStatus("Проверка Google-аккаунта на сервере...", "");
  try {
    const res = await fetch(`${base}/api/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok || !data.token) {
      showStatus(`Ошибка входа: ${data?.err || res.status}`, "err");
      return;
    }
    currentToken = data.token;
    localStorage.setItem(AUTH_KEY, currentToken);
    renderUser(data.user);
    if (validCallback) {
      if (data.user?.is_admin) {
        // Для админов/владельцев требуем явное подтверждение перед передачей токена на localhost
        showStatus(`Вход выполнен! Подтвердите передачу прав администратора в локальное приложение (127.0.0.1:${portNum}), нажав кнопку выше.`, "ok");
      } else {
        sendTokenToDesktop(currentToken);
      }
    } else {
      showStatus("Вход выполнен! Скопируйте токен ниже, если открывали страницу вручную.", "ok");
    }
  } catch {
    showStatus("Ошибка связи с сервером авторизации.", "err");
  }
}

function tryRenderGsi() {
  const box = document.getElementById("google-signin-btn");
  if (!googleClientId) {
    showStatus("Google Client ID не настроен на сервере.", "err");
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
    locale: "ru",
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
        showStatus("Не удалось загрузить Google Sign-In.", "err");
      }
    }
  }, 200);
}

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
    showStatus("Токен входа скопирован! Его можно вставить в поле ключа в приложении или загрузчике.", "ok");
  } catch {
    showStatus("Не удалось автоматически скопировать токен в буфер обмена.", "err");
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
        showStatus("Временная ошибка сервера. Попробуйте обновить страницу.", "err");
        return;
      }
    } catch {
      showStatus("Не удалось связаться с сервером для проверки сессии.", "err");
      return;
    }
  }
  renderGuest();
})();
