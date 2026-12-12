// Page 2, the work side. Content comes from data.js (window.WORK).
import { $, $$, reduced, fine, clamp, preloader, cursor, split, reveals, clocks, chapters, copyEmail, wipeTo, arriveWipe, smooth } from "../assets/site.js";
import { createOrb } from "../assets/orb.js";
import * as demos from "./demos.js";

const W = window.WORK;
const small = () => innerWidth <= 760;
const gh = (repo) => `https://github.com/${W.github}/${repo}`;

/* ---------- intro ---------- */
function intro() {
  $("#status").textContent = W.status;
  $("#status-2").textContent = W.status;
  $("#stats").innerHTML = W.stats.map((s) => `<li data-target><b data-count="${s.n}" data-dec="${s.dec || 0}" data-plus="${s.plus ? 1 : 0}">0</b><span>${s.label}</span></li>`).join("");
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, to = Number(el.dataset.count), dec = Number(el.dataset.dec), plus = el.dataset.plus === "1";
    const t0 = performance.now(), dur = reduced ? 1 : 1600;
    (function f(now) { const k = Math.min(1, (now - t0) / dur), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = v.toFixed(dec) + (plus && k === 1 ? "+" : ""); if (k < 1) requestAnimationFrame(f); })(t0);
  }));
  $$("[data-count]").forEach((el) => io.observe(el));
}

/* brain regions: hover a skill area and that part of the brain lights up */
function regions(orb) {
  const ul = $("#regions");
  ul.innerHTML = W.skills.map(([k, v], i) => `<li><button type="button" data-region="${i}" data-target><i></i>${k}</button></li>`).join("") + `<li><span class="tip" id="region-tip">Hover an area of the brain</span></li>`;
  const tip = $("#region-tip");
  let auto = 0, user = false, t;
  const set = (i) => {
    $$("[data-region]", ul).forEach((b) => b.classList.toggle("on", Number(b.dataset.region) === i));
    tip.textContent = i >= 0 ? W.skills[i][1].join(" · ") : "Hover an area of the brain";
    orb && orb.set({ region: i });
  };
  ul.addEventListener("pointerover", (e) => { const b = e.target.closest("[data-region]"); if (!b) return; user = true; clearTimeout(t); set(Number(b.dataset.region)); });
  ul.addEventListener("pointerleave", () => { t = setTimeout(() => (user = false), 1800); });
  ul.addEventListener("click", (e) => { const b = e.target.closest("[data-region]"); if (b) { user = true; set(Number(b.dataset.region)); } });
  setInterval(() => { if (!user && $("#top").getBoundingClientRect().bottom > 0) { set(auto % W.skills.length); auto++; } }, 2400);
  set(0);
}

/* agent cursors wander over the intro and select things, like a shared design file */
function agents() {
  if (reduced) return;
  const host = $("#agents"), sec = $("#top");
  const list = W.agents.slice(0, small() ? 3 : W.agents.length);
  const targets = () => $$("#top [data-target], #top .intro-h, #top .intro-sub, #top .avail").filter((t) => t.offsetParent);
  list.forEach((a, n) => {
    const el = document.createElement("div");
    el.className = "agent"; el.style.setProperty("--c", a.color);
    el.innerHTML = `<svg viewBox="0 0 18 18"><path d="M2 1.5 L16 8 L9.6 9.8 L6.8 16.5 Z" fill="${a.color}" stroke="#0c0b0a" stroke-width="1.2" stroke-linejoin="round"/></svg><span class="nm">${a.name}</span><span class="say"></span>`;
    const box = document.createElement("div"); box.className = "selbox"; box.style.setProperty("--c", a.color);
    host.append(box, el);
    const say = el.querySelector(".say");
    let x = sec.clientWidth * (0.3 + 0.5 * Math.random()), y = sec.clientHeight * (0.2 + 0.6 * Math.random());
    el.style.transform = `translate(${x}px, ${y}px)`;
    async function go() {
      await new Promise((r) => setTimeout(r, 900 + n * 700));
      for (;;) {
        if (document.hidden || sec.getBoundingClientRect().bottom < 0) { await new Promise((r) => setTimeout(r, 800)); continue; }
        const ts = targets(); if (!ts.length) { await new Promise((r) => setTimeout(r, 800)); continue; }
        const t = ts[Math.floor(Math.random() * ts.length)];
        const sr = sec.getBoundingClientRect(), tr = t.getBoundingClientRect();
        const tx = tr.right - sr.left - Math.min(40, tr.width * 0.2) + (Math.random() - 0.5) * 20, ty = tr.bottom - sr.top - Math.min(16, tr.height * 0.3);
        const sx = x, sy = y, t0 = performance.now(), dur = 1100 + Math.random() * 900;
        await new Promise((res) => (function f(now) {
          const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          x = sx + (tx - sx) * e + Math.sin(k * Math.PI) * 30; y = sy + (ty - sy) * e - Math.sin(k * Math.PI) * 24;
          el.style.transform = `translate(${x}px, ${y}px)`;
          k < 1 ? requestAnimationFrame(f) : res();
        })(t0));
        Object.assign(box.style, { left: `${tr.left - sr.left - 6}px`, top: `${tr.top - sr.top - 6}px`, width: `${tr.width + 12}px`, height: `${tr.height + 12}px` });
        box.classList.add("on");
        say.textContent = a.says[Math.floor(Math.random() * a.says.length)]; el.classList.add("talking");
        await new Promise((r) => setTimeout(r, 1500 + Math.random() * 900));
        box.classList.remove("on"); el.classList.remove("talking");
        await new Promise((r) => setTimeout(r, 300 + Math.random() * 1200));
      }
    }
    go();
  });
}

/* ---------- flagship ---------- */
function flagship() {
  const f = W.flagship;
  $("#flag-name").textContent = f.name;
  $("#flag-when").textContent = f.when;
  $("#flag-title").textContent = f.title;
  $("#flag-text").textContent = f.text;
  $("#flag-nums").innerHTML = f.numbers.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join("");
  $("#flag-steps").innerHTML = f.steps.map(([b, p], i) => `<li><span class="n">0${i + 1}</span><b>${b}</b><p>${p}</p></li>`).join("");
  $("#flag-stack").innerHTML = f.stack.map((s) => `<span>${s}</span>`).join("") + `<span style="border-style:dashed">Animated walkthrough. The real clips use someone else's footage, so they aren't shown.</span>`;
  const steps = $$("#flag-steps li");
  demos.clipper($("#demo-clipper"), (i) => steps.forEach((li, k) => li.classList.toggle("on", k === i)));
}

/* ---------- systems: stacked cards with live demos ---------- */
function systems() {
  const host = $("#sys-stack");
  host.innerHTML = W.systems.map((s, i) => `
    <article class="sys" data-n="0${i + 1}">
      <div class="sys-info">
        <p class="k"><b>0${i + 1}</b> / 0${W.systems.length} · ${s.when}</p>
        <span class="sys-name">${s.name}</span>
        <h3>${s.title}</h3>
        <p class="txt">${s.text}</p>
        <ul class="sys-nums">${s.numbers.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join("")}</ul>
        <div class="sys-foot">${s.stack.map((t) => `<span>${t}</span>`).join("")}${s.repo ? `<a href="${gh(s.repo)}" target="_blank" rel="noopener" data-cursor="Code"><i class="ti ti-brand-github" aria-hidden="true"></i>Code</a>` : ""}</div>
      </div>
      <div class="win" data-demo="${s.demo}"></div>
    </article>`).join("");
  $$("[data-demo]", host).forEach((el) => demos[el.dataset.demo] && demos[el.dataset.demo](el));
  const cards = $$(".sys", host);
  return () => {
    if (innerWidth <= 1100) return;
    cards.forEach((c, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const r = next.getBoundingClientRect();
      const over = clamp(1 - (r.top - 86) / (innerHeight - 86));
      c.style.setProperty("--s", (1 - over * 0.06).toFixed(4));
      c.style.setProperty("--b", (1 - over * 0.45).toFixed(3));
    });
  };
}

/* ---------- the curved carousel ---------- */
function carousel() {
  const P = W.projects, ring = $("#ring"), stage = $("#ring-stage");
  $("#ring-count").textContent = `${P.length} projects`;
  ring.innerHTML = P.map((p, i) => `
    <article class="card" data-i="${i}">
      <div class="top"><i class="ti ti-${p.icon}" aria-hidden="true"></i><span class="k">${String(i + 1).padStart(2, "0")} · ${p.when}</span></div>
      <h3>${p.title}</h3>
      <span class="nm">${p.name}</span>
      <p>${p.text}</p>
      <span class="st">${p.stack}</span>
      ${p.repo ? `<a href="${gh(p.repo)}" target="_blank" rel="noopener" data-cursor="Code"><i class="ti ti-brand-github" aria-hidden="true"></i>View the code</a>` : `<span class="priv">Private repo</span>`}
    </article>`).join("");
  const cards = $$(".card", ring);
  const STEP = small() ? 34 : 24, R = small() ? 560 : 900;
  let pos = 0, target = 0, drag = null, vis = false, lastUser = 0;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(stage);
  const go = (d) => { target = Math.round(target) + d; target = Math.max(0, Math.min(P.length - 1, target)); lastUser = performance.now(); };
  $$("[data-ring]").forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.ring))));
  stage.addEventListener("pointerdown", (e) => { if (e.target.closest("a")) return; drag = { x: e.clientX, t: target }; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", (e) => { if (!drag) return; target = clamp(drag.t - (e.clientX - drag.x) / (small() ? 160 : 260), 0, P.length - 1); lastUser = performance.now(); });
  const end = () => { if (drag) { target = Math.round(target); drag = null; } };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  stage.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); });
  stage.tabIndex = 0;
  let front = -1;
  return (now) => {
    if (!vis) return;
    if (!drag && now - lastUser > 5000 && !reduced) { target += 0.0025; if (target > P.length - 1) target = 0; }
    pos += (target - pos) * 0.09;
    ring.style.transform = `translateZ(${R}px)`;
    cards.forEach((c, i) => {
      const a = -(i - pos) * STEP; // next cards sit to the right
      const vis2 = Math.abs(a) < 85;
      c.style.transform = `rotateY(${a}deg) translateZ(${-R}px)`;
      c.style.opacity = vis2 ? (1 - Math.max(0, Math.abs(a) - 45) / 40).toFixed(3) : 0;
      c.style.visibility = vis2 ? "visible" : "hidden";
    });
    const f = Math.round(pos);
    if (f !== front) {
      front = f; cards.forEach((c, i) => c.classList.toggle("front", i === f));
      $("#ring-now").textContent = `${String(f + 1).padStart(2, "0")} / ${P.length} · ${P[f].name}`;
    }
  };
}

/* ---------- experience ---------- */
function experience() {
  $("#exp-list").innerHTML = W.experience.map((x, i) => `
    <li data-word="${x.word}">
      <div class="when">${x.when}<span>${x.where}</span></div>
      <div><h3>${x.org}</h3><p class="role">${x.role}</p></div>
      <ul>${x.points.map((p) => `<li>${p}</li>`).join("")}</ul>
    </li>`).join("");
  const ghost = $("#exp-ghost"), items = $$("#exp-list > li");
  return () => {
    const mid = innerHeight * 0.55;
    let on = 0;
    items.forEach((li, i) => { if (li.getBoundingClientRect().top < mid) on = i; });
    items.forEach((li, i) => li.classList.toggle("on", i === on));
    if (ghost.textContent !== items[on].dataset.word) ghost.textContent = items[on].dataset.word;
  };
}

/* ---------- research, workshops, stack ---------- */
function rest() {
  $("#research-list").innerHTML = W.research.map((r) => {
    const inner = `<span class="k"><b>${r.kind}</b></span><h3>${r.title}</h3><span class="where">${r.where}</span><p>${r.text}</p>`;
    return r.href ? `<a class="rcard" href="${r.href}" target="_blank" rel="noopener" data-cursor="Open">${inner}</a>` : `<div class="rcard">${inner}</div>`;
  }).join("");
  $("#posters").innerHTML = W.workshops.map((w) => `<div class="poster"><span>${w.when} · ${w.where}</span><b>${w.title}</b><span>${w.role}</span>${w.draft ? `<span class="draft">Draft · more to add</span>` : ""}</div>`).join("");
  const lanes = $("#skill-lanes");
  lanes.innerHTML = W.skills.map(([k, v], i) => {
    const row = `<span class="lab${i % 2 ? " e" : ""}">${k}</span>` + v.map((s) => `<span>${s}</span>`).join("");
    return `<div class="sl" style="--t:${34 + i * 6}s;--dir:${i % 2 ? "reverse" : "normal"}">${row}${row}</div>`;
  }).join("");
  $("#edu").innerHTML = W.education.map((e) => `<div><span class="when">${e.when}</span><b>${e.school}</b><p>${e.what}${e.note ? `<br><span style="color:var(--ash)">${e.note}</span>` : ""}</p></div>`).join("");
  $("#mail-label").textContent = W.email;
  $("#li-link").href = W.linkedin;
  $("#gh-link").href = `https://github.com/${W.github}`;
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-copy]")) copyEmail(W.email);
    const w = e.target.closest("[data-wipe]");
    if (w && !e.metaKey && !e.ctrlKey) { e.preventDefault(); wipeTo(w.getAttribute("href"), w.dataset.wipe); }
  });
}

/* ---------- orb choreography ---------- */
function choreograph(orb) {
  const top = $("#top"), talk = $("#talk");
  return () => {
    const vh = innerHeight, sm = small();
    const tr = top.getBoundingClientRect(), kr = talk.getBoundingClientRect();
    const p = clamp(-tr.top / tr.height);
    if (kr.top < vh * 0.6) orb.set({ morph: 3, x: 0, y: sm ? 0.3 : 0.1, scale: sm ? 0.75 : 1.05, opacity: 0.5, spin: 0, rotY: 1.25 + Math.sin(performance.now() / 2600) * 0.45, rotX: 0.18, faceMouse: 0.4, repel: 1 });
    else if (p < 0.85) orb.set({ morph: 3, x: sm ? 0 : 1.75 + p * 0.6, y: sm ? 1.0 : 0.05 + p * 1.2, scale: sm ? 0.62 : 1, opacity: 1 - p * 0.5, spin: 0, rotY: 1.25 + Math.sin(performance.now() / 2600) * 0.45, faceMouse: 0.5, repel: 1, rotX: 0.18 });
    else orb.set({ morph: 2, x: 0, y: 0, scale: 1, opacity: 0.45, spin: 0, faceMouse: 0.2, repel: 0 });
  };
}

/* ---------- boot ---------- */
intro(); flagship(); rest(); agents();
const stackFx = systems(), ringFx = carousel(), expFx = experience();
smooth(); split(); clocks(W.tz); cursor(); chapters();
const came = arriveWipe();
const orbReady = createOrb({ canvas: $("#orb"), initial: { morph: 2, rotY: 1.25, rotX: 0.18, x: small() ? 0 : 1.75, y: small() ? 1 : 0.05, scale: small() ? 0.62 : 1 } }).catch((err) => { console.warn("Particles unavailable:", err); return null; });
const loaded = came ? Promise.resolve() : preloader(orbReady, 1100);
if (came) { $("#pre")?.remove(); document.body.classList.remove("loading"); }
loaded.then(() => { $$("#top [data-reveal], #top .split").forEach((el) => el.classList.add("in")); reveals(); });
orbReady.then((orb) => {
  regions(orb);
  const tick = orb ? choreograph(orb) : () => {};
  const loop = (now) => { tick(); stackFx(); ringFx(now); expFx(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
