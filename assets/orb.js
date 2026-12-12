// One particle object for the whole site.
// The same points form four shapes: a portrait (0), a globe of the countries I've been to (1),
// drifting embers (2) and a brain (3). Pages move between them with orb.set({ morph }).
import * as THREE from "three";
import { geoEquirectangular, geoPath, geoBounds, geoContains } from "https://cdn.jsdelivr.net/npm/d3-geo@3.1.1/+esm";
import { feature } from "https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/+esm";

const BONE = new THREE.Color("#efe8dc"), EMBER = new THREE.Color("#ff4b1f"), GOLD = new THREE.Color("#d9b46f");
const R_GLOBE = 1.55;

/* ---------- small helpers ---------- */
let s = 7;
const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const unit = () => { const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u); return [r * Math.cos(t), u, r * Math.sin(t)]; };
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const latLonToXYZ = (lat, lon, r = R_GLOBE) => {
  const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
  return [r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)];
};

/* ---------- shape 0: a head-and-shoulders bust (stand-in until there's a photo) ---------- */
function bust(n) {
  const pos = new Float32Array(n * 3), tone = new Float32Array(n);
  const L = [0.45, 0.55, 0.7];
  for (let i = 0; i < n; i++) {
    const k = rnd();
    let x, y, z, nx, ny, nz;
    if (k < 0.56) { // head
      const [a, b, c] = unit();
      const jaw = b < 0 ? 1 - 0.32 * b * b : 1 - 0.08 * b * b;
      x = a * 0.5 * jaw; y = 0.62 + b * 0.66; z = c * 0.56 * (b < 0 ? 1 - 0.15 * b * b : 1);
      if (c > 0) { // face features on the front
        const ax = Math.abs(x);
        z += 0.13 * Math.exp(-((x / 0.065) ** 2) - (((y - 0.52) / 0.17) ** 2)); // nose
        z -= 0.07 * Math.exp(-(((ax - 0.18) / 0.09) ** 2) - (((y - 0.7) / 0.06) ** 2)); // eye sockets
        z += 0.04 * Math.exp(-(((y - 0.8) / 0.05) ** 2)) * (ax < 0.36 ? 1 : 0); // brow
        z += 0.03 * Math.exp(-((x / 0.14) ** 2) - (((y - 0.33) / 0.04) ** 2)); // lips
        z += 0.04 * Math.exp(-((x / 0.12) ** 2) - (((y - 0.12) / 0.07) ** 2)); // chin
      }
      nx = a; ny = b; nz = c;
    } else if (k < 0.585) { // ears
      const side = rnd() < 0.5 ? -1 : 1, [a, b, c] = unit();
      x = side * (0.48 + Math.abs(a) * 0.05); y = 0.62 + b * 0.13; z = -0.02 + c * 0.08;
      nx = side; ny = 0; nz = 0;
    } else if (k < 0.64) { // neck
      const t = rnd() * Math.PI * 2, h = rnd();
      x = Math.cos(t) * 0.21; z = Math.sin(t) * 0.19 - 0.04; y = -0.08 - h * 0.34;
      nx = Math.cos(t); ny = 0; nz = Math.sin(t);
    } else { // shoulders and chest
      const t = rnd() * Math.PI * 2, h = Math.pow(rnd(), 0.8);
      y = -0.36 - h * 1.05;
      const w = 0.24 + 0.98 * sstep(0, 0.32, h) - 0.06 * sstep(0.5, 1, h);
      const d = 0.2 + 0.26 * sstep(0, 0.3, h);
      x = Math.cos(t) * w; z = Math.sin(t) * d - 0.05;
      y += 0.08 * (1 - Math.abs(Math.cos(t))) * sstep(0.1, 0.3, h); // rounded shoulder caps
      nx = Math.cos(t); ny = 0.3; nz = Math.sin(t);
    }
    const nl = Math.hypot(nx, ny, nz) || 1;
    const lit = Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / nl);
    pos.set([x * 1.22, y * 1.22 - 0.42, z * 1.22], i * 3);
    tone[i] = 0.25 + 0.75 * lit;
  }
  return { pos, tone };
}

/* ---------- shape 0 from a photo: dots where the picture is bright, depth from a dome + brightness ---------- */
async function portrait(n, url) {
  const img = new Image(); img.crossOrigin = "anonymous"; img.src = url;
  await img.decode();
  const H = 260, W = Math.round((img.width / img.height) * H);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const pos = new Float32Array(n * 3), tone = new Float32Array(n), col = new Float32Array(n * 3);
  const scale = 3.2 / H;
  let i = 0, guard = 0;
  while (i < n && guard++ < n * 60) {
    const px = Math.floor(rnd() * W), py = Math.floor(rnd() * H), o = (py * W + px) * 4;
    const a = d[o + 3] / 255; if (a < 0.5) continue;
    const lum = (0.299 * d[o] + 0.587 * d[o + 1] + 0.114 * d[o + 2]) / 255;
    if (rnd() > 0.15 + lum * 0.95) continue;
    const x = (px - W / 2) * scale, y = (H / 2 - py) * scale;
    const dome = Math.sqrt(Math.max(0, 1 - (x / 1.1) ** 2)) * 0.45;
    pos.set([x, y, dome + lum * 0.18 + (rnd() - 0.5) * 0.02], i * 3);
    tone[i] = Math.min(1, 0.12 + lum * 1.1); col.set([d[o] / 255, d[o + 1] / 255, d[o + 2] / 255], i * 3); i++;
  }
  const filled = Math.max(1, i);
  for (; i < n; i++) { const j = Math.floor(rnd() * filled); pos.set([pos[j * 3] + (rnd() - 0.5) * 0.02, pos[j * 3 + 1] + (rnd() - 0.5) * 0.02, pos[j * 3 + 2]], i * 3); tone[i] = tone[j]; col.set(col.subarray(j * 3, j * 3 + 3), i * 3); }
  return { pos, tone, col };
}

/* ---------- shape 0 from a prebuilt point cloud (tools/avatar/make_points.py) ----------
   10 bytes a point: Int16 x, y, z (units * 4096), then Uint8 r, g, b, tone. Points come shuffled,
   so phones can take the first few thousand and still get the whole picture. */
async function cloud(n, url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("avatar points: " + res.status);
  const buf = await res.arrayBuffer(), dv = new DataView(buf), m = Math.floor(buf.byteLength / 10);
  if (!m) throw new Error("avatar points: empty");
  const pos = new Float32Array(n * 3), tone = new Float32Array(n), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const o = (i % m) * 10, jit = i >= m ? 0.012 : 0;
    pos.set([dv.getInt16(o, true) / 4096 + (rnd() - 0.5) * jit, dv.getInt16(o + 2, true) / 4096 + (rnd() - 0.5) * jit, dv.getInt16(o + 4, true) / 4096], i * 3);
    col.set([dv.getUint8(o + 6) / 255, dv.getUint8(o + 7) / 255, dv.getUint8(o + 8) / 255], i * 3);
    tone[i] = dv.getUint8(o + 9) / 255;
  }
  return { pos, tone, col };
}

/* ---------- shape 1: a dotted globe, land only, visited countries tagged ---------- */
async function globe(n, countries) {
  const topo = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json").then((r) => r.json());
  const land = feature(topo, topo.objects.countries).features;
  const W = 1440, H = 720;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  const proj = geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]);
  g.fillStyle = "#fff"; g.beginPath(); geoPath(proj, g)({ type: "FeatureCollection", features: land }); g.fill();
  const mask = g.getImageData(0, 0, W, H).data;
  const isLand = (lat, lon) => {
    const x = Math.min(W - 1, Math.floor(((lon + 180) / 360) * W)), y = Math.min(H - 1, Math.floor(((90 - lat) / 180) * H));
    return mask[(y * W + x) * 4] > 128;
  };
  const visited = countries.map((ct) => { const f = land.find((x) => x.id === ct.id); return f ? { f, b: geoBounds(f) } : null; });
  const inBox = (b, lon, lat) => lat >= b[0][1] && lat <= b[1][1] && (b[0][0] <= b[1][0] ? lon >= b[0][0] && lon <= b[1][0] : lon >= b[0][0] || lon <= b[1][0]);

  const pos = new Float32Array(n * 3), country = new Float32Array(n).fill(-1), ocean = new Float32Array(n);
  const hotEach = 22, hotN = countries.length * hotEach, oceanN = Math.round(n * 0.05);
  const landN = n - hotN - oceanN;
  // land: a Fibonacci sphere, keep the points that fall on land
  const K = Math.round(landN / 0.27);
  const cands = [];
  for (let i = 0; i < K; i++) {
    const y = 1 - (2 * (i + 0.5)) / K, lat = (Math.asin(y) * 180) / Math.PI;
    const lon = ((((i * 137.50776) % 360) + 360) % 360) - 180;
    if (isLand(lat, lon)) cands.push([lat, lon]);
  }
  let i = 0;
  const stride = Math.max(1, cands.length / landN);
  for (let k = 0; k * stride < cands.length && i < landN; k++) {
    const [lat, lon] = cands[Math.floor(k * stride)];
    pos.set(latLonToXYZ(lat, lon), i * 3);
    for (let v = 0; v < visited.length; v++) { const vv = visited[v]; if (vv && inBox(vv.b, lon, lat) && geoContains(vv.f, [lon, lat])) { country[i] = v; break; } }
    i++;
  }
  while (i < landN) { const [lat, lon] = cands[Math.floor(rnd() * cands.length)]; pos.set(latLonToXYZ(lat + gauss() * 0.3, lon + gauss() * 0.3), i * 3); i++; }
  // a small bright cluster on each visited country (tiny ones like the Vatican need it)
  countries.forEach((ct, v) => {
    const spread = ["Vatican City", "Liechtenstein", "Singapore"].includes(ct.name) ? 0.35 : 1.1;
    for (let h = 0; h < hotEach; h++, i++) { pos.set(latLonToXYZ(ct.lat + gauss() * spread, ct.lon + gauss() * spread, R_GLOBE * 1.004), i * 3); country[i] = v; }
  });
  // a few ocean points so the sphere reads as a sphere
  for (; i < n; i++) { const [a, b, cc] = unit(); pos.set([a * R_GLOBE * 0.995, b * R_GLOBE * 0.995, cc * R_GLOBE * 0.995], i * 3); ocean[i] = 1; }
  return { pos, country, ocean };
}

function sphere(n) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const [a, b, c] = unit(); pos.set([a * R_GLOBE, b * R_GLOBE, c * R_GLOBE], i * 3); }
  return { pos, country: new Float32Array(n).fill(-1), ocean: new Float32Array(n) };
}

/* ---------- shape 2: embers spread across the screen ---------- */
function dust(n) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) pos.set([(rnd() - 0.5) * 13, (rnd() - 0.5) * 7, -3.5 + rnd() * 5], i * 3);
  return { pos };
}

/* ---------- shape 3: a brain, two folded hemispheres + cerebellum, split into 5 regions ---------- */
function brain(n) {
  const pos = new Float32Array(n * 3), region = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let x, y, z, reg;
    if (rnd() < 0.1) { // cerebellum
      const [a, b, c] = unit();
      x = a * 0.62; y = -0.52 + b * 0.3; z = -0.72 + c * 0.38;
      const f = 1 + 0.05 * Math.sin(b * 40);
      x *= f; y *= f; reg = 4;
    } else if (rnd() < 0.03) { // stem
      const t = rnd() * Math.PI * 2, h = rnd();
      x = Math.cos(t) * 0.16; z = -0.35 + Math.sin(t) * 0.16; y = -0.45 - h * 0.6; reg = 4;
    } else {
      // cortex: keep more points on the ridges of the folds so the gyri read as lines
      let a, b, c, ridge;
      for (let tries = 0; tries < 12; tries++) {
        [a, b, c] = unit();
        const g = Math.sin(a * 13 + Math.sin(c * 6) * 2.2) * Math.sin(b * 11 + c * 4.5) + 0.55 * Math.sin(c * 17 + a * 7 + b * 3);
        ridge = 1 - Math.min(1, Math.abs(g));
        if (rnd() < 0.25 + 0.75 * ridge * ridge) break;
      }
      const side = a < 0 ? -1 : 1;
      x = side * (0.09 + Math.abs(a) * 0.72);
      y = b * (b < 0 ? 0.56 : 0.8);
      z = c * 1.1;
      if (b < 0 && Math.abs(c) < 0.6) x *= 1.06; // temporal lobes bulge out
      if (b < -0.2 && c > 0.1 && c < 0.55) y -= 0.1 * (1 - Math.abs(c - 0.32) * 4); // temporal pole dips
      const fold = 1 + 0.06 * ridge;
      x *= fold; y *= fold; z *= fold;
      reg = z > 0.42 ? 0 : z < -0.6 ? 3 : y < -0.05 ? 2 : 1;
    }
    pos.set([x * 1.45, y * 1.45 + 0.15, z * 1.45], i * 3);
    region[i] = reg;
  }
  return { pos, region };
}

/* ---------- shaders ---------- */
const vert = /* glsl */ `
  uniform float uTime, uMorph, uSize, uActive, uRegion, uPixel, uRepel, uAspect, uPhoto;
  uniform vec2 uMouse;
  attribute vec3 p0; attribute vec3 p1; attribute vec3 p2; attribute vec3 p3;
  attribute float aSeed; attribute float aTone; attribute float aCountry; attribute float aOcean; attribute float aRegion; attribute vec3 aCol;
  uniform vec3 uBone, uEmber, uGold;
  varying vec3 vColor; varying float vAlpha; varying float vFace;
  uniform float uShadow;
  float ez(float t) { return t * t * (3.0 - 2.0 * t); }
  float step01(float m, float at) { return ez(clamp((m - at) * 1.45 - aSeed * 0.45, 0.0, 1.0)); }
  void main() {
    float k0 = step01(uMorph, 0.0), k1 = step01(uMorph, 1.0), k2 = step01(uMorph, 2.0);
    vec3 d = p2;
    d.y = mod(p2.y + uTime * (0.05 + aSeed * 0.14) + 3.5, 7.0) - 3.5;
    d.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.18;
    vec3 pos = mix(p0, p1, k0);
    pos = mix(pos, d, k1);
    pos = mix(pos, p3, k2);
    float tr = k0 * (1.0 - k0) + k1 * (1.0 - k1) + k2 * (1.0 - k2);
    pos += vec3(sin(aSeed * 91.0 + uTime), cos(aSeed * 53.0 + uTime * 0.8), sin(aSeed * 27.0 + uTime * 0.6)) * tr * 1.1;
    pos += normalize(pos + 1e-4) * sin(uTime * 1.4 + aSeed * 30.0) * 0.01;

    float wf = 1.0 - k0, wg = k0 * (1.0 - k1), wd = k1 * (1.0 - k2), wb = k2;
    // colours per shape
    vec3 cf = mix(uBone * (0.3 + 0.85 * aTone), aCol * 1.3, uPhoto);
    float vis = step(-0.5, aCountry);
    float act = vis * (1.0 - step(0.5, abs(aCountry - uActive)));
    vec3 cg = mix(uBone * 0.95, uEmber, vis);
    cg = mix(cg, uEmber * 1.25 + 0.15, act);
    cg *= mix(1.0, 0.3, aOcean);
    vec3 cd = mix(uEmber, uBone, step(0.72, aSeed));
    float reg = 1.0 - step(0.5, abs(aRegion - uRegion));
    float pulse = 0.5 + 0.5 * sin(pos.z * 5.0 - uTime * 2.6 + aRegion);
    vec3 cb = mix(uBone * (0.55 + 0.4 * pulse), uGold * 1.3, reg);
    vColor = cf * wf + cg * wg + cd * wd + cb * wb;
    // the torso dissolves at the bottom, like the photo's own fade
    float low = mix(1.0, smoothstep(-1.65, -0.9, p0.y), uPhoto);
    vFace = wf * low;
    float aG = mix(mix(0.85, 0.95, vis), 0.14, aOcean);
    float tw = 0.45 + 0.55 * sin(uTime * 2.0 + aSeed * 60.0);
    // the far side of the globe fades so the front reads clearly
    vec3 wp = (modelMatrix * vec4(pos, 1.0)).xyz, wc = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    float facing = dot(normalize(wp - wc), normalize(cameraPosition - wc));
    aG *= mix(0.12, 1.0, smoothstep(-0.25, 0.35, facing));
    vAlpha = 0.95 * wf * low + aG * wg + 0.4 * tw * wd + mix(0.78, 1.0, reg) * wb;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / clip.w;
    vec2 dm = (ndc - uMouse) * vec2(uAspect, 1.0);
    float f = exp(-dot(dm, dm) * 28.0) * uRepel;
    mv.xy += normalize(dm + 1e-5) * f * 0.35;
    gl_Position = projectionMatrix * mv;
    float big = 1.0 + act * wg * (1.4 + 0.6 * sin(uTime * 4.0 + aSeed * 9.0)) + reg * wb * 0.7 + vis * wg * 0.3 + (1.0 - aOcean) * wg * 0.25;
    gl_PointSize = uSize * uPixel * big * (6.0 / -mv.z) * mix(1.0, 0.8, wd) * mix(1.0, 1.0 + 0.5 * uPhoto, wf) * mix(1.0, mix(6.0, 4.2, uPhoto * wf), uShadow);
  }`;
// the silhouette pass reuses the vertex shader but draws big, dark, opaque-ish dots for the portrait only
const fragShadow = /* glsl */ `
  varying vec3 vColor; varying float vAlpha; varying float vFace;
  uniform float uOpacity;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.3, d) * vFace * uOpacity * 0.97;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(0.047, 0.043, 0.039) * a, a);
  }`;
const frag = /* glsl */ `
  varying vec3 vColor; varying float vAlpha;
  uniform float uOpacity;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.08, d) * vAlpha * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * a, a);
  }`;

/* ---------- the orb ---------- */
export async function createOrb({ canvas, countries = [], photo = "", initial = {} }) {
  const small = matchMedia("(max-width: 760px)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = small ? 8000 : 18000;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  camera.position.set(0, 0, 7.2);

  const fromPhoto = photo ? await (photo.endsWith(".bin") ? cloud(N, photo) : portrait(N, photo)).catch((e) => (console.warn(e), null)) : null;
  const face = fromPhoto || bust(N);
  const [gl, dst, br] = [countries.length ? await globe(N, countries) : sphere(N), dust(N), brain(N)];
  const geo = new THREE.BufferGeometry();
  const seed = new Float32Array(N); for (let i = 0; i < N; i++) seed[i] = rnd();
  geo.setAttribute("position", new THREE.BufferAttribute(face.pos, 3));
  geo.setAttribute("p0", new THREE.BufferAttribute(face.pos, 3));
  geo.setAttribute("p1", new THREE.BufferAttribute(gl.pos, 3));
  geo.setAttribute("p2", new THREE.BufferAttribute(dst.pos, 3));
  geo.setAttribute("p3", new THREE.BufferAttribute(br.pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  geo.setAttribute("aTone", new THREE.BufferAttribute(face.tone, 1));
  geo.setAttribute("aCol", new THREE.BufferAttribute(face.col || new Float32Array(N * 3), 3));
  geo.setAttribute("aCountry", new THREE.BufferAttribute(gl.country, 1));
  geo.setAttribute("aOcean", new THREE.BufferAttribute(gl.ocean, 1));
  geo.setAttribute("aRegion", new THREE.BufferAttribute(br.region, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);

  const uniforms = {
    uTime: { value: 0 }, uMorph: { value: initial.morph ?? 0 }, uSize: { value: small ? 2.6 : 2.3 }, uActive: { value: -1 }, uRegion: { value: -1 },
    uPixel: { value: renderer.getPixelRatio() }, uRepel: { value: 0 }, uAspect: { value: 1 }, uMouse: { value: new THREE.Vector2(9, 9) },
    uOpacity: { value: 1 }, uBone: { value: BONE }, uEmber: { value: EMBER }, uGold: { value: GOLD },
    uPhoto: { value: fromPhoto ? 1 : 0 },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { ...uniforms, uShadow: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const shadowMat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: fragShadow, uniforms: { ...uniforms, uShadow: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.NormalBlending, premultipliedAlpha: true });
  const group = new THREE.Group();
  const shadow = new THREE.Points(geo, shadowMat); shadow.renderOrder = 0;
  const points = new THREE.Points(geo, mat); points.renderOrder = 1;
  group.add(shadow, points);
  scene.add(group);

  /* flight arc from Bengaluru to the active country */
  const ARC_N = 90;
  const arcGeo = new THREE.BufferGeometry();
  arcGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(ARC_N * 3), 3));
  const arcMat = new THREE.LineBasicMaterial({ color: EMBER, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const arc = new THREE.Line(arcGeo, arcMat);
  group.add(arc);
  const planeGeo = new THREE.BufferGeometry(); planeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));
  const plane = new THREE.Points(planeGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  group.add(plane);
  let arcT = 0;
  function setArc(from, to) {
    const a = new THREE.Vector3(...latLonToXYZ(from.lat, from.lon)).normalize(), b = new THREE.Vector3(...latLonToXYZ(to.lat, to.lon)).normalize();
    const ang = a.angleTo(b), arr = arcGeo.attributes.position.array, v = new THREE.Vector3();
    for (let i = 0; i < ARC_N; i++) {
      const t = i / (ARC_N - 1);
      if (ang < 1e-3) v.copy(a); else v.copy(a).multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang)).addScaledVector(b, Math.sin(t * ang) / Math.sin(ang));
      v.normalize().multiplyScalar(R_GLOBE * (1.01 + Math.sin(Math.PI * t) * (0.08 + ang * 0.22)));
      arr.set([v.x, v.y, v.z], i * 3);
    }
    arcGeo.attributes.position.needsUpdate = true;
    arcT = 0;
  }

  /* state: pages set targets, the orb eases toward them */
  const target = { morph: 0, x: 0, y: 0, scale: 1, rotX: 0, rotY: 0, spin: 0, opacity: 1, active: -1, region: -1, repel: 1, faceMouse: 1, ...initial };
  const cur = { ...target };
  const mouse = { x: 0, y: 0, nx: 9, ny: 9 };
  addEventListener("pointermove", (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1; mouse.y = -((e.clientY / innerHeight) * 2 - 1);
    mouse.nx = mouse.x; mouse.ny = mouse.y;
  }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.nx = 9; mouse.ny = 9; });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the shapes a sensible size on tall phone screens
    camera.position.z = 7.2 * Math.max(1, 1.05 / camera.aspect);
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = camera.aspect;
  }
  new ResizeObserver(resize).observe(canvas); resize();

  const clock = new THREE.Clock();
  let spinAcc = 0, last = 0, running = true;
  const lerp = (a, b, k) => a + (b - a) * k;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function frame() {
    const t = clock.getElapsedTime(), dt = Math.min(0.05, t - last); last = t;
    const k = 1 - Math.pow(0.0015, dt); // frame-rate independent easing
    cur.morph = lerp(cur.morph, target.morph, k * 0.9);
    for (const key of ["x", "y", "scale", "opacity", "repel", "faceMouse", "spin"]) cur[key] = lerp(cur[key], target[key], k);
    cur.rotX = lerp(cur.rotX, target.rotX, k);
    cur.rotY = cur.rotY + wrap(target.rotY - cur.rotY) * k;
    spinAcc += dt * cur.spin;
    uniforms.uTime.value = reduced ? 0 : t;
    uniforms.uMorph.value = cur.morph;
    uniforms.uActive.value = target.active;
    uniforms.uRegion.value = target.region;
    uniforms.uOpacity.value = cur.opacity;
    uniforms.uRepel.value = cur.repel;
    uniforms.uMouse.value.set(mouse.nx, mouse.ny);
    group.position.set(cur.x, cur.y, 0);
    group.scale.setScalar(cur.scale);
    // follow the cursor; with no cursor (phones, or the mouse is away) the head turns slowly on its own
    const away = mouse.nx > 5, mx = away ? (reduced ? 0 : Math.sin(t * 0.42) * 0.3) : mouse.x * 0.75, my = away ? (reduced ? 0 : Math.sin(t * 0.31) * 0.12) : mouse.y;
    group.rotation.set(cur.rotX - my * 0.22 * cur.faceMouse, cur.rotY + spinAcc + mx * 0.45 * cur.faceMouse, 0);
    // the arc is only there while the globe is
    const g = Math.max(0, 1 - Math.abs(cur.morph - 1) * 2.2);
    arcT = Math.min(1, arcT + dt * 0.7);
    const head = Math.min(1, arcT * 1.6);
    arcGeo.setDrawRange(0, Math.max(2, Math.floor(ARC_N * head)));
    arcMat.opacity = g * 0.9 * (target.active >= 0 ? 1 : 0);
    const pi = Math.min(ARC_N - 1, Math.floor((ARC_N - 1) * head));
    planeGeo.attributes.position.array.set(arcGeo.attributes.position.array.subarray(pi * 3, pi * 3 + 3));
    planeGeo.attributes.position.needsUpdate = true;
    plane.material.opacity = arcMat.opacity;
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(() => { if (running && !document.hidden && cur.opacity + target.opacity > 0.002) frame(); });
  frame();

  return {
    set(v) { Object.assign(target, v); },
    get state() { return cur; },
    setArc,
    pause(p) { running = !p; },
    // where to put a photo-made cloud (3.3 units tall, centred) so it sits exactly on a DOM rect
    fit(rect, h = 3.3) {
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      const upp = (2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360)) / ch;
      return { x: (rect.left + rect.width / 2 - cw / 2) * upp, y: (ch / 2 - (rect.top + rect.height / 2)) * upp, scale: (rect.height * upp) / h };
    },
  };
}
