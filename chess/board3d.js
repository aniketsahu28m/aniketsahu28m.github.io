// The chess chapter on the life page: a 3D board in black marble, brushed gold and lacquer.
// Pieces play 1. e4 e5 2. Bc4 Bc5 (the Bishop's Opening) once the section comes into view.
// The board turns slowly on its own and can be dragged to spin.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const host = document.getElementById("board");
const section = document.getElementById("chess");
const movesEl = document.getElementById("moves");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const isSmall = matchMedia("(max-width: 900px)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;

/* ---------- procedural textures ---------- */
function canvasTex(size, paint) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  paint(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const marbleTex = () => canvasTex(1024, (g, s) => {
  g.fillStyle = "#0c0b0a"; g.fillRect(0, 0, s, s);
  const grd = g.createRadialGradient(s * 0.4, s * 0.4, 0, s * 0.5, s * 0.5, s * 0.8);
  grd.addColorStop(0, "rgba(40,36,30,.5)"); grd.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = grd; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = rnd() < 0.18 ? `rgba(201,169,110,${0.05 + rnd() * 0.12})` : `rgba(210,205,195,${0.025 + rnd() * 0.07})`;
    g.lineWidth = 0.4 + rnd() * 2.2;
    g.beginPath();
    let x = rnd() * s, y = rnd() * s; g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { const nx = x + (rnd() - 0.3) * s * 0.6, ny = y + (rnd() - 0.5) * s * 0.4; g.bezierCurveTo(x + (rnd() - 0.5) * 200, y + (rnd() - 0.5) * 200, nx + (rnd() - 0.5) * 200, ny + (rnd() - 0.5) * 200, nx, ny); x = nx; y = ny; }
    g.stroke();
  }
});
const brushedGoldTex = () => canvasTex(1024, (g, s) => {
  const grd = g.createLinearGradient(0, 0, s, s); grd.addColorStop(0, "#c4a266"); grd.addColorStop(0.5, "#b08b52"); grd.addColorStop(1, "#c8a970");
  g.fillStyle = grd; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 2600; i++) { const y = rnd() * s; g.strokeStyle = rnd() < 0.5 ? `rgba(255,240,210,${rnd() * 0.07})` : `rgba(60,40,15,${rnd() * 0.07})`; g.lineWidth = 0.5 + rnd(); g.beginPath(); g.moveTo(0, y); g.lineTo(s, y + (rnd() - 0.5) * 4); g.stroke(); }
});
const labelTex = (txt) => canvasTex(128, (g, s) => { g.clearRect(0, 0, s, s); g.fillStyle = "#c9a96e"; g.font = "500 78px 'Cormorant Garamond', Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, s / 2, s / 2 + 4); });

function run() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isSmall ? 1.5 : 2));
  renderer.setClearColor(0x0a0a0b, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0a0b, 20, 44);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

  /* lights: a warm spotlight pool, a gold rim, and very little fill */
  scene.add(new THREE.HemisphereLight(0xf3eee6, 0x050505, 0.18));
  const key = new THREE.SpotLight(0xffe9cc, 190, 40, 0.5, 0.85, 1.6);
  key.position.set(3.5, 15, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(isSmall ? 1024 : 2048, isSmall ? 1024 : 2048);
  key.shadow.bias = -0.0003; key.shadow.radius = 6;
  scene.add(key, key.target);
  const rim = new THREE.SpotLight(0xd8b273, 140, 34, 0.55, 0.9, 1.4);
  rim.position.set(-8, 7, -9);
  scene.add(rim, rim.target);
  const fill = new THREE.DirectionalLight(0xbfc8ff, 0.25);
  fill.position.set(-6, 4, 8); scene.add(fill);

  const world = new THREE.Group();
  scene.add(world);

  /* floor */
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.42, metalness: 0.3, envMapIntensity: 0.4 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.36; floor.receiveShadow = true;
  scene.add(floor);

  /* board: marble + brushed gold squares in a lacquer frame */
  const marble = marbleTex(), gold = brushedGoldTex();
  const sqGeo = new THREE.BoxGeometry(1, 0.12, 1);
  for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) {
    const light = (f + r) % 2 === 1;
    const map = (light ? gold : marble).clone();
    map.repeat.set(0.25, 0.25); map.offset.set(rnd(), rnd()); map.needsUpdate = true;
    const mat = light
      ? new THREE.MeshStandardMaterial({ map, color: 0xd9b979, metalness: 0.9, roughness: 0.36, envMapIntensity: 0.9 })
      : new THREE.MeshPhysicalMaterial({ map, color: 0xffffff, metalness: 0.05, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1 });
    const m = new THREE.Mesh(sqGeo, mat);
    m.position.set(f - 3.5, 0.01, 3.5 - r);
    m.receiveShadow = true;
    world.add(m);
  }
  const lacquer = new THREE.MeshPhysicalMaterial({ color: 0x0a0909, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9 });
  const goldMetal = new THREE.MeshStandardMaterial({ color: 0xd2ae69, metalness: 1, roughness: 0.2, envMapIntensity: 1.5 });
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(9.9, 0.42, 9.9), lacquer);
  boardFrame.position.y = -0.15; boardFrame.castShadow = true; boardFrame.receiveShadow = true; world.add(boardFrame);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.1, 10.2), lacquer);
  lip.position.y = -0.33; world.add(lip);
  const inlay = (half, w) => [[0, half, 2 * half + w, w], [0, -half, 2 * half + w, w], [half, 0, w, 2 * half], [-half, 0, w, 2 * half]].forEach(([x, z, sx, sz]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.02, sz), goldMetal); b.position.set(x, 0.065, z); world.add(b);
  });
  inlay(4.08, 0.05); inlay(4.78, 0.025);
  // engraved coordinates
  const labelGeo = new THREE.PlaneGeometry(0.34, 0.34);
  for (let i = 0; i < 8; i++) {
    const file = String.fromCharCode(97 + i), rank = String(i + 1);
    [[file, i - 3.5, 4.44, 0], [file, i - 3.5, -4.44, Math.PI], [rank, -4.44, 3.5 - i, 0], [rank, 4.44, 3.5 - i, Math.PI]].forEach(([t, x, z, rz]) => {
      const p = new THREE.Mesh(labelGeo, new THREE.MeshBasicMaterial({ map: labelTex(t), transparent: true, opacity: 0.85, depthWrite: false }));
      p.rotation.set(-Math.PI / 2, 0, rz); p.position.set(x, 0.071, z); world.add(p);
    });
  }

  /* pieces: Staunton profiles, lacquer and ivory, gold collars */
  const ivory = new THREE.MeshPhysicalMaterial({ color: 0xe4d9c4, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.4, sheenColor: new THREE.Color(0xfff1d8), envMapIntensity: 0.9 });
  const ebony = new THREE.MeshPhysicalMaterial({ color: 0x0b0a09, roughness: 0.16, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.3 });
  const V = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
  const lathe = (pts) => new THREE.LatheGeometry(V(pts), 64);
  const BASE = [[0, 0], [0.37, 0], [0.385, 0.035], [0.37, 0.075], [0.31, 0.095], [0.3, 0.135], [0.25, 0.175]];
  const knightHead = (() => {
    const s = new THREE.Shape();
    s.moveTo(-0.2, 0); s.lineTo(0.19, 0);
    s.quadraticCurveTo(0.25, 0.17, 0.16, 0.3);
    s.quadraticCurveTo(0.29, 0.4, 0.35, 0.49);
    s.quadraticCurveTo(0.38, 0.58, 0.29, 0.6);
    s.quadraticCurveTo(0.15, 0.62, 0.07, 0.71);
    s.lineTo(0.035, 0.81); s.lineTo(-0.035, 0.74);
    s.quadraticCurveTo(-0.21, 0.66, -0.25, 0.42);
    s.quadraticCurveTo(-0.29, 0.2, -0.2, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 5, curveSegments: 24 });
    g.translate(0, 0, -0.1);
    return g;
  })();
  function piece(kind, mat) {
    const g = new THREE.Group();
    const add = (geo, y = 0, m = mat) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
    const collar = (y, R) => add(new THREE.TorusGeometry(R, 0.016, 12, 64), y, goldMetal).rotation.x = Math.PI / 2;
    switch (kind) {
      case "p": add(lathe([...BASE, [0.2, 0.24], [0.155, 0.36], [0.14, 0.42], [0.205, 0.44], [0.215, 0.47], [0.135, 0.5], [0.11, 0.52], [0, 0.52]])); add(new THREE.SphereGeometry(0.155, 48, 32), 0.665); collar(0.455, 0.212); break;
      case "r": add(lathe([...BASE, [0.235, 0.3], [0.22, 0.6], [0.27, 0.64], [0.3, 0.68], [0.3, 0.86], [0.24, 0.86], [0.24, 0.8], [0, 0.8]]));
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = add(new THREE.BoxGeometry(0.1, 0.09, 0.07), 0.9); c.position.x = Math.cos(a) * 0.268; c.position.z = Math.sin(a) * 0.268; c.rotation.y = -a; }
        collar(0.645, 0.272); break;
      case "n": add(lathe([...BASE, [0.22, 0.26], [0, 0.26]])); { const h = add(knightHead, 0.24); h.scale.setScalar(1.05); } collar(0.2, 0.245); break;
      case "b": add(lathe([...BASE, [0.21, 0.24], [0.15, 0.45], [0.13, 0.6], [0.21, 0.63], [0.22, 0.66], [0.14, 0.69], [0.12, 0.72], [0, 0.72]]));
        add(lathe([[0, 0], [0.13, 0.02], [0.18, 0.1], [0.172, 0.2], [0.125, 0.3], [0.055, 0.38], [0, 0.4]]), 0.72); add(new THREE.SphereGeometry(0.045, 24, 16), 1.16); collar(0.645, 0.218); break;
      case "q": add(lathe([...BASE.map(([x, y]) => [x * 1.06, y]), [0.24, 0.24], [0.17, 0.5], [0.15, 0.78], [0.24, 0.82], [0.25, 0.86], [0.16, 0.9], [0.15, 0.94], [0.25, 1.08], [0.27, 1.12], [0.2, 1.14], [0, 1.16]]));
        for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, s = add(new THREE.SphereGeometry(0.036, 16, 12), 1.13, goldMetal); s.position.x = Math.cos(a) * 0.23; s.position.z = Math.sin(a) * 0.23; }
        add(new THREE.SphereGeometry(0.065, 24, 16), 1.24); collar(0.84, 0.248); break;
      case "k": add(lathe([...BASE.map(([x, y]) => [x * 1.07, y]), [0.25, 0.24], [0.18, 0.5], [0.16, 0.84], [0.25, 0.88], [0.26, 0.92], [0.17, 0.96], [0.16, 1.0], [0.24, 1.14], [0.25, 1.18], [0.12, 1.22], [0, 1.23]]));
        add(new THREE.BoxGeometry(0.07, 0.3, 0.07), 1.37, goldMetal); add(new THREE.BoxGeometry(0.22, 0.07, 0.07), 1.41, goldMetal); collar(0.9, 0.258); break;
    }
    return g;
  }
  const sq = (name) => new THREE.Vector3(name.charCodeAt(0) - 97 - 3.5, 0.07, 3.5 - (Number(name[1]) - 1));
  const pieces = {};
  const place = (kind, white, square) => {
    const p = piece(kind, white ? ivory : ebony);
    p.position.copy(sq(square));
    if (kind === "n") p.rotation.y = white ? Math.PI / 2 : -Math.PI / 2;
    world.add(p); pieces[square] = p;
  };
  ["r", "n", "b", "q", "k", "b", "n", "r"].forEach((k, i) => { const f = String.fromCharCode(97 + i); place(k, true, `${f}1`); place(k, false, `${f}8`); });
  for (let i = 0; i < 8; i++) { const f = String.fromCharCode(97 + i); place("p", true, `${f}2`); place("p", false, `${f}7`); }

  /* the opening moves */
  const MOVES = [["e2", "e4", "1. e4"], ["e7", "e5", "1… e5"], ["f1", "c4", "2. Bc4"], ["f8", "c5", "2… Bc5 · Bishop's Opening"]];
  const anim = [];
  if (reduced) { MOVES.forEach(([a, b]) => { pieces[a].position.copy(sq(b)); pieces[b] = pieces[a]; delete pieces[a]; }); movesEl.textContent = "1. e4 e5 2. Bc4 Bc5 · Bishop's Opening"; }
  else MOVES.forEach(([a, b, label], i) => { anim.push({ p: pieces[a], a: sq(a), b: sq(b), t0: 1.6 + i * 1.2, dur: 0.9, label, done: false }); pieces[b] = pieces[a]; delete pieces[a]; });

  /* post: a little bloom on the gold */
  let composer = null;
  if (!isSmall) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.5, 0.92));
    composer.addPass(new OutputPass());
  }

  /* camera: orbit controls for a smooth turntable + drag to spin */
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false; controls.enablePan = false;
  controls.enableDamping = true; controls.dampingFactor = 0.05; controls.rotateSpeed = 0.55;
  controls.minPolarAngle = 0.55; controls.maxPolarAngle = 1.12;
  controls.autoRotate = !reduced; controls.autoRotateSpeed = 0.55;
  controls.enabled = finePointer && !reduced;
  if (!controls.enabled) renderer.domElement.style.touchAction = "pan-y"; // phones: the page must still scroll over the board
  let resumeT;
  controls.addEventListener("start", () => { controls.autoRotate = false; clearTimeout(resumeT); section.classList.add("grabbing"); });
  controls.addEventListener("end", () => { section.classList.remove("grabbing"); resumeT = setTimeout(() => (controls.autoRotate = !reduced), 2500); });

  let scrollP = 0;
  const onScroll = () => { const r = section.getBoundingClientRect(); scrollP = Math.min(1, Math.max(0, -r.top / (r.height * 0.9))); section.style.setProperty("--p", scrollP.toFixed(3)); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  let dist = 20;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return; // the page can load before the pane has a size; wait for a real one
    renderer.setSize(w, h, false);
    if (composer) composer.setSize(w, h);
    camera.aspect = w / h;
    // wide screens: push the board to the right so the headline has room on the left
    if (w > 900) camera.setViewOffset(w, h, -w * 0.2, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    dist = 26 * Math.max(1, 1.3 / camera.aspect);
    controls.target.set(0, -0.1 * dist, 0);
  }
  new ResizeObserver(resize).observe(host); resize();
  // start high and far, then settle in
  const startDir = new THREE.Vector3(0.35, 0.95, 0.6).normalize();
  const restDir = new THREE.Vector3(0, Math.cos(0.92), Math.sin(0.92));
  camera.position.copy(controls.target).addScaledVector(reduced ? restDir : startDir, reduced ? dist : dist * 1.7);

  const clock = new THREE.Clock();
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "-10% 0px" }).observe(section);
  visible = false;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const dir = new THREE.Vector3();

  let tStart = null; // the intro and the moves start the first time the board is on screen
  function frame() {
    if (tStart === null) tStart = clock.getElapsedTime();
    const t = reduced ? 10 : clock.getElapsedTime() - tStart;
    if (!host.clientWidth || !host.clientHeight) return;
    if (!Number.isFinite(camera.position.x + camera.position.y + camera.position.z)) {
      camera.position.copy(controls.target).addScaledVector(restDir, dist); // recover from a bad size at load
    }
    // moves
    anim.forEach((m) => {
      const k = Math.min(1, Math.max(0, (t - m.t0) / m.dur));
      if (k <= 0) return;
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      m.p.position.lerpVectors(m.a, m.b, e);
      m.p.position.y = 0.07 + Math.sin(Math.PI * e) * 0.6;
      if (k >= 1 && !m.done) { m.done = true; movesEl.textContent = m.label; }
    });
    // intro: glide the camera from high and far to its resting distance
    if (!reduced && t < 3.2) {
      const k = ease(Math.min(1, t / 3.2));
      dir.copy(startDir).lerp(restDir, k).normalize();
      dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), (1 - k) * -0.9);
      camera.position.copy(controls.target).addScaledVector(dir, dist * (1.7 - 0.7 * k));
    } else {
      // keep the distance steady while orbiting; scrolling pulls the camera up and in a little
      dir.copy(camera.position).sub(controls.target);
      const want = dist * (1 - scrollP * 0.18);
      dir.setLength(dir.length() + (want - dir.length()) * 0.08);
      camera.position.copy(controls.target).add(dir);
    }
    world.position.y = -scrollP * 1.4;
    world.rotation.x = scrollP * 0.25;
    scene.fog.near = dist * 1.0; scene.fog.far = dist * 2.2;
    controls.update();
    composer ? composer.render() : renderer.render(scene, camera);
  }

  if (reduced) { frame(); new ResizeObserver(frame).observe(host); return; }
  renderer.setAnimationLoop(() => { if (visible && !document.hidden) frame(); });
  section.classList.add("gl-ready");
  // build the board's shaders while the page is idle, so the first look at it doesn't stall the scroll from the globe
  const warm = () => { renderer.compile(scene, camera); composer ? composer.render() : renderer.render(scene, camera); };
  (window.requestIdleCallback || ((f) => setTimeout(f, 1200)))(warm, { timeout: 3000 });
}

try { run(); } catch (err) { section.classList.add("no-gl"); console.warn("3D board unavailable:", err); }
