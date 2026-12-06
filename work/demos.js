// Live demos for the work page. Each one is an animated walkthrough of what the project does,
// drawn in HTML. They only run while on screen.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };

/* run `scene` in a loop, pausing while the element is off screen */
function looped(el, scene) {
  let vis = false, wake = null;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && wake) { wake(); wake = null; } }, { rootMargin: "100px" }).observe(el);
  const gate = () => (vis ? Promise.resolve() : new Promise((r) => (wake = r)));
  const wait = async (ms) => { await gate(); await sleep(ms); await gate(); };
  (async () => { for (;;) { await gate(); try { await scene(wait); } catch (e) { console.warn(e); await sleep(1000); } } })();
}
const bar = (title, live = "live") => `<div class="win-bar"><i></i><i></i><i></i><span>${title}</span><span class="live">${live}</span></div>`;
const person = (cls = "") => `<div class="person ${cls}"></div>`;

/* ---------- Clipper ---------- */
const CLIPS = [
  { lines: ["so we're at kilometre thirty and my legs are gone", "and he just turns round and says", "“mate, we're not even halfway”", "I genuinely laughed out loud", "that's when I knew we'd finish", "anyway, the next morning"], pick: 2, at: 751.4, len: 33, hook: "Not even halfway", cap: "we're not even halfway and my legs are gone" },
  { lines: ["nobody tells you this about training", "the first week is the easy part", "it's week six that breaks people", "because the novelty's gone", "and it's just you and the alarm", "five a.m., every single day"], pick: 2, at: 1840.2, len: 41, hook: "Week six breaks people", cap: "it's week six that breaks people not week one" },
  { lines: ["so I put everything on one shot", "my mate is filming the whole thing", "the ball's in the air", "and it just stops on the line", "the whole room went silent", "worst five seconds of my life"], pick: 3, at: 2602.8, len: 28, hook: "It stopped on the line", cap: "and it just stops right on the line" },
];
export function clipper(el, onStep = () => {}) {
  const DUR = 3492;
  el.innerHTML = `${bar("auto_clip.py · episode_04.mp4", "rendering")}
  <div class="cl">
    <div class="cl-src">
      <div class="cl-lab"><span>Source · 16:9 · 58:12</span><b class="ph">01 Download</b></div>
      <div class="scene"><i class="lamp"></i><i class="shelf"></i>${person("p1")}${person("p2")}<i class="mic m1"></i><i class="mic m2"></i><div class="cam">${person()}</div></div>
      <div class="tl"><div class="wave">${Array.from({ length: 96 }, (_, i) => `<i style="height:${20 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 80}%"></i>`).join("")}</div><div class="head"></div></div>
    </div>
    <div class="cl-ai">
      <div class="cl-lab"><span>Transcript → AI model</span><b class="st">waiting</b></div>
      <div class="tx"></div>
      <pre class="json"></pre>
    </div>
    <div class="cl-out">
      <div class="cl-lab"><span>Output · 9:16</span></div>
      <div class="phone off"><div class="ph-cam">${person()}</div><div class="ph-main">${person("p1")}</div><div class="hook"></div><div class="cap"></div></div>
      <div class="count"><span class="n">06</span><small>of 38 clips</small></div>
    </div>
  </div>`;
  const $ = (s) => el.querySelector(s);
  const ph = $(".ph"), st = $(".st"), tx = $(".tx"), js = $(".json"), tl = $(".tl"), head = $(".head"), phone = $(".phone"), hook = $(".hook"), cap = $(".cap"), n = $(".n");
  const step = (i, label) => { ph.textContent = `0${i + 1} ${label}`; onStep(i); };
  let k = 0;
  looped(el, async (wait) => {
    const c = CLIPS[k % CLIPS.length];
    tx.innerHTML = ""; js.textContent = ""; hook.textContent = ""; cap.innerHTML = ""; phone.classList.add("off");
    tl.querySelectorAll(".hl").forEach((x) => x.remove());
    // 1 download
    step(0, "Download"); st.textContent = "yt-dlp";
    for (let p = 0; p <= 100; p += 4) { head.style.left = `${p}%`; await wait(28); }
    // 2 pick
    step(1, "Pick"); st.textContent = "reading";
    for (let i = 0; i < c.lines.length; i++) {
      const t = c.at - (c.pick - i) * 6.2;
      tx.append(h(`<p><em>${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}</em>${c.lines[i]}</p>`));
      await wait(330);
    }
    await wait(300);
    tx.children[c.pick].classList.add("pick"); st.textContent = "picked";
    const json = `{ "start": <b>${c.at}</b>, "end": <b>${(c.at + c.len).toFixed(1)}</b>,\n  "title": "<b>${c.hook.toUpperCase()}</b>",\n  "caption": "${c.hook} #shorts" }`;
    for (let i = 0; i <= json.length; i += 3) { js.innerHTML = json.slice(0, i).replace(/<b?$|<\/?b?$/, ""); await wait(14); }
    js.innerHTML = json;
    const hl = h(`<div class="hl" style="left:${(c.at / DUR) * 100}%;width:${Math.max(2.5, (c.len / DUR) * 100 * 3)}%"></div>`);
    tl.append(hl); head.style.left = `${(c.at / DUR) * 100}%`;
    await wait(700);
    // 3 trim to the next pause
    step(2, "Trim"); st.textContent = "+0.6s to pause";
    hl.style.transition = "width .6s"; hl.style.width = `${parseFloat(hl.style.width) + 0.8}%`;
    await wait(800);
    // 4 reframe
    step(3, "Reframe"); phone.classList.remove("off"); phone.style.transition = "opacity .5s, filter .5s";
    await wait(700);
    // 5 caption
    step(4, "Caption"); hook.textContent = c.hook;
    const words = c.cap.split(" ");
    for (let i = 0; i < words.length; i += 3) {
      const chunk = words.slice(i, i + 3);
      for (let j = 0; j < chunk.length; j++) { cap.innerHTML = chunk.map((w, q) => (q === j ? `<b>${w}</b>` : w)).join(" "); await wait(190); }
    }
    k++; n.textContent = String(Math.min(38, 6 + k)).padStart(2, "0");
    await wait(900);
  });
}

/* ---------- PrepBot ---------- */
export function prepbot(el) {
  el.innerHTML = `${bar("prepbot · interview_coach", "session")}<div class="win-body"><div class="chat"></div></div>`;
  const chat = el.querySelector(".chat");
  const AG = { jd_analyst: "#ff4b1f", interviewer: "#d4b06a", customer: "#ff9ec7", evaluator: "#7fb8ff", coach: "#efe8dc" };
  const say = (who, text) => chat.append(h(`<div class="msg" style="--c:${AG[who]}"><span class="who">${who}</span><div>${text}</div></div>`));
  const me = (text) => chat.append(h(`<div class="msg me">${text}</div>`));
  const sys = (text) => chat.append(h(`<div class="msg sys-m">${text}</div>`));
  const trim = () => { while (chat.children.length > 7) chat.firstChild.remove(); };
  async function typing(wait, who) {
    const t = h(`<div class="msg" style="--c:${AG[who] || "#efe8dc"}"><span class="who">${who}</span><div><span class="typing"><i></i><i></i><i></i></span></div></div>`);
    chat.append(t); trim(); await wait(900); t.remove();
  }
  looped(el, async (wait) => {
    chat.innerHTML = "";
    sys("Session started · job description and résumé loaded"); await wait(700);
    await typing(wait, "jd_analyst"); say("jd_analyst", "From the JD: REST APIs, SQL, debugging. Plan: five questions and one role-play."); trim(); await wait(1500);
    await typing(wait, "interviewer"); say("interviewer", "How would you rate-limit a public API?"); trim(); await wait(1300);
    me("A token bucket per API key, kept in Redis so every server shares the count."); trim(); await wait(1300);
    await typing(wait, "interviewer"); say("interviewer", "Follow-up: what happens when Redis goes down?"); trim(); await wait(1500);
    sys("Role-play round"); trim(); await wait(600);
    await typing(wait, "customer"); say("customer", "Hi, my dashboard still shows yesterday's sales. Is it broken?"); trim(); await wait(1400);
    me("Your numbers refresh overnight and last night's job failed. I'm rerunning it now."); trim(); await wait(1300);
    await typing(wait, "evaluator");
    say("evaluator", `Scored that answer:<div class="bars">${[["Technical", 8], ["Clarity", 7], ["Structure", 8], ["Plain English", 9]].map(([k, v]) => `<div>${k}<i style="--w:${v * 10}%"></i>${v}</div>`).join("")}</div>`); trim(); await wait(2200);
    await typing(wait, "coach"); say("coach", "Strongest: plain English. Work on: failure modes. Your 7-day plan is ready."); trim(); await wait(2600);
  });
}

/* ---------- Sentinel ---------- */
export function sentinel(el) {
  el.innerHTML = `${bar("sentinel · scanner", "scanning")}<div class="win-body"><div class="term"></div></div>`;
  const term = el.querySelector(".term");
  const line = (html, cls = "") => { term.append(h(`<p class="${cls}">${html}</p>`)); while (term.children.length > 16) term.firstChild.remove(); };
  looped(el, async (wait) => {
    term.innerHTML = "";
    const cmd = "sentinel scan 10.0.4.12 --notify";
    const p = h(`<p><span class="pr">$</span> </p>`); term.append(p);
    for (const ch of cmd) { p.append(ch); await wait(32); }
    await wait(400);
    line("✓ target validated", "ok"); await wait(450);
    line("… scanning (retries on failure)", "dim"); await wait(900);
    line("PORT     STATE   SERVICE"); await wait(120);
    for (const [port, svc, bad] of [["22", "ssh", 0], ["80", "http", 0], ["443", "https", 0], ["3389", "rdp", 1]]) { line(`${port.padEnd(8)} open    ${svc}${bad ? "   new since last scan" : ""}`, bad ? "warn" : ""); await wait(260); }
    await wait(300);
    line("⚠ anomaly vs last scan: 3389 newly open", "warn"); await wait(700);
    line("llm (ollama) › analysing findings…", "ai"); await wait(800);
    const ai = h(`<p class="ai"></p>`); term.append(ai);
    const msg = "RDP is now reachable on this host. If nobody opened it on purpose, close it or put it behind the VPN; exposed RDP is a common way in.";
    for (let i = 0; i <= msg.length; i += 2) { ai.textContent = msg.slice(0, i); await wait(16); }
    await wait(500);
    line(`<span class="lock">⚿ alert encrypted with PGP · emailed to admin</span>`); await wait(3200);
  });
}

/* ---------- Market-making engine ---------- */
export function market(el) {
  el.innerHTML = `${bar("mmsim · avellaneda_stoikov", "simulated")}<div class="win-body"><div class="mk">
    <div class="book"><div class="hd"><span>ASK</span><span>SIZE</span></div><div class="asks"></div><div class="mid"></div><div class="bids"></div></div>
    <div class="mk-right"><canvas class="spark"></canvas><div class="pnl">
      <div>Spread capture<i style="--c:#4fd46a;--w:0"></i><b class="p1"></b></div>
      <div>Adverse selection<i style="--c:#ff4b1f;--w:0;--x:-100%"></i><b class="p2"></b></div>
      <div>Inventory<i style="--c:#d4b06a;--w:0"></i><b class="p3"></b></div>
    </div></div></div></div>`;
  const asks = el.querySelector(".asks"), bids = el.querySelector(".bids"), midEl = el.querySelector(".mid"), cv = el.querySelector(".spark");
  const bars = [...el.querySelectorAll(".pnl i")], vals = [el.querySelector(".p1"), el.querySelector(".p2"), el.querySelector(".p3")];
  let mid = 100, hist = [], sc = 0, ad = 0, inv = 0, vis = false;
  for (let i = 0; i < 80; i++) { mid = Math.max(95, Math.min(105, mid + (Math.random() - 0.5) * 0.12)); hist.push(mid); }
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(el);
  const rows = (side) => Array.from({ length: 6 }, (_, i) => {
    const px = side === "ask" ? mid + 0.05 * (6 - i) : mid - 0.05 * (i + 1);
    const sz = Math.round(20 + Math.random() * 180);
    const mine = (side === "ask" && i === 5) || (side === "bid" && i === 0);
    return `<div class="row ${side}${mine ? " me" : ""}"><i style="--w:${Math.min(100, sz / 2)}%"></i><span>${px.toFixed(2)}</span><span>${sz}</span></div>`;
  }).join("");
  function draw() {
    const g = cv.getContext("2d"), w = (cv.width = Math.max(200, cv.clientWidth) * 2), hh = (cv.height = Math.max(120, cv.clientHeight) * 2);
    const lo = Math.min(...hist), hi = Math.max(...hist), span = Math.max(0.2, hi - lo);
    g.clearRect(0, 0, w, hh);
    g.strokeStyle = "rgba(239,232,220,.08)"; g.lineWidth = 1;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, (hh * i) / 4); g.lineTo(w, (hh * i) / 4); g.stroke(); }
    g.beginPath();
    hist.forEach((v, i) => { const x = (i / (hist.length - 1)) * w, y = hh - ((v - lo) / span) * (hh * 0.8) - hh * 0.1; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.strokeStyle = "#ff4b1f"; g.lineWidth = 3; g.stroke();
    g.font = "22px 'Geist Mono', monospace"; g.fillStyle = "#9a9388"; g.fillText("MID PRICE", 12, 30);
  }
  setInterval(() => {
    if (!vis) return;
    mid = Math.max(95, Math.min(105, mid + (Math.random() - 0.5) * 0.12));
    hist.push(mid); hist.shift();
    asks.innerHTML = rows("ask"); bids.innerHTML = rows("bid");
    midEl.textContent = mid.toFixed(2);
    sc += 0.6 + Math.random() * 0.5; ad -= 0.2 + Math.random() * 0.35; inv += (Math.random() - 0.5) * 0.8;
    const m = Math.max(sc, -ad, Math.abs(inv), 1);
    bars[0].style.setProperty("--w", ((sc / m) * 48).toFixed(1));
    bars[1].style.setProperty("--w", ((-ad / m) * 48).toFixed(1));
    bars[2].style.setProperty("--w", ((Math.abs(inv) / m) * 48).toFixed(1)); bars[2].style.setProperty("--x", inv < 0 ? "-100%" : "0");
    vals[0].textContent = `+${sc.toFixed(1)}`; vals[1].textContent = ad.toFixed(1); vals[2].textContent = `${inv >= 0 ? "+" : ""}${inv.toFixed(1)}`;
    draw();
    if (sc > 400) { sc = 0; ad = 0; inv = 0; }
  }, 380);
}

/* ---------- Samsung PRISM ---------- */
export function prism(el) {
  el.innerHTML = `${bar("prism · risk_scoring", "simulated")}<div class="win-body"><div class="pr-wrap"><div class="sess"></div>
    <div class="auprc"><span class="k">AUPRC on 100,000 simulated sessions</span>
      <div>Our model<i style="--w:94%;--c:#ff4b1f"></i><b>0.94</b></div>
      <div>XGBoost<i style="--w:81%;--c:#615b53"></i><b>0.81</b></div>
    </div></div></div>`;
  const sess = el.querySelector(".sess");
  let id = 48210, vis = false;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(el);
  setInterval(() => {
    if (!vis) return;
    const risky = Math.random() < 0.08;
    const r = risky ? 0.82 + Math.random() * 0.17 : Math.random() * 0.3;
    sess.append(h(`<div class="${risky ? "hot" : ""}"><span>session ${id++}</span><i style="--w:${(r * 100).toFixed(0)}%;--c:${risky ? "#ff4b1f" : "#6ee07a"}"></i><span>${r.toFixed(2)}</span><span class="tag">${risky ? "⚿ AES-CTR" : "standard"}</span></div>`));
    while (sess.children.length > 8) sess.firstChild.remove();
  }, 520);
}
