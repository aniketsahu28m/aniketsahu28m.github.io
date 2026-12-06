// "Play against Aniket": a playable board in a full-screen dialog on the life page.
// The bot plays Aniket's own moves while the game is still in his opening book (built from his
// public chess.com games), then hands over to Stockfish, tuned to his rating.
import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.0.0/dist/esm/chess.js";

const BOT = window.ANIKET_BOT || { book: {} };
const $ = (s) => document.querySelector(s);
const boardEl = $("#pboard"), statusEl = $("#pstatus"), thinkEl = $("#pthink"), movesEl = $("#pmoves");
const noteEl = $("#pnote"), subEl = $("#opp-sub"), dotEl = $("#opp-dot");
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const NAMES = { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" };
const FILES = "abcdefgh";
const bookSize = Object.keys(BOT.book || {}).length;

/* ---------- engine (Stockfish in a background worker) ---------- */
const ENGINE = "https://cdn.jsdelivr.net/npm/stockfish.js@10.0.2/";
let engine = null, engineReady = false, pending = null;
function startEngine() {
  const src = `self.Module = { locateFile: (f) => '${ENGINE}' + f }; importScripts('${ENGINE}stockfish.js');`;
  engine = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
  engine.onmessage = (e) => {
    const line = String(e.data);
    if (line.startsWith("uciok")) {
      // strength: map Aniket's rating onto Stockfish's 0–20 skill scale (about 1100 → 3, 1500 → 7, 2000 → 12)
      const skill = BOT.rating ? Math.max(0, Math.min(20, Math.round((BOT.rating - 800) / 100))) : 6;
      engine.postMessage(`setoption name Skill Level value ${skill}`);
      engine.postMessage("isready");
    } else if (line.startsWith("readyok")) {
      engineReady = true;
      if (!game) newGame("w");
    } else if (line.startsWith("bestmove") && pending) {
      const uci = line.split(" ")[1];
      const cb = pending; pending = null; cb(uci);
    }
  };
  engine.onerror = () => { statusEl.textContent = "The engine didn't load. Try a refresh."; };
  engine.postMessage("uci");
}
const askEngine = (fen) => new Promise((resolve) => {
  pending = resolve;
  engine.postMessage(`position fen ${fen}`);
  engine.postMessage(`go movetime ${BOT.rating && BOT.rating > 1600 ? 900 : 600}`);
});

/* ---------- opening book: Aniket's own moves ---------- */
const bookKey = (fen) => fen.split(" ").slice(0, 4).join(" ");
function bookMove(chess) {
  const entry = BOT.book && BOT.book[bookKey(chess.fen())];
  if (!entry) return null;
  const legal = new Set(chess.moves({ verbose: true }).map((m) => m.from + m.to + (m.promotion || "")));
  const options = Object.entries(entry).filter(([uci]) => legal.has(uci));
  const total = options.reduce((s, [, n]) => s + n, 0);
  if (!total) return null;
  let r = Math.random() * total;
  for (const [uci, n] of options) { r -= n; if (r <= 0) return { uci, n, total }; }
  return { uci: options[0][0], n: options[0][1], total };
}

/* ---------- game state ---------- */
let game = null, you = "w", selected = null, lastMove = null, over = false, busy = false;

function newGame(side) {
  game = new Chess(); you = side; selected = null; lastMove = null; over = false; busy = false;
  thinkEl.textContent = "";
  render();
  if (you === "b") botMove(); else statusEl.textContent = "Your move. You're white.";
}

function squareAt(i) { // i: 0..63 in screen order
  const r = Math.floor(i / 8), f = i % 8;
  return you === "w" ? FILES[f] + (8 - r) : FILES[7 - f] + (r + 1);
}

function render() {
  const legalTargets = selected ? new Map(game.moves({ square: selected, verbose: true }).map((m) => [m.to, m])) : new Map();
  const checkSq = game.inCheck() ? findKing(game.turn()) : null;
  let html = "";
  for (let i = 0; i < 64; i++) {
    const sq = squareAt(i);
    const f = FILES.indexOf(sq[0]), rk = Number(sq[1]);
    const light = (f + rk) % 2 === 1;
    const p = game.get(sq);
    const cls = ["sq", light ? "l" : "d"];
    if (lastMove && (lastMove.from === sq || lastMove.to === sq)) cls.push("last");
    if (selected === sq) cls.push("sel");
    if (checkSq === sq) cls.push("check");
    const tgt = legalTargets.get(sq);
    if (tgt) cls.push(p ? "cap" : "dot");
    const coordF = (you === "w" ? rk === 1 : rk === 8) ? `<span class="cf">${sq[0]}</span>` : "";
    const coordR = (you === "w" ? f === 0 : f === 7) ? `<span class="cr">${rk}</span>` : "";
    const label = p ? `${p.color === "w" ? "White" : "Black"} ${NAMES[p.type]} on ${sq}` : sq;
    html += `<button type="button" class="${cls.join(" ")}" data-sq="${sq}" role="gridcell" aria-label="${label}">${coordF}${coordR}${p ? `<span class="pc ${p.color}">${GLYPH[p.type]}</span>` : ""}</button>`;
  }
  boardEl.innerHTML = html;
  // move list
  const hist = game.history();
  let list = "";
  for (let i = 0; i < hist.length; i += 2) list += `<li><span>${i / 2 + 1}.</span><b>${hist[i]}</b><b>${hist[i + 1] || ""}</b></li>`;
  movesEl.innerHTML = list;
  movesEl.scrollTop = movesEl.scrollHeight;
}

function findKing(color) {
  for (const row of game.board()) for (const c of row) if (c && c.type === "k" && c.color === color) return c.square;
  return null;
}

function finish() {
  if (!game.isGameOver()) return false;
  over = true;
  if (game.isCheckmate()) statusEl.textContent = game.turn() === you ? "Checkmate. Aniket wins this one." : "Checkmate. You beat me. Well played.";
  else if (game.isStalemate()) statusEl.textContent = "Stalemate. A draw.";
  else if (game.isThreefoldRepetition()) statusEl.textContent = "Draw by repetition.";
  else if (game.isInsufficientMaterial()) statusEl.textContent = "Draw. Not enough material left.";
  else statusEl.textContent = "Draw.";
  dotEl.classList.remove("on");
  return true;
}

function play(move) {
  const m = game.move(move);
  lastMove = { from: m.from, to: m.to };
  selected = null;
  render();
  return m;
}

async function botMove() {
  if (over || !engineReady) return;
  busy = true;
  dotEl.classList.add("on");
  statusEl.textContent = "Aniket is thinking…";
  const started = performance.now();
  const fromBook = game.history().length < 24 ? bookMove(game) : null;
  const uci = fromBook ? fromBook.uci : await askEngine(game.fen());
  const wait = Math.max(0, 650 - (performance.now() - started));
  await new Promise((r) => setTimeout(r, wait));
  if (over || !game) { busy = false; return; }
  const m = play({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" });
  thinkEl.textContent = fromBook
    ? `${m.san} is straight from my games: I've played it here ${fromBook.n} ${fromBook.n === 1 ? "time" : "times"}.`
    : `${m.san}${game.history().length < 24 && bookSize ? " · out of my book now, thinking for myself." : ""}`;
  busy = false;
  dotEl.classList.remove("on");
  if (!finish()) statusEl.textContent = game.inCheck() ? "Check. Your move." : "Your move.";
}

/* ---------- input: click or drag ---------- */
let drag = null;
boardEl.addEventListener("pointerdown", (e) => {
  const cell = e.target.closest("[data-sq]");
  if (!cell || !game || over || busy || game.turn() !== you) return;
  const sq = cell.dataset.sq, p = game.get(sq);
  if (selected && sq !== selected && tryMove(selected, sq)) return;
  if (p && p.color === you) {
    selected = sq; render();
    const pc = boardEl.querySelector(`[data-sq="${sq}"] .pc`);
    if (pc && e.pointerType === "mouse") { drag = { sq, pc, x: e.clientX, y: e.clientY }; pc.classList.add("lift"); }
  } else if (selected) { selected = null; render(); }
});
addEventListener("pointermove", (e) => { if (drag) drag.pc.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px) scale(1.12)`; });
addEventListener("pointerup", (e) => {
  if (!drag) return;
  const d = drag; drag = null;
  d.pc.style.transform = ""; d.pc.classList.remove("lift");
  const over = document.elementFromPoint(e.clientX, e.clientY);
  const cell = over && over.closest && over.closest("#pboard [data-sq]");
  if (cell && cell.dataset.sq !== d.sq) tryMove(d.sq, cell.dataset.sq);
});
boardEl.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const cell = e.target.closest("[data-sq]"); if (!cell) return;
  e.preventDefault(); cell.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
});

function tryMove(from, to) {
  const legal = game.moves({ square: from, verbose: true }).find((m) => m.to === to);
  if (!legal) return false;
  play({ from, to, promotion: "q" });
  if (!finish()) setTimeout(botMove, 150);
  return true;
}

document.querySelectorAll("[data-new]").forEach((b) => b.addEventListener("click", () => { if (engineReady) newGame(b.dataset.new); }));
$("#presign").addEventListener("click", () => {
  if (!game || over) return;
  over = true; statusEl.textContent = "You resigned. Rematch?"; dotEl.classList.remove("on");
});

/* ---------- copy that depends on the book ---------- */
if (bookSize) {
  subEl.textContent = `bot · learned from ${BOT.games.toLocaleString("en-IN")} of my games${BOT.rating ? ` · ~${BOT.rating}` : ""}`;
  noteEl.textContent = `It plays my actual opening moves (${bookSize.toLocaleString("en-IN")} positions from my chess.com games), then a chess engine set to my rating takes over.`;
} else {
  subEl.textContent = "bot · club strength";
  noteEl.textContent = "My own opening moves are being added from my chess.com games. Until then a chess engine plays for me, at club strength.";
}

// start the engine only when the board gets close to the screen
const sec = document.getElementById("chess");
const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !engine) { startEngine(); io.disconnect(); } }, { rootMargin: "600px 0px" });
io.observe(sec);
document.addEventListener("arena-open", () => { if (!engine) { startEngine(); io.disconnect(); } });
// show the starting position while the engine loads
game = new Chess(); render(); game = null;
