import { SITE_CONFIG } from "./config.js?v=0.7.5-3";

const PUBLIC_SITE_URL = "https://chesshelper-web.pages.dev";
const MAX_ASSET_BYTES = 25 * 1024 * 1024;
const USER_SESSION_KEY = "ch_user_session";
const ADMIN_TOKEN_SESSION_KEY = "ch_admin_token";
const ADMIN_BASE_KEY = "ch_admin_base";

const baseInput = document.getElementById("adm-base");
const tokenInput = document.getElementById("adm-token");
const statusEl = document.getElementById("adm-status");
const tbody = document.getElementById("keys-tbody");
const countsEl = document.getElementById("adm-counts");
const searchInput = document.getElementById("adm-search");
const sortSelect = document.getElementById("adm-sort");
const bulkBar = document.getElementById("bulk-bar");
const bulkCountEl = document.getElementById("bulk-count");
const chkAll = document.getElementById("chk-all");

let allKeys = [];
let allUsers = [];
let activeFilter = "all";
let activeUserFilter = "all";
let selectedKeys = new Set();
let soundEnabled = localStorage.getItem("ch_admin_sound") !== "0";
let currentModalKey = null;
let currentOwnerTransferUser = null;
let googleClientId = "";
let admGsiInitialized = false;
let admGsiPollTimer = null;
let adminContext = { authenticated: false, authType: "", isOwner: false, isAdmin: false, actor: "", user: null };

function isSafeApiBase(raw) {
  if (!raw) return true;
  try {
    const u = new URL(raw);
    if (u.protocol === "https:") return true;
    if (u.protocol === "http:" && (u.hostname === "127.0.0.1" || u.hostname === "localhost")) return true;
    return false;
  } catch {
    return false;
  }
}

function getPublicDownloadsUrl() {
  const host = location.hostname;
  if (host === "127.0.0.1" || host === "localhost" || location.protocol === "file:") {
    return `${PUBLIC_SITE_URL}/#downloads`;
  }
  return `${location.origin}/#downloads`;
}

// Удаляем старый персистентный ADMIN_TOKEN из localStorage — теперь храним только в sessionStorage
localStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);

const rawSavedBase = (localStorage.getItem(ADMIN_BASE_KEY) || SITE_CONFIG.workerBaseUrl || "").trim();
const savedBase = isSafeApiBase(rawSavedBase) ? rawSavedBase : (SITE_CONFIG.workerBaseUrl || "");
const savedToken = sessionStorage.getItem(ADMIN_TOKEN_SESSION_KEY) || "";
if (savedBase) baseInput.value = savedBase;
if (savedToken) tokenInput.value = savedToken;

// --- Helpers ---
async function safeReadJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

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

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function csvCell(val) {
  let s = String(val ?? "");
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  return `"${s.replace(/"/g, '""')}"`;
}

async function copyText(text, successMsg) {
  try {
    if (!navigator.clipboard?.writeText) {
      throw new Error("clipboard_unavailable");
    }
    await navigator.clipboard.writeText(text);
    toast(successMsg);
    playTone("click");
    return true;
  } catch {
    toast("Не удалось скопировать в буфер обмена", "err");
    playTone("err");
    return false;
  }
}

// --- Sound Synth (Web Audio API) ---
let audioCtx = null;
function playTone(type) {
  if (!soundEnabled) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === "coin") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1318.5, now + 0.07);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "ban") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.26);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.29);
    } else if (type === "err") {
      osc.type = "square";
      osc.frequency.setValueAtTime(220, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.19);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.09);
    }
  } catch {}
}

// --- Confetti ---
function fireConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ["#3b8b6c", "#2bbab4", "#d4a65e", "#4aa381", "#f0cfa0"];
  const parts = Array.from({ length: 70 }, () => ({
    x: canvas.width * (0.3 + Math.random() * 0.4),
    y: canvas.height * 0.35,
    vx: (Math.random() - 0.5) * 12,
    vy: -Math.random() * 11 - 3,
    size: 4 + Math.random() * 5,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 75 + Math.random() * 30,
  }));
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of parts) {
      if (p.life <= 0) continue;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.life -= 1;
      ctx.globalAlpha = Math.max(0, p.life / 80);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    if (alive) requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(tick);
}

// --- UI Helpers ---
function apiBase() {
  const b = baseInput.value.trim().replace(/\/+$/, "");
  if (!isSafeApiBase(b)) {
    throw new Error("Небезопасный URL Worker (разрешены только https:// или http://127.0.0.1 / localhost).");
  }
  localStorage.setItem(ADMIN_BASE_KEY, b);
  return b;
}

function getActiveBearerToken() {
  const manual = tokenInput.value.trim();
  if (manual) {
    sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, manual);
    return manual;
  }
  sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
  return localStorage.getItem(USER_SESSION_KEY) || "";
}

function authHeaders(isJson = true) {
  const tok = getActiveBearerToken();
  const h = tok ? { Authorization: `Bearer ${tok}` } : {};
  if (isJson) h["Content-Type"] = "application/json";
  return h;
}

function toast(msg, kind = "ok") {
  const stack = document.getElementById("toast-stack");
  const el = document.createElement("div");
  el.className = `toast ${kind === "err" ? "err" : kind === "warn" ? "warn" : ""}`;
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

function addLog(action, detail) {
  const box = document.getElementById("audit-log");
  if (box.children.length === 1 && box.children[0].textContent.includes("Пока пусто")) {
    box.innerHTML = "";
  }
  const time = new Date().toLocaleTimeString("ru-RU");
  const row = document.createElement("div");
  row.className = "log-item";
  row.innerHTML = `<span><b>${escapeHtml(action)}</b> — ${escapeHtml(detail)}</span><span class="mono" style="color:var(--text-dim);">${escapeHtml(time)}</span>`;
  box.prepend(row);
}

function setStatus(text, isErr = false) {
  statusEl.textContent = text;
  statusEl.style.color = isErr ? "var(--err-ink)" : "var(--forest-hi)";
}

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function extractTier(key) {
  const m = /^CH-([A-Z0-9]+)-/i.exec(key || "");
  return m ? m[1].toUpperCase() : "CUSTOM";
}

function isItemExpired(item) {
  if (!item || !item.expires_at) return false;
  const ms = Date.parse(item.expires_at);
  return Number.isFinite(ms) && Date.now() > ms;
}

function formatExpiryShort(item) {
  if (!item || !item.expires_at) {
    return `<span class="mono" style="color:var(--text-dim); font-size:0.76rem;">∞</span>`;
  }
  const ms = Date.parse(item.expires_at);
  if (!Number.isFinite(ms)) return `<span class="mono">—</span>`;
  const diff = ms - Date.now();
  if (diff <= 0) {
    return `<span class="badge badge-expired" title="Истёк: ${escapeHtml(fmtDate(item.expires_at))}">⌛ ИСТЁК</span>`;
  }
  const totalHours = Math.floor(diff / 3600000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const label = days > 0 ? `${days}д ${hours}ч` : `${Math.max(1, hours)}ч`;
  return `<span class="badge badge-timed" title="До ${escapeHtml(fmtDate(item.expires_at))}">⏳ ${label}</span>`;
}

function formatExpiryLong(item) {
  if (!item || !item.expires_at) return "∞ Бессрочно (Lifetime)";
  const ms = Date.parse(item.expires_at);
  if (!Number.isFinite(ms)) return "—";
  const diff = ms - Date.now();
  const dateStr = new Date(ms).toLocaleString("ru-RU");
  if (diff <= 0) return `⌛ ИСТЁК (${dateStr})`;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  return `⏳ Осталось ${days} дн. ${hours} ч. (до ${dateStr})`;
}

// --- Toggles & Tabs ---
const btnSound = document.getElementById("btn-sound");
function syncSoundBtn() {
  btnSound.classList.toggle("active", soundEnabled);
  btnSound.textContent = soundEnabled ? "🔊 Звуки" : "🔇 Без звука";
}
syncSoundBtn();
btnSound.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  localStorage.setItem("ch_admin_sound", soundEnabled ? "1" : "0");
  syncSoundBtn();
  if (soundEnabled) playTone("click");
});

const btnOverdrive = document.getElementById("btn-overdrive");
if (localStorage.getItem("ch_admin_overdrive") === "1") {
  document.body.classList.add("overdrive");
  btnOverdrive.classList.add("active");
}
btnOverdrive.addEventListener("click", () => {
  const on = document.body.classList.toggle("overdrive");
  btnOverdrive.classList.toggle("active", on);
  localStorage.setItem("ch_admin_overdrive", on ? "1" : "0");
  playTone("click");
});

const navThemeToggle = document.getElementById("nav-theme-toggle");
function syncAdminThemeUI() {
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  if (navThemeToggle) {
    navThemeToggle.textContent = isLight ? "🌙" : "☀️";
    navThemeToggle.title = isLight ? "Переключить на тёмную тему" : "Переключить на светлую тему";
    navThemeToggle.setAttribute("aria-label", navThemeToggle.title);
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute("content", isLight ? "#f6f3ec" : "#111412");
}
syncAdminThemeUI();
navThemeToggle?.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("chp_site_theme", next); } catch {}
  syncAdminThemeUI();
  playTone("click");
});

document.getElementById("btn-clear-adm-token")?.addEventListener("click", () => {
  tokenInput.value = "";
  sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
  localStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
  adminContext = { authenticated: false, authType: "", isOwner: false, isAdmin: false, actor: "", user: adminContext.user };
  updateAuthStatusUI();
  toast("ADMIN_TOKEN очищен из текущей вкладки");
  playTone("click");
});

function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-pane").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
}
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    playTone("click");
    switchTab(btn.dataset.tab);
  });
});

// --- Health & Version Ping ---
async function checkHealth() {
  const dot = document.getElementById("health-dot");
  const txt = document.getElementById("health-text");
  const t0 = performance.now();
  try {
    const base = apiBase();
    const [hRes, vRes, bRes] = await Promise.all([
      fetch(`${base}/api/health`),
      fetch(`${base}/api/ext-version`),
      fetch(`${base}/api/beta-ext-version`).catch(() => null),
    ]);
    const ms = Math.round(performance.now() - t0);
    if (hRes.ok) {
      dot.className = "health-dot ok";
      txt.textContent = `online · ${ms}ms`;
    } else {
      dot.className = "health-dot err";
      txt.textContent = `err ${hRes.status}`;
    }
    let verLabel = "Версия: —";
    if (vRes.ok) {
      const vData = await safeReadJson(vRes);
      verLabel = `v${vData?.version || "?"}`;
    }
    if (bRes && bRes.ok) {
      const bData = await safeReadJson(bRes);
      verLabel += ` · Beta ${bData?.version || "?"}`;
    }
    document.getElementById("kpi-version").textContent = verLabel;
  } catch (err) {
    dot.className = "health-dot err";
    txt.textContent = "offline";
    if (err instanceof Error && err.message.includes("Небезопасный URL")) {
      toast(err.message, "err");
    }
  }
}
document.getElementById("btn-ping").addEventListener("click", checkHealth);

// --- KPI & Stats ---
function updateKpis() {
  const total = allKeys.length;
  const revoked = allKeys.filter((k) => k.revoked).length;
  const expired = allKeys.filter((k) => !k.revoked && isItemExpired(k)).length;
  const bound = allKeys.filter((k) => !k.revoked && !isItemExpired(k) && k.hwid).length;
  const free = allKeys.filter((k) => !k.revoked && !isItemExpired(k) && !k.hwid).length;
  const downloads = allKeys.reduce((acc, k) => acc + Number(k.downloads || 0), 0);
  const orders = allKeys.filter((k) => Boolean(k.order_id)).length;

  document.getElementById("kpi-total").textContent = total;
  document.getElementById("kpi-free").textContent = free;
  document.getElementById("kpi-bound").textContent = bound;
  document.getElementById("kpi-revoked").textContent = revoked;
  document.getElementById("kpi-downloads").textContent = downloads;
  document.getElementById("kpi-orders").textContent = `${orders} FunPay заказов · ${expired} истёкших`;
  const pct = total ? Math.round((bound / total) * 100) : 0;
  document.getElementById("kpi-bound-pct").textContent = `${pct}% активаций`;

  if (total > 0) {
    document.getElementById("seg-free").style.width = `${(free / total) * 100}%`;
    document.getElementById("seg-bound").style.width = `${(bound / total) * 100}%`;
    document.getElementById("seg-revoked").style.width = `${((revoked + expired) / total) * 100}%`;
  } else {
    document.getElementById("seg-free").style.width = "0%";
    document.getElementById("seg-bound").style.width = "0%";
    document.getElementById("seg-revoked").style.width = "0%";
  }

  const tiers = {};
  for (const k of allKeys) {
    const t = extractTier(k.key);
    tiers[t] = (tiers[t] || 0) + 1;
  }
  const tierChips = document.getElementById("tier-chips");
  const entries = Object.entries(tiers).sort((a, b) => b[1] - a[1]);
  tierChips.innerHTML = entries.length
    ? entries.map(([t, c]) => `<span class="tier-chip">${escapeHtml(t)}: <b>${c}</b></span>`).join("")
    : `<span class="tier-chip">Нет ключей</span>`;
}

// --- Filter, Sort & Render Table ---
function getFilteredKeys() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = allKeys.filter((item) => {
    if (activeFilter === "beta" && extractTier(item.key) !== "BETA") return false;
    if (activeFilter === "expired" && !isItemExpired(item)) return false;
    if (activeFilter === "free" && (item.revoked || item.hwid || isItemExpired(item))) return false;
    if (activeFilter === "bound" && (item.revoked || !item.hwid || isItemExpired(item))) return false;
    if (activeFilter === "revoked" && !item.revoked) return false;
    if (activeFilter === "funpay" && !item.order_id) return false;
    if (activeFilter === "downloaded" && Number(item.downloads || 0) <= 0) return false;

    if (!q) return true;
    return (
      item.key.toLowerCase().includes(q) ||
      (item.hwid || "").toLowerCase().includes(q) ||
      (item.note || "").toLowerCase().includes(q) ||
      (item.order_id || "").toLowerCase().includes(q)
    );
  });

  const mode = sortSelect.value;
  filtered.sort((a, b) => {
    if (mode === "newest") return (b.created_at || "").localeCompare(a.created_at || "");
    if (mode === "oldest") return (a.created_at || "").localeCompare(b.created_at || "");
    if (mode === "downloads") return Number(b.downloads || 0) - Number(a.downloads || 0);
    if (mode === "key") return a.key.localeCompare(b.key);
    if (mode === "status") {
      const rank = (x) => (x.revoked ? 3 : isItemExpired(x) ? 2 : x.hwid ? 1 : 0);
      return rank(a) - rank(b);
    }
    return 0;
  });
  return filtered;
}

function updateBulkBar() {
  const count = selectedKeys.size;
  bulkCountEl.textContent = `Выбрано: ${count}`;
  bulkBar.classList.toggle("visible", count > 0);
}

function renderTable() {
  updateKpis();
  const filtered = getFilteredKeys();
  countsEl.textContent = `${filtered.length} из ${allKeys.length}`;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="color:var(--text-dim); text-align:center; padding:24px;">Ничего не найдено</td></tr>`;
    chkAll.checked = false;
    updateBulkBar();
    return;
  }

  chkAll.checked = filtered.every((item) => selectedKeys.has(item.key));

  tbody.innerHTML = filtered
    .map((item) => {
      const expired = isItemExpired(item);
      const badge = item.revoked
        ? `<span class="badge badge-revoked">REVOKED</span>`
        : expired
        ? `<span class="badge badge-expired">EXPIRED</span>`
        : item.hwid
        ? `<span class="badge badge-bound">BOUND</span>`
        : `<span class="badge badge-free">FREE</span>`;

      const tier = extractTier(item.key);
      const tierClass = tier === "BETA" ? "badge badge-beta" : "badge badge-tier";
      const isSel = selectedKeys.has(item.key);
      const hwidText = item.hwid
        ? `<span class="mono copyable" data-copy="${escapeHtml(item.hwid)}" title="${escapeHtml(item.hwid)} (нажми чтобы скопировать)">${escapeHtml(item.hwid.slice(0, 12))}…</span>`
        : `<span style="color:var(--text-dim);">null</span>`;

      const orderBadge = item.order_id
        ? `<span class="badge badge-order" style="margin-right:5px;">#${escapeHtml(item.order_id)}</span>`
        : "";

      return `
        <tr class="${isSel ? "selected-row" : ""}">
          <td><input type="checkbox" class="row-chk" data-key="${escapeHtml(item.key)}" ${isSel ? "checked" : ""} /></td>
          <td class="mono" style="font-weight:700; white-space:nowrap;">
            <span class="copyable" data-copy="${escapeHtml(item.key)}" title="Нажми чтобы скопировать">${escapeHtml(item.key)}</span>
            <span class="${tierClass}" style="margin-left:6px;">${escapeHtml(tier)}</span>
          </td>
          <td>${badge}</td>
          <td><span data-act="inspect" data-key="${escapeHtml(item.key)}" style="cursor:pointer;" title="Нажмите, чтобы изменить срок ключа на ходу">${formatExpiryShort(item)}</span></td>
          <td>${hwidText}</td>
          <td class="mono">${Number(item.downloads || 0)}</td>
          <td class="mono" style="font-size:0.76rem; color:var(--text-muted);" title="${escapeHtml(item.created_at || "")}">${fmtDate(item.created_at)}</td>
          <td style="color:var(--text-muted); max-width:220px;">${orderBadge}${escapeHtml(item.note || "—")}</td>
          <td>
            <div class="row-actions">
              <button class="btn btn-secondary btn-sm" data-act="inspect" data-key="${escapeHtml(item.key)}" type="button" title="Изменить срок и параметры ключа">⏱ Срок</button>
              <button class="btn btn-secondary btn-sm" data-act="add7" data-key="${escapeHtml(item.key)}" type="button" title="Добавить +7 дней">+7д</button>
              <button class="btn btn-secondary btn-sm" data-act="unbind" data-key="${escapeHtml(item.key)}" type="button">Сброс</button>
              <button class="btn btn-ghost btn-sm" data-act="${item.revoked ? "restore" : "revoke"}" data-key="${escapeHtml(item.key)}" type="button">
                ${item.revoked ? "Разбан" : "Бан"}
              </button>
              <button class="btn btn-ghost btn-sm btn-adm-danger" data-act="delete" data-key="${escapeHtml(item.key)}" type="button">✕</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
  updateBulkBar();
}

document.getElementById("filter-bar").addEventListener("click", (e) => {
  const pill = e.target.closest("[data-filter]");
  if (!pill) return;
  activeFilter = pill.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach((p) => p.classList.toggle("active", p === pill));
  playTone("click");
  renderTable();
});

searchInput.addEventListener("input", renderTable);
sortSelect.addEventListener("change", renderTable);

chkAll.addEventListener("change", () => {
  const filtered = getFilteredKeys();
  if (chkAll.checked) {
    filtered.forEach((k) => selectedKeys.add(k.key));
  } else {
    filtered.forEach((k) => selectedKeys.delete(k.key));
  }
  renderTable();
});

// --- Load Keys ---
async function loadKeys() {
  setStatus("Загрузка...", false);
  try {
    const res = await fetch(`${apiBase()}/api/admin/keys`, { headers: authHeaders() });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok) {
      setStatus(`Ошибка: ${data?.err || res.status}`, true);
      playTone("err");
      return;
    }
    allKeys = data.keys || [];
    const existingSet = new Set(allKeys.map((k) => k.key));
    selectedKeys = new Set([...selectedKeys].filter((k) => existingSet.has(k)));
    renderTable();
    setStatus(`Синхронизировано: ${allKeys.length} ключей`);
  } catch (err) {
    setStatus(`Нет связи: ${err?.message || err}`, true);
    playTone("err");
  }
}

document.getElementById("btn-load-keys").addEventListener("click", async () => {
  playTone("click");
  await refreshAdminContext();
  await Promise.all([loadKeys(), loadUsers(), loadSupportTickets()]);
  checkHealth();
});

// --- Vanity Key Generator ---
document.getElementById("btn-vanity").addEventListener("click", () => {
  const words = ["KING", "BOSS", "GM26", "APEX", "GOLD", "ELITE", "PROX", "CHESS", "MATE", "ROOK"];
  const nums = ["7777", "9999", "1337", "2026", "8888", "0001", "4242"];
  const tier = document.getElementById("gen-tier").value || "FULL";
  const w = words[Math.floor(Math.random() * words.length)];
  const n = nums[Math.floor(Math.random() * nums.length)];
  document.getElementById("gen-custom").value = `CH-${tier}-${w}-${n}`;
  playTone("click");
});

// --- Duration Presets & Tier Sync ---
document.getElementById("gen-tier").addEventListener("change", (e) => {
  const daysEl = document.getElementById("gen-days");
  if (e.target.value === "BETA") {
    daysEl.value = "7";
  } else if (daysEl.value === "7") {
    daysEl.value = "0";
  }
});
document.querySelectorAll("[data-days]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("gen-days").value = btn.dataset.days;
    playTone("click");
  });
});

// --- Create Keys ---
document.getElementById("btn-create-keys").addEventListener("click", async () => {
  const daysRawStr = document.getElementById("gen-days").value.trim();
  const daysVal = daysRawStr === "" ? 0 : Number(daysRawStr);
  if (!Number.isFinite(daysVal) || daysVal < 0 || daysVal > 36500) {
    toast("Укажи корректный срок (0–36500 дней)", "warn");
    return;
  }
  const countVal = Number(document.getElementById("gen-count").value || 1);
  if (!Number.isInteger(countVal) || countVal < 1 || countVal > 25) {
    toast("Количество должно быть от 1 до 25", "warn");
    return;
  }
  const payload = {
    tier: document.getElementById("gen-tier").value,
    count: countVal,
    key: document.getElementById("gen-custom").value.trim(),
    note: document.getElementById("gen-note").value.trim(),
    days: daysVal,
  };
  try {
    const res = await fetch(`${apiBase()}/api/admin/keys`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok) {
      const errCode = data?.err || res.status;
      setStatus(`Ошибка создания: ${errCode}`, true);
      toast(`Ошибка: ${errCode}`, "err");
      playTone("err");
      return;
    }
    const created = data.created || [];
    document.getElementById("gen-custom").value = "";
    document.getElementById("last-created-box").style.display = "block";
    document.getElementById("last-created-list").textContent = created.map((c) => c.key).join("\n");
    setStatus(`Создано ключей: ${created.length}`);
    toast(`Создано ключей: ${created.length}`);
    addLog("Создание ключей", `${created.length} шт. (${payload.tier})`);
    playTone("coin");
    fireConfetti();
    await loadKeys();
  } catch (err) {
    setStatus(`Ошибка сети: ${err?.message || err}`, true);
    playTone("err");
  }
});

document.getElementById("btn-copy-created").addEventListener("click", async () => {
  const text = document.getElementById("last-created-list").textContent;
  await copyText(text, "Созданные ключи скопированы");
});

// --- Table Clicks (Copy, Check, Actions) ---
tbody.addEventListener("click", async (e) => {
  const copyEl = e.target.closest("[data-copy]");
  if (copyEl) {
    const val = copyEl.dataset.copy;
    await copyText(val, `Скопировано: ${val}`);
    return;
  }

  const chk = e.target.closest(".row-chk");
  if (chk) {
    if (chk.checked) selectedKeys.add(chk.dataset.key);
    else selectedKeys.delete(chk.dataset.key);
    renderTable();
    return;
  }

  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  const key = btn.dataset.key;

  if (act === "inspect") {
    openModal(key);
    return;
  }

  if (act === "add7") {
    await addDaysToKey(key, 7, false);
    return;
  }

  if (act === "unbind" || act === "revoke" || act === "restore") {
    const isUnbind = act === "unbind";
    const endpoint = isUnbind ? "/api/admin/unbind" : "/api/admin/revoke";
    const body = isUnbind ? { key, unbind: true } : { key, revoked: act === "revoke" };
    try {
      const res = await fetch(`${apiBase()}${endpoint}`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(body),
      });
      const data = await safeReadJson(res);
      if (res.ok && data?.ok) {
        const msg = act === "revoke" ? `🔨 Банхаммер применён: ${key}` : act === "restore" ? `✅ Разбанен: ${key}` : `🔓 HWID сброшен: ${key}`;
        toast(msg, act === "revoke" ? "warn" : "ok");
        addLog(act.toUpperCase(), key);
        playTone(act === "revoke" ? "ban" : "click");
        await loadKeys();
      } else {
        toast(`Ошибка: ${data?.err || res.status}`, "err");
        playTone("err");
      }
    } catch (err) {
      toast(`Ошибка сети: ${err?.message || err}`, "err");
    }
    return;
  }

  if (act === "delete") {
    if (!confirm(`Удалить ключ ${key} из KEYS_DB навсегда?`)) return;
    try {
      const res = await fetch(`${apiBase()}/api/admin/keys`, {
        method: "DELETE",
        headers: authHeaders(),
        body: JSON.stringify({ key }),
      });
      const data = await safeReadJson(res);
      if (res.ok && data?.ok) {
        toast(`Удалён: ${key}`, "warn");
        addLog("DELETE", key);
        playTone("ban");
        await loadKeys();
      } else {
        toast(`Ошибка: ${data?.err || res.status}`, "err");
      }
    } catch (err) {
      toast(`Ошибка сети: ${err?.message || err}`, "err");
    }
  }
});

// --- Bulk Actions ---
document.getElementById("bulk-bar").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-bulk]");
  if (!btn || selectedKeys.size === 0) return;
  const action = btn.dataset.bulk;
  const list = [...selectedKeys];

  if (action === "copy") {
    await copyText(list.join("\n"), `Скопировано ключей: ${list.length}`);
    return;
  }

  if (action === "delete" && !confirm(`Удалить ${list.length} выбранных ключей навсегда?`)) {
    return;
  }

  let okCount = 0;
  let base;
  try {
    base = apiBase();
  } catch (err) {
    toast(err.message, "err");
    return;
  }

  for (const key of list) {
    try {
      let url = `${base}/api/admin/unbind`;
      let method = "POST";
      let body = { key, unbind: true };
      if (action === "add7") {
        url = `${base}/api/admin/add-days`;
        body = { key, days: 7 };
      } else if (action === "revoke" || action === "restore") {
        url = `${base}/api/admin/revoke`;
        body = { key, revoked: action === "revoke" };
      } else if (action === "delete") {
        url = `${base}/api/admin/keys`;
        method = "DELETE";
        body = { key };
      }
      const res = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(body) });
      const data = await safeReadJson(res);
      if (res.ok && data?.ok) okCount++;
    } catch {}
  }
  toast(`Массовое действие (${action}): выполнено ${okCount}/${list.length}`);
  addLog(`BULK ${action.toUpperCase()}`, `${okCount}/${list.length} ключей`);
  playTone(action === "revoke" || action === "delete" ? "ban" : "coin");
  selectedKeys.clear();
  await loadKeys();
});

async function updateKeyDurationOnServer(key, payload, label) {
  try {
    const res = await fetch(`${apiBase()}/api/admin/add-days`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ key, ...payload }),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok) {
      toast(`Ошибка: ${data?.err || res.status}`, "err");
      playTone("err");
      return false;
    }
    toast(`⏳ Срок обновлён (${label}): ${key}`);
    addLog("DURATION", `${key} (${label})`);
    playTone("coin");
    await loadKeys();
    if (currentModalKey && currentModalKey.key === key) {
      openModal(key);
    }
    return true;
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
    playTone("err");
    return false;
  }
}

async function addDaysToKey(key, days, setLifetime = false) {
  const payload = setLifetime ? { set_lifetime: true } : { days };
  const label = setLifetime ? "∞ Lifetime" : `${days > 0 ? "+" : ""}${days} дн.`;
  return updateKeyDurationOnServer(key, payload, label);
}

function isoToLocalDatetimeInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// --- Key Inspector Modal ---
const modal = document.getElementById("key-modal");
function openModal(key) {
  const item = allKeys.find((k) => k.key === key);
  if (!item) return;
  currentModalKey = item;
  document.getElementById("mdl-key").textContent = item.key;
  document.getElementById("mdl-note").value = item.note || "";
  document.getElementById("mdl-order").value = item.order_id || "";
  document.getElementById("mdl-hwid").value = item.hwid || "";
  document.getElementById("mdl-revoked").value = item.revoked ? "true" : "false";
  document.getElementById("mdl-expires-dt").value = isoToLocalDatetimeInput(item.expires_at);
  const expEl = document.getElementById("mdl-expiry-info");
  expEl.textContent = formatExpiryLong(item);
  expEl.style.color = isItemExpired(item) ? "var(--err-ink)" : item.expires_at ? "var(--brass)" : "var(--forest-hi)";
  document.getElementById("mdl-json").textContent = JSON.stringify(item, null, 2);
  modal.classList.add("open");
  playTone("click");
}

document.querySelectorAll("[data-mdl-set-sec]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!currentModalKey) return;
    const sec = Number(btn.dataset.mdlSetSec);
    updateKeyDurationOnServer(
      currentModalKey.key,
      { seconds: sec, set_from_now: true },
      `задан: ${btn.textContent.trim()}`
    );
  });
});
document.querySelectorAll("[data-mdl-days]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!currentModalKey) return;
    addDaysToKey(currentModalKey.key, Number(btn.dataset.mdlDays), false);
  });
});
document.getElementById("mdl-add-custom-days").addEventListener("click", () => {
  if (!currentModalKey) return;
  const val = Number(document.getElementById("mdl-custom-days").value);
  const unit = document.getElementById("mdl-custom-unit").value;
  if (!Number.isFinite(val) || val === 0) {
    toast("Укажи число (например, 7 или -1)", "warn");
    return;
  }
  const payload = unit === "hours" ? { hours: val } : { days: val };
  const label = `${val > 0 ? "+" : ""}${val} ${unit === "hours" ? "ч." : "дн."}`;
  updateKeyDurationOnServer(currentModalKey.key, payload, label);
});
document.getElementById("mdl-set-custom-from-now").addEventListener("click", () => {
  if (!currentModalKey) return;
  const val = Number(document.getElementById("mdl-custom-days").value);
  const unit = document.getElementById("mdl-custom-unit").value;
  if (!Number.isFinite(val) || val <= 0) {
    toast("Для установки срока укажи положительное число", "warn");
    return;
  }
  const payload = unit === "hours" ? { hours: val, set_from_now: true } : { days: val, set_from_now: true };
  const label = `задан: ${val} ${unit === "hours" ? "ч." : "дн."}`;
  updateKeyDurationOnServer(currentModalKey.key, payload, label);
});
document.getElementById("mdl-apply-dt").addEventListener("click", () => {
  if (!currentModalKey) return;
  const dtVal = document.getElementById("mdl-expires-dt").value;
  if (!dtVal) {
    toast("Выбери дату и время окончания", "warn");
    return;
  }
  const parsed = new Date(dtVal);
  if (Number.isNaN(parsed.getTime())) {
    toast("Некорректная дата", "err");
    return;
  }
  updateKeyDurationOnServer(
    currentModalKey.key,
    { expires_at: parsed.toISOString() },
    `до ${parsed.toLocaleString("ru-RU")}`
  );
});
document.getElementById("mdl-set-lifetime").addEventListener("click", () => {
  if (!currentModalKey) return;
  addDaysToKey(currentModalKey.key, 0, true);
});
function closeModal() {
  modal.classList.remove("open");
  currentModalKey = null;
}
document.getElementById("mdl-close").addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

document.getElementById("mdl-save").addEventListener("click", async () => {
  if (!currentModalKey) return;
  const targetKey = currentModalKey.key;
  const hwidRaw = document.getElementById("mdl-hwid").value.trim();
  const payload = {
    key: targetKey,
    note: document.getElementById("mdl-note").value.trim(),
    order_id: document.getElementById("mdl-order").value.trim(),
    revoked: document.getElementById("mdl-revoked").value === "true",
    hwid: hwidRaw ? hwidRaw : null,
  };
  try {
    const res = await fetch(`${apiBase()}/api/admin/update`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
    if (res.status === 404) {
      toast("Эндпоинт /api/admin/update не найден — задеплой обновлённый cloudflare_worker.js", "warn");
      return;
    }
    const data = await safeReadJson(res);
    if (res.ok && data?.ok) {
      toast(`Сохранено: ${targetKey}`);
      addLog("UPDATE", targetKey);
      playTone("coin");
      closeModal();
      await loadKeys();
    } else {
      toast(`Ошибка: ${data?.err || res.status}`, "err");
    }
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
  }
});

document.getElementById("mdl-test").addEventListener("click", () => {
  if (!currentModalKey) return;
  document.getElementById("sim-key").value = currentModalKey.key;
  document.getElementById("sim-hwid").value = currentModalKey.hwid || "TEST-HWID-ADMIN";
  closeModal();
  switchTab("assets");
});

document.getElementById("mdl-copy-msg").addEventListener("click", async () => {
  if (!currentModalKey) return;
  const msg = `Спасибо за покупку ChessHelper Pro!\nВаш лицензионный ключ: ${currentModalKey.key}\n\nСкачать и активировать: ${getPublicDownloadsUrl()}`;
  await copyText(msg, "Текст для покупателя скопирован");
});

// --- FunPay Issue Order ---
document.getElementById("btn-issue-order").addEventListener("click", async () => {
  const order_id = document.getElementById("fp-order").value.trim();
  const tier = document.getElementById("fp-tier").value;
  const buyer = document.getElementById("fp-buyer").value.trim();
  const lot = document.getElementById("fp-lot").value.trim();
  const durSelect = document.getElementById("fp-duration");
  const duration_seconds = Number(durSelect.value || 0);
  const selectedDurationText = durSelect.options[durSelect.selectedIndex]?.textContent || "Навсегда";
  if (!order_id) {
    toast("Укажи номер заказа FunPay", "warn");
    return;
  }
  try {
    const reqPayload = { order_id, tier, buyer, lot };
    if (duration_seconds > 0) reqPayload.duration_seconds = duration_seconds;
    const res = await fetch(`${apiBase()}/api/admin/issue-order`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(reqPayload),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok) {
      toast(`Ошибка выдачи: ${data?.err || res.status}`, "err");
      playTone("err");
      return;
    }
    const actualDurationText = data.already_issued
      ? data.expires_at
        ? `до ${new Date(data.expires_at).toLocaleString("ru-RU")}`
        : "∞ Навсегда (Lifetime)"
      : selectedDurationText;
    const msg = [
      `Спасибо за заказ #${data.order_id}${buyer ? `, ${buyer}` : ""}!`,
      `Срок действия: ${actualDurationText}`,
      `Ваш ключ ChessHelper Pro (${tier}):`,
      `${data.key}`,
      ``,
      `1. Скачайте актуальный загрузчик на сайте: ${getPublicDownloadsUrl()}`,
      `2. Введите ключ — он автоматически привяжется к вашему ПК.`,
      `Приятной игры!`,
    ].join("\n");
    document.getElementById("fp-msg").value = msg;
    document.getElementById("fp-result-badge").textContent = data.already_issued
      ? `ℹ️ Заказ #${data.order_id} уже выдавался ранее — возвращён существующий ключ (срок: ${actualDurationText}).`
      : `✅ Выдан новый ключ для заказа #${data.order_id}!`;
    addLog("FUNPAY ORDER", `#${data.order_id} -> ${data.key}`);
    playTone("coin");
    if (!data.already_issued) fireConfetti();
    await loadKeys();
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
  }
});

document.getElementById("btn-copy-fp-msg").addEventListener("click", async () => {
  await copyText(document.getElementById("fp-msg").value, "Сообщение для FunPay скопировано");
});

// --- Simulator (/api/verify & /api/payload-manifest) ---
async function runSim(path) {
  const key = document.getElementById("sim-key").value.trim();
  const hwidRaw = document.getElementById("sim-hwid").value.trim();
  const out = document.getElementById("sim-output");
  if (!key) {
    out.textContent = "Укажите лицензионный ключ (или токен v1.* для BETA manifest).";
    return;
  }
  const body =
    path === "/api/verify"
      ? {
          key,
          hwid: hwidRaw || "TEST-HWID-ADMIN",
          ts: String(Math.floor(Date.now() / 1000)),
        }
      : {
          key,
          hwid: hwidRaw || undefined,
        };
  out.textContent = "Запрос...";
  try {
    const res = await fetch(`${apiBase()}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    try {
      out.textContent = `HTTP ${res.status}\n` + JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      out.textContent = `HTTP ${res.status}\n` + text;
    }
    playTone(res.ok ? "coin" : "err");
  } catch (err) {
    out.textContent = `Ошибка: ${err?.message || err}`;
  }
}
document.getElementById("btn-sim-verify").addEventListener("click", () => runSim("/api/verify"));
document.getElementById("btn-sim-manifest").addEventListener("click", () => runSim("/api/payload-manifest"));
document.getElementById("btn-sim-beta-manifest").addEventListener("click", () => runSim("/api/beta-payload-manifest"));

// --- Asset Upload ---
const assetTarget = document.getElementById("asset-target");
const assetNameWrap = document.getElementById("asset-name-wrap");
const assetDrop = document.getElementById("asset-drop");
const assetFile = document.getElementById("asset-file");
const uploadAssetBtn = document.getElementById("btn-upload-asset");
let selectedFile = null;

assetTarget.addEventListener("change", () => {
  assetNameWrap.style.display = assetTarget.value === "custom" ? "block" : "none";
});
assetDrop.addEventListener("click", () => assetFile.click());
assetDrop.addEventListener("dragover", (e) => { e.preventDefault(); assetDrop.classList.add("dragover"); });
assetDrop.addEventListener("dragleave", () => assetDrop.classList.remove("dragover"));
assetDrop.addEventListener("drop", (e) => {
  e.preventDefault();
  assetDrop.classList.remove("dragover");
  if (e.dataTransfer.files[0]) setChosenFile(e.dataTransfer.files[0]);
});
assetFile.addEventListener("change", () => {
  if (assetFile.files[0]) setChosenFile(assetFile.files[0]);
});
function setChosenFile(file) {
  selectedFile = file;
  document.getElementById("asset-file-info").textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
  if (assetTarget.value === "custom" && !document.getElementById("asset-name").value) {
    document.getElementById("asset-name").value = /^(?:beta_)?payload_/i.test(file.name) ? file.name : `payload_${file.name}`;
  }
}
uploadAssetBtn.addEventListener("click", async () => {
  if (!selectedFile) {
    toast("Сначала выбери файл", "warn");
    return;
  }
  if (selectedFile.size > MAX_ASSET_BYTES) {
    toast("Файл превышает лимит Cloudflare KV (25 МБ)", "err");
    return;
  }
  let endpoint = "/api/admin/loader";
  if (assetTarget.value === "beta-loader") endpoint = "/api/admin/beta-loader";
  if (assetTarget.value === "beta-ext") endpoint = "/api/admin/beta-ext";
  if (assetTarget.value === "android") endpoint = "/api/admin/android-ext";
  if (assetTarget.value === "custom") {
    const name = document.getElementById("asset-name").value.trim();
    endpoint = `/api/admin/asset?name=${encodeURIComponent(name)}`;
  }
  uploadAssetBtn.disabled = true;
  try {
    const buf = await selectedFile.arrayBuffer();
    const res = await fetch(`${apiBase()}${endpoint}`, {
      method: "POST",
      headers: authHeaders(false),
      body: buf,
    });
    const data = await safeReadJson(res);
    if (res.ok && data?.ok) {
      toast(`Ассет загружен (${data.size} байт)`);
      addLog("UPLOAD ASSET", `${endpoint} (${data.size} B)`);
      playTone("coin");
    } else {
      toast(`Ошибка загрузки: ${data?.err || res.status}`, "err");
      playTone("err");
    }
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
  } finally {
    uploadAssetBtn.disabled = false;
  }
});

// --- Export & Import ---
function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noreferrer noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.getElementById("btn-export-kv").addEventListener("click", () => {
  const bulk = allKeys.map((k) => ({
    key: k.key,
    value: JSON.stringify({
      hwid: k.hwid ?? null,
      revoked: Boolean(k.revoked),
      note: k.note || "",
      order_id: k.order_id || "",
      downloads: Number(k.downloads || 0),
      created_at: k.created_at || "",
      ...(k.bound_at ? { bound_at: k.bound_at } : {}),
      ...(k.expires_at ? { expires_at: k.expires_at } : {}),
    }),
  }));
  downloadBlob(JSON.stringify(bulk, null, 2), "keys_db_wrangler_bulk.json", "application/json");
  addLog("EXPORT", "KV JSON");
});

document.getElementById("btn-export-csv").addEventListener("click", () => {
  const rows = [["key", "status", "expires_at", "hwid", "downloads", "order_id", "note", "created_at", "bound_at"]];
  for (const k of allKeys) {
    const st = k.revoked ? "REVOKED" : isItemExpired(k) ? "EXPIRED" : k.hwid ? "BOUND" : "FREE";
    rows.push([
      csvCell(k.key),
      csvCell(st),
      csvCell(k.expires_at || ""),
      csvCell(k.hwid || ""),
      Number(k.downloads || 0),
      csvCell(k.order_id || ""),
      csvCell(k.note || ""),
      csvCell(k.created_at || ""),
      csvCell(k.bound_at || ""),
    ]);
  }
  downloadBlob(rows.map((r) => r.join(",")).join("\n"), "chesshelper_keys.csv", "text/csv;charset=utf-8");
  addLog("EXPORT", "CSV");
});

document.getElementById("btn-export-free").addEventListener("click", () => {
  const free = allKeys.filter((k) => !k.revoked && !isItemExpired(k) && !k.hwid).map((k) => k.key);
  downloadBlob(free.join("\n"), "free_keys.txt", "text/plain;charset=utf-8");
  toast(`Выгружено свободных ключей: ${free.length}`);
  addLog("EXPORT", `${free.length} FREE keys`);
});

document.getElementById("btn-import-keys").addEventListener("click", async () => {
  const raw = document.getElementById("import-text").value.trim();
  if (!raw) return;
  let items = [];
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error("not_array");
      items = parsed
        .filter((x) => x && typeof x === "object" && typeof x.key === "string" && x.key.trim())
        .map((x) => {
          let meta = x;
          if (typeof x.value === "string") {
            try {
              const v = JSON.parse(x.value);
              if (v && typeof v === "object") meta = { ...v, key: x.key };
            } catch {}
          }
          return {
            key: String(meta.key).trim(),
            note: typeof meta.note === "string" ? meta.note : "",
            order_id: typeof meta.order_id === "string" ? meta.order_id : "",
            expires_at: typeof meta.expires_at === "string" && meta.expires_at ? meta.expires_at : undefined,
          };
        });
    } catch {
      toast("Неверный JSON для импорта", "err");
      return;
    }
  } else {
    items = raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((k) => ({ key: k, note: "imported" }));
  }
  if (items.length === 0) {
    toast("Нет валидных ключей для импорта", "warn");
    return;
  }
  let base;
  try {
    base = apiBase();
  } catch (err) {
    toast(err.message, "err");
    return;
  }
  let ok = 0;
  let fail = 0;
  for (const item of items) {
    try {
      const payload = { key: item.key, note: item.note };
      if (item.order_id) payload.order_id = item.order_id;
      if (item.expires_at) payload.expires_at = item.expires_at;
      const res = await fetch(`${base}/api/admin/keys`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const d = await safeReadJson(res);
      if (res.ok && d?.ok) ok++;
      else fail++;
    } catch {
      fail++;
    }
  }
  toast(`Импортировано: ${ok} из ${items.length}${fail ? ` (ошибок/дубликатов: ${fail})` : ""}`, fail && !ok ? "err" : "ok");
  addLog("IMPORT", `${ok}/${items.length} ключей${fail ? ` (err: ${fail})` : ""}`);
  playTone(ok ? "coin" : "err");
  await loadKeys();
});

document.getElementById("btn-clear-logs").addEventListener("click", () => {
  document.getElementById("audit-log").innerHTML = `<div class="log-item" style="color:var(--text-dim);">Журнал очищен</div>`;
});

// --- Google Auth & Accounts Management ---
const admAuthText = document.getElementById("adm-auth-text");
const admGoogleStatus = document.getElementById("adm-google-status");
const admGoogleBtnWrap = document.getElementById("adm-google-btn-wrap");
const btnAdmGoogleLogout = document.getElementById("btn-adm-google-logout");
const usersTbody = document.getElementById("users-tbody");
const usersSearch = document.getElementById("users-search");
const usersCounts = document.getElementById("users-counts");
const ownerModal = document.getElementById("owner-modal");
const oauthClientIdInput = document.getElementById("oauth-client-id");
const btnSaveOauth = document.getElementById("btn-save-oauth");

function updateAuthStatusUI(meUser = null) {
  const googleTok = localStorage.getItem(USER_SESSION_KEY) || "";
  if (adminContext.authenticated) {
    if (adminContext.authType === "master_token") {
      admAuthText.textContent = "🔑 ADMIN_TOKEN (Owner)";
      admAuthText.style.color = "var(--brass-ink)";
    } else if (adminContext.isOwner) {
      admAuthText.textContent = `👑 ${adminContext.actor}`;
      admAuthText.style.color = "var(--brass-ink)";
    } else {
      admAuthText.textContent = `🛡️ ${adminContext.actor}`;
      admAuthText.style.color = "var(--adm-teal-ink)";
    }
  } else {
    admAuthText.textContent = meUser ? `👤 ${meUser.email} (нет прав)` : "Не авторизован";
    admAuthText.style.color = meUser ? "var(--err-ink)" : "var(--text-muted)";
  }

  const canEditOauth = adminContext.authenticated && adminContext.isOwner;
  if (oauthClientIdInput) oauthClientIdInput.disabled = !canEditOauth;
  if (btnSaveOauth) {
    btnSaveOauth.disabled = !canEditOauth;
    btnSaveOauth.title = canEditOauth ? "" : "Изменение Google Client ID доступно только Владельцу";
  }

  if (googleTok && (adminContext.user || meUser)) {
    const u = adminContext.user || meUser;
    const roleTxt = u.role === "owner" ? "👑 Владелец" : u.role === "admin" ? "🛡️ Администратор" : "👤 Пользователь (нет доступа)";
    admGoogleStatus.textContent = `Google: ${u.email} · ${roleTxt}`;
    admGoogleBtnWrap.style.display = "none";
    btnAdmGoogleLogout.style.display = "block";
  } else {
    admGoogleStatus.textContent = googleClientId
      ? "Войдите через Google-аккаунт с правами Админа или Владельца:"
      : "Google Client ID не задан (настройте во вкладке «Аккаунты (Google)»).";
    admGoogleBtnWrap.style.display = "flex";
    btnAdmGoogleLogout.style.display = "none";
  }
}

async function handleAdminGoogleCredential(response) {
  const credential = response?.credential;
  if (!credential) return;
  try {
    const res = await fetch(`${apiBase()}/api/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok || !data.token) {
      toast(`Ошибка Google-входа: ${data?.err || res.status}`, "err");
      playTone("err");
      return;
    }
    localStorage.setItem(USER_SESSION_KEY, data.token);
    if (!data.user?.is_admin && !tokenInput.value.trim()) {
      toast(`Аккаунт ${data.user?.email} не является Админом или Владельцем`, "warn");
      updateAuthStatusUI(data.user);
      return;
    }
    if (data.user?.is_admin) {
      // Если был введён старый/ошибочный ручной токен — переключаемся на свежую Google-сессию
      tokenInput.value = "";
      sessionStorage.removeItem(ADMIN_TOKEN_SESSION_KEY);
    }
    toast(`Вход выполнен: ${data.user?.email}`);
    playTone("coin");
    await refreshAdminContext();
    if (adminContext.authenticated) {
      await Promise.all([loadKeys(), loadUsers(), loadSupportTickets()]);
    }
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
  }
}

function renderAdminGoogleButton() {
  if (!admGoogleBtnWrap) return false;
  if (!googleClientId) {
    admGoogleBtnWrap.innerHTML = "";
    return true;
  }
  const gsi = window.google?.accounts?.id;
  if (!gsi) return false;
  if (!admGsiInitialized) {
    gsi.initialize({
      client_id: googleClientId,
      callback: handleAdminGoogleCredential,
      ux_mode: "popup",
    });
    admGsiInitialized = true;
  }
  admGoogleBtnWrap.innerHTML = "";
  gsi.renderButton(admGoogleBtnWrap, {
    theme: "filled_black",
    size: "medium",
    shape: "pill",
    text: "signin_with",
    locale: "ru",
    width: 260,
  });
  return true;
}

function scheduleAdminGoogleButtonRender() {
  if (admGsiPollTimer) {
    clearInterval(admGsiPollTimer);
    admGsiPollTimer = null;
  }
  if (!googleClientId || renderAdminGoogleButton()) return;
  let tries = 0;
  admGsiPollTimer = setInterval(() => {
    tries++;
    if (renderAdminGoogleButton() || tries >= 25) {
      clearInterval(admGsiPollTimer);
      admGsiPollTimer = null;
    }
  }, 200);
}

async function initAdminGoogleConfig() {
  try {
    const res = await fetch(`${apiBase()}/api/auth/config`);
    if (res.ok) {
      const d = await safeReadJson(res);
      googleClientId = (d?.googleClientId || SITE_CONFIG.googleClientId || "").trim();
    } else {
      googleClientId = (SITE_CONFIG.googleClientId || "").trim();
    }
  } catch {
    googleClientId = (SITE_CONFIG.googleClientId || "").trim();
  }
  updateAuthStatusUI();
  scheduleAdminGoogleButtonRender();
}

btnAdmGoogleLogout.addEventListener("click", async () => {
  const googleTok = localStorage.getItem(USER_SESSION_KEY) || "";
  if (googleTok) {
    try {
      await fetch(`${apiBase()}/api/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${googleTok}` },
      });
    } catch {}
  }
  localStorage.removeItem(USER_SESSION_KEY);
  if (!tokenInput.value.trim()) {
    adminContext = { authenticated: false, authType: "", isOwner: false, isAdmin: false, actor: "", user: null };
  }
  updateAuthStatusUI();
  scheduleAdminGoogleButtonRender();
  toast("Google-сессия завершена");
});

async function refreshAdminContext() {
  let base;
  try {
    base = apiBase();
  } catch (err) {
    toast(err.message, "err");
    return false;
  }
  const tok = getActiveBearerToken();
  let googleUser = null;
  const googleTok = localStorage.getItem(USER_SESSION_KEY) || "";
  if (googleTok) {
    try {
      const meRes = await fetch(`${base}/api/auth/me`, {
        headers: { Authorization: `Bearer ${googleTok}` },
      });
      if (meRes.ok) {
        const meData = await safeReadJson(meRes);
        if (meData?.ok) googleUser = meData.user;
      } else if (meRes.status === 401 || meRes.status === 403) {
        localStorage.removeItem(USER_SESSION_KEY);
      }
    } catch {}
  }

  if (!tok) {
    adminContext = { authenticated: false, authType: "", isOwner: false, isAdmin: false, actor: "", user: googleUser };
    updateAuthStatusUI(googleUser);
    return false;
  }

  try {
    const res = await fetch(`${base}/api/admin/me`, { headers: authHeaders() });
    const data = await safeReadJson(res);
    if (res.ok && data?.ok) {
      adminContext = {
        authenticated: true,
        authType: data.authType,
        isOwner: Boolean(data.isOwner),
        isAdmin: Boolean(data.isAdmin),
        actor: data.actor || "",
        user: data.user || googleUser,
      };
      updateAuthStatusUI(googleUser);
      return true;
    }
    adminContext = { authenticated: false, authType: "", isOwner: false, isAdmin: false, actor: "", user: googleUser };
    updateAuthStatusUI(googleUser);
    return false;
  } catch {
    updateAuthStatusUI(googleUser);
    return false;
  }
}

function updateUserKpis() {
  const total = allUsers.length;
  const owner = allUsers.find((u) => u.role === "owner");
  const admins = allUsers.filter((u) => !u.banned && u.role === "admin").length;
  const betas = allUsers.filter((u) => !u.banned && (u.beta_tester || u.role === "owner")).length;
  document.getElementById("ukpi-total").textContent = total;
  document.getElementById("ukpi-owner").textContent = owner ? owner.email : "не назначен";
  document.getElementById("ukpi-admins").textContent = admins;
  document.getElementById("ukpi-betas").textContent = betas;
}

function getFilteredUsers() {
  const q = (usersSearch?.value || "").trim().toLowerCase();
  return allUsers.filter((u) => {
    if (activeUserFilter === "owner" && u.role !== "owner") return false;
    if (activeUserFilter === "admin" && u.role !== "admin") return false;
    if (activeUserFilter === "beta" && !u.beta_tester && u.role !== "owner") return false;
    if (activeUserFilter === "user" && (u.role !== "user" || u.beta_tester || u.banned)) return false;
    if (activeUserFilter === "banned" && !u.banned) return false;
    if (!q) return true;
    return (
      (u.email || "").toLowerCase().includes(q) ||
      (u.name || "").toLowerCase().includes(q) ||
      (u.sub || "").toLowerCase().includes(q)
    );
  });
}

function renderUsersTable() {
  updateUserKpis();
  const list = getFilteredUsers();
  usersCounts.textContent = `${list.length} из ${allUsers.length}`;

  if (list.length === 0) {
    usersTbody.innerHTML = `<tr><td colspan="6" style="color:var(--text-dim); text-align:center; padding:24px;">Аккаунты не найдены</td></tr>`;
    return;
  }

  const canManageRoles = adminContext.isOwner;
  usersTbody.innerHTML = list
    .map((u) => {
      const roleBadge = u.banned
        ? `<span class="badge badge-revoked">🚫 ЗАБАНЕН</span>`
        : u.role === "owner"
        ? `<span class="badge badge-owner">👑 ВЛАДЕЛЕЦ</span>`
        : u.role === "admin"
        ? `<span class="badge badge-admin">🛡️ АДМИН</span>`
        : `<span class="badge badge-user">👤 ПОЛЬЗОВАТЕЛЬ</span>`;

      const betaBadge =
        u.beta_tester || u.role === "owner"
          ? `<span class="badge badge-beta">🧪 БЕТА (без ключа)</span>`
          : `<span style="color:var(--text-dim); font-size:0.8rem;">Нет</span>`;

      const safePic = safeImageUrl(u.picture);
      const avatarHtml = safePic
        ? `<img class="user-avatar" src="${escapeHtml(safePic)}" alt="" referrerpolicy="no-referrer" />`
        : `<div class="user-avatar" style="display:grid;place-items:center;font-weight:700;">${escapeHtml((u.email || "U")[0].toUpperCase())}</div>`;

      const isOwnerRow = u.role === "owner";
      const adminBtn = !isOwnerRow && canManageRoles
        ? `<button class="btn btn-secondary btn-sm" data-uact="${u.role === "admin" ? "demote" : "make-admin"}" data-sub="${escapeHtml(u.sub)}" type="button">${u.role === "admin" ? "Снять админа" : "🛡️ Админ"}</button>`
        : "";

      const betaBtn = !isOwnerRow
        ? `<button class="btn btn-secondary btn-sm btn-adm-beta" data-uact="toggle-beta" data-beta="${u.beta_tester ? "0" : "1"}" data-sub="${escapeHtml(u.sub)}" type="button">${u.beta_tester ? "Убрать бету" : "🧪 Бета-тестер"}</button>`
        : "";

      const ownerBtn = !isOwnerRow && canManageRoles && !u.banned
        ? `<button class="btn btn-secondary btn-sm btn-adm-owner" data-uact="transfer-owner" data-sub="${escapeHtml(u.sub)}" type="button">👑 Передать владельца</button>`
        : "";

      const banBtn = !isOwnerRow && (canManageRoles || u.role !== "admin")
        ? `<button class="btn btn-ghost btn-sm" data-uact="${u.banned ? "unban" : "ban"}" data-sub="${escapeHtml(u.sub)}" type="button">${u.banned ? "✅ Разбан" : "🚫 Бан"}</button>`
        : "";

      const delBtn = !isOwnerRow && canManageRoles
        ? `<button class="btn btn-ghost btn-sm btn-adm-danger" data-uact="delete-user" data-sub="${escapeHtml(u.sub)}" type="button" title="Удалить аккаунт">✕</button>`
        : "";

      return `
        <tr>
          <td>
            <div class="user-cell">
              ${avatarHtml}
              <div style="min-width:0;">
                <div style="font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:220px;">${escapeHtml(u.name || "Без имени")}</div>
                <div class="mono copyable" data-copy="${escapeHtml(u.email)}" style="font-size:0.76rem; color:var(--text-muted);" title="Нажми чтобы скопировать">${escapeHtml(u.email)}</div>
              </div>
            </div>
          </td>
          <td>${roleBadge}</td>
          <td>${betaBadge}</td>
          <td class="mono">${Number(u.beta_downloads || 0)}</td>
          <td class="mono" style="font-size:0.74rem; color:var(--text-muted);" title="Регистрация: ${escapeHtml(fmtDate(u.created_at))}">${fmtDate(u.last_login_at || u.created_at)}</td>
          <td>
            <div class="row-actions">
              ${adminBtn}
              ${betaBtn}
              ${ownerBtn}
              ${banBtn}
              ${delBtn}
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

async function loadUsers() {
  if (!getActiveBearerToken()) return;
  try {
    const base = apiBase();
    const [uRes, cfgRes] = await Promise.all([
      fetch(`${base}/api/admin/users`, { headers: authHeaders() }),
      fetch(`${base}/api/admin/auth-config`, { headers: authHeaders() }),
    ]);
    const uData = await safeReadJson(uRes);
    if (!uRes.ok || !uData?.ok) {
      if (uRes.status !== 401 && uRes.status !== 403) {
        toast(`Ошибка загрузки аккаунтов: ${uData?.err || uRes.status}`, "err");
      }
      return;
    }
    allUsers = uData.users || [];
    renderUsersTable();

    if (cfgRes.ok) {
      const cfgData = await safeReadJson(cfgRes);
      if (cfgData?.ok) {
        oauthClientIdInput.value = cfgData.kvClientId || cfgData.googleClientId || "";
        const st = document.getElementById("oauth-cfg-status");
        st.textContent = cfgData.envConfigured
          ? `Активен из ENV/Secrets (${cfgData.googleClientId.slice(0, 18)}…)`
          : cfgData.googleClientId
          ? `Активен из KV (${cfgData.googleClientId.slice(0, 18)}…)`
          : "Client ID ещё не задан";
      }
    }
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
  }
}

document.getElementById("btn-load-users").addEventListener("click", () => {
  playTone("click");
  loadUsers();
});

document.getElementById("user-filter-bar").addEventListener("click", (e) => {
  const pill = e.target.closest("[data-ufilter]");
  if (!pill) return;
  activeUserFilter = pill.dataset.ufilter;
  document.querySelectorAll("[data-ufilter]").forEach((p) => p.classList.toggle("active", p === pill));
  playTone("click");
  renderUsersTable();
});

usersSearch.addEventListener("input", renderUsersTable);

btnSaveOauth.addEventListener("click", async () => {
  if (!adminContext.isOwner) {
    toast("Только Владелец может изменять Google Client ID", "warn");
    return;
  }
  const cid = oauthClientIdInput.value.trim();
  try {
    const res = await fetch(`${apiBase()}/api/admin/auth-config`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ google_client_id: cid }),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok) {
      toast(`Ошибка сохранения Client ID: ${data?.err || res.status}`, "err");
      playTone("err");
      return;
    }
    googleClientId = data.googleClientId || "";
    admGsiInitialized = false;
    updateAuthStatusUI();
    scheduleAdminGoogleButtonRender();
    toast(cid ? "Google Client ID сохранён!" : "Google Client ID очищен");
    addLog("OAUTH CONFIG", cid ? "Updated Client ID" : "Cleared Client ID");
    playTone("coin");
    await loadUsers();
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
  }
});

function openOwnerTransferModal(user) {
  currentOwnerTransferUser = user;
  document.getElementById("owner-mdl-target").textContent = `${user.name || "Google User"} (${user.email})`;
  document.getElementById("owner-transfer-key").value = "";
  ownerModal.classList.add("open");
  playTone("click");
  setTimeout(() => document.getElementById("owner-transfer-key").focus(), 50);
}

function closeOwnerTransferModal() {
  ownerModal.classList.remove("open");
  currentOwnerTransferUser = null;
  document.getElementById("owner-transfer-key").value = "";
}

document.getElementById("owner-mdl-close").addEventListener("click", closeOwnerTransferModal);
document.getElementById("owner-mdl-cancel").addEventListener("click", closeOwnerTransferModal);
ownerModal.addEventListener("click", (e) => {
  if (e.target === ownerModal) closeOwnerTransferModal();
});

document.getElementById("owner-mdl-confirm").addEventListener("click", async () => {
  if (!currentOwnerTransferUser) return;
  const targetSub = currentOwnerTransferUser.sub;
  const owner_key = document.getElementById("owner-transfer-key").value.trim();
  if (!owner_key) {
    toast("Введите секретный ключ владельца!", "warn");
    return;
  }
  try {
    const res = await fetch(`${apiBase()}/api/admin/users/transfer-owner`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ sub: targetSub, owner_key }),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok) {
      const msg =
        data?.err === "invalid_owner_key"
          ? "Неверный ключ владельца!"
          : data?.err === "owner_required"
          ? "Только текущий Владелец или ADMIN_TOKEN могут передать права."
          : `Ошибка: ${data?.err || res.status}`;
      toast(msg, "err");
      playTone("err");
      return;
    }
    toast(`👑 Владелец передан: ${data.user.email}`);
    addLog("TRANSFER OWNER", data.user.email);
    playTone("coin");
    fireConfetti();
    closeOwnerTransferModal();
    await refreshAdminContext();
    await loadUsers();
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
  }
});

usersTbody.addEventListener("click", async (e) => {
  const copyEl = e.target.closest("[data-copy]");
  if (copyEl) {
    await copyText(copyEl.dataset.copy, `Скопировано: ${copyEl.dataset.copy}`);
    return;
  }

  const btn = e.target.closest("[data-uact]");
  if (!btn) return;
  const act = btn.dataset.uact;
  const sub = btn.dataset.sub;
  const target = allUsers.find((u) => u.sub === sub);
  if (!target) return;

  if (act === "transfer-owner") {
    openOwnerTransferModal(target);
    return;
  }

  try {
    if (act === "make-admin" || act === "demote") {
      const nextRole = act === "make-admin" ? "admin" : "user";
      const res = await fetch(`${apiBase()}/api/admin/users/set-role`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ sub, role: nextRole }),
      });
      const data = await safeReadJson(res);
      if (!res.ok || !data?.ok) {
        toast(`Ошибка: ${data?.err || res.status}`, "err");
        playTone("err");
        return;
      }
      toast(nextRole === "admin" ? `🛡️ Назначен админом: ${target.email}` : `Снят с админки: ${target.email}`);
      addLog("USER ROLE", `${target.email} -> ${nextRole}`);
      playTone("coin");
      await loadUsers();
      return;
    }

    if (act === "toggle-beta") {
      const nextBeta = btn.dataset.beta === "1";
      const res = await fetch(`${apiBase()}/api/admin/users/set-beta`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ sub, beta_tester: nextBeta }),
      });
      const data = await safeReadJson(res);
      if (!res.ok || !data?.ok) {
        toast(`Ошибка: ${data?.err || res.status}`, "err");
        playTone("err");
        return;
      }
      toast(nextBeta ? `🧪 Бета-тестер выдан: ${target.email} (без ключа)` : `Бета-доступ снят: ${target.email}`);
      addLog("BETA TESTER", `${target.email} -> ${nextBeta}`);
      playTone("coin");
      await loadUsers();
      return;
    }

    if (act === "ban" || act === "unban") {
      const banned = act === "ban";
      const res = await fetch(`${apiBase()}/api/admin/users/ban`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ sub, banned }),
      });
      const data = await safeReadJson(res);
      if (!res.ok || !data?.ok) {
        toast(`Ошибка: ${data?.err || res.status}`, "err");
        playTone("err");
        return;
      }
      toast(banned ? `🚫 Забанен: ${target.email}` : `✅ Разбанен: ${target.email}`, banned ? "warn" : "ok");
      addLog(banned ? "BAN USER" : "UNBAN USER", target.email);
      playTone(banned ? "ban" : "click");
      await loadUsers();
      return;
    }

    if (act === "delete-user") {
      if (!confirm(`Удалить аккаунт ${target.email} из базы?`)) return;
      const res = await fetch(`${apiBase()}/api/admin/users`, {
        method: "DELETE",
        headers: authHeaders(),
        body: JSON.stringify({ sub }),
      });
      const data = await safeReadJson(res);
      if (!res.ok || !data?.ok) {
        toast(`Ошибка: ${data?.err || res.status}`, "err");
        playTone("err");
        return;
      }
      toast(`Удалён аккаунт: ${target.email}`, "warn");
      addLog("DELETE USER", target.email);
      playTone("ban");
      await loadUsers();
    }
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
    playTone("err");
  }
});

// --- Support Inbox & Telegram Alerts ---
const SUPPORT_TOPIC_RU = {
  help: "Помощь",
  overlay: "Оверлей / стрелки",
  key: "Ключ / оплата",
  bug: "Ошибка / баг",
  idea: "Идея",
  other: "Другое",
};
const SUPPORT_STATUS_META = {
  open: { label: "Новое", cls: "badge-revoked" },
  in_progress: { label: "В работе", cls: "badge-timed" },
  closed: { label: "Решено", cls: "badge-free" },
};

let allSupportTickets = [];
let activeSupportFilter = "all";
const supportListEl = document.getElementById("support-list");
const supportSearchEl = document.getElementById("support-search");
const supportUnreadBadge = document.getElementById("support-unread-badge");
const tgBotTokenInput = document.getElementById("tg-bot-token");
const tgChatIdInput = document.getElementById("tg-chat-id");
const tgCfgStatus = document.getElementById("tg-cfg-status");

function updateSupportKpis() {
  const total = allSupportTickets.length;
  const open = allSupportTickets.filter((t) => t.status === "open").length;
  const prog = allSupportTickets.filter((t) => t.status === "in_progress").length;
  const closed = allSupportTickets.filter((t) => t.status === "closed").length;
  const elTotal = document.getElementById("skpi-total");
  const elOpen = document.getElementById("skpi-open");
  const elProg = document.getElementById("skpi-progress");
  const elClosed = document.getElementById("skpi-closed");
  if (elTotal) elTotal.textContent = total;
  if (elOpen) elOpen.textContent = open;
  if (elProg) elProg.textContent = prog;
  if (elClosed) elClosed.textContent = closed;
  if (supportUnreadBadge) {
    supportUnreadBadge.textContent = String(open);
    supportUnreadBadge.style.display = open > 0 ? "inline-block" : "none";
  }
}

function renderSupportList() {
  if (!supportListEl) return;
  const q = (supportSearchEl?.value || "").trim().toLowerCase();
  const filtered = allSupportTickets.filter((t) => {
    if (activeSupportFilter !== "all" && t.status !== activeSupportFilter) return false;
    if (!q) return true;
    return `${t.id} ${t.name} ${t.contact} ${t.topic} ${t.message}`.toLowerCase().includes(q);
  });
  const countEl = document.getElementById("support-counts");
  if (countEl) countEl.textContent = `${filtered.length} из ${allSupportTickets.length}`;

  if (!filtered.length) {
    supportListEl.innerHTML = `<div style="color:var(--text-dim); text-align:center; padding:26px;">Обращений не найдено</div>`;
    return;
  }

  supportListEl.innerHTML = filtered
    .map((t) => {
      const st = SUPPORT_STATUS_META[t.status] || SUPPORT_STATUS_META.open;
      const topicLbl = SUPPORT_TOPIC_RU[t.topic] || t.topic;
      const repliesHtml = (t.replies || [])
        .map(
          (r) => `
          <div class="adm-ticket-reply">
            <div class="mono adm-ticket-reply-head">Ответ (${escapeHtml(r.author || "admin")}) · ${escapeHtml(fmtDate(r.at))}</div>
            <div style="white-space:pre-wrap; word-break:break-word;">${escapeHtml(r.text)}</div>
          </div>`
        )
        .join("");

      return `
        <article class="adm-ticket-card" data-ticket-card="${escapeHtml(t.id)}">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap; margin-bottom:8px;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <span class="mono adm-ticket-id">${escapeHtml(t.id)}</span>
              <span class="badge ${st.cls}">${escapeHtml(st.label)}</span>
              <span class="badge badge-tier" style="margin-left:0;">${escapeHtml(topicLbl)}</span>
              ${t.telegram_notified ? `<span class="badge badge-free" title="Ушло в Telegram">✈️ TG</span>` : ""}
            </div>
            <span class="mono" style="font-size:0.74rem; color:var(--text-dim);">${escapeHtml(fmtDate(t.created_at))}</span>
          </div>

          <div style="font-size:0.84rem; color:var(--text-muted); margin-bottom:8px;">
            ${t.name ? `<strong>${escapeHtml(t.name)}</strong> · ` : ""}
            <span class="copyable mono" data-copy="${escapeHtml(t.contact)}" title="Нажми, чтобы скопировать">${escapeHtml(t.contact)}</span>
            ${t.meta ? ` · <span style="opacity:0.7;">${escapeHtml(t.meta)}</span>` : ""}
          </div>

          <div class="adm-ticket-msg">${escapeHtml(t.message)}</div>

          ${repliesHtml ? `<div style="display:grid; gap:6px; margin-bottom:10px;">${repliesHtml}</div>` : ""}

          <div style="display:grid; gap:8px;">
            <textarea class="support-reply-input adm-reply-input" data-tid="${escapeHtml(t.id)}" rows="2" placeholder="Написать ответ (пользователь увидит его в «Мои обращения»)…"></textarea>
            <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
              <button class="btn btn-primary btn-sm" data-sact="reply" data-tid="${escapeHtml(t.id)}" type="button">✉️ Отправить ответ</button>
              ${t.status !== "in_progress" ? `<button class="btn btn-secondary btn-sm" data-sact="status" data-status="in_progress" data-tid="${escapeHtml(t.id)}" type="button">🟡 В работу</button>` : ""}
              ${t.status !== "closed" ? `<button class="btn btn-secondary btn-sm" data-sact="status" data-status="closed" data-tid="${escapeHtml(t.id)}" type="button">✅ Решено</button>` : `<button class="btn btn-secondary btn-sm" data-sact="status" data-status="open" data-tid="${escapeHtml(t.id)}" type="button">↩️ Открыть</button>`}
              <button class="btn btn-ghost btn-sm btn-adm-danger" data-sact="delete" data-tid="${escapeHtml(t.id)}" type="button" style="margin-left:auto;">🗑️ Удалить</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

async function loadSupportTickets() {
  if (!supportListEl) return;
  try {
    const [res, cfgRes] = await Promise.all([
      fetch(`${apiBase()}/api/admin/support`, { headers: authHeaders(false) }),
      fetch(`${apiBase()}/api/admin/support-config`, { headers: authHeaders(false) }).catch(() => null),
    ]);
    if (res.ok) {
      const data = await safeReadJson(res);
      if (data?.ok) {
        allSupportTickets = Array.isArray(data.tickets) ? data.tickets : [];
        updateSupportKpis();
        renderSupportList();
      }
    }
    if (cfgRes && cfgRes.ok && tgCfgStatus) {
      const cfg = await safeReadJson(cfgRes);
      if (cfg?.ok) {
        if (tgChatIdInput && !tgChatIdInput.value && cfg.chat_id) {
          tgChatIdInput.value = cfg.chat_id;
        }
        tgCfgStatus.textContent = cfg.configured
          ? `Telegram подключён (${cfg.source}, токен ${cfg.bot_token_masked || "задан"})`
          : "Telegram не подключён — сообщения сохраняются только здесь";
        tgCfgStatus.style.color = cfg.configured ? "var(--forest-hi)" : "var(--text-muted)";
      }
    }
  } catch (err) {
    toast(`Ошибка загрузки поддержки: ${err?.message || err}`, "err");
  }
}

document.getElementById("btn-load-support")?.addEventListener("click", () => {
  playTone("click");
  loadSupportTickets();
});
document.getElementById("support-filter-bar")?.addEventListener("click", (e) => {
  const pill = e.target.closest("[data-sfilter]");
  if (!pill) return;
  activeSupportFilter = pill.dataset.sfilter;
  document.querySelectorAll("[data-sfilter]").forEach((p) => p.classList.toggle("active", p === pill));
  playTone("click");
  renderSupportList();
});
supportSearchEl?.addEventListener("input", renderSupportList);

document.getElementById("btn-save-tg-cfg")?.addEventListener("click", async () => {
  if (!adminContext.isOwner) {
    toast("Только Владелец может менять настройки Telegram", "warn");
    return;
  }
  const telegram_bot_token = tgBotTokenInput?.value.trim() || "";
  const telegram_chat_id = tgChatIdInput?.value.trim() || "";
  try {
    const res = await fetch(`${apiBase()}/api/admin/support-config`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ telegram_bot_token, telegram_chat_id, test: true }),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok) {
      toast(`Ошибка: ${data?.err || res.status}`, "err");
      playTone("err");
      return;
    }
    if (tgBotTokenInput) tgBotTokenInput.value = "";
    if (data.test?.sent) {
      toast("✈️ Telegram подключён — тестовое сообщение отправлено!");
      playTone("coin");
    } else if (data.configured && data.test && !data.test.sent) {
      toast(`Сохранено, но тест не прошёл: ${data.test.err || "ошибка"}`, "warn");
    } else {
      toast("Настройки Telegram сохранены");
    }
    addLog("TG CONFIG", data.configured ? "Connected" : "Updated");
    await loadSupportTickets();
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
  }
});

document.getElementById("btn-clear-tg-cfg")?.addEventListener("click", async () => {
  if (!adminContext.isOwner) {
    toast("Только Владелец может менять настройки Telegram", "warn");
    return;
  }
  if (!confirm("Отключить уведомления в Telegram?")) return;
  try {
    const res = await fetch(`${apiBase()}/api/admin/support-config`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ clear: true }),
    });
    if (res.ok) {
      if (tgBotTokenInput) tgBotTokenInput.value = "";
      if (tgChatIdInput) tgChatIdInput.value = "";
      toast("Уведомления в Telegram отключены", "warn");
      await loadSupportTickets();
    }
  } catch {}
});

supportListEl?.addEventListener("click", async (e) => {
  const copyEl = e.target.closest("[data-copy]");
  if (copyEl) {
    await copyText(copyEl.dataset.copy, `Скопировано: ${copyEl.dataset.copy}`);
    return;
  }
  const btn = e.target.closest("[data-sact]");
  if (!btn) return;
  const act = btn.dataset.sact;
  const id = btn.dataset.tid;
  if (!id) return;

  try {
    if (act === "reply") {
      const card = btn.closest("[data-ticket-card]");
      const input = card?.querySelector(".support-reply-input");
      const reply = input?.value.trim() || "";
      if (!reply) {
        toast("Введите текст ответа", "warn");
        input?.focus();
        return;
      }
      const res = await fetch(`${apiBase()}/api/admin/support/update`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ id, reply }),
      });
      const data = await safeReadJson(res);
      if (!res.ok || !data?.ok) {
        toast(`Ошибка: ${data?.err || res.status}`, "err");
        return;
      }
      toast(`Ответ отправлен в ${id}`);
      addLog("SUPPORT REPLY", id);
      playTone("coin");
      await loadSupportTickets();
      return;
    }

    if (act === "status") {
      const status = btn.dataset.status;
      const res = await fetch(`${apiBase()}/api/admin/support/update`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ id, status }),
      });
      const data = await safeReadJson(res);
      if (!res.ok || !data?.ok) {
        toast(`Ошибка: ${data?.err || res.status}`, "err");
        return;
      }
      toast(`Статус ${id} обновлён`);
      addLog("SUPPORT STATUS", `${id} -> ${status}`);
      playTone("click");
      await loadSupportTickets();
      return;
    }

    if (act === "delete") {
      if (!confirm(`Удалить обращение ${id}?`)) return;
      const res = await fetch(`${apiBase()}/api/admin/support`, {
        method: "DELETE",
        headers: authHeaders(),
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        toast(`Обращение ${id} удалено`, "warn");
        addLog("SUPPORT DELETE", id);
        playTone("ban");
        await loadSupportTickets();
      }
    }
  } catch (err) {
    toast(`Ошибка сети: ${err?.message || err}`, "err");
  }
});

// --- Keyboard Shortcuts ---
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    switchTab("keys");
    searchInput.focus();
  } else if (e.key === "Escape" && ownerModal.classList.contains("open")) {
    closeOwnerTransferModal();
  } else if (e.key === "Escape" && modal.classList.contains("open")) {
    closeModal();
  } else if (
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    e.key.toLowerCase() === "r" &&
    adminContext.authenticated &&
    !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)
  ) {
    loadKeys();
    loadUsers();
    loadSupportTickets();
  }
});

// --- Init ---
checkHealth();
initAdminGoogleConfig();
(async () => {
  const ok = await refreshAdminContext();
  if (ok) {
    await Promise.all([loadKeys(), loadUsers(), loadSupportTickets()]);
  } else {
    setStatus("Введите ADMIN_TOKEN или войдите через Google-аккаунт (Админ / Владелец).", false);
  }
})();
