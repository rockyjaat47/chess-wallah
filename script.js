/* =========================================================
   CHESS WALLAH — site script (vanilla JS, no libraries)
   ---------------------------------------------------------
   EDIT HERE: contact number, prices, quiz, puzzles and tips.
   ========================================================= */

const CONFIG = {
  // WhatsApp number in international format, digits only (e.g. "919876543210").
  whatsapp: "[WHATSAPP_NUMBER]",

  // Currency + prices (placeholders: replace with your real fees).
  currency: "INR",
  locale: "en-IN",
  prices: {
    group:   { monthly: 2499, quarterly: 6749 },   // quarterly = total for 3 months
    small:   { monthly: 4499, quarterly: 12149 },
    private: { monthly: 8999, quarterly: 24299 },
  },

  // Seconds before the one-time chess tip pops up.
  tipDelay: 20,

  // Seconds before the booking popup opens by itself, once per visitor (0 = never).
  popupDelay: 60,

  // Paste a YouTube link to show a "Watch a real class" button. Empty = hidden.
  classVideo: "",

  // Link to your student portal / Google Classroom. Empty = no Login link in the menu.
  studentLogin: "",

  // Shown in the footer once filled in. Empty = hidden.
  email: "",
  instagram: "",
  youtube: "",
};

/* ---------- Student milestone cards (replace with real students) ----------
   photo: "assets/students/name.jpg" (optional), video: YouTube link (optional).
   Get a parent's permission before showing a child's name or photo. */
const STUDENTS = [
  { name: "[Student name]", rating: "[Rating]", title: "[Medal / rank]", event: "[Tournament, year]", photo: "", video: "" },
  { name: "[Student name]", rating: "[Rating]", title: "[Rating gained]", event: "[In how many months]", photo: "", video: "" },
  { name: "[Student name]", rating: "[Rating]", title: "[First rated event]", event: "[Tournament, year]", photo: "", video: "" },
  { name: "[Student name]", rating: "[Rating]", title: "[State / district rank]", event: "[Tournament, year]", photo: "", video: "" },
  { name: "[Student name]", rating: "[Rating]", title: "[Medal / rank]", event: "[Tournament, year]", photo: "", video: "" },
];

/* ---------- Quiz: 5 positions (FEN), options, explanations ---------- */
const QUIZ = [
  {
    topic: "Tactics",
    fen: "r3k3/5ppp/8/1N6/8/8/5PPP/6K1 w - - 0 1",
    q: "White to move. What’s the strongest move?",
    options: ["Nc7+", "Nd6+", "Na7", "Kf1"],
    answer: 0,
    explain: "Nc7+ is a knight fork: it checks the king and attacks the a8 rook at the same time. White wins the rook next move.",
  },
  {
    topic: "Opening principles",
    fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
    q: "After 1.e4 e5 2.Nf3 Nc6, which move best follows opening principles?",
    options: ["3.h4", "3.Bc4", "3.Ke2", "3.Ng1"],
    answer: 1,
    explain: "3.Bc4 develops a piece to an active square, eyes the weak f7 point and gets White ready to castle.",
  },
  {
    topic: "Endgame basics",
    fen: "8/8/8/8/P7/5k2/8/7K b - - 0 1",
    q: "Black to move. Which king move stops the a-pawn?",
    options: ["Ke3", "Kf4", "Ke4", "Kg4"],
    answer: 2,
    explain: "This is the rule of the square. Draw a square from a4 to a8 and across to e8 and e4. Only Ke4 steps inside it, so the king catches the pawn. The other moves are one step too slow.",
  },
  {
    topic: "Pawn structure",
    fen: "6k1/pp3ppp/4p3/8/3P4/8/PP3PPP/6K1 w - - 0 1",
    q: "White’s d4-pawn is isolated. In a typical middlegame, what’s Black’s best long-term plan?",
    options: [
      "Push …e5 at once to trade it",
      "Blockade d5 with a piece and attack the pawn",
      "Rush the h-pawn forward",
      "Avoid all trades",
    ],
    answer: 1,
    explain: "A blockading piece on d5 can’t be chased away by pawns. Black then piles up on d4, and trades usually make the pawn weaker.",
  },
  {
    topic: "Tactics",
    fen: "6k1/5ppp/1q6/8/8/8/5PPP/4R1K1 w - - 0 1",
    q: "White to move and win.",
    options: ["h3", "Re7", "Re8#", "Rb1"],
    answer: 2,
    explain: "Re8 is back-rank mate. Black’s own pawns trap the king, and nothing can block or capture on e8.",
  },
];

/* Level bands by score (0–5) */
const LEVELS = [
  { min: 0, title: "Developing Intermediate · ~1000–1200", text: "You know the rules and some ideas. Sharpening tactics and fundamentals will add points fastest.", batch: "Group Batch (Foundations track)" },
  { min: 3, title: "Solid Intermediate · ~1400–1500", text: "Your basics are good. Planning, calculation and endgame technique are the next step.", batch: "Small Group (max 4)" },
  { min: 5, title: "Advanced Intermediate · ~1700", text: "Strong fundamentals! You’ll get the most from deep game analysis and a tailored repertoire.", batch: "1-on-1 Private or Small Group" },
];

/* ---------- Puzzles: solution = "from"+"to" squares ---------- */
const PUZZLES = [
  { id: "p1", title: "Smothered!", fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1", solution: "g5f7", san: "Nf7#",
    hint: "Your knight can jump to a square where the king’s own pieces block every escape.",
    explain: "Nf7# is a smothered mate. Black’s rook and pawns block every escape square." },
  { id: "p2", title: "Weak f7", fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", solution: "h5f7", san: "Qxf7#",
    hint: "Which black pawn is defended only by the king, and attacked twice?",
    explain: "Qxf7# works because the bishop on c4 protects the queen, so the king can’t take it." },
  { id: "p3", title: "Skewer", fen: "2q5/8/8/5k2/8/8/PP6/1K3B2 w - - 0 1", solution: "f1h3", san: "Bh3+",
    hint: "Look along the diagonal that runs through the black king.",
    explain: "Bh3+ is a skewer. The king must move out of check, and then the bishop takes the queen on c8." },
  { id: "p4", title: "Back rank", fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", solution: "d1d8", san: "Rd8#",
    hint: "The black king has no air: its own pawns box it in.",
    explain: "Rd8# is a classic back-rank mate. Always give your king some luft (an escape square)!" },
];

/* ---------- Tips for the popup ---------- */
const TIPS = [
  "Before every move, look for checks, captures and threats, for both sides.",
  "If you can’t find a plan, find your worst-placed piece and improve it.",
  "In the endgame, your king is a fighting piece. Bring it to the centre.",
  "Rooks belong behind passed pawns, yours or your opponent’s.",
  "Found a good move? Sit on your hands and look for a better one.",
];

/* =========================================================
   Helpers
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Safe localStorage wrapper: falls back to memory when storage is blocked */
const store = (() => {
  const mem = {};
  return {
    get(k, d = null) {
      try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : d; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; }
    },
  };
})();

const money = (n) =>
  new Intl.NumberFormat(CONFIG.locale, { style: "currency", currency: CONFIG.currency, maximumFractionDigits: 0 }).format(n);

/* WhatsApp works only once CONFIG.whatsapp holds a real number */
const waReady = /^\d{8,15}$/.test(CONFIG.whatsapp);
const waBase = "https://wa.me/" + CONFIG.whatsapp;
const WA_TEXT = "Send us these details on WhatsApp and we’ll reply to fix a time.";
const NOT_READY = "Online booking isn’t open yet, so nothing has been sent. Please check back soon.";

/* =========================================================
   Chessboard renderer (shared)
   ========================================================= */
const FILES = "abcdefgh";
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };

function parseFen(fen) {
  const out = [];
  fen.split(" ")[0].split("/").forEach((row) => {
    for (const ch of row) {
      if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) out.push(null);
      else out.push(ch);
    }
  });
  return out; // index 0 = a8 … 63 = h1
}
const sqName = (i) => FILES[i % 8] + (8 - Math.floor(i / 8));

function makePiece(ch) {
  const s = document.createElement("span");
  const white = ch === ch.toUpperCase();
  s.className = "pc " + (white ? "w" : "b");
  s.dataset.p = ch;
  s.textContent = GLYPH[ch.toLowerCase()] + "\uFE0E"; // FE0E = text style, not emoji
  return s;
}

function renderBoard(el, fen, { coords = false, flip = false } = {}) {
  el.innerHTML = "";
  const cells = parseFen(fen);
  (flip ? cells.reverse() : cells).forEach((p, i) => {
    const r = Math.floor(i / 8), f = i % 8;
    const sq = document.createElement("div");
    sq.className = "sq " + ((r + f) % 2 ? "dk" : "lt");
    sq.dataset.sq = sqName(flip ? 63 - i : i);
    if (coords) {
      if (f === 0) sq.insertAdjacentHTML("beforeend", `<span class="coord coord--r">${flip ? r + 1 : 8 - r}</span>`);
      if (r === 7) sq.insertAdjacentHTML("beforeend", `<span class="coord coord--f">${FILES[flip ? 7 - f : f]}</span>`);
    }
    if (p) sq.appendChild(makePiece(p));
    el.appendChild(sq);
  });
}

const sqEl = (board, name) => board.querySelector(`[data-sq="${name}"]`);

/* Slide a piece from one square to another (captures the target) */
function movePiece(board, from, to, { animate = true, duration = 450 } = {}) {
  return new Promise((resolve) => {
    const a = sqEl(board, from), b = sqEl(board, to);
    const pc = a && a.querySelector(".pc");
    if (!pc) return resolve();
    const finish = () => {
      const cap = b.querySelector(".pc");
      if (cap && cap !== pc) cap.remove();
      pc.style.transition = pc.style.transform = pc.style.zIndex = "";
      b.appendChild(pc);
      resolve();
    };
    if (!animate || reducedMotion) return finish();
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    pc.style.zIndex = 20;
    pc.style.transition = `transform ${duration}ms cubic-bezier(.2,.8,.2,1)`;
    requestAnimationFrame(() => {
      pc.style.transform = `translate(${rb.left - ra.left}px, ${rb.top - ra.top}px)`;
    });
    setTimeout(finish, duration + 30);
  });
}

function clearHL(board, cls = ["hl-from", "hl-to"]) {
  $$(".sq", board).forEach((s) => s.classList.remove(...cls));
}

/* =========================================================
   1. HERO — Légal's Mate on loop
   ========================================================= */
/* Mosaic: draw the small boards, then clone each column's 5 tiles once
   so the CSS translate(-50%) marquee loops seamlessly. */
const LEGAL_START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
$$(".grid .board.mini[data-fen]").forEach((b) => renderBoard(b, b.dataset.fen));
$$(".grid .board.legal").forEach((b) => renderBoard(b, LEGAL_START));
$$(".grid .col").forEach((col) => [...col.children].forEach((c) => col.appendChild(c.cloneNode(true))));

(function hero() {
  const boards = $$(".board.legal");
  const START = LEGAL_START;
  // [from, to, SAN]
  const LINE = [
    ["e2", "e4", "e4"], ["e7", "e5", "e5"], ["g1", "f3", "Nf3"], ["d7", "d6", "d6"],
    ["f1", "c4", "Bc4"], ["c8", "g4", "Bg4"], ["b1", "c3", "Nc3"], ["g7", "g6", "g6"],
    ["f3", "e5", "Nxe5!"], ["g4", "d1", "Bxd1?"], ["c4", "f7", "Bxf7+"], ["e8", "e7", "Ke7"],
    ["c3", "d5", "Nd5#"],
  ];
  let visible = true;
  if (!boards.length) return;

  // Stop animating while the hero is off-screen (saves battery)
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe($(".hero"));
  const waitIfHidden = async () => { while (!visible || document.hidden) await sleep(250); };

  (async function loop() {
    for (;;) {
      boards.forEach((b) => renderBoard(b, START));
      await sleep(1400);
      for (let i = 0; i < LINE.length; i++) {
        await waitIfHidden();
        const [f, t] = LINE[i];
        boards.forEach((b) => clearHL(b));
        await Promise.all(boards.map((b) => movePiece(b, f, t, { duration: 380 })));
        boards.forEach((b) => { sqEl(b, f).classList.add("hl-from"); sqEl(b, t).classList.add("hl-to"); });
        await sleep(i >= 8 ? 1300 : 800); // slow down for the combination
      }
      await sleep(3200);
    }
  })();
})();

/* =========================================================
   Load entrance (ATRIUM timeline, Web Animations API)
   Header drops, headline lines rise, mosaic columns drift in
   and hand over to the CSS marquee at exactly 2.1s.
   ========================================================= */
(function entrance() {
  const html = document.documentElement;
  if (!html.classList.contains("intro") || !Element.prototype.animate) { html.classList.remove("intro"); return; }
  const EXPO = "cubic-bezier(0.16, 1, 0.3, 1)", QUART = "cubic-bezier(0.25, 1, 0.5, 1)";
  const HANDOFF = 2.1, CRUISE = 3.42, DRIFT = 8; // s, %/s, %
  const anims = [];
  const visibleEl = (el) => el && el.getClientRects().length > 0;
  const run = (el, frames, o) => {
    if (!visibleEl(el)) return;
    anims.push(el.animate(frames, { duration: o.dur * 1000, delay: (o.delay || 0) * 1000, easing: o.ease || EXPO, fill: "both" }));
  };
  const drop = (px) => [{ opacity: 0, transform: `translateY(${px}px)` }, { opacity: 1, transform: "none" }];
  const h1 = $("#h1");
  h1.classList.add("masking");

  run($("#hdr"), [{ transform: "translateY(calc(-100% - 48px))" }, { transform: "translateY(0)" }], { dur: 0.95 });
  $$(".util > *").forEach((el, i) => run(el, [{ opacity: 0 }, { opacity: 1 }], { dur: 0.6, delay: 0.32 + i * 0.06, ease: QUART }));
  run($(".logo"), drop(-10), { dur: 0.8, delay: 0.42, ease: QUART });
  $$(".mnav > *, .menu-btn").forEach((el, i) => run(el, drop(-8), { dur: 0.7, delay: 0.5 + i * 0.06, ease: QUART }));
  run($(".hdr .cta"), drop(-8), { dur: 0.7, delay: 0.72, ease: QUART });
  run($(".kicker"), drop(10), { dur: 0.8, delay: 0.25, ease: QUART });
  $$(".hero h1 .ln").forEach((el, i) => run(el, [{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { dur: 1, delay: 0.3 + i * 0.085 }));
  run($(".hero__p"), drop(14), { dur: 0.9, delay: 0.72, ease: QUART });
  $$(".lead, .lead__note").forEach((el, i) => run(el, drop(12), { dur: 0.8, delay: 0.8 + i * 0.05, ease: QUART }));
  $$(".acts > *").forEach((el, i) => run(el, drop(12), { dur: 0.8, delay: 0.86 + i * 0.07, ease: QUART }));

  // Columns: cruise speed + quint-out drift, landing on the marquee's start pose
  const quintOut = (t) => 1 - Math.pow(1 - t, 5);
  const cols = $$(".grid .col");
  cols.forEach((col) => {
    col.style.animationPlayState = "paused";
    const up = col.classList.contains("c2");
    const frames = [];
    for (let k = 0, N = 48; k <= N; k++) {
      const t = (k / N) * HANDOFF;
      const off = CRUISE * (HANDOFF - t) + DRIFT * (1 - quintOut(t / HANDOFF));
      frames.push({ transform: `translate3d(0,${(up ? -50 - off : off).toFixed(3)}%,0)`, opacity: Math.min(1, t / 0.9) });
    }
    run(col, frames, { dur: HANDOFF, ease: "linear" });
  });

  html.classList.remove("intro");
  setTimeout(() => cols.forEach((c) => (c.style.animationPlayState = "")), HANDOFF * 1000);
  Promise.all(anims.map((a) => a.finished)).then(() => {
    anims.forEach((a) => a.cancel());
    h1.classList.remove("masking");
    html.dataset.entrance = "done";
  }).catch(() => {});
})();

/* =========================================================
   2. FIND YOUR LEVEL quiz
   ========================================================= */
(function quiz() {
  const board = $("#quizBoard"), body = $("#quizBody"), result = $("#quizResult");
  let idx = 0, score = 0;

  function show() {
    const item = QUIZ[idx];
    body.classList.remove("swap"); void body.offsetWidth; body.classList.add("swap");
    renderBoard(board, item.fen, { coords: true });
    $("#quizToMove").textContent = (item.fen.split(" ")[1] === "w" ? "White" : "Black") + " to move";
    $("#quizNum").textContent = `Question ${idx + 1} of ${QUIZ.length}`;
    $("#quizTopic").textContent = item.topic;
    $("#quizQ").textContent = item.q;
    $("#quizExplain").textContent = "";
    $("#quizNext").hidden = true;
    $("#quizBar").style.transform = `scaleX(${idx / QUIZ.length})`;
    const opts = $("#quizOpts");
    opts.innerHTML = "";
    item.options.forEach((o, i) => {
      const b = document.createElement("button");
      b.className = "opt";
      b.textContent = o;
      b.addEventListener("click", () => answer(i));
      opts.appendChild(b);
    });
  }

  function answer(i) {
    const item = QUIZ[idx];
    const btns = $$(".opt", $("#quizOpts"));
    btns.forEach((b) => (b.disabled = true));
    btns[item.answer].classList.add("correct");
    if (i === item.answer) score++;
    else btns[i].classList.add("incorrect");
    $("#quizExplain").innerHTML = (i === item.answer ? "<strong>Correct!</strong> " : "<strong>Not quite.</strong> ") + item.explain;
    const next = $("#quizNext");
    next.textContent = idx === QUIZ.length - 1 ? "See my level" : "Next question";
    next.hidden = false;
    next.focus({ preventScroll: true });
  }

  $("#quizNext").addEventListener("click", () => {
    idx++;
    if (idx < QUIZ.length) return show();
    // Show result
    $("#quizBar").style.transform = "none";
    const lvl = [...LEVELS].reverse().find((l) => score >= l.min);
    body.hidden = true;
    result.hidden = false;
    $("#quizLevel").textContent = lvl.title;
    $("#quizLevelText").textContent = `You scored ${score}/${QUIZ.length}. ${lvl.text}`;
    $("#quizBatch").textContent = lvl.batch;
    $("#quizBook").dataset.batch = lvl.batch;
  });

  $("#quizRetry").addEventListener("click", () => {
    idx = 0; score = 0;
    result.hidden = true; body.hidden = false;
    show();
  });

  show();
})();

/* =========================================================
   3. PUZZLE OF THE DAY (drag-and-drop or tap-tap)
   ========================================================= */
(function puzzle() {
  const board = $("#puzzleBoard"), status = $("#puzzleStatus"), burst = $("#puzzleBurst");
  const dayIndex = Math.floor(Date.now() / 864e5); // changes every day
  let current = dayIndex % PUZZLES.length;
  let solved = false, wrongCount = 0, selected = null, drag = null;

  const today = () => new Date().toISOString().slice(0, 10);
  const progress = () => store.get("cw_puzzles", { solved: [], streak: 0, lastDay: null });

  function updateStats() {
    const p = progress();
    // Streak breaks if the last solve was before yesterday
    const yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    const streak = p.lastDay === today() || p.lastDay === yest ? p.streak : 0;
    $("#streakNum").textContent = streak;
    $("#solvedNum").textContent = p.solved.length;
  }

  function recordSolve(id) {
    const p = progress();
    if (!p.solved.includes(id)) p.solved.push(id);
    if (p.lastDay !== today()) {
      const yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      p.streak = p.lastDay === yest ? p.streak + 1 : 1;
      p.lastDay = today();
    }
    store.set("cw_puzzles", p);
    updateStats();
  }

  function load() {
    const pz = PUZZLES[current];
    solved = false; wrongCount = 0; selected = null;
    renderBoard(board, pz.fen, { coords: true });
    $("#puzzleTitle").textContent = (current === dayIndex % PUZZLES.length ? "Puzzle of the day: " : "Practice: ") + pz.title;
    const done = progress().solved.includes(pz.id);
    status.className = "puzzle__status";
    status.textContent = done ? "You’ve solved this one before. Can you find it again?" : "";
  }

  function setStatus(html, cls) { status.className = "puzzle__status " + (cls || ""); status.innerHTML = html; }

  function select(sq) {
    $$(".sq.sel", board).forEach((s) => s.classList.remove("sel"));
    selected = sq;
    if (sq) sqEl(board, sq).classList.add("sel");
  }

  async function attempt(from, to) {
    select(null);
    if (!to || from === to || solved) return;
    const pz = PUZZLES[current];
    if (from + to === pz.solution) {
      solved = true;
      clearHL(board);
      await movePiece(board, from, to, { duration: 250 });
      sqEl(board, from).classList.add("hl-from");
      sqEl(board, to).classList.add("hl-to");
      setStatus(`<span class="solved-badge">✓ Correct! ${pz.san}</span><br>${pz.explain}`, "ok");
      celebrate();
      recordSolve(pz.id);
    } else {
      wrongCount++;
      const t = sqEl(board, to);
      t.classList.remove("wrong"); void t.offsetWidth; t.classList.add("wrong");
      setStatus(wrongCount >= 2 ? "Not quite. Try the hint." : "Not the best move. Try again.", "bad");
    }
  }

  function celebrate() {
    if (reducedMotion) return;
    burst.innerHTML = "";
    const colors = ["#66b337", "#ef5d44", "#fcdd71", "#9fd5f7", "#f5f4ef"];
    for (let i = 0; i < 28; i++) {
      const p = document.createElement("i");
      const ang = (Math.PI * 2 * i) / 28, dist = 120 + Math.random() * 120;
      p.style.setProperty("--x", Math.cos(ang) * dist + "px");
      p.style.setProperty("--y", Math.sin(ang) * dist + "px");
      p.style.background = colors[i % colors.length];
      burst.appendChild(p);
    }
    setTimeout(() => (burst.innerHTML = ""), 1300);
  }

  const squareAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const sq = el && el.closest(".sq");
    return sq && board.contains(sq) ? sq.dataset.sq : null;
  };

  /* Pointer handling: works for mouse, pen and touch */
  board.addEventListener("pointerdown", (e) => {
    if (solved) return;
    const sqDiv = e.target.closest(".sq");
    if (!sqDiv) return;
    const sq = sqDiv.dataset.sq;
    const pc = sqDiv.querySelector(".pc");
    const own = pc && pc.classList.contains("w");

    if (selected && !own) return attempt(selected, sq); // tap-tap move
    if (!own) return select(null);

    e.preventDefault();
    drag = { from: sq, pc, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
    board.setPointerCapture(e.pointerId);
  });

  board.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; drag.pc.classList.add("dragging"); select(drag.from); }
    if (drag.moved) drag.pc.style.transform = `translate(${dx}px, ${dy}px)`;
  });

  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    d.pc.classList.remove("dragging");
    d.pc.style.transform = "";
    if (d.moved) attempt(d.from, squareAt(e.clientX, e.clientY));
    else if (selected === d.from) select(null);
    else if (selected) attempt(selected, d.from);
    else select(d.from);
  };
  board.addEventListener("pointerup", endDrag);
  board.addEventListener("pointercancel", endDrag);

  $("#puzzleHint").addEventListener("click", () => {
    const pz = PUZZLES[current];
    if (solved) return;
    const from = sqEl(board, pz.solution.slice(0, 2));
    from.classList.remove("hint"); void from.offsetWidth; from.classList.add("hint");
    setStatus("Hint: " + pz.hint);
  });
  $("#puzzleReset").addEventListener("click", load);
  $("#puzzleNext").addEventListener("click", () => { current = (current + 1) % PUZZLES.length; load(); });

  load();
  updateStats();
})();

/* =========================================================
   4. CURRICULUM tabs (keyboard accessible)
   ========================================================= */
(function tabs() {
  const tabs = $$('#tabList [role="tab"]');
  function activate(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => activate(t));
    t.addEventListener("keydown", (e) => {
      const k = e.key;
      if (["ArrowDown", "ArrowRight"].includes(k)) { e.preventDefault(); activate(tabs[(i + 1) % tabs.length], true); }
      if (["ArrowUp", "ArrowLeft"].includes(k)) { e.preventDefault(); activate(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });
})();

/* =========================================================
   6. PRICING toggle
   ========================================================= */
(function pricing() {
  const sw = $("#billingSwitch");
  let quarterly = false;
  function render() {
    $$(".plan").forEach((card) => {
      const p = CONFIG.prices[card.dataset.plan];
      const amt = $(".amt", card), note = $(".plan__note", card), per = $(".per", card);
      amt.classList.add("flip");
      setTimeout(() => {
        if (quarterly) {
          amt.textContent = money(Math.round(p.quarterly / 3));
          per.textContent = "/ month";
          note.textContent = `Billed ${money(p.quarterly)} every 3 months, you save ${money(p.monthly * 3 - p.quarterly)}`;
        } else {
          amt.textContent = money(p.monthly);
          per.textContent = "/ month";
          note.textContent = "Billed monthly, cancel anytime";
        }
        amt.classList.remove("flip");
      }, 180);
    });
    sw.setAttribute("aria-checked", quarterly);
    $("#lblMonthly").classList.toggle("is-on", !quarterly);
    $("#lblQuarterly").classList.toggle("is-on", quarterly);
  }
  sw.addEventListener("click", () => { quarterly = !quarterly; render(); });
  render();
})();

/* =========================================================
   7. RATING GROWTH CALCULATOR (simple, labelled estimate)
   ========================================================= */
(function calculator() {
  const inR = $("#inRating"), inH = $("#inHours");
  const svg = { grid: $("#chartGrid"), band: $("#chartBand"), line: $("#chartLine"), dots: $("#chartDots") };
  const X0 = 52, X1 = 585, Y0 = 262, Y1 = 18;
  let firstDraw = true;

  /* Model: monthly gain shrinks as rating rises and with time;
     more practice helps, with diminishing returns. */
  function project(r0, hours) {
    const mid = [r0], lo = [r0], hi = [r0];
    let r = r0;
    for (let m = 1; m <= 12; m++) {
      const base = Math.max(8, 38 * (1 - (r - 800) / 1700));
      const hf = Math.min(1.8, Math.sqrt(hours / 5));
      r += base * hf * Math.pow(0.96, m);
      mid.push(r);
      lo.push(r0 + (r - r0) * 0.55);
      hi.push(r0 + (r - r0) * 1.3);
    }
    return { mid, lo, hi };
  }

  const fillSlider = (el) => el.style.setProperty("--p", ((el.value - el.min) / (el.max - el.min)) * 100 + "%");

  function draw() {
    const r0 = +inR.value, h = +inH.value;
    $("#outRating").textContent = r0;
    $("#outHours").textContent = h;
    fillSlider(inR); fillSlider(inH);

    const { mid, lo, hi } = project(r0, h);
    $("#est6").textContent = "~" + Math.round(mid[6] / 10) * 10;
    $("#est12").textContent = "~" + Math.round(mid[12] / 10) * 10;

    const yMin = Math.floor((r0 - 40) / 100) * 100;
    const yMax = Math.ceil((hi[12] + 40) / 100) * 100;
    const x = (m) => X0 + ((X1 - X0) * m) / 12;
    const y = (v) => Y0 - ((v - yMin) / (yMax - yMin)) * (Y0 - Y1);

    // Grid + labels
    let g = "";
    const step = yMax - yMin > 600 ? 200 : 100;
    for (let v = yMin; v <= yMax; v += step) g += `<line x1="${X0}" x2="${X1}" y1="${y(v)}" y2="${y(v)}"/><text x="${X0 - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
    [0, 3, 6, 9, 12].forEach((m) => (g += `<text x="${x(m)}" y="${Y0 + 22}" text-anchor="middle">${m === 0 ? "Now" : m + " mo"}</text>`));
    svg.grid.innerHTML = g;

    const pts = (arr) => arr.map((v, m) => `${x(m).toFixed(1)},${y(v).toFixed(1)}`);
    svg.line.setAttribute("d", "M" + pts(mid).join(" L"));
    svg.band.setAttribute("d", "M" + pts(hi).join(" L") + " L" + pts(lo).reverse().join(" L") + " Z");

    svg.dots.innerHTML = [0, 6, 12].map((m) =>
      `<circle class="dot" cx="${x(m)}" cy="${y(mid[m])}" r="6"/>` +
      `<text class="dot-label" x="${x(m)}" y="${y(mid[m]) - 14}" text-anchor="${m === 12 ? "end" : m === 0 ? "start" : "middle"}">${Math.round(mid[m])}</text>`
    ).join("");

    // Draw-in animation (first time only)
    if (firstDraw && !reducedMotion) {
      const len = svg.line.getTotalLength();
      svg.line.style.strokeDasharray = len;
      svg.line.style.strokeDashoffset = len;
      svg.line.getBoundingClientRect();
      svg.line.style.transition = "stroke-dashoffset 1.8s cubic-bezier(.2,.8,.2,1)";
      svg.line.style.strokeDashoffset = 0;
      setTimeout(() => { svg.line.style.strokeDasharray = "none"; svg.line.style.transition = ""; }, 1900);
      firstDraw = false;
    }
  }

  inR.addEventListener("input", draw);
  inH.addEventListener("input", draw);

  // Wait until the chart scrolls into view, then animate
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { draw(); io.disconnect(); } }, { threshold: 0.3 });
  io.observe($("#calcChart"));
  fillSlider(inR); fillSlider(inH);
})();

/* =========================================================
   8. TESTIMONIAL carousel (buttons, dots, swipe)
   ========================================================= */
(function carousel() {
  const track = $("#carTrack"), dotsEl = $("#carDots");
  const slides = [...track.children];
  let i = 0;
  slides.forEach((_, n) => {
    const d = document.createElement("button");
    d.setAttribute("aria-label", `Show testimonial ${n + 1}`);
    d.addEventListener("click", () => go(n));
    dotsEl.appendChild(d);
  });
  function go(n) {
    i = (n + slides.length) % slides.length;
    track.style.transform = `translateX(-${i * 100}%)`;
    $$("button", dotsEl).forEach((d, k) => d.setAttribute("aria-current", k === i));
  }
  $("#carPrev").addEventListener("click", () => go(i - 1));
  $("#carNext").addEventListener("click", () => go(i + 1));
  let sx = null;
  track.addEventListener("pointerdown", (e) => (sx = e.clientX));
  track.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
  });
  go(0);
})();

/* =========================================================
   Scroll reveal + animated counters
   ========================================================= */
(function reveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$("[data-reveal]").forEach((el) => io.observe(el));

  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, suffix = el.dataset.suffix || "";
      const t0 = performance.now(), dur = reducedMotion ? 1 : 1600;
      const tick = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))) + (k === 1 ? suffix : "");
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$(".count").forEach((el) => countIO.observe(el));
})();

/* =========================================================
   Navbar: scrolled state, mobile menu, active link
   ========================================================= */
(function nav() {
  const hdr = $("#hdr"), btn = $("#menuBtn"), links = $("#mnav");

  /* Menu panel (tablet + phone): Escape, outside click and link click close it;
     opening from the keyboard focuses the first link. */
  const isOpen = () => hdr.hasAttribute("data-open");
  const open = (focusFirst) => {
    hdr.setAttribute("data-open", "");
    btn.setAttribute("aria-expanded", "true");
    if (focusFirst) setTimeout(() => $("a", links).focus(), 30);
  };
  const close = () => { hdr.removeAttribute("data-open"); btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", (e) => { e.stopPropagation(); isOpen() ? close() : open(e.detail === 0); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { close(); btn.focus(); } });
  document.addEventListener("click", (e) => { if (isOpen() && !hdr.contains(e.target)) close(); });
  hdr.addEventListener("click", (e) => { if (e.target.closest("a") && isOpen()) close(); });

  // Tuck the header away while scrolling down, bring it back on scroll up
  let lastY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    hdr.classList.toggle("is-hidden", y > lastY && y > window.innerHeight * 0.6);
    lastY = y;
  }, { passive: true });

  // Highlight the section currently in view
  const map = new Map($$("a[href^='#']", links).map((a) => [a.getAttribute("href").slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      map.forEach((a) => a.classList.remove("is-active"));
      const a = map.get(e.target.id);
      if (a) a.classList.add("is-active");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => io.observe(s));
})();

/* =========================================================
   Theme toggle (dark / light), saved in the browser
   ========================================================= */
$("#themeToggle").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("cw_theme", next); } catch (e) {}
});

/* =========================================================
   Knight cursor with trail (desktop only, opt-in)
   ========================================================= */
(function knightCursor() {
  const btn = $("#cursorToggle"), k = $("#kcursor");
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let on = store.get("cw_knight", false), last = 0;
  const apply = () => { document.body.classList.toggle("knight-on", on); btn.setAttribute("aria-pressed", on); };
  btn.addEventListener("click", () => { on = !on; store.set("cw_knight", on); apply(); });
  window.addEventListener("pointermove", (e) => {
    if (!on) return;
    k.style.transform = `translate(${e.clientX - 6}px, ${e.clientY - 4}px)`;
    const now = performance.now();
    if (!reducedMotion && now - last > 40) {
      last = now;
      const d = document.createElement("span");
      d.className = "trail";
      d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px";
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 600);
    }
  }, { passive: true });
  apply();
})();

/* =========================================================
   One-time chess tip popup
   ========================================================= */
(function tip() {
  if (store.get("cw_tip_seen", false)) return;
  const el = $("#tip");
  setTimeout(() => {
    $("#tipText").textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
    el.hidden = false;
    store.set("cw_tip_seen", true);
  }, CONFIG.tipDelay * 1000);
  const close = () => (el.hidden = true);
  $("#tipClose").addEventListener("click", close);
  $("#tipLink").addEventListener("click", close);
})();

/* =========================================================
   Booking form + WhatsApp links
   ========================================================= */
(function booking() {
  if (!waReady) $$(".js-wa").forEach((a) => a.removeAttribute("target"));
  $$(".js-wa").forEach((a) => (a.href = !waReady ? "#book" : waBase + "?text=" + encodeURIComponent("Hi Chess Wallah! I'd like to know more about the intermediate training.")));

  // Remember which batch/plan button was clicked
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-batch]");
    if (b) $("#batchField").value = b.dataset.batch || "";
  });

  const form = $("#bookForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $("#formError");
    let ok = true;
    $$("input, select", form).forEach((f) => {
      if (f.type === "hidden") return;
      const bad = !f.checkValidity();
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) { err.textContent = "Please fill in the highlighted fields."; return; }
    err.textContent = "";

    const d = Object.fromEntries(new FormData(form));
    const msg =
      `Hi Chess Wallah! I'd like to book a free demo class.\n` +
      `Name: ${d.name}\nAge: ${d.age}\nRating: ${d.rating || "—"} (${d.platform})\n` +
      `Preferred slot: ${d.slot}\nWhatsApp: ${d.whatsapp}` + (d.batch ? `\nInterested in: ${d.batch}` : "");

    // TODO: send `d` to your backend / Google Sheet / Formspree here if you want leads stored.

    $("#formFields").hidden = true;
    $("#formSuccess").hidden = false;
    $("#successName").textContent = d.name.split(" ")[0];
    $("#successText").textContent = waReady ? WA_TEXT : NOT_READY;
    $("#successWa").hidden = !waReady;
    if (!waReady) $("#formSuccess h3").textContent = "Not open yet";
    $("#successWa").href = waBase + "?text=" + encodeURIComponent(msg);
  });
})();

$("#year").textContent = new Date().getFullYear();

/* =========================================================
   Header dropdowns + optional Login link
   ========================================================= */
(function dropdowns() {
  const all = $$(".dd");
  const set = (d, on) => { d.classList.toggle("is-open", on); $(".dd__btn", d).setAttribute("aria-expanded", on); };
  const closeAll = (except) => all.forEach((d) => d !== except && set(d, false));
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  all.forEach((d) => {
    if (mouse) {
      d.addEventListener("mouseenter", () => { closeAll(d); set(d, true); });
      d.addEventListener("mouseleave", () => set(d, false));
    }
    $(".dd__btn", d).addEventListener("click", (e) => {
      // With a mouse, hovering has already opened it; a keyboard click (detail 0) toggles
      const on = mouse && e.detail ? true : !d.classList.contains("is-open");
      closeAll(d); set(d, on);
    });
    d.addEventListener("focusout", (e) => { if (!d.contains(e.relatedTarget)) set(d, false); });
    $(".dd__menu", d).addEventListener("click", () => set(d, false));
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".dd")) closeAll(); });
  window.addEventListener("scroll", () => closeAll(), { passive: true });
  const link = (id, href, text) => { if (!href) return; const a = $(id); a.href = href; a.hidden = false; if (text) a.textContent = text; };
  link("#mailLink", CONFIG.email && "mailto:" + CONFIG.email, CONFIG.email);
  link("#igLink", CONFIG.instagram);
  link("#ytLink", CONFIG.youtube);
  if (CONFIG.studentLogin) { $("#studentLogin").href = CONFIG.studentLogin; $("#studentLogin").hidden = false; }
})();

/* =========================================================
   Fact strip: cloned once for a seamless loop, with pause
   ========================================================= */
(function strip() {
  const track = $("#stripTrack"), btn = $("#stripPause");
  [...track.children].forEach((li) => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
  btn.addEventListener("click", () => {
    const paused = track.classList.toggle("is-paused");
    btn.setAttribute("aria-pressed", paused);
    btn.setAttribute("aria-label", paused ? "Resume scrolling" : "Pause scrolling");
  });
})();

/* =========================================================
   Play the bot
   ========================================================= */
(function bot() {
  const board = $("#botBoard"), status = $("#botStatus"), list = $("#botMoves");
  let hist, me = "w", level = 2, sel = null, drag = null, busy = false, game = 0;
  const now = () => hist[hist.length - 1];
  const seen = () => hist.reduce((o, h) => { const k = Engine.key(h.s); o[k] = (o[k] || 0) + 1; return o; }, {});
  const over = () => Engine.outcome(now().s, seen());
  const squares = () => $$(".sq", board);

  function placement(s) { // FEN piece placement for renderBoard
    let out = "";
    for (let r = 0; r < 8; r++) {
      let gap = 0;
      for (let f = 0; f < 8; f++) {
        const p = s.b[r * 8 + f];
        if (p === null) gap++; else { out += (gap || "") + p; gap = 0; }
      }
      out += (gap || "") + (r < 7 ? "/" : "");
    }
    return out;
  }

  function draw() {
    const { s, m } = now();
    sel = null;
    renderBoard(board, placement(s), { coords: true, flip: me === "b" });
    if (m) { sqEl(board, Engine.name(m.from)).classList.add("hl-from"); sqEl(board, Engine.name(m.to)).classList.add("hl-to"); }
    if (Engine.inCheck(s)) sqEl(board, Engine.name(s.b.indexOf(s.turn === "w" ? "K" : "k"))).classList.add("in-check");
    list.innerHTML = "";
    for (let i = 1; i < hist.length; i += 2) {
      const li = document.createElement("li");
      li.textContent = hist[i].san + (hist[i + 1] ? "  " + hist[i + 1].san : "");
      list.appendChild(li);
    }
    list.scrollTop = list.scrollHeight;
    const end = over();
    status.textContent = end
      ? (end.winner === null ? `Draw by ${end.reason}.` : end.winner === me ? "Checkmate. You win!" : "Checkmate. The bot wins this one.")
      : s.turn === me ? (Engine.inCheck(s) ? "You’re in check." : "Your move.") : "Bot is thinking…";
    $("#botUndo").disabled = !hist.some((h, i) => i && hist[i - 1].s.turn === me);
  }

  async function commit(m, animate) {
    const id = game, s = now().s;
    busy = true;
    const san = Engine.san(s, m), next = Engine.play(s, m);
    if (animate) await movePiece(board, Engine.name(m.from), Engine.name(m.to), { duration: 220 });
    if (id !== game) return;
    hist.push({ s: next, m, san });
    busy = false;
    draw();
    if (!over() && next.turn !== me) reply();
  }

  function reply() {
    const id = game;
    busy = true;
    setTimeout(() => {
      if (id !== game) return;
      const m = Engine.best(now().s, level);
      if (m) commit(m, true);
    }, 350);
  }

  function start() { game++; busy = false; drag = null; hist = [{ s: Engine.fromFen() }]; draw(); if (me === "b") reply(); }

  function select(sq) {
    squares().forEach((q) => q.classList.remove("sel", "can", "can-take"));
    sel = sq;
    if (!sq) return;
    sqEl(board, sq).classList.add("sel");
    Engine.moves(now().s).filter((m) => Engine.name(m.from) === sq)
      .forEach((m) => sqEl(board, Engine.name(m.to)).classList.add(m.cap ? "can-take" : "can"));
  }

  function attempt(from, to, dragged) {
    select(null);
    if (!to || busy) return;
    const m = Engine.moves(now().s).find((x) => Engine.name(x.from) === from && Engine.name(x.to) === to); // queen promotion comes first
    if (m) commit(m, !dragged);
  }

  const canMove = () => !busy && now().s.turn === me && !over();
  board.addEventListener("pointerdown", (e) => {
    const cell = e.target.closest(".sq");
    if (!cell || !canMove()) return;
    const pc = cell.querySelector(".pc"), own = pc && pc.classList.contains(me);
    if (!own) return sel ? attempt(sel, cell.dataset.sq) : undefined;
    e.preventDefault();
    const again = sel === cell.dataset.sq;
    select(cell.dataset.sq);
    drag = { from: cell.dataset.sq, pc, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, again };
    board.setPointerCapture(e.pointerId);
  });
  board.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; drag.pc.classList.add("dragging"); }
    if (drag.moved) drag.pc.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    d.pc.classList.remove("dragging"); d.pc.style.transform = "";
    if (!d.moved) { if (d.again) select(null); return; }
    if (e.type === "pointercancel") return select(null);
    const el = document.elementFromPoint(e.clientX, e.clientY), sq = el && el.closest(".sq");
    attempt(d.from, sq && board.contains(sq) ? sq.dataset.sq : null, true);
  };
  board.addEventListener("pointerup", drop);
  board.addEventListener("pointercancel", drop);

  $("#botNew").addEventListener("click", start);
  $("#botFlip").addEventListener("click", (e) => { me = me === "w" ? "b" : "w"; e.target.textContent = me === "w" ? "Play as Black" : "Play as White"; start(); });
  $("#botUndo").addEventListener("click", () => {
    game++; busy = false;
    do hist.pop(); while (now().s.turn !== me); // back to your previous turn
    draw();
  });
  $$("#botLevel button").forEach((b) => b.addEventListener("click", () => {
    level = +b.dataset.v;
    $$("#botLevel button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  }));
  start();
})();

/* =========================================================
   Inside a live class: five stages on a small board
   ========================================================= */
(function liveClass() {
  const STAGES = [
    { fen: "r3k3/5ppp/8/1N6/8/8/5PPP/6K1 w - - 0 1", line: ["b5c7", "e8d7", "c7a8"], say: "One knight, two targets. Who sees it?" },
    { fen: "2q5/8/8/5k2/8/8/PP6/1K3B2 w - - 0 1", line: ["f1h3", "f5e5", "h3c8"], say: "Look through the king. What is standing behind it?" },
    { fen: "rn1qkbnr/ppp2p1p/3p2p1/4p3/2B1P1b1/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 5", line: ["f3e5", "g4d1", "c4f7", "e8e7", "c3d5"], say: "The knight is pinned. Can it move anyway?" },
    { fen: Engine.START, line: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "f8c5"], say: "Clocks on. Use today’s idea if you get the chance." },
    { fen: "8/8/8/8/P7/5k2/8/7K b - - 0 1", line: ["f3e4", "a4a5", "e4d5", "a5a6", "d5c6", "a6a7", "c6b7"], say: "Six like this before next class. No engine, please." },
  ];
  const board = $("#liveBoard"), btns = $$("#stages button");
  let cur = 0, run = 0, seen = false;

  async function show(n) {
    const id = ++run, st = STAGES[(cur = n)];
    btns.forEach((b, i) => b.setAttribute("aria-pressed", i === n));
    $("#liveCount").textContent = `${n + 1} / ${STAGES.length}`;
    $("#liveSay").textContent = st.say;
    renderBoard(board, st.fen);
    if (!seen) return;
    await sleep(1500);
    for (const u of st.line) {
      if (id !== run) return;
      clearHL(board);
      await movePiece(board, u.slice(0, 2), u.slice(2));
      if (id !== run) return;
      sqEl(board, u.slice(0, 2)).classList.add("hl-from");
      sqEl(board, u.slice(2)).classList.add("hl-to");
      await sleep(950);
    }
    await sleep(2200);
    if (id === run && !reducedMotion) show((cur + 1) % STAGES.length);
  }
  btns.forEach((b, i) => b.addEventListener("click", () => { seen = true; show(i); }));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !seen) { seen = true; show(cur); }
    else if (!e.isIntersecting && seen) { seen = false; run++; } // stop while off-screen
  }, { threshold: 0.2 }).observe(board);
  show(0);

  if (CONFIG.classVideo) {
    $("#classVideo").hidden = false;
    $("#classVideo").addEventListener("click", () => window.open(CONFIG.classVideo, "_blank", "noopener"));
  }
})();

/* =========================================================
   FIDE rating change calculator
   ========================================================= */
(function elo() {
  const rows = $("#eloRows"), me = $("#eloMe"), k = $("#eloK");

  function add(rating = "", score = "1") {
    const row = document.createElement("div");
    row.className = "elo__row";
    row.innerHTML = `<input type="number" min="1000" max="3000" inputmode="numeric" placeholder="Opponent rating" aria-label="Opponent rating" value="${rating}">
      <select aria-label="Result"><option value="1">Won</option><option value="0.5">Drew</option><option value="0">Lost</option></select>
      <button aria-label="Remove this game">×</button>`;
    $("select", row).value = score;
    $("button", row).addEventListener("click", () => { row.remove(); if (!rows.children.length) add(); calc(); });
    rows.appendChild(row);
  }

  function calc() {
    const mine = +me.value;
    const games = $$(".elo__row", rows).map((r) => [+$("input", r).value, +$("select", r).value]).filter(([r]) => r >= 1000 && r <= 3000);
    if (!(mine >= 1000 && mine <= 3000) || !games.length) {
      $("#eloChange").textContent = "–";
      ["#eloNew", "#eloScore", "#eloExp", "#eloPerf"].forEach((s) => ($(s).textContent = "–"));
      return;
    }
    const score = games.reduce((a, [, s]) => a + s, 0);
    const exp = games.reduce((a, [r]) => a + 1 / (1 + 10 ** (Math.max(-400, Math.min(400, r - mine)) / 400)), 0);
    const change = Math.round(k.value * (score - exp) * 10) / 10;
    const avg = games.reduce((a, [r]) => a + r, 0) / games.length;
    $("#eloChange").textContent = (change > 0 ? "+" : change < 0 ? "−" : "") + Math.abs(change);
    $("#eloNew").textContent = Math.round(mine + change);
    $("#eloScore").textContent = `${score} / ${games.length}`;
    $("#eloExp").textContent = exp.toFixed(2);
    $("#eloPerf").textContent = Math.round(avg + 800 * (score / games.length - 0.5)); // linear method
  }

  $("#eloAdd").addEventListener("click", () => { add(); $("input", rows.lastElementChild).focus(); });
  [me, k, rows].forEach((el) => el.addEventListener("input", calc));
  add(1450, "1"); add(1580, "0.5"); add(1620, "0");
  calc();
})();

/* =========================================================
   Student milestone cards (data: STUDENTS)
   ========================================================= */
(function wall() {
  const el = $("#wall"), colors = ["yellow", "blue", "red", "green", "cream"], glyphs = ["♞", "♜", "♛", "♝", "♚"];
  STUDENTS.forEach((st, i) => {
    const li = document.createElement("li");
    li.className = "tile white scard";
    const pic = document.createElement("div");
    pic.className = "scard__pic " + colors[i % 5];
    if (st.photo) { const im = new Image(); im.src = st.photo; im.alt = st.name; im.loading = "lazy"; pic.appendChild(im); }
    else { const g = document.createElement("span"); g.textContent = glyphs[i % 5] + "\uFE0E"; g.setAttribute("aria-hidden", "true"); pic.appendChild(g); }
    const tag = document.createElement("b"); tag.className = "scard__r"; tag.textContent = st.rating; pic.appendChild(tag);
    if (st.video) { const a = document.createElement("a"); a.className = "scard__play"; a.href = st.video; a.target = "_blank"; a.rel = "noopener"; a.textContent = "▶\uFE0E"; a.setAttribute("aria-label", "Watch " + st.name); pic.appendChild(a); }
    li.appendChild(pic);
    [["h4", st.title], ["p", st.event], ["small", st.name]].forEach(([t, v]) => { const n = document.createElement(t); n.textContent = v; li.appendChild(n); });
    el.appendChild(li);
  });
  const step = (d) => el.scrollBy({ left: d * (el.firstElementChild.offsetWidth + 14), behavior: reducedMotion ? "auto" : "smooth" });
  $("#wallPrev").addEventListener("click", () => step(-1));
  $("#wallNext").addEventListener("click", () => step(1));
})();

/* =========================================================
   Booking popup: opens from every "Book" button
   ========================================================= */
(function popup() {
  const dlg = $("#bk"), form = $("#bkForm"), steps = $$(".bk__step", dlg), LAST = 4, DONE = 5;
  const data = {};
  let at = 0;
  if (!dlg.showModal) return; // old browsers keep the form at the bottom of the page

  const digits = (v) => v.replace(/\D/g, "").replace(/^0+/, "");
  const phoneOk = (v) => { const n = digits(v).length; return n >= 7 && n <= 14; };

  function mark() { $$("[data-k]", dlg).forEach((b) => b.setAttribute("aria-pressed", data[b.dataset.k] === b.dataset.v)); }
  function show(n) {
    at = n;
    steps.forEach((s, i) => (s.hidden = i !== n));
    $$(".bk__bar i", dlg).forEach((b, i) => b.classList.toggle("on", i <= n));
    $("#bkTitle").textContent = steps[n].dataset.title;
    $("#bkError").textContent = "";
    $("#bkBack").hidden = n === 0 || n === DONE;
    $("#bkNext").hidden = n === DONE;
    $("#bkNext").textContent = n === LAST ? "Book my demo" : "Next";
    mark();
    if (dlg.open) $("#bkTitle").focus({ preventScroll: true });
  }
  let opener = null;
  dlg.addEventListener("close", () => opener && opener.focus({ preventScroll: true }));
  function open(preset = {}, from) {
    if (dlg.open) return;
    Object.assign(data, preset);
    store.set("cw_popup", true);
    // Hand focus back ourselves: the browser's own way can scroll the page
    opener = from || null;
    if (document.activeElement) document.activeElement.blur();
    dlg.showModal();
    show(at === DONE ? 0 : at);
  }

  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) return dlg.close(); // click on the backdrop
    const b = e.target.closest("[data-k]");
    if (b) { data[b.dataset.k] = b.dataset.v; mark(); setTimeout(() => dlg.open && b.closest(".bk__step") === steps[at] && show(at + 1), 220); }
  });
  $("#bkClose").addEventListener("click", () => dlg.close());
  $("#bkBack").addEventListener("click", () => show(at - 1));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $("#bkError");
    if (at < LAST) {
      const k = $("[data-k]", steps[at]).dataset.k;
      if (!data[k]) { err.textContent = "Pick one to continue."; return; }
      return show(at + 1);
    }
    if (at !== LAST) return;
    const f = form.elements, name = f.name.value.trim();
    if (!name) { err.textContent = "Please add a name."; return f.name.focus(); }
    if (!phoneOk(f.phone.value)) { err.textContent = "Please check the WhatsApp number."; return f.phone.focus(); }
    const msg = `Hi Chess Wallah! I'd like to book a free demo class.\nName: ${name}\nAge: ${data.age}\nLevel: ${data.level}\n` +
      `Format: ${data.format}\nPreferred slot: ${data.slot}\nWhatsApp: ${f.code.value} ${digits(f.phone.value)}`;
    $("#bkDone").textContent = waReady ? `Thanks, ${name.split(" ")[0]}. ${WA_TEXT}` : NOT_READY;
    $("#bkWa").hidden = !waReady;
    $("#bkWa").href = waBase + "?text=" + encodeURIComponent(msg);
    show(DONE);
    if (!waReady) $("#bkTitle").textContent = "Not open yet";
  });

  // Every link to #book opens the popup, pre-filled from the button that was clicked
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="#book"]');
    if (!a) return;
    e.preventDefault();
    const p = {}, batch = a.dataset.batch || "";
    ["Group Batch", "Small Group", "1-on-1 Private"].some((n) => batch.startsWith(n) && (p.format = n));
    if (a.dataset.level) p.level = a.dataset.level;
    open(p, a);
  });

  // Hero phone box
  $("#leadForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const phone = $("#leadPhone").value, bad = phone.trim() !== "" && !phoneOk(phone);
    $("#leadNote").textContent = bad ? "Please check the number and try again." : "Free demo class. No payment needed.";
    $("#leadNote").classList.toggle("bad", bad);
    if (bad) return $("#leadPhone").focus();
    form.elements.code.value = $("#leadCode").value;
    if (phone.trim()) form.elements.phone.value = phone.trim();
    open({}, $("#leadPhone"));
  });

  // Opens by itself once, but never while someone is typing, solving or playing
  if (CONFIG.popupDelay && !store.get("cw_popup", false)) {
    const inView = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight * 0.8 && r.bottom > innerHeight * 0.2; };
    const due = Date.now() + CONFIG.popupDelay * 1000;
    const t = setInterval(() => {
      if (Date.now() < due) return;
      if (store.get("cw_popup", false)) return clearInterval(t);
      const typing = document.activeElement && document.activeElement.matches("input, select");
      if (document.hidden || typing || !$("#tip").hidden || $("#hdr").hasAttribute("data-open")) return;
      if (["#level", "#puzzle", "#play", "#elo", "#calculator", "#book"].some((s) => inView($(s)))) return;
      clearInterval(t);
      open();
    }, 1000);
  }

  // Sticky bar: after the hero, hidden near the booking form and footer
  const dock = $("#dock"), hero = $(".hero"), end = $("#book");
  // …and out of the way while a playable board is on screen
  const boards = ["#puzzleBoard", "#botBoard"].map((q) => $(q));
  const onBoard = () => boards.some((b) => { const r = b.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
  const sync = () => dock.classList.toggle("on", hero.getBoundingClientRect().bottom < 0 && end.getBoundingClientRect().top > innerHeight * 0.7 && !onBoard());
  window.addEventListener("scroll", sync, { passive: true });
  sync();
})();

/* =========================================================
   Knight figure (why chess): fetched only when it is near the screen
   ========================================================= */
(function knightFigure() {
  const box = $("#knightFig");
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const s = document.createElement("script");
    s.src = "assets/knight-figure.js?v=4";
    document.body.appendChild(s);
  }, { rootMargin: "500px" });
  io.observe(box);
})();
