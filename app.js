import { FEATURES_CATALOG, PROFILES_CATALOG } from "./features_data.js?v=0.7.5-3";
import { FEATURES_EN } from "./features_en.js?v=0.7.7.5";
import { SITE_CONFIG } from "./config.js?v=0.7.5-3";
import { getLang, initLanguageSwitcher, t } from "./i18n.js?v=0.7.7.6";
import { PIECE_SVG } from "./chess_pieces.js?v=0.7.7.3";

const isEn = () => getLang() === "en";

const POS_EN = {
  berlin: {
    label: "Ruy Lopez · Berlin",
    eco: "C65 · Berlin Defense",
    phase: "Middlegame",
    tactic: "Pressure on f7 & e5",
    byMode: {
      stockfish: "Exact calculation: O-O & Bxc6",
      maia: "Natural development & castling",
      lc0: "Positional plan & center hold",
      rodent: "Dynamic piece play",
      patricia: "Sharp center break & f7 pressure",
      tri_engine: "3-in-1 blend: tempo & pressure",
    },
  },
  sicilian: {
    label: "Sicilian · Najdorf",
    eco: "B90 · Sicilian Defense",
    phase: "Middlegame",
    tactic: "Kingside attack",
    byMode: {
      stockfish: "Forced kingside pawn storm",
      maia: "Natural safety & attack",
      lc0: "Prophylactic Kb1 before the storm",
      rodent: "Tal-style flank expansion",
      patricia: "All-out berserk h4–g4 storm",
      tri_engine: "Mixed style: storm + safety",
    },
  },
  fork: {
    label: "Tactics · Double Attack",
    eco: "Tactical Radar",
    phase: "Middlegame",
    tactic: "Knight fork on c7",
    byMode: {
      stockfish: "Exact tactics on c6",
      maia: "Human pin & development",
      lc0: "Central piece concentration",
      rodent: "Tal-style king pressure",
      patricia: "Attacking sacrifice on h7",
      tri_engine: "Tactics + flank pressure",
    },
  },
  mate: {
    label: "Attack · Mate in 3",
    eco: "Mate Radar",
    phase: "King Attack",
    tactic: "Sacrifice on h7 · #3",
    byMode: {
      stockfish: "Forced attack on h7 · #3",
      maia: "Cautious attack buildup",
      lc0: "Pressure on the b1–h7 diagonal",
      rodent: "Tal-style sacrifice on the king",
      patricia: "Maximum pressure on the king",
      tri_engine: "3-in-1 attacking branch",
    },
  },
};

const CAT_EN = {
  engine: "Engine",
  tactics: "Tactics",
  openings: "Openings",
  visuals: "Visuals",
  automove: "Auto-Move",
  antiban: "Anti-Ban",
  scout: "Scout",
  audio: "Audio",
  training: "Training",
  system: "System",
};

const PROFILE_EN = {
  stealth: { name: "Stealth Ninja", desc: "Dot instead of arrows, Maia-1600, 78% accuracy, Anti-Capture, dynamic risk brake." },
  balanced: { name: "Balanced", desc: "Optimal SF16 + Maia hybrid (85%), 2 arrows, full tactical radar without blunders." },
  bullet: { name: "Bullet / Hyper", desc: "Fast depth 11, book openings, Bullet auto-move, clock-aware speed & fast recapture." },
  coach: { name: "Coach & Review", desc: "5 Multi-PV lines, move explanations, threat heatmap, voice coach & game plan." },
  gm: { name: "GM Maximum", desc: "Stockfish 16 Pro at 100%, depth 18, 4 threads, 256 MB hash, 7-piece Syzygy tablebase." },
  ultrasafe: { name: "Ultra-Safe", desc: "Opponent-matched accuracy, 74% base, 2nd line when risk >35%, Auto-Brake." },
  lc0_intuition: { name: "Lc0: Intuition", desc: "Lc0 neural net + SF-Guard. Deep positional maneuvers." },
  rodent_aggressive: { name: "Rodent: Aggressor", desc: "Rodent IV (Tal style) + SF-Guard. Attacking sacrifices without blunders." },
  rodent_positional: { name: "Rodent: Positional", desc: "Rodent IV (Karpov style) + SF-Guard. Positional squeeze and prophylaxis." },
  patricia_berserk: { name: "Patricia: Berserk", desc: "Patricia + SF-Guard. Initiative, open files, and relentless pressure." },
  hybrid_tri_engine: { name: "Hybrid: 3-in-1 Blend", desc: "Smart Maia/Lc0 + Patricia + Rodent IV mixer by game phase + SF-Guard." },
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHttpsUrl(raw) {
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

function safeImageUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("./")) return trimmed;
  return safeHttpsUrl(trimmed);
}

async function safeReadJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function setSafeAvatar(imgEl, url) {
  if (!imgEl) return;
  const safe = safeHttpsUrl(url);
  if (safe) {
    imgEl.src = safe;
    imgEl.hidden = false;
  } else {
    imgEl.removeAttribute("src");
    imgEl.hidden = true;
  }
}

function syncBodyScrollLock() {
  const authModal = document.getElementById("auth-modal");
  const lightbox = document.getElementById("guide-lightbox");
  const anyOpen = (authModal && !authModal.hidden) || (lightbox && !lightbox.hidden);
  document.body.style.overflow = anyOpen ? "hidden" : "";
}

const PIECE_UNICODE = {
  K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
  k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟",
};

const POSITIONS = [
  {
    id: "berlin",
    label: "Испанская · Берлин",
    eco: "C65 · Берлинская защита",
    phase: "Миттельшпиль",
    tactic: "Давление на f7 и e5",
    tension: 24,
    eval: 1.35,
    evalText: "+1.35",
    fen: "r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R",
    lastMove: ["f6", "e4"],
    arrows: [
      { from: "b5", to: "c6", san: "Bxc6", level: 1 },
      { from: "d2", to: "d4", san: "d4", level: 2 },
      { from: "b1", to: "c3", san: "Nc3", level: 3 },
      { from: "e1", to: "g1", san: "O-O", level: 4 },
    ],
    byMode: {
      stockfish: {
        tactic: "Точный расчёт: O-O и Bxc6",
        arrows: [
          { from: "e1", to: "g1", san: "O-O" },
          { from: "b5", to: "c6", san: "Bxc6" },
          { from: "d2", to: "d4", san: "d4" },
          { from: "b1", to: "c3", san: "Nc3" },
        ],
      },
      maia: {
        tactic: "Человечное развитие и рокировка",
        arrows: [
          { from: "e1", to: "g1", san: "O-O" },
          { from: "b1", to: "c3", san: "Nc3" },
          { from: "d2", to: "d3", san: "d3" },
          { from: "b5", to: "c6", san: "Bxc6" },
        ],
      },
      lc0: {
        tactic: "Позиционный план и удержание центра",
        arrows: [
          { from: "d2", to: "d3", san: "d3" },
          { from: "c2", to: "c3", san: "c3" },
          { from: "b5", to: "a4", san: "Ba4" },
          { from: "e1", to: "g1", san: "O-O" },
        ],
      },
      rodent: {
        tactic: "Динамическая игра фигурами",
        arrows: [
          { from: "b1", to: "c3", san: "Nc3" },
          { from: "b5", to: "a4", san: "Ba4" },
          { from: "d2", to: "d4", san: "d4" },
          { from: "d1", to: "e2", san: "Qe2" },
        ],
      },
      patricia: {
        tactic: "Острое вскрытие центра и давление на f7",
        arrows: [
          { from: "d2", to: "d4", san: "d4" },
          { from: "b5", to: "c6", san: "Bxc6" },
          { from: "f3", to: "g5", san: "Ng5" },
          { from: "b5", to: "c4", san: "Bc4" },
        ],
      },
      tri_engine: {
        tactic: "Гибрид 3-в-1: баланс темпа и давления",
        arrows: [
          { from: "b5", to: "c6", san: "Bxc6" },
          { from: "e1", to: "g1", san: "O-O" },
          { from: "d2", to: "d4", san: "d4" },
          { from: "b5", to: "a4", san: "Ba4" },
        ],
      },
    },
    ponder: { from: "d7", to: "c6" },
    threat: { from: "f6", to: "e4" },
  },
  {
    id: "sicilian",
    label: "Сицилианка · Найдорф",
    eco: "B90 · Сицилианская защита",
    phase: "Миттельшпиль",
    tactic: "Атака на королевском",
    tension: 52,
    eval: 0.85,
    evalText: "+0.85",
    fen: "r2qkb1r/1p1bpp1p/p2p1np1/8/3NP3/2N1BP2/PPPQ2PP/2KR1B1R",
    lastMove: ["g7", "g6"],
    arrows: [
      { from: "g2", to: "g4", san: "g4", level: 1 },
      { from: "h2", to: "h4", san: "h4", level: 2 },
      { from: "f1", to: "c4", san: "Bc4", level: 3 },
      { from: "c1", to: "b1", san: "Kb1", level: 4 },
    ],
    byMode: {
      stockfish: {
        tactic: "Форсированный штурм на королевском",
        arrows: [
          { from: "g2", to: "g4", san: "g4" },
          { from: "h2", to: "h4", san: "h4" },
          { from: "f1", to: "c4", san: "Bc4" },
          { from: "c1", to: "b1", san: "Kb1" },
        ],
      },
      maia: {
        tactic: "Естественное укрепление и атака",
        arrows: [
          { from: "f1", to: "c4", san: "Bc4" },
          { from: "c1", to: "b1", san: "Kb1" },
          { from: "f1", to: "e2", san: "Be2" },
          { from: "g2", to: "g4", san: "g4" },
        ],
      },
      lc0: {
        tactic: "Профилактика Kb1 перед штурмом",
        arrows: [
          { from: "c1", to: "b1", san: "Kb1" },
          { from: "f1", to: "e2", san: "Be2" },
          { from: "d4", to: "b3", san: "Nb3" },
          { from: "g2", to: "g4", san: "g4" },
        ],
      },
      rodent: {
        tactic: "Агрессивный накат по флангу Таля",
        arrows: [
          { from: "h2", to: "h4", san: "h4" },
          { from: "g2", to: "g4", san: "g4" },
          { from: "e3", to: "h6", san: "Bh6" },
          { from: "c3", to: "d5", san: "Nd5" },
        ],
      },
      patricia: {
        tactic: "Тотальный берсерк-штурм h4–g4",
        arrows: [
          { from: "h2", to: "h4", san: "h4" },
          { from: "g2", to: "g4", san: "g4" },
          { from: "f3", to: "f4", san: "f4" },
          { from: "c3", to: "d5", san: "Nd5" },
        ],
      },
      tri_engine: {
        tactic: "Смешанный стиль: штурм + защита",
        arrows: [
          { from: "g2", to: "g4", san: "g4" },
          { from: "c1", to: "b1", san: "Kb1" },
          { from: "f1", to: "c4", san: "Bc4" },
          { from: "h2", to: "h4", san: "h4" },
        ],
      },
    },
    ponder: { from: "f8", to: "g7" },
    threat: { from: "b7", to: "b5" },
  },
  {
    id: "fork",
    label: "Тактика · Двойной удар",
    eco: "Тактический радар",
    phase: "Миттельшпиль",
    tactic: "Вилка конём на c7",
    tension: 78,
    eval: 3.9,
    evalText: "+3.90",
    fen: "r2q1rk1/pp2bppp/2n1bn2/3pN3/3P4/2NB4/PP3PPP/R1BQ1RK1",
    lastMove: ["f6", "e4"],
    arrows: [
      { from: "e5", to: "c6", san: "Nxc6", level: 1 },
      { from: "c1", to: "g5", san: "Bg5", level: 2 },
      { from: "f1", to: "e1", san: "Re1", level: 3 },
      { from: "d1", to: "f3", san: "Qf3", level: 4 },
    ],
    byMode: {
      stockfish: {
        tactic: "Точный расчёт: тактика на c6",
        arrows: [
          { from: "e5", to: "c6", san: "Nxc6" },
          { from: "c1", to: "g5", san: "Bg5" },
          { from: "f1", to: "e1", san: "Re1" },
          { from: "d1", to: "f3", san: "Qf3" },
        ],
      },
      maia: {
        tactic: "Человечная связка и развитие",
        arrows: [
          { from: "c1", to: "g5", san: "Bg5" },
          { from: "f1", to: "e1", san: "Re1" },
          { from: "e5", to: "c6", san: "Nxc6" },
          { from: "c1", to: "f4", san: "Bf4" },
        ],
      },
      lc0: {
        tactic: "Позиционная концентрация по центру",
        arrows: [
          { from: "f1", to: "e1", san: "Re1" },
          { from: "c1", to: "f4", san: "Bf4" },
          { from: "c1", to: "g5", san: "Bg5" },
          { from: "d1", to: "e2", san: "Qe2" },
        ],
      },
      rodent: {
        tactic: "Давление на короля в стиле Таля",
        arrows: [
          { from: "d1", to: "h5", san: "Qh5" },
          { from: "e5", to: "c6", san: "Nxc6" },
          { from: "f2", to: "f4", san: "f4" },
          { from: "c1", to: "g5", san: "Bg5" },
        ],
      },
      patricia: {
        tactic: "Атакующая жертва на h7",
        arrows: [
          { from: "d3", to: "h7", san: "Bxh7+" },
          { from: "d1", to: "h5", san: "Qh5" },
          { from: "e5", to: "c6", san: "Nxc6" },
          { from: "f2", to: "f4", san: "f4" },
        ],
      },
      tri_engine: {
        tactic: "Тактика + давление на фланг",
        arrows: [
          { from: "e5", to: "c6", san: "Nxc6" },
          { from: "d1", to: "h5", san: "Qh5" },
          { from: "c1", to: "g5", san: "Bg5" },
          { from: "f1", to: "e1", san: "Re1" },
        ],
      },
    },
    ponder: { from: "b7", to: "c6" },
    threat: { from: "c6", to: "d4" },
  },
  {
    id: "mate",
    label: "Атака · Мат в 3 хода",
    eco: "Матовый радар",
    phase: "Атака на короля",
    tactic: "Жертва на h7 · #3",
    tension: 94,
    eval: 9.5,
    evalText: "#3",
    fen: "r4rk1/ppp2ppp/2n1b3/3q4/3P4/2PB1N2/PP3PPP/R2Q1RK1",
    lastMove: ["d8", "d5"],
    arrows: [
      { from: "d3", to: "h7", san: "Bxh7+", level: 1 },
      { from: "f3", to: "g5", san: "Ng5", level: 2 },
      { from: "f1", to: "e1", san: "Re1", level: 3 },
      { from: "c3", to: "c4", san: "c4", level: 4 },
    ],
    byMode: {
      stockfish: {
        tactic: "Форсированная атака на h7 · #3",
        arrows: [
          { from: "d3", to: "h7", san: "Bxh7+" },
          { from: "f3", to: "g5", san: "Ng5" },
          { from: "f1", to: "e1", san: "Re1" },
          { from: "d1", to: "c2", san: "Qc2" },
        ],
      },
      maia: {
        tactic: "Осторожная подготовка атаки",
        arrows: [
          { from: "f1", to: "e1", san: "Re1" },
          { from: "c3", to: "c4", san: "c4" },
          { from: "d3", to: "h7", san: "Bxh7+" },
          { from: "c1", to: "f4", san: "Bf4" },
        ],
      },
      lc0: {
        tactic: "Накопление угроз по диагонали b1–h7",
        arrows: [
          { from: "f1", to: "e1", san: "Re1" },
          { from: "d1", to: "c2", san: "Qc2" },
          { from: "c1", to: "f4", san: "Bf4" },
          { from: "d3", to: "h7", san: "Bxh7+" },
        ],
      },
      rodent: {
        tactic: "Жертва на короля в стиле Таля",
        arrows: [
          { from: "d3", to: "h7", san: "Bxh7+" },
          { from: "f3", to: "g5", san: "Ng5" },
          { from: "h2", to: "h4", san: "h4" },
          { from: "c1", to: "g5", san: "Bg5" },
        ],
      },
      patricia: {
        tactic: "Максимальный натиск на короля",
        arrows: [
          { from: "d3", to: "h7", san: "Bxh7+" },
          { from: "f3", to: "g5", san: "Ng5" },
          { from: "h2", to: "h4", san: "h4" },
          { from: "c3", to: "c4", san: "c4" },
        ],
      },
      tri_engine: {
        tactic: "Атакующая ветка 3-в-1",
        arrows: [
          { from: "d3", to: "h7", san: "Bxh7+" },
          { from: "f1", to: "e1", san: "Re1" },
          { from: "f3", to: "g5", san: "Ng5" },
          { from: "d1", to: "c2", san: "Qc2" },
        ],
      },
    },
    ponder: { from: "g8", to: "h7" },
    threat: { from: "d5", to: "g2" },
  },
];

const HUD_THEMES = {
  cyberpunk: {
    name: "CYBERPUNK",
    bg: "rgba(9, 13, 24, 0.92)",
    border: "rgba(6, 182, 212, 0.55)",
    a1: "#10b981",
    a2: "#38bdf8",
    a3: "#a78bfa",
    a4: "#64748b",
  },
  dracula: {
    name: "DRACULA",
    bg: "rgba(32, 24, 48, 0.92)",
    border: "rgba(189, 147, 249, 0.55)",
    a1: "#50fa7b",
    a2: "#bd93f9",
    a3: "#ff79c6",
    a4: "#8be9fd",
  },
  emerald: {
    name: "EMERALD",
    bg: "rgba(6, 24, 18, 0.92)",
    border: "rgba(16, 185, 129, 0.58)",
    a1: "#34d399",
    a2: "#2dd4bf",
    a3: "#a3e635",
    a4: "#6ee7b7",
  },
  gold: {
    name: "ROYAL GOLD",
    bg: "rgba(24, 19, 10, 0.92)",
    border: "rgba(245, 158, 11, 0.58)",
    a1: "#fbbf24",
    a2: "#38bdf8",
    a3: "#f97316",
    a4: "#fde047",
  },
  ice: {
    name: "ARCTIC ICE",
    bg: "rgba(11, 22, 36, 0.92)",
    border: "rgba(125, 211, 252, 0.55)",
    a1: "#38bdf8",
    a2: "#818cf8",
    a3: "#22d3ee",
    a4: "#bae6fd",
  },
  stealth: {
    name: "STEALTH",
    bg: "rgba(15, 17, 22, 0.9)",
    border: "rgba(148, 163, 184, 0.3)",
    a1: "#94a3b8",
    a2: "#64748b",
    a3: "#475569",
    a4: "#334155",
  },
  material3: {
    name: "MATERIAL YOU",
    bg: "rgba(18, 5, 26, 0.95)",
    border: "rgba(213, 155, 255, 0.65)",
    a1: "#d59bff",
    a2: "#ffa3a8",
    a3: "#86efac",
    a4: "#9e3ec0",
  },
  fluent: {
    name: "FLUENT DESIGN",
    bg: "rgba(32, 32, 36, 0.90)",
    border: "rgba(96, 205, 255, 0.55)",
    a1: "#60cdff",
    a2: "#6ccb5f",
    a3: "#99ebff",
    a4: "#a1a1aa",
  },
  liquidglass: {
    name: "LIQUID GLASS",
    bg: "rgba(18, 30, 54, 0.78)",
    border: "rgba(186, 230, 253, 0.65)",
    a1: "#38bdf8",
    a2: "#a78bfa",
    a3: "#34d399",
    a4: "#e0f2fe",
  },
  linear: {
    name: "LINEAR STYLE",
    bg: "rgba(12, 12, 15, 0.95)",
    border: "rgba(129, 140, 248, 0.55)",
    a1: "#818cf8",
    a2: "#e4e4e7",
    a3: "#4ade80",
    a4: "#71717a",
  },
  neumorphism: {
    name: "NEUMORPHISM",
    bg: "rgba(224, 229, 236, 0.96)",
    border: "rgba(79, 70, 229, 0.52)",
    light: true,
    a1: "#4f46e5",
    a2: "#0ea5e9",
    a3: "#16a34a",
    a4: "#64748b",
  },
};

const state = {
  posId: "berlin",
  mode: "hybrid",
  speed: "rapid",
  accuracy: 85,
  arrows: 2,
  arrowStyle: "chesscom",
  theme: "cyberpunk",
  stealthDot: false,
  showPonder: true,
  showThreat: true,
  showCoords: true,
  activeProfile: "balanced",
};

function parseFenBoard(placement) {
  const rows = placement.split("/");
  const board = [];
  for (let r = 0; r < 8; r++) {
    const row = [];
    const str = rows[r] || "";
    for (const ch of str) {
      if (ch >= "1" && ch <= "8") {
        const count = Number(ch);
        for (let k = 0; k < count; k++) row.push("");
      } else {
        row.push(ch);
      }
    }
    while (row.length < 8) row.push("");
    board.push(row);
  }
  return board;
}

function squareToCoords(sq) {
  const files = "abcdefgh";
  const file = files.indexOf(sq[0]);
  const rank = 8 - Number(sq[1]);
  return {
    x: file * 12.5 + 6.25,
    y: rank * 12.5 + 6.25,
  };
}

function accuracyToMaiaElo(acc) {
  if (acc <= 50) return 1200;
  if (acc <= 58) return 1300;
  if (acc <= 66) return 1400;
  if (acc <= 74) return 1500;
  if (acc <= 80) return 1600;
  if (acc <= 86) return 1700;
  if (acc <= 92) return 1800;
  return 1900;
}

function accuracyToApproxElo(acc) {
  return Math.round(1150 + ((acc - 40) / 60) * 1650);
}

function computeRisk(acc, mode, stealthDot) {
  let base = Math.max(8, Math.round((acc - 45) * 0.85));
  if (mode === "stockfish") base += 18;
  if (mode === "maia") base -= 10;
  if (mode === "lc0") base -= 4;
  if (mode === "rodent" || mode === "patricia") base -= 6;
  if (mode === "tri_engine") base -= 7;
  if (stealthDot) base -= 4;
  return Math.max(6, Math.min(95, base));
}

function getTensionMeta(score) {
  if (score >= 70) return { level: "critical", label: isEn() ? "CRITICAL" : "КРИТИЧНО", color: "#f43f5e" };
  if (score >= 35) return { level: "medium", label: isEn() ? "MEDIUM" : "СРЕДНЯЯ", color: "#facc15" };
  return { level: "normal", label: isEn() ? "NORMAL" : "НОРМ", color: "#22c55e" };
}

function formatThinkingAdvice(score, speed) {
  if (isEn()) {
    if (speed === "rapid") {
      if (score >= 70) return "🚨 Think 15+ sec — critical position, avoid rushing!";
      if (score >= 35) return "Advice: think 6–12 sec — complex position";
      return "Advice: think 2–5 sec — calm position";
    }
    if (speed === "blitz") {
      if (score >= 70) return "Advice: think 6–12 sec — critical moment";
      if (score >= 35) return "Advice: think 3–6 sec — medium complexity";
      return "Advice: think 1–3 sec — standard move";
    }
    if (speed === "bullet") {
      if (score >= 70) return "Advice: think 2.5–4.5 sec — key tactics";
      if (score >= 35) return "Advice: think 1–2.5 sec — careful move";
      return "Advice: think 0.3–1.0 sec — fast move";
    }
    if (speed === "ultrabullet") {
      if (score >= 70) return "Advice: pause 1–2 sec — sharp moment";
      if (score >= 35) return "Advice: 0.4–1.0 sec — control position";
      return "Advice: 0.1–0.4 sec — instant pace";
    }
    if (score >= 70) return "Advice: think 10–15+ sec — critical position";
    if (score >= 35) return "Advice: think 4–8 sec — medium complexity";
    return "Advice: think 2–4 sec — calm position";
  }
  if (speed === "rapid") {
    if (score >= 70) return "🚨 Думай больше 15 секунд, критическая позиция, иначе можно улететь в бан!";
    if (score >= 35) return "Рекомендация: думай 6–12 сек — сложная позиция";
    return "Рекомендация: думай 2–5 сек — спокойная позиция";
  }
  if (speed === "blitz") {
    if (score >= 70) return "Рекомендация: думай 6–12 сек — критический момент";
    if (score >= 35) return "Рекомендация: думай 3–6 сек — средняя сложность";
    return "Рекомендация: думай 1–3 сек — обычный ход";
  }
  if (speed === "bullet") {
    if (score >= 70) return "Рекомендация: думай 2.5–4.5 сек — важная тактика";
    if (score >= 35) return "Рекомендация: думай 1–2.5 сек — вдумчивый ход";
    return "Рекомендация: думай 0.3–1.0 сек — быстрый ход";
  }
  if (speed === "ultrabullet") {
    if (score >= 70) return "Рекомендация: пауза 1–2 сек — резкий момент";
    if (score >= 35) return "Рекомендация: 0.4–1.0 сек — контроль позиции";
    return "Рекомендация: 0.1–0.4 сек — мгновенный темп";
  }
  if (score >= 70) return "Рекомендация: думай 10–15+ сек — критическая позиция";
  if (score >= 35) return "Рекомендация: думай 4–8 сек — средняя сложность";
  return "Рекомендация: думай 2–4 сек — спокойная позиция";
}

function getModePositionView(pos, mode) {
  const ov = pos.byMode && pos.byMode[mode];
  return {
    ...pos,
    arrows: (ov && ov.arrows) || pos.arrows,
    tactic: (ov && ov.tactic) || pos.tactic,
  };
}

function squareToBoardCoords(sq) {
  const files = "abcdefgh";
  const file = files.indexOf(sq[0]);
  const rank = 8 - Number(sq[1]);
  return { file, rank, x: file * 100 + 50, y: rank * 100 + 50 };
}

function buildSeamlessArrowPath(p1, p2, styleCfg, isPrimary) {
  const df = Math.abs(p2.file - p1.file);
  const dr = Math.abs(p2.rank - p1.rank);
  const isKnight = (df === 1 && dr === 2) || (df === 2 && dr === 1);

  const s = isPrimary ? styleCfg.shaft1 : styleCfg.shaft2;
  const h = isPrimary ? styleCfg.head1 : styleCfg.head2;
  const hLen = isPrimary ? styleCfg.headLen1 : styleCfg.headLen2;
  const startOff = 22;
  const tipOff = 12;
  const f = (v) => v.toFixed(1);

  if (isKnight) {
    const corner = dr === 2 ? { x: p1.x, y: p2.y } : { x: p2.x, y: p1.y };
    const l1 = Math.hypot(corner.x - p1.x, corner.y - p1.y) || 1;
    const u1x = (corner.x - p1.x) / l1, u1y = (corner.y - p1.y) / l1;
    const n1x = -u1y, n1y = u1x;

    const l2 = Math.hypot(p2.x - corner.x, p2.y - corner.y) || 1;
    const u2x = (p2.x - corner.x) / l2, u2y = (p2.y - corner.y) / l2;
    const n2x = -u2y, n2y = u2x;

    const tx = p1.x + u1x * startOff, ty = p1.y + u1y * startOff;
    const tipX = p2.x - u2x * tipOff, tipY = p2.y - u2y * tipOff;
    const bx = tipX - u2x * hLen, by = tipY - u2y * hLen;

    const cPlusX = corner.x + s * (n1x + n2x), cPlusY = corner.y + s * (n1y + n2y);
    const cMinusX = corner.x - s * (n1x + n2x), cMinusY = corner.y - s * (n1y + n2y);

    return [
      `M ${f(tx + n1x * s)} ${f(ty + n1y * s)}`,
      `L ${f(cPlusX)} ${f(cPlusY)}`,
      `L ${f(bx + n2x * s)} ${f(by + n2y * s)}`,
      `L ${f(bx + n2x * h)} ${f(by + n2y * h)}`,
      `L ${f(tipX)} ${f(tipY)}`,
      `L ${f(bx - n2x * h)} ${f(by - n2y * h)}`,
      `L ${f(bx - n2x * s)} ${f(by - n2y * s)}`,
      `L ${f(cMinusX)} ${f(cMinusY)}`,
      `L ${f(tx - n1x * s)} ${f(ty - n1y * s)}`,
      "Z",
    ].join(" ");
  }

  const dx = p2.x - p1.x, dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;

  const tx = p1.x + ux * startOff, ty = p1.y + uy * startOff;
  const tipX = p2.x - ux * tipOff, tipY = p2.y - uy * tipOff;
  const bx = tipX - ux * hLen, by = tipY - uy * hLen;

  return [
    `M ${f(tx + nx * s)} ${f(ty + ny * s)}`,
    `L ${f(bx + nx * s)} ${f(by + ny * s)}`,
    `L ${f(bx + nx * h)} ${f(by + ny * h)}`,
    `L ${f(tipX)} ${f(tipY)}`,
    `L ${f(bx - nx * h)} ${f(by - ny * h)}`,
    `L ${f(bx - nx * s)} ${f(by - ny * s)}`,
    `L ${f(tx - nx * s)} ${f(ty - ny * s)}`,
    "Z",
  ].join(" ");
}

function buildDashedAuxArrow(p1, p2, color, opacity = 0.78) {
  const df = Math.abs(p2.file - p1.file);
  const dr = Math.abs(p2.rank - p1.rank);
  const isKnight = (df === 1 && dr === 2) || (df === 2 && dr === 1);
  const f = (v) => v.toFixed(1);

  let linePath;
  let headPoints;
  if (isKnight) {
    const corner = dr === 2 ? { x: p1.x, y: p2.y } : { x: p2.x, y: p1.y };
    const l1 = Math.hypot(corner.x - p1.x, corner.y - p1.y) || 1;
    const u1x = (corner.x - p1.x) / l1, u1y = (corner.y - p1.y) / l1;
    const l2 = Math.hypot(p2.x - corner.x, p2.y - corner.y) || 1;
    const u2x = (p2.x - corner.x) / l2, u2y = (p2.y - corner.y) / l2;
    const n2x = -u2y, n2y = u2x;
    const tipX = p2.x - u2x * 16, tipY = p2.y - u2y * 16;
    const bx = tipX - u2x * 24, by = tipY - u2y * 24;
    linePath = `M ${f(p1.x + u1x * 24)} ${f(p1.y + u1y * 24)} L ${f(corner.x)} ${f(corner.y)} L ${f(bx)} ${f(by)}`;
    headPoints = `${f(tipX)},${f(tipY)} ${f(bx + n2x * 14)},${f(by + n2y * 14)} ${f(bx - n2x * 14)},${f(by - n2y * 14)}`;
  } else {
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const tipX = p2.x - ux * 16, tipY = p2.y - uy * 16;
    const bx = tipX - ux * 24, by = tipY - uy * 24;
    linePath = `M ${f(p1.x + ux * 24)} ${f(p1.y + uy * 24)} L ${f(bx)} ${f(by)}`;
    headPoints = `${f(tipX)},${f(tipY)} ${f(bx + nx * 14)},${f(by + ny * 14)} ${f(bx - nx * 14)},${f(by - ny * 14)}`;
  }

  return `<g opacity="${opacity}"><path d="${linePath}" fill="none" stroke="${color}" stroke-width="7.5" stroke-dasharray="14 12" stroke-linecap="round" stroke-linejoin="round" /><polygon points="${headPoints}" fill="${color}" /></g>`;
}

const ARROW_STYLE_PRESETS = {
  chesscom: { shaft1: 12.5, shaft2: 9.5, head1: 27, head2: 20, headLen1: 36, headLen2: 28, op1: 0.86, op2: 0.66, stroke: "rgba(20,16,12,0.22)", sw: 2 },
  classic:  { shaft1: 10,   shaft2: 7.5, head1: 24, head2: 18, headLen1: 34, headLen2: 26, op1: 0.90, op2: 0.72, stroke: "rgba(20,16,12,0.45)", sw: 2.8 },
  minimal:  { shaft1: 6.5,  shaft2: 5,   head1: 17, head2: 13, headLen1: 26, headLen2: 20, op1: 0.88, op2: 0.64, stroke: "none", sw: 0 },
};

function buildArrowSvg(pos, themeCfg) {
  const arrowsToDraw = pos.arrows.slice(0, state.arrows);
  const styleCfg = ARROW_STYLE_PRESETS[state.arrowStyle] || ARROW_STYLE_PRESETS.chesscom;
  const palette = state.arrowStyle === "chesscom"
    ? ["#e89c2e", "#3b9d7b", "#5c9ce6", "#9aa3ad"]
    : [themeCfg.a1, themeCfg.a2, themeCfg.a3, themeCfg.a4];

  let shapes = "";

  if (!state.stealthDot && state.showThreat && pos.threat) {
    shapes += buildDashedAuxArrow(squareToBoardCoords(pos.threat.from), squareToBoardCoords(pos.threat.to), "#df5c52", 0.78);
  }
  if (!state.stealthDot && state.showPonder && pos.ponder) {
    shapes += buildDashedAuxArrow(squareToBoardCoords(pos.ponder.from), squareToBoardCoords(pos.ponder.to), "#e8be4f", 0.78);
  }

  for (let i = arrowsToDraw.length - 1; i >= 0; i--) {
    const a = arrowsToDraw[i];
    const col = palette[i] || themeCfg.a1;
    const p1 = squareToBoardCoords(a.from);
    const p2 = squareToBoardCoords(a.to);

    if (state.stealthDot) {
      const r = i === 0 ? 18 : 13;
      const op = i === 0 ? 0.92 : 0.68;
      shapes += `<circle cx="${p1.x}" cy="${p1.y}" r="10" fill="${col}" opacity="0.5" /><circle cx="${p2.x}" cy="${p2.y}" r="${r}" fill="${col}" opacity="${op}" stroke="rgba(16,14,12,0.45)" stroke-width="2.5" /><circle cx="${p2.x}" cy="${p2.y}" r="${r + 9}" fill="none" stroke="${col}" stroke-width="3.5" opacity="0.45" />`;
    } else {
      const isPrimary = i === 0;
      const d = buildSeamlessArrowPath(p1, p2, styleCfg, isPrimary);
      const op = isPrimary ? styleCfg.op1 : styleCfg.op2;
      const strokeAttr = styleCfg.sw > 0 ? `stroke="${styleCfg.stroke}" stroke-width="${styleCfg.sw}" stroke-linejoin="round"` : "";
      shapes += `<path d="${d}" fill="${col}" fill-opacity="${op}" ${strokeAttr} />`;
    }
  }

  return `<svg class="overlay-svg" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${shapes}</svg>`;
}

function renderBoardStage(containerId, pos, themeCfg, uidPrefix) {
  const stage = document.getElementById(containerId);
  if (!stage) return;

  stage.classList.toggle("hide-coords", !state.showCoords);

  const board = parseFenBoard(pos.fen);
  const files = "abcdefgh";
  let gridHtml = '<div class="board-inner"><div class="board-grid">';

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sqName = files[c] + String(8 - r);
      const isLight = (r + c) % 2 === 0;
      const isLast = pos.lastMove && pos.lastMove.includes(sqName);
      const piece = board[r][c];

      let coordHtml = "";
      if (c === 0) coordHtml += `<span class="sq-coord coord-rank">${8 - r}</span>`;
      if (r === 7) coordHtml += `<span class="sq-coord coord-file">${files[c]}</span>`;

      let pieceHtml = "";
      if (piece && PIECE_SVG[piece]) {
        const isWhite = piece === piece.toUpperCase();
        pieceHtml = `<span class="piece ${isWhite ? "white" : "black"}">${PIECE_SVG[piece]}</span>`;
      }

      gridHtml += `<div class="sq ${isLight ? "light" : "dark"} ${isLast ? "last-move" : ""}">${coordHtml}${pieceHtml}</div>`;
    }
  }
  gridHtml += "</div>" + buildArrowSvg(pos, themeCfg, uidPrefix) + "</div>";
  stage.innerHTML = gridHtml;
}

function syncWorkstations() {
  const basePos = POSITIONS.find((p) => p.id === state.posId) || POSITIONS[0];
  const pos = getModePositionView(basePos, state.mode);
  const themeCfg = HUD_THEMES[state.theme] || HUD_THEMES.cyberpunk;
  const maiaElo = accuracyToMaiaElo(state.accuracy);
  const approxElo = accuracyToApproxElo(state.accuracy);
  const risk = computeRisk(state.accuracy, state.mode, state.stealthDot);

  let engineLabel = `Hybrid (SF16 + Maia-${maiaElo})`;
  if (state.mode === "stockfish") engineLabel = "Stockfish 16 Pro";
  if (state.mode === "maia") engineLabel = `Maia-${maiaElo} (Human)`;
  if (state.mode === "lc0") engineLabel = isEn() ? "Lc0 (Intuition · Neural Net)" : "Lc0 (Интуиция · Нейросеть)";
  if (state.mode === "rodent") engineLabel = isEn() ? "Rodent IV (Tal / Karpov Styles)" : "Rodent IV (Персоналии Таля/Карпова)";
  if (state.mode === "patricia") engineLabel = isEn() ? "Patricia (Aggressive Attack)" : "Patricia (Агрессивная атака)";
  if (state.mode === "tri_engine") engineLabel = "3-in-1 (Maia/Lc0 + Patricia + Rodent)";

  const evalPct = Math.max(12, Math.min(92, Math.round(50 + pos.eval * 8)));
  const riskColor = risk <= 35 ? "#34d399" : risk <= 65 ? "#fbbf24" : "#f87171";
  const riskWord = isEn()
    ? (risk <= 35 ? "Low" : risk <= 65 ? "Medium" : "High")
    : (risk <= 35 ? "Низкий" : risk <= 65 ? "Средний" : "Высокий");
  const posMetaEn = isEn() ? POS_EN[pos.id] : null;

  const heroHud = document.getElementById("hero-hud-bar");
  if (heroHud) {
    heroHud.style.background = themeCfg.bg;
    heroHud.style.borderColor = themeCfg.border;
    heroHud.classList.toggle("hud-light", Boolean(themeCfg.light));
  }
  const demoHud = document.getElementById("demo-hud-bar");
  if (demoHud) {
    demoHud.style.background = themeCfg.bg;
    demoHud.style.borderColor = themeCfg.border;
    demoHud.classList.toggle("hud-light", Boolean(themeCfg.light));
  }

  document.getElementById("hero-engine-lbl").textContent = engineLabel;
  document.getElementById("hero-acc-chip").textContent = `ACC ${state.accuracy}%`;
  document.getElementById("hero-risk-chip").textContent = `RISK ${risk}%`;
  document.getElementById("hero-risk-chip").style.color = riskColor;
  document.getElementById("hero-eval-fill").style.height = `${evalPct}%`;
  document.getElementById("hero-eval-lbl").textContent = pos.evalText;
  document.getElementById("hero-best-move").textContent = pos.arrows[0]?.san || "—";
  document.getElementById("hero-alt-move").textContent = pos.arrows[1]?.san || "—";
  document.getElementById("hero-phase").textContent = posMetaEn?.phase || pos.phase;

  document.getElementById("demo-engine-lbl").textContent = engineLabel;
  document.getElementById("demo-theme-chip").textContent = themeCfg.name;
  document.getElementById("demo-risk-chip").textContent = `RISK ${risk}%`;
  document.getElementById("demo-risk-chip").style.color = riskColor;
  document.getElementById("demo-eval-fill").style.height = `${evalPct}%`;
  document.getElementById("demo-eval-lbl").textContent = pos.evalText;
  document.getElementById("demo-best-move").textContent = pos.arrows[0]?.san || "—";
  document.getElementById("demo-alt-move").textContent = pos.arrows[1]?.san || "—";
  document.getElementById("demo-tactic").textContent = posMetaEn
    ? (posMetaEn.byMode && posMetaEn.byMode[state.mode]) || posMetaEn.tactic
    : pos.tactic;
  const riskLabelEl = document.getElementById("demo-risk-label");
  riskLabelEl.textContent = `${riskWord} (${risk}%)`;
  riskLabelEl.style.color = riskColor;

  const tScore = typeof pos.tension === "number" ? pos.tension : 24;
  const tMeta = getTensionMeta(tScore);
  const tBar = document.getElementById("demo-tension-bar");
  const tBadge = document.getElementById("demo-tension-badge");
  const tFill = document.getElementById("demo-tension-fill");
  const tPct = document.getElementById("demo-tension-pct");
  const tAdv = document.getElementById("demo-tension-advice");
  if (tBar && tBadge && tFill && tPct && tAdv) {
    tBar.classList.toggle("critical-rapid", state.speed === "rapid" && tScore >= 70);
    tBadge.className = `tension-badge ${tMeta.level}`;
    tBadge.textContent = tMeta.label;
    tFill.style.width = `${tScore}%`;
    tFill.style.background = tMeta.color;
    tPct.textContent = `${tScore}%`;
    tPct.style.color = state.speed === "rapid" && tScore >= 70 ? "#ffffff" : tMeta.color;
    tAdv.textContent = formatThinkingAdvice(tScore, state.speed);
  }

  document.getElementById("pos-eco").textContent = posMetaEn?.eco || pos.eco;
  document.getElementById("acc-val-label").textContent = `${state.accuracy}% (~${approxElo} Elo)`;
  document.getElementById("arrows-val-label").textContent = isEn()
    ? `${state.arrows} ${state.arrows === 1 ? "line" : "lines"}`
    : `${state.arrows} ${state.arrows === 1 ? "линия" : "линии"}`;

  renderBoardStage("hero-board-stage", pos, themeCfg, "hero");
  renderBoardStage("demo-board-stage", pos, themeCfg, "demo");
}

function initSandboxControls() {
  const posRow = document.getElementById("position-pills");
  const profGrid = document.getElementById("profiles-grid");
  const clearActiveProfile = () => {
    state.activeProfile = "";
    profGrid.querySelectorAll(".profile-card").forEach((el) => el.classList.remove("active"));
  };
  const renderPosAndProfiles = () => {
    posRow.innerHTML = POSITIONS.map((p) => {
      const lbl = (isEn() && POS_EN[p.id]?.label) || p.label;
      return `<button class="pill ${p.id === state.posId ? "active" : ""}" data-pos="${escapeHtml(p.id)}" type="button">${escapeHtml(lbl)}</button>`;
    }).join("");
    profGrid.innerHTML = PROFILES_CATALOG.map((pr) => {
      const enPr = isEn() ? PROFILE_EN[pr.id] : null;
      return `
        <button class="profile-card ${pr.id === state.activeProfile ? "active" : ""}" data-profile="${escapeHtml(pr.id)}" type="button">
          <strong>${escapeHtml(enPr?.name || pr.name)}</strong>
          <small>${escapeHtml(enPr?.desc || pr.desc)}</small>
        </button>
      `;
    }).join("");
  };
  renderPosAndProfiles();
  window.addEventListener("chp-lang-change", () => {
    renderPosAndProfiles();
    syncWorkstations();
  });

  posRow.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-pos]");
    if (!btn) return;
    state.posId = btn.dataset.pos;
    posRow.querySelectorAll(".pill").forEach((el) => el.classList.toggle("active", el === btn));
    syncWorkstations();
  });

  const modeRow = document.getElementById("mode-pills");
  modeRow.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mode]");
    if (!btn) return;
    state.mode = btn.dataset.mode;
    clearActiveProfile();
    modeRow.querySelectorAll(".pill").forEach((el) => el.classList.toggle("active", el === btn));
    syncWorkstations();
  });

  const speedRow = document.getElementById("speed-pills");
  if (speedRow) {
    speedRow.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-speed]");
      if (!btn) return;
      state.speed = btn.dataset.speed;
      speedRow.querySelectorAll(".pill").forEach((el) => el.classList.toggle("active", el === btn));
      syncWorkstations();
    });
  }

  const accSlider = document.getElementById("acc-slider");
  accSlider.addEventListener("input", () => {
    state.accuracy = Number(accSlider.value);
    clearActiveProfile();
    syncWorkstations();
  });

  const arrowsSlider = document.getElementById("arrows-slider");
  arrowsSlider.addEventListener("input", () => {
    state.arrows = Number(arrowsSlider.value);
    clearActiveProfile();
    syncWorkstations();
  });

  const arrowStyleRow = document.getElementById("arrow-style-pills");
  if (arrowStyleRow) {
    arrowStyleRow.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-arrow-style]");
      if (!btn) return;
      state.arrowStyle = btn.dataset.arrowStyle;
      arrowStyleRow.querySelectorAll(".pill").forEach((el) => el.classList.toggle("active", el === btn));
      syncWorkstations();
    });
  }

  const themeRow = document.getElementById("theme-pills");
  themeRow.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme]");
    if (!btn) return;
    state.theme = btn.dataset.theme;
    clearActiveProfile();
    themeRow.querySelectorAll(".pill").forEach((el) => el.classList.toggle("active", el === btn));
    syncWorkstations();
  });

  const bindToggle = (id, key) => {
    const btn = document.getElementById(id);
    btn.classList.toggle("on", Boolean(state[key]));
    btn.addEventListener("click", () => {
      state[key] = !state[key];
      if (key === "stealthDot") clearActiveProfile();
      btn.classList.toggle("on", Boolean(state[key]));
      syncWorkstations();
    });
  };
  bindToggle("tog-stealth-dot", "stealthDot");
  bindToggle("tog-ponder", "showPonder");
  bindToggle("tog-threat", "showThreat");
  bindToggle("tog-coords", "showCoords");

  profGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-profile]");
    if (!btn) return;
    const pr = PROFILES_CATALOG.find((x) => x.id === btn.dataset.profile);
    if (!pr) return;

    state.activeProfile = pr.id;
    state.accuracy = pr.accuracy;
    state.mode = pr.mode;
    state.theme = pr.theme;
    state.arrows = Math.max(1, Math.min(4, pr.arrows));
    state.stealthDot = pr.stealthDot;

    accSlider.value = String(state.accuracy);
    arrowsSlider.value = String(state.arrows);
    modeRow.querySelectorAll(".pill").forEach((el) => el.classList.toggle("active", el.dataset.mode === state.mode));
    themeRow.querySelectorAll(".pill").forEach((el) => el.classList.toggle("active", el.dataset.theme === state.theme));
    document.getElementById("tog-stealth-dot").classList.toggle("on", state.stealthDot);
    profGrid.querySelectorAll(".profile-card").forEach((el) => el.classList.toggle("active", el === btn));

    syncWorkstations();
  });
}

function initFeaturesExplorer() {
  const catCounts = {};
  const catNames = { all: `Все ${FEATURES_CATALOG.length}` };
  for (const f of FEATURES_CATALOG) {
    catCounts[f.cat] = (catCounts[f.cat] || 0) + 1;
    catNames[f.cat] = f.catTitle;
  }

  let activeCat = "all";
  let searchQuery = "";

  const catRow = document.getElementById("category-pills");
  const cats = ["all", ...Object.keys(catCounts)];
  function renderCatPills() {
    catRow.innerHTML = cats
      .map((c) => {
        const count = c === "all" ? FEATURES_CATALOG.length : catCounts[c];
        const label =
          c === "all"
            ? isEn()
              ? `All ${FEATURES_CATALOG.length}`
              : `Все ${FEATURES_CATALOG.length}`
            : (isEn() && CAT_EN[c]) || catNames[c];
        return `<button class="pill ${c === activeCat ? "active" : ""}" data-cat="${escapeHtml(c)}" type="button">${escapeHtml(label)} (${count})</button>`;
      })
      .join("");
  }
  renderCatPills();

  const grid = document.getElementById("features-grid");
  const countEl = document.getElementById("features-count");

  function render() {
    const en = isEn();
    const q = searchQuery.trim().toLowerCase();
    const list = FEATURES_CATALOG.filter((f) => {
      if (activeCat !== "all" && f.cat !== activeCat) return false;
      if (!q) return true;
      const fe = FEATURES_EN[f.id];
      return (
        f.title.toLowerCase().includes(q) ||
        f.desc.toLowerCase().includes(q) ||
        (fe && fe.title.toLowerCase().includes(q)) ||
        (fe && fe.desc.toLowerCase().includes(q)) ||
        f.catTitle.toLowerCase().includes(q) ||
        (CAT_EN[f.cat] && CAT_EN[f.cat].toLowerCase().includes(q)) ||
        (f.hotkey && f.hotkey.toLowerCase().includes(q)) ||
        f.key.toLowerCase().includes(q)
      );
    });

    const modWord = en ? "Module" : "Модуль";
    countEl.textContent = String(list.length);
    grid.innerHTML = list
      .map((f) => {
        const fe = en ? FEATURES_EN[f.id] : null;
        return `
        <article class="f-item">
          <div class="f-head">
            <span class="f-num">#${String(f.num).padStart(3, "0")}</span>
            <span class="f-cat">${escapeHtml((en && CAT_EN[f.cat]) || f.catTitle)}</span>
          </div>
          <div class="f-title">${escapeHtml(fe?.title || f.title)}</div>
          <div class="f-desc">${escapeHtml(fe?.desc || f.desc)}</div>
          <div class="f-meta">
            <span>${modWord} #${String(f.num).padStart(3, "0")}</span>
            ${f.hotkey ? `<span class="hotkey-badge">${escapeHtml(f.hotkey)}</span>` : ""}
          </div>
        </article>
      `;
      })
      .join("");
  }

  window.addEventListener("chp-lang-change", () => {
    renderCatPills();
    render();
  });

  catRow.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    activeCat = btn.dataset.cat;
    catRow.querySelectorAll(".pill").forEach((el) => el.classList.toggle("active", el === btn));
    render();
  });

  document.getElementById("feature-search").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    render();
  });

  render();
}

const AUTH_STORAGE_KEY = "ch_user_session";

const authState = {
  token: localStorage.getItem(AUTH_STORAGE_KEY) || "",
  user: null,
  googleClientId: "",
  gsiInitialized: false,
  gsiPollTimer: null,
};

function getWorkerBase() {
  return (SITE_CONFIG.workerBaseUrl || "").replace(/\/+$/, "");
}

function getAuthToken() {
  return authState.token || "";
}

function clearAuthSession() {
  authState.token = "";
  authState.user = null;
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

function setAuthSession(token, user) {
  authState.token = token || "";
  authState.user = user || null;
  if (authState.token) {
    localStorage.setItem(AUTH_STORAGE_KEY, authState.token);
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

function formatRoleLabel(user) {
  if (!user) return "";
  if (isEn()) {
    if (user.role === "owner") return "👑 Owner";
    if (user.role === "admin") return "🛡️ Admin";
    if (user.beta_tester) return "🧪 Beta Tester";
    return "";
  }
  if (user.role === "owner") return "👑 Владелец";
  if (user.role === "admin") return "🛡️ Админ";
  if (user.beta_tester) return "🧪 Бета-тестер";
  return "";
}

function updateAuthUI() {
  const loginBtn = document.getElementById("nav-auth-login");
  const userPill = document.getElementById("nav-auth-user");
  const navAvatar = document.getElementById("nav-user-avatar");
  const navLabel = document.getElementById("nav-user-label");
  const navBadge = document.getElementById("nav-user-badge");

  const guestView = document.getElementById("auth-guest-view");
  const userView = document.getElementById("auth-user-view");
  const modalTitle = document.getElementById("auth-modal-title");
  const modalAvatar = document.getElementById("modal-user-avatar");
  const modalName = document.getElementById("modal-user-name");
  const modalEmail = document.getElementById("modal-user-email");
  const modalBadges = document.getElementById("modal-user-badges");
  const modalBetaBox = document.getElementById("modal-beta-box");
  const modalAdminLink = document.getElementById("modal-admin-link");
  const betaBanner = document.getElementById("account-beta-banner");

  const user = authState.user;

  if (user) {
    if (loginBtn) loginBtn.hidden = true;
    if (userPill) userPill.hidden = false;
    setSafeAvatar(navAvatar, user.picture);
    if (navLabel) navLabel.textContent = user.name || user.email || (isEn() ? "Account" : "Аккаунт");
    if (navBadge) {
      const badgeTxt = formatRoleLabel(user);
      navBadge.textContent = badgeTxt;
      navBadge.hidden = !badgeTxt;
      navBadge.className = `role-chip ${
        user.role === "owner" ? "owner" : user.role === "admin" ? "admin" : user.beta_tester ? "beta" : ""
      }`;
    }

    if (guestView) guestView.hidden = true;
    if (userView) userView.hidden = false;
    if (modalTitle) modalTitle.textContent = isEn() ? "Account Profile" : "Профиль аккаунта";
    setSafeAvatar(modalAvatar, user.picture);
    if (modalName) modalName.textContent = user.name || user.email;
    if (modalEmail) modalEmail.textContent = user.email || "";

    if (modalBadges) {
      const chips = [];
      if (user.role === "owner") chips.push(`<span class="role-chip owner">${isEn() ? "👑 Owner" : "👑 Владелец"}</span>`);
      else if (user.role === "admin") chips.push(`<span class="role-chip admin">${isEn() ? "🛡️ Admin" : "🛡️ Администратор"}</span>`);
      else chips.push(`<span class="role-chip">${isEn() ? "👤 User" : "👤 Пользователь"}</span>`);
      if (user.beta_tester || user.role === "owner") {
        chips.push(`<span class="role-chip beta">${isEn() ? "🧪 Beta Tester" : "🧪 Бета-тестер"}</span>`);
      }
      modalBadges.innerHTML = chips.join("");
    }
    if (modalBetaBox) modalBetaBox.hidden = !user.can_download_beta;
    if (modalAdminLink) modalAdminLink.hidden = !user.is_admin;

    if (betaBanner) {
      if (user.can_download_beta) {
        betaBanner.className = "beta-account-banner ok";
        betaBanner.innerHTML = "";
        const span = document.createElement("span");
        span.textContent = isEn()
          ? `🧪 Signed in as ${user.email} (${user.role === "owner" ? "Owner" : "Beta Tester"}) — you can download BETA Loader & BETA Extension without a key!`
          : `🧪 Вы вошли как ${user.email} (${user.role === "owner" ? "Владелец" : "Бета-тестер"}) — можно скачивать BETA Loader и BETA Расширение без ключа!`;
        betaBanner.appendChild(span);
      } else {
        betaBanner.className = "beta-account-banner muted";
        betaBanner.innerHTML = "";
        const span = document.createElement("span");
        span.textContent = isEn()
          ? `Signed in as ${user.email}. Beta Tester status is required to download BETA without a key (or enter a BETA key above). `
          : `Вы вошли как ${user.email}. Для скачивания BETA без ключа нужен статус Бета-тестера (или введите BETA-ключ выше). `;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "inline-link-btn";
        btn.textContent = isEn() ? "Profile" : "Профиль";
        btn.addEventListener("click", () => openAuthModal());
        betaBanner.appendChild(span);
        betaBanner.appendChild(btn);
      }
    }
  } else {
    if (loginBtn) loginBtn.hidden = false;
    if (userPill) userPill.hidden = true;
    if (guestView) guestView.hidden = false;
    if (userView) userView.hidden = true;
    if (modalTitle) modalTitle.textContent = isEn() ? "Sign In / Register" : "Вход и регистрация";
    if (betaBanner) {
      betaBanner.className = "beta-account-banner muted";
      betaBanner.innerHTML = isEn()
        ? '<span>Have Beta Tester status? <button class="inline-link-btn" id="btn-open-auth-inline" type="button">Sign in with Google (Gmail)</button> to download BETA without a key.</span>'
        : '<span>Есть статус Бета-тестера? <button class="inline-link-btn" id="btn-open-auth-inline" type="button">Войдите через Google (Gmail)</button>, чтобы скачивать BETA без ключа.</span>';
      document.getElementById("btn-open-auth-inline")?.addEventListener("click", () => openAuthModal());
    }
  }
}

function showGoogleAuthHint(msg, kind = "") {
  const hint = document.getElementById("google-auth-hint");
  if (!hint) return;
  if (!msg) {
    hint.className = "loader-status";
    hint.textContent = "";
    return;
  }
  hint.textContent = msg;
  hint.className = `loader-status show ${kind}`;
}

function openAuthModal() {
  const modal = document.getElementById("auth-modal");
  if (!modal) return;
  modal.hidden = false;
  syncBodyScrollLock();
  if (!authState.user) {
    ensureGoogleSignInRendered();
  }
}

function closeAuthModal() {
  const modal = document.getElementById("auth-modal");
  if (!modal) return;
  modal.hidden = true;
  syncBodyScrollLock();
}

async function handleGoogleCredentialResponse(response) {
  const credential = response?.credential;
  const en = isEn();
  if (!credential) {
    showGoogleAuthHint(en ? "Google did not return a sign-in token." : "Google не вернул токен входа.", "err");
    return;
  }
  showGoogleAuthHint(en ? "Verifying your Google account..." : "Проверка Google-аккаунта на сервере...", "");
  try {
    const res = await fetch(`${getWorkerBase()}/api/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });
    const data = await safeReadJson(res);
    if (!res.ok || !data?.ok || !data.token) {
      const errMap = en
        ? {
            account_banned: "This account has been blocked by an administrator.",
            google_auth_not_configured: "Google OAuth Client ID is not configured by the administrator yet.",
            google_email_not_verified: "Your Gmail address is not verified in Google.",
            google_audience_mismatch: "Google Client ID mismatch.",
            google_token_expired: "Your Google token expired. Please try signing in again.",
            google_certs_unavailable: "Google servers are temporarily unavailable. Please try again later.",
            signing_secret_not_configured: "The auth server is not fully configured by the administrator.",
          }
        : {
            account_banned: "Этот аккаунт заблокирован администратором.",
            google_auth_not_configured: "Google OAuth Client ID ещё не настроен администратором.",
            google_email_not_verified: "Почта Gmail не подтверждена в Google.",
            google_audience_mismatch: "Несовпадение Google Client ID.",
            google_token_expired: "Срок действия токена Google истёк. Попробуйте войти снова.",
            google_certs_unavailable: "Серверы Google временно недоступны. Попробуйте позже.",
            signing_secret_not_configured: "Сервер авторизации не полностью настроен администратором.",
          };
      showGoogleAuthHint(
        errMap[data?.err] || (en ? `Sign-in error: ${data?.err || res.status}` : `Ошибка входа: ${data?.err || res.status}`),
        "err"
      );
      return;
    }
    setAuthSession(data.token, data.user);
    showGoogleAuthHint("", "");
    updateAuthUI();
  } catch {
    showGoogleAuthHint(en ? "Could not reach the authentication server." : "Не удалось связаться с сервером авторизации.", "err");
  }
}

function tryRenderGsiButton() {
  const btnContainer = document.getElementById("google-signin-btn");
  if (!btnContainer) return false;
  if (!authState.googleClientId) {
    showGoogleAuthHint(
      isEn()
        ? "Google Client ID is not configured. The administrator can set it in Admin Panel → Accounts (Google)."
        : "Google Client ID не настроен. Администратор может указать его в Админ-панели → Аккаунты (Google).",
      "err"
    );
    return true;
  }
  const gsi = window.google?.accounts?.id;
  if (!gsi) return false;

  if (!authState.gsiInitialized) {
    gsi.initialize({
      client_id: authState.googleClientId,
      callback: handleGoogleCredentialResponse,
      ux_mode: "popup",
    });
    authState.gsiInitialized = true;
  }
  btnContainer.innerHTML = "";
  gsi.renderButton(btnContainer, {
    theme: "outline",
    size: "large",
    type: "standard",
    shape: "pill",
    text: "continue_with",
    locale: isEn() ? "en" : "ru",
    width: 300,
  });
  return true;
}

function ensureGoogleSignInRendered() {
  if (authState.gsiPollTimer) {
    clearInterval(authState.gsiPollTimer);
    authState.gsiPollTimer = null;
  }
  if (tryRenderGsiButton()) return;
  showGoogleAuthHint(isEn() ? "Loading Google button..." : "Загрузка кнопки Google...", "");
  let tries = 0;
  authState.gsiPollTimer = setInterval(() => {
    tries++;
    if (tryRenderGsiButton()) {
      if (authState.googleClientId) showGoogleAuthHint("", "");
      clearInterval(authState.gsiPollTimer);
      authState.gsiPollTimer = null;
    } else if (tries >= 25) {
      clearInterval(authState.gsiPollTimer);
      authState.gsiPollTimer = null;
      showGoogleAuthHint(
        isEn()
          ? "Could not load Google Sign-In (accounts.google.com/gsi/client)."
          : "Не удалось загрузить Google Sign-In (accounts.google.com/gsi/client).",
        "err"
      );
    }
  }, 200);
}

async function initGoogleAuth() {
  const loginBtn = document.getElementById("nav-auth-login");
  const userPill = document.getElementById("nav-auth-user");
  const closeBtn = document.getElementById("auth-modal-close");
  const modal = document.getElementById("auth-modal");
  const logoutBtn = document.getElementById("btn-auth-logout");

  loginBtn?.addEventListener("click", openAuthModal);
  userPill?.addEventListener("click", openAuthModal);
  closeBtn?.addEventListener("click", closeAuthModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeAuthModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeAuthModal();
  });
  logoutBtn?.addEventListener("click", async () => {
    const tok = getAuthToken();
    if (tok) {
      try {
        await fetch(`${getWorkerBase()}/api/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${tok}` },
        });
      } catch {}
    }
    clearAuthSession();
    updateAuthUI();
    closeAuthModal();
  });

  authState.googleClientId = (SITE_CONFIG.googleClientId || "").trim();
  updateAuthUI();

  const base = getWorkerBase();
  try {
    const cfgRes = await fetch(`${base}/api/auth/config`);
    if (cfgRes.ok) {
      const cfgData = await safeReadJson(cfgRes);
      authState.googleClientId = (cfgData?.googleClientId || SITE_CONFIG.googleClientId || "").trim();
    }
  } catch {
    // keep SITE_CONFIG.googleClientId fallback
  }

  window.addEventListener("chp-lang-change", () => {
    if (!authState.user && authState.gsiInitialized) {
      tryRenderGsiButton();
    }
  });

  if (authState.token) {
    try {
      const meRes = await fetch(`${base}/api/auth/me`, {
        headers: { Authorization: `Bearer ${authState.token}` },
      });
      if (meRes.ok) {
        const meData = await safeReadJson(meRes);
        if (meData?.ok && meData.user) {
          authState.user = meData.user;
        }
      } else if (meRes.status === 401 || meRes.status === 403) {
        clearAuthSession();
      }
    } catch {
      // keep existing token on transient network error
    }
    updateAuthUI();
  }
}

function initLoaderDownload() {
  const keyInput = document.getElementById("loader-key");
  const btn = document.getElementById("btn-download-loader");
  const btnBetaLoader = document.getElementById("btn-download-beta-loader");
  const btnBetaExt = document.getElementById("btn-download-beta-ext");
  const btnAndroid = document.getElementById("btn-download-android");
  const statusEl = document.getElementById("loader-status");
  const buyBtn = document.getElementById("btn-buy-funpay");
  const modalBetaLoader = document.getElementById("modal-dl-beta-loader");
  const modalBetaExt = document.getElementById("modal-dl-beta-ext");
  const modalBetaStatus = document.getElementById("modal-beta-status");
  if (!keyInput) return;

  const safeFunpayUrl = safeHttpsUrl(SITE_CONFIG.funpayUrl);
  if (buyBtn && safeFunpayUrl) {
    buyBtn.href = safeFunpayUrl;
  }

  const base = getWorkerBase();
  const allBtns = [btn, btnBetaLoader, btnBetaExt, btnAndroid, modalBetaLoader, modalBetaExt].filter(Boolean);

  function showStatus(msg, kind, targetEl = statusEl) {
    if (!targetEl) return;
    targetEl.textContent = msg;
    targetEl.className = `loader-status show ${kind || ""}`;
  }

  async function requestDownload(endpoint, fallbackName, { isBeta = false, forceAccount = false, statusTarget = statusEl } = {}) {
    const en = isEn();
    const key = forceAccount ? "" : keyInput.value.trim();
    const canUseBetaAccount = isBeta && Boolean(authState.user?.can_download_beta && getAuthToken());

    if (!key && !canUseBetaAccount) {
      showStatus(
        isBeta
          ? en
            ? "Enter a BETA key (CH-BETA-XXXX-XXXX) or sign in with Google using a Beta Tester account."
            : "Введите BETA-ключ (CH-BETA-XXXX-XXXX) или войдите через Google со статусом Бета-тестера."
          : en
          ? "Enter the license key you received from the FunPay bot or an administrator."
          : "Введите ключ, который вы получили от бота FunPay или администратора.",
        "err",
        statusTarget
      );
      if (!forceAccount) keyInput.focus();
      return;
    }

    allBtns.forEach((b) => (b.disabled = true));
    showStatus(
      canUseBetaAccount && !key
        ? en
          ? "Verifying Beta Tester status..."
          : "Проверка статуса Бета-тестера..."
        : en
        ? "Verifying license key on the server..."
        : "Проверка ключа на сервере...",
      "",
      statusTarget
    );

    try {
      const headers = { "Content-Type": "application/json" };
      if (isBeta && !key && getAuthToken()) {
        headers.Authorization = `Bearer ${getAuthToken()}`;
      }
      const res = await fetch(`${base}${endpoint}`, {
        method: "POST",
        headers,
        body: JSON.stringify({ key }),
      });
      const data = await safeReadJson(res);

      if (!res.ok || !data?.ok || !data.downloadPath || !String(data.downloadPath).startsWith("/api/")) {
        const errCode = data?.err;
        const errText = en
          ? errCode === "revoked_key"
            ? "This key has been revoked by an administrator."
            : errCode === "expired_key"
            ? "This key has expired. Contact an administrator to renew it."
            : errCode === "beta_access_required"
            ? "Beta downloads require a BETA key (CH-BETA-XXXX-XXXX) or a Beta Tester Google account."
            : errCode === "beta_access_required_account"
            ? "Your account does not have Beta Tester status. Ask an administrator to grant it or enter a BETA key."
            : errCode === "account_banned"
            ? "Your account has been blocked by an administrator."
            : errCode === "download_link_expired"
            ? "The download link has expired. Please try again."
            : errCode === "signing_secret_not_configured"
            ? "The download server is not fully configured. Please contact an administrator."
            : errCode === "loader_not_uploaded" ||
              errCode === "android_ext_not_uploaded" ||
              errCode === "beta_loader_not_uploaded" ||
              errCode === "beta_ext_not_uploaded"
            ? "The file is still uploading to the server. Please try again in a minute."
            : "Invalid key. Make sure you pasted it without extra spaces."
          : errCode === "revoked_key"
          ? "Этот ключ отозван администратором."
          : errCode === "expired_key"
          ? "Срок действия этого ключа истёк. Обратитесь к администратору для продления."
          : errCode === "beta_access_required"
          ? "Доступ к бета-версии открыт только по ключам с припиской BETA (CH-BETA-XXXX-XXXX) или для аккаунтов Бета-тестеров."
          : errCode === "beta_access_required_account"
          ? "У вашего аккаунта нет статуса Бета-тестера. Попросите администратора выдать его или введите BETA-ключ."
          : errCode === "account_banned"
          ? "Ваш аккаунт заблокирован администратором."
          : errCode === "download_link_expired"
          ? "Срок действия ссылки на скачивание истёк. Повторите запрос."
          : errCode === "signing_secret_not_configured"
          ? "Сервер загрузки не полностью настроен. Обратитесь к администратору."
          : errCode === "loader_not_uploaded" ||
            errCode === "android_ext_not_uploaded" ||
            errCode === "beta_loader_not_uploaded" ||
            errCode === "beta_ext_not_uploaded"
          ? "Файл ещё загружается на сервер. Попробуйте через минуту."
          : "Неверный ключ. Убедитесь, что ввели ключ без лишних пробелов.";
        showStatus(errText, "err", statusTarget);
        return;
      }

      const fname = data.filename || fallbackName;
      showStatus(
        data.byAccount
          ? en
            ? `Beta Tester access confirmed! Downloading ${fname}...`
            : `Доступ Бета-тестера подтверждён! Загрузка ${fname} началась...`
          : en
          ? `Key verified! Downloading ${fname}...`
          : `Ключ подтверждён! Загрузка ${fname} началась...`,
        "ok",
        statusTarget
      );
      const downloadUrl = `${base}${data.downloadPath}`;
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = fname;
      a.rel = "noreferrer noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      showStatus(
        en
          ? "Could not reach the key verification server. Please try again later."
          : "Не удалось связаться с сервером проверки ключей. Попробуйте позже.",
        "err",
        statusTarget
      );
    } finally {
      allBtns.forEach((b) => (b.disabled = false));
    }
  }

  if (btn) {
    btn.addEventListener("click", () => requestDownload("/api/download-loader", "ChessHelper_Loader_v0.7.7.2.exe"));
  }
  if (btnBetaLoader) {
    btnBetaLoader.addEventListener("click", () =>
      requestDownload("/api/download-beta-loader", "ChessHelperProBeta_Loader.exe", { isBeta: true })
    );
  }
  if (btnBetaExt) {
    btnBetaExt.addEventListener("click", () =>
      requestDownload("/api/download-beta-ext", "ChessHelperProBeta_Ext.zip", { isBeta: true })
    );
  }
  if (modalBetaLoader) {
    modalBetaLoader.addEventListener("click", () =>
      requestDownload("/api/download-beta-loader", "ChessHelperProBeta_Loader.exe", {
        isBeta: true,
        forceAccount: true,
        statusTarget: modalBetaStatus,
      })
    );
  }
  if (modalBetaExt) {
    modalBetaExt.addEventListener("click", () =>
      requestDownload("/api/download-beta-ext", "ChessHelperProBeta_Ext.zip", {
        isBeta: true,
        forceAccount: true,
        statusTarget: modalBetaStatus,
      })
    );
  }
  if (btnAndroid) {
    btnAndroid.addEventListener("click", () => requestDownload("/api/download-android-ext", "ChessHelper_Android_Ext_v0.7.7.2.zip"));
  }
  keyInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && btn) requestDownload("/api/download-loader", "ChessHelper_Loader_v0.7.7.2.exe");
  });
}

const GUIDE_CATEGORIES = [
  { id: "all", label: "Все разделы", labelEn: "All Sections" },
  { id: "overlay", label: "Оверлей и Паника", labelEn: "Overlay & Panic" },
  { id: "bridge", label: "Мост браузера", labelEn: "Browser Bridge" },
  { id: "engine", label: "Движок и Точность", labelEn: "Engine & Accuracy" },
  { id: "automove", label: "Автоход", labelEn: "Auto-Move" },
  { id: "stealth", label: "Скрытие (Anti-OBS)", labelEn: "Anti-OBS Stealth" },
  { id: "system", label: "Обновления и Ключ", labelEn: "Updates & Key" }
];

const GUIDES_EN_MAP = {
  "overlay-not-working": {
    badge: "Common Issue",
    title: "How to enable the overlay? What if arrows and overlay don't appear?",
    summary: "In 90% of cases the overlay is hidden by Panic Mode (Alt+H), the 'Overlay: ON' button is off, or the browser hasn't connected to the :8765 bridge yet.",
    imageCaption: "Check 3 indicators in the ChessHelper Pro header: 1) Panic (Alt+H), 2) Overlay: ON, 3) Bridge :8765 status",
    steps: [
      "<strong>Check Panic Mode (arrow 1):</strong> if the yellow button <code>Show (Alt+H)</code> is highlighted, Panic Mode is active. Click it or press <code>Alt+H</code>.",
      "<strong>Turn on Overlay (arrow 2):</strong> the <code>Overlay: ON</code> button should be green. Click it once if it says OFF.",
      "<strong>Check browser bridge (arrow 3):</strong> open a game on Chess.com or Lichess in Chrome/Edge/Firefox with the extension loaded — status changes to green Connected.",
      "If arrows are misaligned, open <strong>Overlay & Styles</strong> and enable <code>Auto Browser Frame</code> or select the board manually."
    ],
  },
  "browser-bridge-only": {
    badge: "PC + Extension",
    title: "How does the Chrome / Edge / Firefox bridge extension work with the PC app?",
    summary: "Currently ChessHelper Pro works on PC (Windows) + browser extension (Chrome, Edge, Firefox), plus a separate test Android .zip extension.",
    imageCaption: "System & Logs tab — restart port :8765 and verify the browser bridge connection",
    steps: [
      "<strong>PC + Extension pair:</strong> the lightweight extension reads board coordinates & FEN and sends them instantly to <code>ChessHelperPro.exe</code>.",
      "<strong>All features run in the PC app:</strong> overlay arrows, 5 engines, Anti-OBS, and Auto-Move are controlled directly from ChessHelper Pro.",
      "<strong>After an update, reload the extension:</strong> open <code>chrome://extensions</code> (or <code>edge://extensions</code> / <code>about:debugging</code>) and click Reload.",
      "If the bridge won't connect, open <strong>System & Logs</strong> and click <code>Restart :8765</code>."
    ],
  },
  "engine-accuracy": {
    badge: "Game Setup",
    title: "Which engine and accuracy should I pick for natural, safe play?",
    summary: "For most players, Hybrid: SF16 + Maia with 75–88% target accuracy and Anti-Blunder enabled gives the most human-like play.",
    imageCaption: "Engine tab — engine selector, accuracy slider, and Anti-Blunder protection",
    steps: [
      "<strong>Pick an engine (arrow 1):</strong> <code>Hybrid: SF16 + Maia</code> combines Maia's human neural style with Stockfish 16 tactical safety.",
      "<strong>Set target accuracy (arrow 2):</strong> keep <code>75–88%</code> for 1200–2000 Elo. Avoid leaving 100% on constantly.",
      "<strong>Keep Anti-Blunder ON (arrow 3):</strong> even at lower accuracy, it prevents hanging your queen or missing mate in 1–2."
    ],
  },
  "automove-setup": {
    badge: "Auto-Move",
    title: "How to enable Auto-Move and configure safe move speed?",
    summary: "Auto-Move moves pieces using native Windows Bezier mouse trajectories without touching website code.",
    imageCaption: "Auto-Move tab — toggle (Alt+A), speed presets, input mode, and Risk Auto-Brake",
    steps: [
      "<strong>Enable (arrow 1):</strong> click <code>ON (Alt+A)</code> or press <code>Alt+A</code>. Use <code>Alt+X</code> for a single move, <code>Esc</code> for emergency stop.",
      "<strong>Speed (arrow 2):</strong> pick <code>Human</code> (0.75–2.6s) or <code>Blitz</code> (0.28–0.95s). Use <code>UltraBullet</code> only for 1+0 bullet.",
      "<strong>Safety (arrow 3):</strong> keep <code>Risk Auto-Brake</code> enabled so Auto-Move pauses automatically if match risk rises."
    ],
  },
  "antiobs-styles": {
    badge: "Streams & OBS",
    title: "How to hide the overlay from OBS, Discord & screen recording (Anti-OBS)?",
    summary: "Native Windows WDA_EXCLUDEFROMCAPTURE completely hides the overlay and app window from screen capture.",
    imageCaption: "Overlay & Styles tab — Anti-OBS toggle, Panic switch, and board frame calibration",
    steps: [
      "<strong>Enable Anti-OBS (arrow 1):</strong> turn on <code>Hide from OBS / Discord (Anti-Capture)</code> — recordings and streams show only the clean board.",
      "<strong>1-click Panic (arrow 2):</strong> press <code>Alt+H</code> anytime to hide arrows from your own screen instantly.",
      "<strong>Misaligned arrows (arrow 3):</strong> make sure <code>Auto Browser Frame: ON</code> is enabled, or click <code>Select Board Manually</code>."
    ],
  },
  "updates-and-key": {
    badge: "Purchase & Updates",
    title: "How to buy a key on FunPay and update ChessHelper Pro?",
    summary: "The FunPay bot automatically delivers your key 24/7 right after payment, and updates install in 1 click via the built-in updater.",
    imageCaption: "Check for Updates launches ChessHelperUpdate.exe and updates all files automatically",
    steps: [
      "<strong>Buy a key:</strong> complete your order on <a href='https://funpay.com/lots/offer?id=84319718' target='_blank' rel='noopener noreferrer'>FunPay</a> — the bot sends your key in chat within seconds 24/7 (in English or Russian).",
      "<strong>Download:</strong> paste your key in the <a href='#downloads'>Download section</a> above and run <code>ChessHelper_Loader.exe</code>.",
      "<strong>Updates (arrow 1):</strong> open <strong>System & Logs</strong> and click <code>Check for Updates</code> — the updater handles everything automatically."
    ],
  },
};

const GUIDES_FAQ_DATA = [
  {
    id: "overlay-not-working",
    category: "overlay",
    badge: "Частая проблема",
    hot: true,
    featured: true,
    title: "Как включить оверлей? Что делать, если стрелки и оверлей не отображаются?",
    summary: "В 90% случаев оверлей скрыт режимом Паники (Alt+H), отключена кнопка «Оверлей: ВКЛ» или браузер ещё не подключился к мосту :8765.",
    image: "./guides/guide_overlay_panic.png",
    imageCaption: "Проверьте 3 индикатора в шапке ChessHelper Pro: 1) Паника (Alt+H), 2) Оверлей: ВКЛ, 3) Статус моста :8765",
    steps: [
      "<strong>Проверьте режим Паники (стрелка 1):</strong> если в шапке окна горит жёлтая кнопка <code>Показать (Alt+H)</code> — значит включена Паника и оверлей скрыт. Нажмите на неё или нажмите <code>Alt+H</code> на клавиатуре.",
      "<strong>Включите оверлей (стрелка 2):</strong> кнопка <code>Оверлей: ВКЛ</code> должна гореть зелёным. Если там написано «ВЫКЛ» — нажмите на неё один раз.",
      "<strong>Проверьте подключение браузера (стрелка 3):</strong> откройте партию на Chess.com или Lichess в браузере с установленным расширением-мостом — статус <code>Ожидание браузера :8765</code> сменится на зелёный «Подключён».",
      "Если стрелки смещены относительно доски — перейдите во вкладку <strong>«Оверлей и Стили»</strong> и включите <code>Авто-рамка браузера</code> или выделите доску мышью вручную."
    ],
    keywords: "оверлей не работает нет стрелок паника alt+h показать включить оверлей скрыт пропал не видно"
  },
  {
    id: "browser-bridge-only",
    category: "bridge",
    badge: "ПК + расширение",
    hot: true,
    title: "Как расширение Chrome / Edge / Firefox работает в связке с программой?",
    summary: "В версии 0.7.7.2 основная версия работает на Windows в паре с лёгким расширением-мостом (Chrome, Edge или Firefox). Для Android есть отдельная тестовая .zip сборка.",
    image: "./guides/guide_system.png",
    imageCaption: "Вкладка «Система и Логи» — здесь можно перезапустить порт :8765 и проверить подключение браузерного моста",
    steps: [
      "<strong>Связка ПК + расширение:</strong> расширение мгновенно передаёт позицию доски и координаты в <code>ChessHelperPro.exe</code> без лишней нагрузки на браузер.",
      "<strong>Все функции работают через программу:</strong> оверлей, стрелки, 5 движков, Anti-OBS и автоход управляются напрямую в окне ChessHelper Pro.",
      "<strong>После обновления перезагрузите расширение:</strong> откройте <code>chrome://extensions</code> (или <code>edge://extensions</code> / <code>about:debugging</code> в Firefox) и нажмите «Обновить».",
      "Если мост не подключается — откройте вкладку <strong>«Система и Логи»</strong> и нажмите <code>Перезапуск :8765</code>."
    ],
    keywords: "расширение мост chrome edge firefox доработка только как мост 8765 не подключается браузер 0.7.7.2"
  },
  {
    id: "engine-accuracy",
    category: "engine",
    badge: "Настройка игры",
    title: "Какой движок и точность выбрать, чтобы играть естественно и без банов?",
    summary: "Для большинства игроков оптимален режим «Гибрид: SF16 + Maia» с точностью 75–88% и включённой защитой от зевков Anti-Blunder.",
    image: "./guides/guide_engine.png",
    imageCaption: "Вкладка «Движок» — выбор движка, ползунок точности и защита от зевков Anti-Blunder",
    steps: [
      "<strong>Выберите движок (стрелка 1):</strong> <code>Гибрид: SF16 + Maia</code> сочетает человеческий стиль нейросети Maia и контроль тактики от Stockfish 16.",
      "<strong>Настройте точность (стрелка 2):</strong> держите <code>75–88%</code> для рейтингов 1200–2000. Не ставьте 100% на постоянной основе, чтобы не вызывать подозрений античита.",
      "<strong>Оставьте Anti-Blunder включённым (стрелка 3):</strong> даже при живой игре программа перехватит грубый зевок ферзя или мата в 1–2 хода."
    ],
    keywords: "движок точность stockfish maia lc0 rodent patricia гибрид зевки anti-blunder бан рейтинг"
  },
  {
    id: "automove-setup",
    category: "automove",
    badge: "Автоход",
    title: "Как включить Автоход и безопасно настроить скорость ходов?",
    summary: "Автоход двигает фигуры нативной мышью Windows по человеческим траекториям (кривая Безье) без вмешательства в код сайта.",
    image: "./guides/guide_automove.png",
    imageCaption: "Вкладка «Автоход» — включение (Alt+A), пресеты скорости, способ ввода и стоп-кран Risk Auto-Brake",
    steps: [
      "<strong>Включение (стрелка 1):</strong> нажмите <code>ВКЛ (Alt+A)</code> или горячую клавишу <code>Alt+A</code>. Для одного хода используйте <code>Alt+X</code>, для экстренной остановки — <code>Esc</code>.",
      "<strong>Скорость (стрелка 2):</strong> выбирайте <code>Human</code> (0.75–2.6с) или <code>Blitz</code> (0.28–0.95с). Режим <code>UltraBullet</code> подходит только для пули 1+0.",
      "<strong>Защита (стрелка 3):</strong> держите включённым <code>Risk Auto-Brake</code> — он автоматически поставит автоход на паузу, если риск детекта вырастет."
    ],
    keywords: "автоход automove alt+a alt+x esc скорость мышь drag click human blitz risk auto-brake"
  },
  {
    id: "antiobs-styles",
    category: "stealth",
    badge: "Стримы и OBS",
    title: "Как скрыть оверлей от OBS, Discord и записи экрана (Anti-OBS) + выровнять рамку?",
    summary: "Встроенная защита Windows WDA_EXCLUDEFROMCAPTURE полностью скрывает оверлей и окно программы от захвата экрана.",
    image: "./guides/guide_styles_antiobs.png",
    imageCaption: "Вкладка «Оверлей и Стили» — включение Anti-OBS, переключатель Паники и калибровка рамки доски",
    steps: [
      "<strong>Включите Anti-OBS (стрелка 1):</strong> активируйте тумблер <code>Скрыть от OBS / Discord (Anti-Capture)</code> — на записи и демке экрана будет видна только чистая доска.",
      "<strong>Паника в 1 клик (стрелка 2):</strong> если нужно мгновенно убрать стрелки с собственного экрана — нажмите <code>Alt+H</code> или тумблер <code>Паника</code>.",
      "<strong>Если стрелки съехали (стрелка 3):</strong> убедитесь, что включена <code>Авто-рамка браузера: ВКЛ</code>, либо нажмите <code>Выделить доску мышью</code> и обведите доску вручную."
    ],
    keywords: "anti-obs obs discord запись экрана скрыть невидимый стрим рамка съехали стрелки выделить доску стили"
  },
  {
    id: "updates-and-key",
    category: "system",
    badge: "Покупка и обновления",
    title: "Как купить ключ на FunPay и как обновлять ChessHelper Pro?",
    summary: "Ключ выдаётся автоматически ботом FunPay сразу после оплаты, а обновления устанавливаются одной кнопкой через встроенный апдейтер.",
    image: "./guides/guide_system.png",
    imageCaption: "Кнопка «Проверить обновления» запускает ChessHelperUpdate.exe и автоматически обновляет все файлы",
    steps: [
      "<strong>Покупка ключа:</strong> оплатите заказ на <a href='https://funpay.com/lots/offer?id=84319718' target='_blank' rel='noopener noreferrer'>FunPay</a> — бот пришлёт ваш ключ в чат за пару секунд 24/7.",
      "<strong>Загрузка:</strong> вставьте ключ в разделе <a href='#downloads'>«Скачать установщик»</a> выше на этой странице и запустите <code>ChessHelper_Loader.exe</code>.",
      "<strong>Обновления (стрелка 1 на скриншоте):</strong> откройте вкладку <strong>«Система и Логи»</strong> и нажмите <code>Проверить обновления</code> — апдейтер сам скачает свежую версию, очистит старые файлы расширений и перезапустит программу."
    ],
    keywords: "купить ключ funpay скачать лоадер обновить апдейтер ChessHelperUpdate 0.7.7.2 лицензия"
  }
];

function buildGuideMockHtml(guideId) {
  const en = isEn();
  const winTop = (activePill, hl = {}) => `
    <div class="gm-topbar">
      <div class="gm-brand">♞ ChessHelper Pro <span class="gm-ver">0.7.7.2</span></div>
      <div class="gm-top-actions">
        <span class="gm-pill ${hl.bridge ? "gm-hl-3 cyan" : ""}">${en ? "● Bridge :8765" : "● Мост :8765"}${hl.bridge ? ` <span class="gm-pin p3" style="margin:0 0 0 4px;">3</span>` : ""}</span>
        <span class="gm-pill on ${hl.overlay ? "gm-hl-2" : ""}">${en ? "Overlay: ON" : "Оверлей: ВКЛ"}${hl.overlay ? ` <span class="gm-pin p2" style="margin:0 0 0 4px;">2</span>` : ""}</span>
        <span class="gm-pill ${hl.panic ? "warn gm-hl-1" : "warn"}">${hl.panic ? (en ? "Show (Alt+H)" : "Показать (Alt+H)") : (en ? "Panic (Alt+H)" : "Паника (Alt+H)")}${hl.panic ? ` <span class="gm-pin p1" style="margin:0 0 0 4px;">1</span>` : ""}</span>
      </div>
    </div>`;

  const side = (activeId) => {
    const items = en
      ? [["live", "Live"], ["engine", "Engine"], ["auto", "Auto-Move"], ["styles", "Overlay"], ["anti", "Anti-Ban"], ["feat", "123 Features"], ["sys", "System"]]
      : [["live", "Обзор"], ["engine", "Движок"], ["auto", "Автоход"], ["styles", "Оверлей"], ["anti", "Антибан"], ["feat", "123 функции"], ["sys", "Система"]];
    return `<div class="gm-side">${items.map(([k, lbl]) => `<div class="gm-nav-item ${k === activeId ? "active" : ""}">${lbl}</div>`).join("")}</div>`;
  };

  const legend = (rows) => `
    <div class="gm-legend">
      ${rows.map(([n, text]) => `<div class="gm-legend-item"><span class="gm-pin p${n}">${n}</span><span>${text}</span></div>`).join("")}
    </div>`;

  if (guideId === "overlay-not-working") {
    return `<div class="guide-mock">
      <div class="gm-window">
        ${winTop("live", { panic: true, overlay: true, bridge: true })}
        <div class="gm-body">
          ${side("live")}
          <div class="gm-main">
            <div class="gm-card">
              <div class="gm-card-title">${en ? "MULTI-PV ENGINE LINES" : "ЛИНИИ ДВИЖКА MULTI-PV"}</div>
              <div class="gm-pills">
                <span class="gm-pill on">1. Bxc6 (+1.35)</span>
                <span class="gm-pill">2. d4 (+1.02)</span>
                <span class="gm-pill">3. Nc3 (+0.88)</span>
              </div>
            </div>
            <div class="gm-card">
              <div class="gm-card-title">${en ? "MATCH STATUS" : "СТАТУС ПАРТИИ"}</div>
              <div style="color:#9ef0ec;">${en ? "Active: Hybrid (SF16 + Maia) · Risk 18%" : "Активен: Гибрид (SF16 + Maia) · Риск 18%"}</div>
            </div>
          </div>
        </div>
      </div>
      ${legend(en ? [
        [1, "<strong>Panic (Alt+H):</strong> if yellow <em>Show (Alt+H)</em> is lit, press it or <strong>Alt+H</strong>."],
        [2, "<strong>Overlay: ON:</strong> must be green — click once if it says OFF."],
        [3, "<strong>Bridge :8765:</strong> open Chess.com or Lichess with the extension enabled."],
      ] : [
        [1, "<strong>Паника (Alt+H):</strong> если горит жёлтая кнопка <em>Показать (Alt+H)</em> — нажмите её или клавишу <strong>Alt+H</strong>."],
        [2, "<strong>Оверлей: ВКЛ:</strong> кнопка должна быть зелёной (если ВЫКЛ — нажмите)."],
        [3, "<strong>Мост :8765:</strong> откройте партию на Chess.com или Lichess с включённым расширением."],
      ])}
    </div>`;
  }

  if (guideId === "engine-accuracy") {
    return `<div class="guide-mock">
      <div class="gm-window">
        ${winTop("engine")}
        <div class="gm-body">
          ${side("engine")}
          <div class="gm-main">
            <div class="gm-card gm-hl-1">
              <div class="gm-card-title" style="display:flex;align-items:center;gap:4px;"><span class="gm-pin p1">1</span>${en ? "ENGINE MODE (ALT+M)" : "РЕЖИМ ДВИЖКА (ALT+M)"}</div>
              <div class="gm-pills">
                <span class="gm-pill on">${en ? "Hybrid: SF16 + Maia" : "Гибрид: SF16 + Maia"}</span>
                <span class="gm-pill">Stockfish 16</span>
                <span class="gm-pill">Maia</span>
                <span class="gm-pill">Lc0</span>
                <span class="gm-pill">Rodent IV</span>
                <span class="gm-pill">Patricia</span>
              </div>
            </div>
            <div class="gm-card gm-hl-2">
              <div class="gm-slider-row">
                <span style="display:inline-flex;align-items:center;gap:4px;"><span class="gm-pin p2">2</span>${en ? "Target accuracy" : "Точность (40–100%)"}</span>
                <span class="gm-pill on">82% (Maia-1700)</span>
              </div>
              <div class="gm-slider"><i style="width:70%;"></i></div>
            </div>
            <div class="gm-card gm-hl-3">
              <div class="gm-toggle-row">
                <span style="display:inline-flex;align-items:center;gap:4px;"><span class="gm-pin p3">3</span><strong>Anti-Blunder</strong> (${en ? "SF16 guard" : "страховка от зевков"})</span>
                <span class="gm-switch"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      ${legend(en ? [
        [1, "<strong>Hybrid (SF16 + Maia)</strong> blends human moves with tactical accuracy."],
        [2, "Keep <strong>75–88%</strong> accuracy for natural 1200–2000 Elo play."],
        [3, "Keep <strong>Anti-Blunder ON</strong> so you never hang a queen or mate."],
      ] : [
        [1, "<strong>Гибрид: SF16 + Maia</strong> — живые человеческие ходы без глупых ошибок."],
        [2, "Держите точность <strong>75–88%</strong> для естественной игры и защиты от античита."],
        [3, "<strong>Anti-Blunder</strong> страхует от грубых зевков даже в режиме Maia / Lc0."],
      ])}
    </div>`;
  }

  if (guideId === "automove-setup") {
    return `<div class="guide-mock">
      <div class="gm-window">
        ${winTop("auto")}
        <div class="gm-body">
          ${side("auto")}
          <div class="gm-main">
            <div class="gm-card gm-hl-1">
              <div class="gm-toggle-row">
                <span style="display:inline-flex;align-items:center;gap:4px;"><span class="gm-pin p1">1</span><strong>${en ? "Auto-Move (Alt+A)" : "Автоход (Alt+A)"}</strong></span>
                <div class="gm-pills"><span class="gm-pill on">${en ? "ON (Alt+A)" : "ВКЛ (Alt+A)"}</span><span class="gm-pill">${en ? "1 Move" : "1 Ход (Alt+X)"}</span></div>
              </div>
            </div>
            <div class="gm-card gm-hl-2">
              <div class="gm-card-title" style="display:flex;align-items:center;gap:4px;"><span class="gm-pin p2">2</span>${en ? "SPEED PRESETS" : "СКОРОСТЬ И ЗАДЕРЖКА"}</div>
              <div class="gm-pills">
                <span class="gm-pill">UltraBullet</span>
                <span class="gm-pill">Bullet</span>
                <span class="gm-pill on">Blitz (0.28–0.95s)</span>
                <span class="gm-pill on">Human (0.75–2.6s)</span>
              </div>
            </div>
            <div class="gm-card gm-hl-3">
              <div class="gm-toggle-row">
                <span style="display:inline-flex;align-items:center;gap:4px;"><span class="gm-pin p3">3</span><strong>Risk Auto-Brake</strong></span>
                <span class="gm-switch"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      ${legend(en ? [
        [1, "<strong>Alt+A</strong> toggles Auto-Move, <strong>Alt+X</strong> plays 1 move, <strong>Esc</strong> stops immediately."],
        [2, "<strong>Human / Blitz</strong> are the safest natural-delay presets."],
        [3, "<strong>Risk Auto-Brake</strong> pauses Auto-Move automatically if risk spikes."],
      ] : [
        [1, "<strong>Alt+A</strong> включает автоход, <strong>Alt+X</strong> — один ход, <strong>Esc</strong> — мгновенный стоп."],
        [2, "<strong>Human / Blitz</strong> — самые естественные и безопасные задержки."],
        [3, "<strong>Risk Auto-Brake</strong> сам поставит автоход на паузу при росте риска."],
      ])}
    </div>`;
  }

  if (guideId === "antiobs-styles") {
    return `<div class="guide-mock">
      <div class="gm-window">
        ${winTop("styles")}
        <div class="gm-body">
          ${side("styles")}
          <div class="gm-main">
            <div class="gm-card gm-hl-1">
              <div class="gm-toggle-row">
                <span style="display:inline-flex;align-items:center;gap:4px;"><span class="gm-pin p1">1</span><strong>${en ? "Hide from OBS / Discord (Anti-OBS)" : "Скрыть от OBS / Discord (Anti-OBS)"}</strong></span>
                <span class="gm-switch"></span>
              </div>
            </div>
            <div class="gm-card gm-hl-2">
              <div class="gm-toggle-row">
                <span style="display:inline-flex;align-items:center;gap:4px;"><span class="gm-pin p2">2</span><strong>${en ? "Panic: hide overlay (Alt+H)" : "Паника: скрыть весь оверлей (Alt+H)"}</strong></span>
                <span class="gm-pill warn">${en ? "OFF" : "ВЫКЛ"}</span>
              </div>
            </div>
            <div class="gm-card gm-hl-3">
              <div class="gm-card-title" style="display:flex;align-items:center;gap:4px;"><span class="gm-pin p3">3</span>${en ? "BOARD ALIGNMENT" : "ГЕОМЕТРИЯ ДОСКИ"}</div>
              <div class="gm-pills">
                <span class="gm-pill on">${en ? "Auto Browser Frame: ON" : "Авто-рамка браузера: ВКЛ"}</span>
                <span class="gm-pill">${en ? "Select manually" : "Выделить мышью"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      ${legend(en ? [
        [1, "<strong>Anti-OBS</strong> keeps recordings & streams showing only the clean board."],
        [2, "<strong>Panic (Alt+H)</strong> hides arrows from your own screen in 1 click."],
        [3, "If arrows are shifted, keep <strong>Auto Browser Frame</strong> ON or select manually."],
      ] : [
        [1, "<strong>Anti-OBS</strong> — на записи, стриме и в Discord видна только чистая доска."],
        [2, "<strong>Паника (Alt+H)</strong> — мгновенно прячет подсказки и с вашего экрана."],
        [3, "Если стрелки съехали — включите <strong>Авто-рамка браузера</strong> или обведите доску вручную."],
      ])}
    </div>`;
  }

  // browser-bridge-only & updates-and-key (System & Logs tab)
  return `<div class="guide-mock">
    <div class="gm-window">
      ${winTop("sys")}
      <div class="gm-body">
        ${side("sys")}
        <div class="gm-main">
          <div class="gm-card">
            <div class="gm-pills">
              <span class="gm-pill cyan gm-hl-2"><span class="gm-pin p2">2</span>${en ? "Restart :8765" : "Перезапуск :8765"}</span>
              <span class="gm-pill on gm-hl-1"><span class="gm-pin p1">1</span>${en ? "Check for Updates" : "Проверить обновления"}</span>
              <span class="gm-pill">${en ? "Reset" : "Сброс"}</span>
            </div>
          </div>
          <div class="gm-card gm-hl-3" style="padding:0;">
            <div class="gm-log">
              <span class="gm-pin p3">3</span><strong>[14:33:12]</strong> ${en ? "ChessHelper Pro 0.7.7.2 started" : "Запуск ChessHelper Pro 0.7.7.2"}<br/>
              <strong>[14:33:12]</strong> ${en ? "Bridge running on http://127.0.0.1:8765" : "Мост запущен: http://127.0.0.1:8765"}<br/>
              <strong>[14:33:15]</strong> ${en ? "✓ Browser connected (Chrome / Edge / Firefox)" : "✓ Браузер подключён (Chrome / Edge / Firefox)"}
            </div>
          </div>
        </div>
      </div>
    </div>
    ${legend(en ? [
      [1, "<strong>Check for Updates</strong> launches the built-in updater in 1 click."],
      [2, "If the extension won't connect, click <strong>Restart :8765</strong>."],
      [3, "<strong>Live log</strong> shows bridge connection status and active engines."],
    ] : [
      [1, "<strong>Проверить обновления</strong> — автоматически обновит программу в 1 клик."],
      [2, "Если браузер не подключается — нажмите <strong>Перезапуск :8765</strong>."],
      [3, "<strong>Живой лог</strong> показывает подключение расширения и статус движков."],
    ])}
  </div>`;
}

function initGuidesAndFaq() {
  const tabsEl = document.getElementById("guide-tabs");
  const searchEl = document.getElementById("guide-search");
  const listEl = document.getElementById("guides-list");
  const countEl = document.getElementById("guides-count");
  const lb = document.getElementById("guide-lightbox");
  const lbImg = document.getElementById("guide-lightbox-img");
  const lbStage = document.getElementById("guide-lightbox-stage");
  const lbCap = document.getElementById("guide-lightbox-caption");
  const lbClose = document.getElementById("guide-lightbox-close");
  if (!tabsEl || !listEl) return;

  let activeCat = "all";

  function openLightbox(src, caption) {
    if (!lb || !lbImg) return;
    const safeSrc = safeImageUrl(src);
    if (!safeSrc) return;
    if (lbStage) {
      lbStage.innerHTML = "";
      lbStage.hidden = true;
    }
    lbImg.hidden = false;
    lbImg.src = safeSrc;
    lbImg.alt = caption || "";
    if (lbCap) lbCap.textContent = caption || "";
    lb.hidden = false;
    syncBodyScrollLock();
  }

  function openLightboxMock(guideId, caption) {
    if (!lb || !lbStage) return;
    if (lbImg) {
      lbImg.removeAttribute("src");
      lbImg.hidden = true;
    }
    lbStage.innerHTML = buildGuideMockHtml(guideId);
    lbStage.hidden = false;
    if (lbCap) lbCap.textContent = caption || "";
    lb.hidden = false;
    syncBodyScrollLock();
  }

  function closeLightbox() {
    if (!lb) return;
    lb.hidden = true;
    if (lbImg) {
      lbImg.removeAttribute("src");
      lbImg.hidden = false;
    }
    if (lbStage) {
      lbStage.innerHTML = "";
      lbStage.hidden = true;
    }
    syncBodyScrollLock();
  }

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lb) {
    lb.addEventListener("click", (e) => {
      if (e.target === lb) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lb && !lb.hidden) closeLightbox();
  });

  function renderTabs() {
    tabsEl.innerHTML = GUIDE_CATEGORIES.map((c) => {
      const cls = c.id === activeCat ? "pill active" : "pill";
      const lbl = (isEn() && c.labelEn) || c.label;
      return `<button type="button" class="${cls}" data-guide-cat="${escapeHtml(c.id)}">${escapeHtml(lbl)}</button>`;
    }).join("");
    tabsEl.querySelectorAll("[data-guide-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.guideCat;
        renderTabs();
        renderList();
      });
    });
  }

  function renderList() {
    const q = (searchEl?.value || "").trim().toLowerCase();
    const items = GUIDES_FAQ_DATA.map((item) => {
      const en = isEn() ? GUIDES_EN_MAP[item.id] : null;
      return en ? { ...item, ...en } : item;
    }).filter((item) => {
      if (activeCat !== "all" && item.category !== activeCat) return false;
      if (!q) return true;
      const hay = `${item.title} ${item.summary} ${item.keywords} ${item.steps.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    if (countEl) countEl.textContent = String(items.length);

    if (items.length === 0) {
      listEl.innerHTML = isEn()
        ? `<div class="guide-empty">Nothing found for «${escapeHtml(q)}». Try: <strong>overlay</strong>, <strong>panic</strong>, <strong>bridge</strong>, <strong>automove</strong>, <strong>OBS</strong>.</div>`
        : `<div class="guide-empty">По запросу «${escapeHtml(q)}» ничего не найдено. Попробуйте слова: <strong>оверлей</strong>, <strong>паника</strong>, <strong>мост</strong>, <strong>автоход</strong>, <strong>OBS</strong>.</div>`;
      return;
    }

    const enMode = isEn();
    const zoomHint = enMode ? "🔍 Enlarge preview" : "🔍 Увеличить скриншот";
    listEl.innerHTML = items.map((item) => `
      <article class="guide-card${item.featured ? " guide-featured" : ""}">
        <div class="guide-card-head">
          <span class="guide-badge${item.hot ? " hot" : ""}">${escapeHtml(item.badge)}</span>
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <p class="guide-summary">${escapeHtml(item.summary)}</p>
        <div class="guide-body-split">
          <ol class="guide-steps">
            ${item.steps.map((s) => `<li>${s}</li>`).join("")}
          </ol>
          ${
            enMode
              ? `<div class="guide-shot-wrap is-mock" role="button" tabindex="0" data-zoom-guide="${escapeHtml(item.id)}" data-zoom-cap="${escapeHtml(item.imageCaption)}">
                  ${buildGuideMockHtml(item.id)}
                  <span class="guide-shot-hint">${zoomHint}</span>
                </div>`
              : `<div class="guide-shot-wrap" role="button" tabindex="0" data-zoom-src="${escapeHtml(item.image)}" data-zoom-cap="${escapeHtml(item.imageCaption)}">
                  <img class="guide-shot" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
                  <span class="guide-shot-hint">${zoomHint}</span>
                </div>`
          }
        </div>
      </article>
    `).join("");

    listEl.querySelectorAll(".guide-shot-wrap").forEach((wrap) => {
      const openZoom = () => {
        if (wrap.dataset.zoomGuide) {
          openLightboxMock(wrap.dataset.zoomGuide, wrap.dataset.zoomCap);
        } else {
          openLightbox(wrap.dataset.zoomSrc, wrap.dataset.zoomCap);
        }
      };
      wrap.addEventListener("click", openZoom);
      wrap.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openZoom();
        }
      });
    });
  }

  if (searchEl) {
    searchEl.addEventListener("input", renderList);
  }
  window.addEventListener("chp-lang-change", () => {
    closeLightbox();
    renderTabs();
    renderList();
    updateAuthUI();
  });
  renderTabs();
  renderList();
}

const THEME_STORAGE_KEY = "chp_site_theme";
const SUPPORT_STORAGE_KEY = "chp_support_tickets";

function initThemeSwitcher() {
  const btn = document.getElementById("nav-theme-toggle");
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(next) {
    const mode = next === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", mode);
    if (btn) {
      btn.textContent = mode === "dark" ? "☀️" : "🌙";
      const label = mode === "dark" ? t("aria_theme_to_light") : t("aria_theme_to_dark");
      btn.title = label;
      btn.setAttribute("aria-label", label);
    }
    if (metaTheme) {
      metaTheme.setAttribute("content", mode === "dark" ? "#111412" : "#f6f3ec");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {}
  }

  applyTheme(document.documentElement.getAttribute("data-theme") || "dark");
  btn?.addEventListener("click", () => {
    const active = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(active === "dark" ? "light" : "dark");
  });
  window.addEventListener("chp-lang-change", () => {
    applyTheme(document.documentElement.getAttribute("data-theme") || "dark");
  });
}

let _brilliantAudioCtx = null;
let _introSoundEnabled = true;

function ensureAudioCtx() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!_brilliantAudioCtx) _brilliantAudioCtx = new AC();
    if (_brilliantAudioCtx.state === "suspended") {
      _brilliantAudioCtx.resume().catch(() => {});
    }
    return _brilliantAudioCtx;
  } catch {
    return null;
  }
}

function playBrilliantSound(force = false) {
  if (!_introSoundEnabled && !force) return false;
  const ctx = ensureAudioCtx();
  if (!ctx) return false;
  if (ctx.state === "suspended" && !force) return false;

  try {
    const now = ctx.currentTime;

    const tapOsc = ctx.createOscillator();
    const tapGain = ctx.createGain();
    tapOsc.type = "triangle";
    tapOsc.frequency.setValueAtTime(190, now);
    tapOsc.frequency.exponentialRampToValueAtTime(68, now + 0.065);
    tapGain.gain.setValueAtTime(0.24, now);
    tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    tapOsc.connect(tapGain);
    tapGain.connect(ctx.destination);
    tapOsc.start(now);
    tapOsc.stop(now + 0.09);

    const notes = [
      { freq: 587.33, delay: 0.03, gain: 0.095, dur: 0.52 },
      { freq: 739.99, delay: 0.09, gain: 0.09,  dur: 0.58 },
      { freq: 880.00, delay: 0.15, gain: 0.085, dur: 0.65 },
      { freq: 1174.66, delay: 0.22, gain: 0.11, dur: 0.85 },
    ];
    notes.forEach(({ freq, delay, gain, dur }) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const g = ctx.createGain();
      const og = ctx.createGain();
      osc.type = "sine";
      overtone.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + delay);
      overtone.frequency.setValueAtTime(freq * 2, now + delay);

      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.linearRampToValueAtTime(gain, now + delay + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);

      og.gain.setValueAtTime(0.0001, now + delay);
      og.gain.linearRampToValueAtTime(gain * 0.22, now + delay + 0.012);
      og.gain.exponentialRampToValueAtTime(0.0005, now + delay + dur * 0.55);

      osc.connect(g);
      overtone.connect(og);
      g.connect(ctx.destination);
      og.connect(ctx.destination);
      osc.start(now + delay);
      overtone.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
      overtone.stop(now + delay + dur + 0.02);
    });
    return true;
  } catch {
    return false;
  }
}

function mountIntroKnight() {
  const slot = document.getElementById("intro-knight-slot");
  if (slot && PIECE_SVG?.N) {
    slot.innerHTML = PIECE_SVG.N;
  }
}

function initIntroAndReveal() {
  const intro = document.getElementById("chp-intro");
  const skipBtn = document.getElementById("intro-skip-btn");
  const soundBtn = document.getElementById("intro-sound-btn");
  const replayBtn = document.getElementById("btn-replay-intro");
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let introTimer = null;
  let soundTimer = null;
  let hideTimer = null;

  function syncSoundBtn() {
    if (!soundBtn) return;
    const isMuted = !_introSoundEnabled;
    soundBtn.classList.toggle("sound-on", !isMuted);
    soundBtn.textContent = isEn()
      ? isMuted ? "🔇 Sound off" : "🔊 Move sound"
      : isMuted ? "🔇 Без звука" : "🔊 Звук хода";
  }

  function revealPage() {
    document.body.classList.remove("intro-active");
    document.body.classList.add("page-ready");
  }

  function clearIntroTimers() {
    if (introTimer) { clearTimeout(introTimer); introTimer = null; }
    if (soundTimer) { clearTimeout(soundTimer); soundTimer = null; }
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
  }

  function finishIntro() {
    if (!intro) {
      revealPage();
      return;
    }
    if (introTimer) { clearTimeout(introTimer); introTimer = null; }
    if (soundTimer) { clearTimeout(soundTimer); soundTimer = null; }
    if (intro.classList.contains("is-leaving") || intro.classList.contains("is-done")) return;
    intro.classList.add("is-leaving");
    revealPage();
    hideTimer = setTimeout(() => {
      intro.classList.add("is-done");
    }, 880);
  }

  function playIntro() {
    if (!intro || reducedMotion) {
      if (intro) intro.classList.add("is-done");
      revealPage();
      return;
    }
    clearIntroTimers();

    document.body.classList.remove("page-ready");
    document.body.classList.add("intro-active");
    intro.classList.remove("is-done", "is-leaving");

    const stage = intro.querySelector(".intro-stage");
    if (stage) {
      const clone = stage.cloneNode(true);
      stage.replaceWith(clone);
    }
    mountIntroKnight();
    syncSoundBtn();

    soundTimer = setTimeout(() => {
      playBrilliantSound(false);
    }, 1460);

    introTimer = setTimeout(finishIntro, 3250);
  }

  const unlockOnce = () => {
    ensureAudioCtx();
    document.removeEventListener("pointerdown", unlockOnce);
    document.removeEventListener("keydown", unlockOnce);
  };
  document.addEventListener("pointerdown", unlockOnce, { once: true });
  document.addEventListener("keydown", unlockOnce, { once: true });

  if (soundBtn) {
    soundBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      ensureAudioCtx();
      _introSoundEnabled = true;
      syncSoundBtn();
      playBrilliantSound(true);
    });
  }
  if (skipBtn) {
    skipBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      finishIntro();
    });
  }
  if (intro) {
    intro.addEventListener("click", (e) => {
      if (e.target === intro) finishIntro();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("intro-active")) {
      finishIntro();
    }
  });
  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      ensureAudioCtx();
      window.scrollTo({ top: 0, behavior: "instant" });
      playIntro();
    });
  }
  window.addEventListener("chp-lang-change", syncSoundBtn);

  mountIntroKnight();
  playIntro();

  const sections = document.querySelectorAll(".reveal-section");
  if (!sections.length) return;
  if (reducedMotion || typeof IntersectionObserver === "undefined") {
    sections.forEach((s) => s.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );
  sections.forEach((s) => io.observe(s));
}

function loadSavedTickets() {
  try {
    const raw = localStorage.getItem(SUPPORT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

function saveTickets(list) {
  try {
    localStorage.setItem(SUPPORT_STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {}
}

function initSupportWidget() {
  const modal = document.getElementById("support-modal");
  const closeBtn = document.getElementById("support-modal-close");
  const form = document.getElementById("support-form");
  const histView = document.getElementById("support-history-view");
  const histList = document.getElementById("support-history-list");
  const statusEl = document.getElementById("sup-status");
  const topicsRow = document.getElementById("sup-topics");
  const submitBtn = document.getElementById("sup-submit");
  const fabDot = document.getElementById("support-fab-dot");
  if (!modal || !form) return;

  let activeTopic = "help";
  let lastTickets = null;

  function renderTickets(tickets) {
    if (!histList) return;
    if (!tickets.length) {
      histList.innerHTML = `<div style="text-align:center; color:var(--ink-2); padding:22px; font-size:0.88rem;">${
        isEn() ? "No active tickets found." : "Обращения не найдены."
      }</div>`;
      return;
    }
    histList.innerHTML = tickets
      .map((t) => {
        const repliesHtml = (t.replies || [])
          .map(
            (r) => `
            <div class="support-reply-box">
              <small>${isEn() ? "Support reply" : "Ответ поддержки"}</small>
              <div style="white-space:pre-wrap; word-break:break-word;">${escapeHtml(r.text)}</div>
            </div>`
          )
          .join("");
        return `
          <div class="support-ticket-card">
            <div class="support-ticket-head">
              <span class="mono" style="font-size:0.78rem; font-weight:700; color:var(--brass);">${escapeHtml(t.id)}</span>
              <span class="support-badge ${escapeHtml(t.status)}">${escapeHtml(formatSupStatusLabel(t.status))}</span>
            </div>
            <div style="font-size:0.88rem; color:var(--ink-1); white-space:pre-wrap; word-break:break-word;">${escapeHtml(t.message)}</div>
            ${repliesHtml}
          </div>
        `;
      })
      .join("");
  }

  function showSupStatus(msg, kind = "") {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = `loader-status ${msg ? "show" : ""} ${kind}`;
  }

  function switchSupTab(tab) {
    modal.querySelectorAll(".support-tab").forEach((b) => b.classList.toggle("active", b.dataset.stab === tab));
    form.hidden = tab !== "write";
    if (histView) histView.hidden = tab !== "history";
    if (tab === "history") {
      refreshHistory(true);
    }
  }

  function openSupport(tab = "write") {
    modal.hidden = false;
    syncBodyScrollLock();
    switchSupTab(tab);
  }

  function closeSupport() {
    modal.hidden = true;
    syncBodyScrollLock();
  }

  document.querySelectorAll("[data-open-support]").forEach((el) => {
    el.addEventListener("click", () => openSupport("write"));
  });
  closeBtn?.addEventListener("click", closeSupport);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeSupport();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeSupport();
  });

  modal.querySelectorAll(".support-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchSupTab(btn.dataset.stab));
  });

  topicsRow?.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-topic]");
    if (!pill) return;
    activeTopic = pill.dataset.topic;
    topicsRow.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === pill));
  });

  function formatSupStatusLabel(st) {
    if (isEn()) {
      if (st === "in_progress") return "In progress";
      if (st === "closed") return "Resolved";
      return "New";
    }
    if (st === "in_progress") return "В работе";
    if (st === "closed") return "Решено";
    return "Новое";
  }

  async function refreshHistory(markSeen = false) {
    const saved = loadSavedTickets();
    if (!saved.length) {
      if (histList) {
        histList.innerHTML = `<div style="text-align:center; color:var(--ink-2); padding:22px; font-size:0.88rem;">${
          isEn() ? "No sent messages yet." : "Вы ещё не отправляли сообщений."
        }</div>`;
      }
      if (fabDot) fabDot.hidden = true;
      return;
    }
    try {
      const res = await fetch(`${getWorkerBase()}/api/support/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tickets: saved.map((t) => ({ id: t.id, read_token: t.read_token })) }),
      });
      const data = await safeReadJson(res);
      if (!res.ok || !data?.ok) {
        if (histList) {
          histList.innerHTML = `<div style="color:var(--err-ink); padding:14px; font-size:0.86rem;">${
            isEn() ? "Could not load ticket status right now." : "Не удалось загрузить статус обращений."
          }</div>`;
        }
        return;
      }
      const tickets = Array.isArray(data.tickets) ? data.tickets : [];
      lastTickets = tickets;
      let hasUnread = false;
      const updatedSaved = saved.map((s) => {
        const live = tickets.find((x) => x.id === s.id);
        const replyCount = live?.replies?.length || 0;
        const prevSeen = Number(s.seenReplies || 0);
        if (replyCount > prevSeen && !markSeen) hasUnread = true;
        return markSeen ? { ...s, seenReplies: replyCount } : s;
      });
      if (markSeen) saveTickets(updatedSaved);
      if (fabDot) fabDot.hidden = !hasUnread;

      renderTickets(tickets);
    } catch {
      if (histList) {
        histList.innerHTML = `<div style="color:var(--err-ink); padding:14px; font-size:0.86rem;">${
          isEn() ? "Network error while checking tickets." : "Ошибка сети при проверке обращений."
        }</div>`;
      }
    }
  }

  document.getElementById("sup-refresh-history")?.addEventListener("click", () => refreshHistory(true));
  window.addEventListener("chp-lang-change", () => {
    if (lastTickets) renderTickets(lastTickets);
    else if (loadSavedTickets().length === 0 && histList) {
      histList.innerHTML = `<div style="text-align:center; color:var(--ink-2); padding:22px; font-size:0.88rem;">${
        isEn() ? "No sent messages yet." : "Вы ещё не отправляли сообщений."
      }</div>`;
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("sup-name")?.value.trim() || "";
    const contact = document.getElementById("sup-contact")?.value.trim() || "";
    const message = document.getElementById("sup-message")?.value.trim() || "";
    const website = document.getElementById("sup-website")?.value.trim() || "";

    if (!contact || contact.length < 2) {
      showSupStatus(
        isEn() ? "Please enter your Telegram, email, or FunPay nickname so we can reply." : "Укажите Telegram, почту или ник на FunPay, чтобы мы могли ответить.",
        "err"
      );
      document.getElementById("sup-contact")?.focus();
      return;
    }
    if (!message || message.length < 4) {
      showSupStatus(isEn() ? "Please write a short message." : "Напишите, пожалуйста, пару слов о вопросе.", "err");
      document.getElementById("sup-message")?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    showSupStatus(isEn() ? "Sending message..." : "Отправляем сообщение...", "");

    try {
      const res = await fetch(`${getWorkerBase()}/api/support`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          topic: activeTopic,
          message,
          website,
          meta: `v0.7.7.2 · ${getLang().toUpperCase()}`,
        }),
      });
      const data = await safeReadJson(res);
      if (!res.ok || !data?.ok || !data.id) {
        const errMsg =
          data?.err === "rate_limited"
            ? isEn()
              ? "Too many messages. Please wait a few minutes."
              : "Слишком много сообщений подряд. Подождите пару минут."
            : isEn()
            ? "Could not send message. Please try Telegram below."
            : "Не удалось отправить. Попробуйте написать в Telegram ниже.";
        showSupStatus(errMsg, "err");
        return;
      }

      const saved = loadSavedTickets();
      saved.unshift({ id: data.id, read_token: data.read_token, seenReplies: 0 });
      saveTickets(saved);

      document.getElementById("sup-message").value = "";
      showSupStatus(
        isEn()
          ? `Sent! Ticket ${data.id}. We'll reply to your contact and in «My Tickets».`
          : `Отправлено! Номер обращения: ${data.id}. Ответим в ваш контакт и во вкладку «Мои обращения».`,
        "ok"
      );
    } catch {
      showSupStatus(
        isEn() ? "Connection error. Please try again or write in Telegram." : "Нет связи с сервером. Попробуйте ещё раз или напишите в Telegram.",
        "err"
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  if (loadSavedTickets().length > 0) {
    refreshHistory(false);
  }
}

initThemeSwitcher();
initLanguageSwitcher();
initSandboxControls();
initFeaturesExplorer();
initGuidesAndFaq();
initLoaderDownload();
initGoogleAuth();
initSupportWidget();
syncWorkstations();
initIntroAndReveal();
