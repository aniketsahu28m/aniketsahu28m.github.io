// Shared behaviour for both pages: preloader, cursor, reveals, split headings, clock,
// chapter tracking for the nav and the right-hand rail, toast, page-to-page wipe.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const fine = matchMedia("(pointer: fine)").matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* preloader: letters in, a counter, then it lifts once `ready` resolves */
export function preloader(ready, minMs = 1500) {
  const pre = $("#pre"); if (!pre) return Promise.resolve();
  const count = $("#pre-count");
  document.body.classList.add("loading");
  const name = $(".pre-name", pre);
  [...name.textContent].forEach((c, i) => {}); // letters are already spans in the HTML
  let n = 0, done = false;
  const tick = setInterval(() => { n = Math.min(done ? 100 : 92, n + (done ? 9 : Math.random() * 7)); count.textContent = String(Math.floor(n)).padStart(3, "0"); }, 60);
  setTimeout(() => pre.classList.add("glow"), 700);
  const t0 = performance.now();
  return Promise.race([ready, new Promise((r) => setTimeout(r, 9000))]).catch(() => {}).then(() => new Promise((res) => {
    done = true;
    setTimeout(() => {
      clearInterval(tick); count.textContent = "100";
      pre.classList.add("out"); document.body.classList.remove("loading");
      setTimeout(() => { pre.remove(); res(); }, reduced ? 0 : 700);
    }, Math.max(0, minMs - (performance.now() - t0)) + 250);
  }));
}

/* cursor with a label for [data-cursor] elements */
export function cursor() {
  const el = $("#cur"); if (!el || !fine) return;
  const dot = $(".dot", el), ring = $(".ring", el), lab = $(".ring span", el);
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("[data-cursor]");
    if (t) { lab.textContent = t.dataset.cursor; el.classList.add("label"); } else el.classList.remove("label");
  });
  (function loop() {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    dot.style.transform = `translate(${x}px, ${y}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(loop);
  })();
}

/* soft, gliding scroll for a mouse or trackpad; phones keep their own native scrolling */
export async function smooth() {
  if (!fine || reduced) return null;
  try {
    const { default: Lenis } = await import("https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.mjs");
    window.lenis = new Lenis({ lerp: 0.085, anchors: true, autoRaf: true, prevent: (n) => !!n.closest?.("dialog, [data-lenis-prevent]") });
    return window.lenis;
  } catch { return null; }
}
export function glideTo(top) {
  if (window.lenis) window.lenis.scrollTo(top, { duration: 1.3 });
  else scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
}

/* split a heading into words and letters that rise in */
export function split(root = document) {
  $$("[data-split]", root).forEach((h) => {
    if (h.dataset.splitDone) return; h.dataset.splitDone = 1;
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(" "); return; }
            const ws = document.createElement("span"); ws.className = "w";
            [...w].forEach((ch) => { const s = document.createElement("span"); s.className = "ch"; s.style.setProperty("--i", i++); s.textContent = ch; ws.append(s); });
            frag.append(ws);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c);
      });
    };
    walk(h); h.classList.add("split");
  });
}

export function reveals(root = document) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  $$("[data-reveal], .split", root).forEach((el) => io.observe(el));
}

export function clocks(tz = "Asia/Kolkata") {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  const set = () => $$("[data-clock]").forEach((t) => (t.textContent = f.format(new Date())));
  set(); setInterval(set, 15000);
}

/* chapters: nav label + rail index follow the section in view */
export function chapters() {
  const secs = $$("[data-chapter]");
  const rail = $("#rail-list"), chapNum = $("#chap-num"), chapName = $("#chap-name"), chapBar = $("#chap-bar");
  if (rail) rail.innerHTML = secs.map((s) => `<li><a href="#${s.id}" data-cursor="Go"><span>${s.dataset.name}</span>${s.dataset.chapter}<i></i></a></li>`).join("");
  const links = rail ? $$("a", rail) : [];
  let cur = -1;
  function update() {
    const mid = innerHeight * 0.5;
    let idx = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) idx = i; });
    const s = secs[idx], r = s.getBoundingClientRect();
    const p = clamp((mid - r.top) / Math.max(1, r.height));
    if (chapBar) chapBar.parentElement.style.setProperty("--p", p.toFixed(3));
    if (idx === cur) return;
    cur = idx;
    if (chapNum) chapNum.textContent = s.dataset.chapter;
    if (chapName) chapName.textContent = s.dataset.name;
    links.forEach((a, i) => a.classList.toggle("on", i === idx));
  }
  addEventListener("scroll", update, { passive: true }); addEventListener("resize", update); update();
}

export function toast(msg) {
  const t = $("#toast"); if (!t) return;
  t.textContent = msg; t.classList.add("on");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), 2200);
}

export function copyEmail(email) {
  // open their mail app straight away; also copy the address in case no mail app is set up
  location.href = `mailto:${email}`;
  navigator.clipboard?.writeText(email).then(() => toast("Opening mail · address copied"), () => {});
}

/* go to the other page behind an ember wipe */
export function wipeTo(href, label) {
  const w = $("#wipe"); if (!w || reduced) { location.href = href; return; }
  if (label) $("b", w).textContent = label;
  sessionStorage.setItem("wipe", "1");
  w.classList.add("cover");
  setTimeout(() => (location.href = href), 720);
}
export function arriveWipe() {
  const w = $("#wipe"); if (!w) return;
  if (sessionStorage.getItem("wipe") && !reduced) {
    sessionStorage.removeItem("wipe");
    w.classList.add("leave");
    requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add("go")));
    setTimeout(() => (w.className = "wipe"), 1100);
    return true;
  }
  return false;
}
