/* =========================================================
   CHESS WALLAH — small chess engine (rules + practice bot)
   Written for this site: no libraries.
   Squares: 0 = a8 … 63 = h1. Pieces: FEN letters, null = empty.
   ========================================================= */
const Engine = (() => {
  const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  const LINE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const KING = [...DIAG, ...LINE];
  const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

  const colorOf = (p) => (p === null ? null : p === p.toUpperCase() ? "w" : "b");
  const other = (c) => (c === "w" ? "b" : "w");
  const name = (i) => "abcdefgh"[i % 8] + (8 - (i >> 3));
  const index = (s) => (8 - +s[1]) * 8 + "abcdefgh".indexOf(s[0]);

  function fromFen(fen = START) {
    const [rows, turn, castle, ep, half] = fen.split(" ");
    const b = [];
    for (const ch of rows.replace(/\//g, "")) {
      if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) b.push(null);
      else b.push(ch);
    }
    return { b, turn: turn || "w", castle: !castle || castle === "-" ? "" : castle, ep: !ep || ep === "-" ? -1 : index(ep), half: +half || 0 };
  }

  /* Position without move counters: used for repetition checks */
  const key = (s) => s.b.map((p) => p || ".").join("") + s.turn + s.castle + s.ep;

  function attacked(b, sq, by) {
    const r = sq >> 3, f = sq & 7, is = (p, t) => p !== null && colorOf(p) === by && t.includes(p.toLowerCase());
    const at = (y, x) => (y >= 0 && y < 8 && x >= 0 && x < 8 ? b[y * 8 + x] : null);
    const pr = by === "w" ? r + 1 : r - 1; // rank an attacking pawn stands on
    if (is(at(pr, f - 1), "p") || is(at(pr, f + 1), "p")) return true;
    for (const [y, x] of KNIGHT) if (is(at(r + y, f + x), "n")) return true;
    for (const [y, x] of KING) if (is(at(r + y, f + x), "k")) return true;
    for (const [dirs, types] of [[DIAG, "bq"], [LINE, "rq"]]) {
      for (const [y, x] of dirs) {
        for (let a = r + y, c = f + x; a >= 0 && a < 8 && c >= 0 && c < 8; a += y, c += x) {
          const p = b[a * 8 + c];
          if (p !== null) { if (is(p, types)) return true; break; }
        }
      }
    }
    return false;
  }

  const inCheck = (s, c = s.turn) => attacked(s.b, s.b.indexOf(c === "w" ? "K" : "k"), other(c));

  function pseudo(s, capturesOnly) {
    const out = [], { b, turn } = s;
    const add = (from, to, extra) => out.push({ from, to, piece: b[from], cap: b[to], ...extra });
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (p === null || colorOf(p) !== turn) continue;
      const r = i >> 3, f = i & 7, t = p.toLowerCase();
      if (t === "p") {
        const d = turn === "w" ? -1 : 1, last = turn === "w" ? 0 : 7, home = turn === "w" ? 6 : 1;
        const push = (to, extra) => {
          if (to >> 3 === last) for (const q of "qrbn") add(i, to, { ...extra, promo: turn === "w" ? q.toUpperCase() : q });
          else add(i, to, extra);
        };
        const one = i + d * 8;
        if (b[one] === null && (!capturesOnly || one >> 3 === last)) {
          push(one);
          if (r === home && !capturesOnly && b[one + d * 8] === null) add(i, one + d * 8, { dbl: true });
        }
        for (const x of [-1, 1]) {
          if (f + x < 0 || f + x > 7) continue;
          const to = one + x;
          if (b[to] !== null && colorOf(b[to]) !== turn) push(to);
          else if (to === s.ep) add(i, to, { ep: true, cap: turn === "w" ? "p" : "P" });
        }
        continue;
      }
      const slide = t === "b" || t === "r" || t === "q";
      const dirs = t === "n" ? KNIGHT : t === "b" ? DIAG : t === "r" ? LINE : KING;
      for (const [y, x] of dirs) {
        for (let a = r + y, c = f + x; a >= 0 && a < 8 && c >= 0 && c < 8; a += y, c += x) {
          const to = a * 8 + c;
          if (b[to] === null) { if (!capturesOnly) add(i, to); }
          else { if (colorOf(b[to]) !== turn) add(i, to); break; }
          if (!slide) break;
        }
      }
      if (t === "k" && !capturesOnly) {
        const foe = other(turn), K = turn === "w" ? "K" : "k", Q = turn === "w" ? "Q" : "q";
        if (s.castle.includes(K) && b[i + 1] === null && b[i + 2] === null &&
            !attacked(b, i, foe) && !attacked(b, i + 1, foe)) add(i, i + 2, { castle: "K" });
        if (s.castle.includes(Q) && b[i - 1] === null && b[i - 2] === null && b[i - 3] === null &&
            !attacked(b, i, foe) && !attacked(b, i - 1, foe)) add(i, i - 2, { castle: "Q" });
      }
    }
    return out;
  }

  const RIGHTS = { 0: "q", 4: "kq", 7: "k", 56: "Q", 60: "KQ", 63: "K" };

  /* Returns a new state; the old one is left untouched */
  function play(s, m) {
    const b = s.b.slice();
    b[m.from] = null;
    b[m.to] = m.promo || m.piece;
    if (m.ep) b[m.to + (s.turn === "w" ? 8 : -8)] = null;
    if (m.castle === "K") { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = null; }
    if (m.castle === "Q") { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = null; }
    let castle = s.castle;
    for (const sq of [m.from, m.to]) for (const c of RIGHTS[sq] || "") castle = castle.replace(c, "");
    return {
      b, castle, turn: other(s.turn),
      ep: m.dbl ? (m.from + m.to) / 2 : -1,
      half: m.cap || m.piece.toLowerCase() === "p" ? 0 : s.half + 1,
    };
  }

  function moves(s, capturesOnly = false) {
    return pseudo(s, capturesOnly).filter((m) => !inCheck(play(s, m), s.turn));
  }

  /* Standard algebraic notation, e.g. Nbd2, exd5, O-O, Qxf7# */
  function san(s, m) {
    let out;
    if (m.castle) out = m.castle === "K" ? "O-O" : "O-O-O";
    else {
      const t = m.piece.toUpperCase();
      if (t === "P") out = (m.cap ? name(m.from)[0] + "x" : "") + name(m.to) + (m.promo ? "=" + m.promo.toUpperCase() : "");
      else {
        const rivals = moves(s).filter((o) => o.piece === m.piece && o.to === m.to && o.from !== m.from);
        let dis = "";
        if (rivals.length) {
          const me = name(m.from);
          if (!rivals.some((o) => name(o.from)[0] === me[0])) dis = me[0];
          else if (!rivals.some((o) => name(o.from)[1] === me[1])) dis = me[1];
          else dis = me;
        }
        out = t + dis + (m.cap ? "x" : "") + name(m.to);
      }
    }
    const n = play(s, m);
    if (inCheck(n)) out += moves(n).length ? "+" : "#";
    return out;
  }

  function lowMaterial(b) {
    const rest = b.filter((p) => p !== null && p.toLowerCase() !== "k").map((p) => p.toLowerCase());
    return !rest.length || (rest.length === 1 && "nb".includes(rest[0]));
  }

  /* null while the game goes on, else { winner: "w" | "b" | null, reason } */
  function outcome(s, seen = {}) {
    if (!moves(s).length) return inCheck(s) ? { winner: other(s.turn), reason: "checkmate" } : { winner: null, reason: "stalemate" };
    if (lowMaterial(s.b)) return { winner: null, reason: "not enough pieces to mate" };
    if (s.half >= 100) return { winner: null, reason: "the 50-move rule" };
    if (seen[key(s)] >= 3) return { winner: null, reason: "threefold repetition" };
    return null;
  }

  /* ---------- Bot: material + piece activity, alpha-beta search ---------- */
  function evaluate(s) {
    let score = 0, heavy = 0;
    for (const p of s.b) if (p !== null && "qrbn".includes(p.toLowerCase())) heavy += VALUE[p.toLowerCase()];
    const endgame = heavy < 2600;
    for (let i = 0; i < 64; i++) {
      const p = s.b[i];
      if (p === null) continue;
      const white = colorOf(p) === "w", t = p.toLowerCase();
      const up = white ? 7 - (i >> 3) : i >> 3, f = i & 7; // ranks advanced from own side
      const centre = 3.5 - Math.max(Math.abs(f - 3.5), Math.abs((i >> 3) - 3.5)); // 0 edge … 3 centre
      let v = VALUE[t];
      if (t === "p") v += up * (endgame ? 12 : 4) + (f === 3 || f === 4 ? up * 5 : 0);
      else if (t === "n") v += centre * 14 - (up === 0 ? 12 : 0);
      else if (t === "b") v += centre * 8 - (up === 0 ? 12 : 0);
      else if (t === "r") v += up === 6 ? 20 : 0;
      else if (t === "q") v += centre * 3;
      else v += endgame ? centre * 14 : up === 0 && (f >= 6 || f <= 2) ? 30 : -up * 18;
      score += white ? v : -v;
    }
    return s.turn === "w" ? score : -score;
  }

  const order = (list) => list.sort((a, b) => rank(b) - rank(a));
  const rank = (m) => (m.cap ? 10 * VALUE[m.cap.toLowerCase()] - VALUE[m.piece.toLowerCase()] + 1000 : 0) + (m.promo ? VALUE[m.promo.toLowerCase()] : 0);

  function quiet(s, alpha, beta, left) {
    const stand = evaluate(s);
    if (stand >= beta || left === 0) return stand;
    alpha = Math.max(alpha, stand);
    for (const m of order(moves(s, true))) {
      const v = -quiet(play(s, m), -beta, -alpha, left - 1);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }

  function search(s, depth, alpha, beta, ply) {
    if (depth === 0) return quiet(s, alpha, beta, 4);
    const list = order(moves(s));
    if (!list.length) return inCheck(s) ? -100000 + ply : 0;
    for (const m of list) {
      const v = -search(play(s, m), depth - 1, -beta, -alpha, ply + 1);
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }

  /* level 1 = often plays loosely, 2 = looks one reply ahead, 3 = looks deeper */
  function best(s, level = 2) {
    const list = order(moves(s));
    if (!list.length) return null;
    if (level === 1 && Math.random() < 0.35) return list[Math.floor(Math.random() * list.length)];
    const noise = level === 1 ? 90 : level === 2 ? 25 : 8;
    let top = null, topV = -Infinity;
    for (const m of list) {
      const v = -search(play(s, m), level - 1, -Infinity, Infinity, 1) + Math.random() * noise;
      if (v > topV) { topV = v; top = m; }
    }
    return top;
  }

  return { START, fromFen, moves, play, san, inCheck, outcome, key, best, name, index };
})();

if (typeof module !== "undefined") module.exports = Engine;
