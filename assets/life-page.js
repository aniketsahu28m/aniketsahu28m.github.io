// Page 1, the life side: the particle portrait turns into a globe, embers, then a brain,
// while the sections scroll past. Data comes from life.js (window.LIFE).
import { $, $$, reduced, fine, clamp, preloader, cursor, split, reveals, clocks, chapters, copyEmail, wipeTo, arriveWipe } from "./site.js";
import { createOrb } from "./orb.js";

const L = window.LIFE, IMG = window.IMG, C = L.countries;
const small = () => innerWidth <= 760;
const deg = Math.PI / 180;

/* ---------- hero notes: draggable tags with a cursor, like a shared design file ---------- */
const NOTES = [
  { t: "13 countries", i: "world", c: "var(--ember)", d: [17, 30], m: [6, 30] },
  { t: "Plays chess · try my bot", i: "chess-knight", c: "var(--bone)", d: [64, 22], m: [44, 22] },
  { t: "10 km in 1:17", i: "run", c: "var(--gold)", d: [74, 47], m: [56, 40] },
  { t: "200 km through Kudremukh", i: "bike", c: "var(--bone)", d: [68, 70], m: [30, 63] },
  { t: "Avid cook · aspiring critic", i: "chef-hat", c: "var(--gold)", d: [12, 56], m: [4, 52] },
  { t: "Builds AI agents", i: "sparkles", c: "var(--ember)", d: [24, 76], m: [50, 76] },
];
function buildNotes() {
  const ul = $("#notes"), hero = $("#hello");
  ul.innerHTML = NOTES.map((n, k) => {
    const [x, y] = small() ? n.m : n.d;
    return `<li style="--x:${x}%;--y:${y}%;--c:${n.c};--d:${(1.6 + k * 0.12).toFixed(2)}s" data-cursor="Drag"><svg class="ptr" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 1.5 L16 8 L9.6 9.8 L6.8 16.5 Z" fill="currentColor" stroke="#0c0b0a" stroke-width="1.2" stroke-linejoin="round"/></svg><span class="tag"><i class="ti ti-${n.i}" aria-hidden="true"></i>${n.t}</span><span class="sel" aria-hidden="true"></span></li>`;
  }).join("");
  $$("li", ul).forEach((li) => {
    let sx, sy, ox, oy;
    li.addEventListener("pointerdown", (e) => {
      li.setPointerCapture(e.pointerId); li.classList.add("drag");
      const r = hero.getBoundingClientRect(), lr = li.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = lr.left - r.left; oy = lr.top - r.top;
    });
    li.addEventListener("pointermove", (e) => {
      if (!li.classList.contains("drag")) return;
      li.style.left = `${ox + e.clientX - sx}px`; li.style.top = `${oy + e.clientY - sy}px`;
    });
    const end = () => li.classList.remove("drag");
    li.addEventListener("pointerup", end); li.addEventListener("pointercancel", end);
  });
}

/* ---------- atlas ---------- */
const km = (a, b) => {
  const r = 6371, dLa = (b.lat - a.lat) * deg, dLo = (b.lon - a.lon) * deg;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * deg) * Math.cos(b.lat * deg) * Math.sin(dLo / 2) ** 2;
  return Math.round(2 * r * Math.asin(Math.sqrt(h)));
};
const fmt = {};
const timeIn = (tz) => (fmt[tz] ||= new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" })).format(new Date());
const chars = (s) => [...s].map((c, i) => (c === " " ? " " : `<span class="ch" style="--i:${i}">${c}</span>`)).join("");

let curStop = -2;
function showStop(i, orb) {
  if (i === curStop) return;
  curStop = i;
  const intro = $("#atlas-intro"), stop = $("#stop");
  $$("#stop-list button").forEach((b, k) => b.classList.toggle("on", k === i));
  if (i < 0) {
    intro.classList.remove("hide"); stop.classList.remove("show");
    orb && orb.set({ active: -1 });
    $("#atlas-ghost").textContent = "Atlas";
    return;
  }
  const c = C[i];
  intro.classList.add("hide"); stop.classList.add("show");
  $("#stop-n").textContent = String(i + 1).padStart(2, "0");
  $("#stop-cont").textContent = c.continent;
  $("#stop-name").innerHTML = chars(c.name);
  $("#stop-tag").textContent = c.tagline;
  $("#stop-city").textContent = c.city;
  $("#stop-time").textContent = timeIn(c.tz);
  $("#stop-km").textContent = `${km(L.home, c).toLocaleString("en-IN")} km`;
  $("#stop-photos").innerHTML = c.polaroids.slice(0, 3).map(([cap, id], k) => `<figure style="--i:${k};--r:${[-7, 2, 8][k]}deg"><img src="${IMG(id, 400)}" alt="${cap}, ${c.name}" loading="lazy"><figcaption>${cap}</figcaption></figure>`).join("");
  const f = c.facts[0];
  $("#stop-fact").innerHTML = `<b>${f.h}.</b> ${f.t}`;
  $("#atlas-ghost").textContent = c.name;
  $("#hud-ll").textContent = `${Math.abs(c.lat).toFixed(2)}°${c.lat >= 0 ? "N" : "S"} ${Math.abs(c.lon).toFixed(2)}°${c.lon >= 0 ? "E" : "W"}`;
  $("#hud-to").textContent = c.city.toUpperCase();
  if (orb) { orb.set({ active: i }); orb.setArc(L.home, c); }
}
// The atlas is one screen. Scrolling goes straight past it; to see the countries you step inside the globe
// (the button, a country name, or a click on the globe), then fly with the arrows or the keyboard.
const atlasState = { on: false, i: -1, yaw: 0, pitch: 0, settling: 0 };
function explore(i) {
  atlasState.on = true; atlasState.i = (i + C.length) % C.length; atlasState.yaw = 0; atlasState.pitch = 0;
  $("#atlas").classList.add("exploring");
  const sec = $("#atlas"), r = sec.getBoundingClientRect();
  if (Math.abs(r.top) > 4) {
    // while the page glides to the globe, don't treat the scroll as leaving it
    atlasState.settling = performance.now() + 1400;
    scrollTo({ top: scrollY + r.top, behavior: reduced ? "auto" : "smooth" });
  }
}
function stepOut() {
  atlasState.on = false; atlasState.i = -1;
  $("#atlas").classList.remove("exploring");
}
function buildAtlas() {
  $("#stop-list").innerHTML = C.map((c, i) => `<li><button type="button" data-stop="${i}" data-cursor="Fly">${c.name}</button></li>`).join("");
  $("#stop-list").addEventListener("click", (e) => { const b = e.target.closest("[data-stop]"); if (b) explore(Number(b.dataset.stop)); });
  $("[data-explore]").addEventListener("click", () => explore(0));
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => explore(atlasState.i + Number(b.dataset.go))));
  $("[data-exit]").addEventListener("click", stepOut);
  addEventListener("keydown", (e) => {
    if (!atlasState.on) return;
    if (e.key === "ArrowRight") { e.preventDefault(); explore(atlasState.i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); explore(atlasState.i - 1); }
    else if (e.key === "Escape") stepOut();
  });
  // drag the globe to spin it; a click without a drag steps inside, or flies on to the next country
  const hit = $("#globe-hit");
  let down = null;
  hit.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, yaw: atlasState.yaw, pitch: atlasState.pitch, moved: false }; hit.setPointerCapture(e.pointerId); });
  hit.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 5) down.moved = true;
    atlasState.yaw = down.yaw + dx * 0.008; atlasState.pitch = clamp(down.pitch + dy * 0.004, -0.6, 0.6);
  });
  const up = () => { if (down && !down.moved) explore(atlasState.on ? atlasState.i + 1 : 0); down = null; };
  hit.addEventListener("pointerup", up); hit.addEventListener("pointercancel", () => (down = null));
}

/* ---------- kitchen spotlight ---------- */
function buildKitchen() {
  const fig = (d, lit) => `<figure><img src="${IMG(d.img, 900)}" alt="${lit ? d.name : ""}" loading="lazy">${lit ? `<figcaption><b>${d.name}</b><span>${d.kind}</span></figcaption>` : ""}</figure>`;
  $("#plates-dim").innerHTML = L.kitchen.map((d) => fig(d, false)).join("");
  $("#plates-lit").innerHTML = L.kitchen.map((d) => fig(d, true)).join("");
  const M = L.michelin;
  $("#stars").innerHTML = M.stars.map(([n, t]) => `<li><span class="st" aria-label="${n} star${n > 1 ? "s" : ""}">${'<i class="ti ti-star-filled" aria-hidden="true"></i>'.repeat(n)}</span><span>${t}</span></li>`).join("");
  $("#facts").innerHTML = M.facts.map(([y, t]) => `<li><b>${y}</b><span>${t}</span></li>`).join("");
  $("#remy").innerHTML = L.ratatouille.map((t, i) => `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><p>${t}</p></li>`).join("");
  const t = $("#table");
  let tx = 0.5, ty = 0.5, x = 0.5, y = 0.5, user = false, idle;
  const move = (e) => {
    const r = t.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; user = true;
    clearTimeout(idle); idle = setTimeout(() => (user = false), 2500);
  };
  t.addEventListener("pointermove", move);
  t.addEventListener("pointerdown", move);
  let vis = false;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(t);
  t.style.setProperty("--r", small() ? "150px" : "250px");
  (function loop(now) {
    if (vis) {
      if (!user) { const s = now / 1000; tx = 0.5 + Math.cos(s * 0.45) * 0.34; ty = 0.5 + Math.sin(s * 0.7) * 0.3; }
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      t.style.setProperty("--mx", `${(x * 100).toFixed(2)}%`); t.style.setProperty("--my", `${(y * 100).toFixed(2)}%`);
    }
    requestAnimationFrame(loop);
  })(0);
}

/* ---------- endurance: ridgelines with the ride drawn across them ---------- */
function ridges() {
  const cv = $("#ridges"), g = cv.getContext("2d"), sec = $("#endure");
  let W = 0, H = 0, dpr = 1, lastP = -1;
  const ROWS = 34, route = 25;
  const hgt = (x, j) => {
    const a = Math.sin(x * 0.011 + j * 0.7) * 0.5 + Math.sin(x * 0.027 + j * 1.9) * 0.3 + Math.sin(x * 0.061 + j * 0.37) * 0.14;
    const peak = Math.exp(-(((x / W - 0.62 + Math.sin(j * 0.4) * 0.08) / 0.16) ** 2));
    const peak2 = Math.exp(-(((x / W - 0.28 + Math.cos(j * 0.5) * 0.06) / 0.1) ** 2)) * 0.7;
    return Math.max(0, a * 0.35 + 0.5) * 0.4 + peak * 1.1 + peak2;
  };
  function resize() { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; lastP = -1; }
  function draw(p) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const top = H * (small() ? 0.16 : 0.12), span = H * (small() ? 0.36 : 0.44), step = 5;
    let routePts = null;
    for (let j = 0; j < ROWS; j++) {
      const near = j / (ROWS - 1);
      const y0 = top + near * span;
      const amp = 22 + near * (small() ? 60 : 110);
      const pts = [];
      for (let x = -10; x <= W + 10; x += step) pts.push([x, y0 - hgt(x, j) * amp]);
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      pts.forEach(([x, y]) => g.lineTo(x, y));
      g.lineTo(W + 10, H); g.lineTo(-10, H); g.closePath();
      g.fillStyle = "#0c0b0a"; g.fill();
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.forEach(([x, y]) => g.lineTo(x, y));
      g.strokeStyle = `rgba(239,232,220,${0.08 + near * 0.5})`; g.lineWidth = 0.6 + near * 0.9; g.stroke();
      if (j === route) routePts = pts;
      if (j > route && routePts) { // draw the ride after its ridge, but nearer ridges still occlude it
      }
      if (j === route) {
        const n = Math.max(1, Math.floor(pts.length * p));
        g.save(); g.shadowColor = "rgba(255,75,31,.9)"; g.shadowBlur = 14;
        g.beginPath(); g.moveTo(pts[0][0], pts[0][1] - 1);
        for (let k = 1; k < n; k++) g.lineTo(pts[k][0], pts[k][1] - 1);
        g.strokeStyle = "#ff4b1f"; g.lineWidth = 2.6; g.stroke();
        const [hx, hy] = pts[n - 1];
        g.beginPath(); g.arc(hx, hy - 1, 5, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill();
        g.restore();
        g.font = "500 11px 'Geist Mono', monospace"; g.fillStyle = "#ff7d52";
        g.fillText(`${Math.round(p * L.endurance.ride.km)} KM`, Math.min(W - 60, hx + 10), hy - 14);
      }
    }
  }
  new ResizeObserver(resize).observe(cv); resize();
  return () => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = clamp(-r.top / (r.height - innerHeight));
    if (Math.abs(p - lastP) < 0.002) return;
    lastP = p; draw(Math.max(0.01, p));
    $("#ride-km").textContent = `${Math.round(p * L.endurance.ride.km)} of ${L.endurance.ride.km} km · Kudremukh`;
    $("#big10").style.transform = `translateX(${(-p * 6).toFixed(2)}vw)`;
  };
}

/* ---------- courts: lanes of giant words ---------- */
function buildCourts() {
  const words = L.sports.map((s) => s.name);
  const row = (offset) => { const w = [...words.slice(offset), ...words.slice(0, offset)]; return Array(3).fill(w.join("<i>·</i>")).join("<i>·</i>"); };
  $("#lanes").innerHTML = [["o", 0], ["e", 2], ["o", 4]].map(([cls, o]) => `<div class="lane ${cls}">${row(o)}</div>`).join("");
  $("#sport-cards").innerHTML = L.sports.map((s, k) => `<li data-reveal style="--d:${k * 0.06}s"><i class="ti ti-${s.icon}" aria-hidden="true"></i><b>${s.name}</b>${s.line ? `<p>${s.line}</p>` : ""}</li>`).join("");
  const sec = $("#courts"), lanes = $$(".lane");
  return () => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = (innerHeight - r.top) / (innerHeight + r.height);
    lanes.forEach((l, i) => { l.style.transform = `translateX(${((i % 2 ? 1 : -1) * p * 40 - (i % 2 ? 60 : 10)).toFixed(2)}vw)`; });
  };
}

/* ---------- writing ---------- */
function buildWriting() {
  const bg = C.find((c) => c.name === "Switzerland") || C[0];
  $("#paint-bg").style.backgroundImage = `url(${IMG(bg.hero, 1800)})`;
  $("#writing-list").innerHTML = L.writing.map((w, k) => `<li data-reveal style="--d:${k * 0.07}s"><div><span class="k"><b>0${k + 1}</b> ${w.kind}</span><h3>${w.title}</h3><p>${w.line}</p></div>${w.href ? `<a href="${w.href}" target="_blank" rel="noopener">Read it <i class="ti ti-arrow-up-right" aria-hidden="true"></i></a>` : `<span class="soon">Coming soon</span>`}</li>`).join("");
  const sec = $("#writing"), paint = $("#paint-bg"), turb = $("#paint-turb");
  let t = 0;
  return () => {
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = clamp((innerHeight - r.top) / (innerHeight + r.height));
    paint.style.setProperty("--wp", p.toFixed(3));
    if (!reduced) { t += 1; if (t % 3 === 0) turb.setAttribute("baseFrequency", `${(0.012 + Math.sin(p * 6) * 0.002).toFixed(4)} ${(0.03 + Math.cos(p * 5) * 0.004).toFixed(4)}`); }
  };
}

/* ---------- links ---------- */
function buildLinks() {
  $("#life-links").innerHTML = `<button type="button" data-copy data-cursor="Mail"><i class="ti ti-mail" aria-hidden="true"></i>${L.email}</button>` + L.links.map((l) => `<a href="${l.href}" target="_blank" rel="noopener" data-cursor="Open">${l.label}</a>`).join("");
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-copy]")) copyEmail(L.email);
    const w = e.target.closest("[data-wipe]");
    if (w && !e.metaKey && !e.ctrlKey) { e.preventDefault(); wipeTo(w.getAttribute("href"), w.dataset.wipe); }
  });
  const bot = window.ANIKET_BOT || {};
  if (bot.username && Object.keys(bot.book || {}).length) $("#bot-line").textContent = `Plays my own openings from ${bot.games} chess.com games, then an engine at my rating.`;
}

/* ---------- chess dialog ---------- */
function arena() {
  const d = $("#arena");
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-arena]")) { d.showModal(); document.dispatchEvent(new Event("arena-open")); }
    if (e.target.closest("[data-arena-close]")) d.close();
  });
}

/* ---------- portal ---------- */
function portal() {
  const sec = $("#portal"), pin = $(".portal-pin", sec), hint = $("#portal-hint");
  let gone = false, scrolled = false;
  addEventListener("scroll", () => (scrolled = true), { passive: true, once: true });
  return () => {
    const r = sec.getBoundingClientRect();
    if (r.top > innerHeight) return 0;
    const p = clamp(-r.top / (r.height - innerHeight));
    pin.style.setProperty("--pp", clamp(p * 1.6).toFixed(3));
    pin.style.setProperty("--pm", clamp((p - 0.45) / 0.5).toFixed(3));
    if (p > 0.97 && !gone && scrolled) { gone = true; hint.textContent = "Opening the work side"; wipeTo("work/index.html", "The work"); }
    return p;
  };
}

/* ---------- orb choreography ---------- */
function choreograph(orb, parts) {
  const hero = $("#hello"), atlas = $("#atlas"), chess = $("#chess"), kitchen = $("#kitchen"), portalSec = $("#portal");
  const home = L.home, me = $("#me");
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // the photo leans a little against the name as the mouse moves
  const ptr = { x: 0, y: 0, px: 0, py: 0 };
  if (fine) addEventListener("pointermove", (e) => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  function tick() {
    const vh = innerHeight, sm = small();
    const hr = hero.getBoundingClientRect(), ar = atlas.getBoundingClientRect(), cr = chess.getBoundingClientRect(), kr = kitchen.getBoundingClientRect(), pr = portalSec.getBoundingClientRect();
    const heroP = clamp(-hr.top / hr.height);
    hero.style.setProperty("--hp", heroP.toFixed(3));
    if (!reduced && hr.bottom > 0) {
      ptr.px += (ptr.x - ptr.px) * 0.08; ptr.py += (ptr.y - ptr.py) * 0.08;
      hero.style.setProperty("--px", ptr.px.toFixed(3)); hero.style.setProperty("--py", ptr.py.toFixed(3));
    }
    const pp = parts.portal();
    const gx = sm ? 0 : 1.5, gy = sm ? 0.85 : 0;
    const v = { opacity: 1, spin: 0, x: 0, y: 0, scale: 1 };
    if (pr.top < vh * 0.9) {
      // portal: embers gather into a brain
      Object.assign(v, { morph: 2 + clamp((pp + (vh - pr.top) / vh * 0.25) * 1.5), spin: 0, rotY: 1.25 + Math.sin(performance.now() / 2600) * 0.45, faceMouse: 0.5, repel: 1, rotX: 0.18, scale: sm ? 0.8 : 1, y: sm ? 0.2 : -0.05 });
    } else if (kr.top < vh) {
      Object.assign(v, { morph: 2, opacity: 0.6, faceMouse: 0.3, repel: 0 });
    } else if (cr.top < vh * 0.15) {
      if (atlasState.on) stepOut();
      showStop(-1, orb);
      Object.assign(v, { morph: 1, opacity: clamp(cr.top / (vh * 0.15)), x: gx, y: gy, scale: sm ? 0.75 : 0.9, faceMouse: 0.25 });
    } else {
      // hero to atlas: the photo fades while its dots appear on top of it, then they fly off into the globe
      if (atlasState.on && performance.now() > atlasState.settling && (ar.top > vh * 0.6 || ar.bottom < vh * 0.4)) stepOut();
      const idx = atlasState.on ? atlasState.i : -1;
      showStop(idx, orb);
      atlas.style.setProperty("--ap", idx >= 0 ? (idx / (C.length - 1)).toFixed(3) : "0");
      const c = idx >= 0 ? C[idx] : home;
      const spin = idx >= 0 ? 0 : Math.sin(performance.now() * 0.00022) * 0.9; // sways around India, so land always faces you
      const yaw = wrapA((idx >= 0 ? -c.lon * deg : -home.lon * deg) + spin + atlasState.yaw);
      const pitch = (idx >= 0 ? c.lat * deg * 0.85 : home.lat * deg * 0.6) + atlasState.pitch;
      const m = clamp((heroP - 0.05) * 1.45), t = m * m * (3 - 2 * m);
      const fit = orb.fit(me.getBoundingClientRect());
      const gs = sm ? 0.75 : idx >= 0 ? 1.02 : 0.9;
      Object.assign(v, {
        morph: m, opacity: clamp(heroP / 0.07), faceMouse: t * 0.25, repel: t,
        rotY: yaw * t, rotX: pitch * t,
        x: fit.x + (gx - fit.x) * t, y: fit.y + (gy - fit.y) * t, scale: fit.scale + (gs - fit.scale) * t,
      });
    }
    orb.set(v);
  }
  return tick;
}

/* ---------- boot ---------- */
buildNotes(); buildAtlas(); buildKitchen(); buildLinks(); arena();
const drawRidges = ridges(), moveLanes = buildCourts(), paintWriting = buildWriting(), portalP = portal();
split(); clocks(L.home.tz); cursor(); chapters();
const came = arriveWipe();

const orbReady = createOrb({ canvas: $("#orb"), countries: C, photo: L.photo }).catch((err) => { console.warn("Particles unavailable:", err); return null; });
const loaded = came ? Promise.resolve() : preloader(orbReady);
if (came) $("#pre")?.remove(), document.body.classList.remove("loading");
loaded.then(() => { $$("#hello [data-reveal], #hello .split").forEach((el) => el.classList.add("in")); reveals(); $("#hero-me").classList.add("in"); });

orbReady.then((orb) => {
  const tick = orb ? choreograph(orb, { portal: portalP }) : () => { portalP(); };
  const loop = () => { tick(); drawRidges(); moveLanes(); paintWriting(); requestAnimationFrame(loop); };
  loop();
  setInterval(() => { if (curStop >= 0) $("#stop-time").textContent = timeIn(C[curStop].tz); }, 15000);
});
