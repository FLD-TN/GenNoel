// Cảnh 3D: các khu của map Noel dựng từ file .bin (tools/mesh.py), tuyết rơi, đèn phát sáng, camera bay giữa các khu.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const SKY = new THREE.Color('#1a2c4d');

// Đọc file NVOX: bảng màu + danh sách mặt đã gộp
function parseVox(buf) {
  const dv = new DataView(buf);
  const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
  if (magic !== 'NVOX') throw new Error('bad model file');
  const P = dv.getUint16(6, true);
  const origin = [dv.getInt16(8, true), dv.getInt16(10, true), dv.getInt16(12, true)];
  const pal = [];
  let o = 14;
  for (let i = 0; i < P; i++, o += 4) {
    pal.push([dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3)]);
  }
  const Q = dv.getUint32(o, true);
  o += 4;
  return { pal, origin, Q, dv, o };
}

const OTHER = [[1, 2], [0, 2], [0, 1]];
const CROSS = [1, -1, 1];

// Dựng 2 BufferGeometry (khối đặc, kính) từ danh sách mặt
function buildGeometry({ pal, Q, dv, o }) {
  const count = [0, 0];
  for (let i = 0, p = o; i < Q; i++, p += 10) count[pal[dv.getUint8(p + 9)][3] & 1]++;
  const parts = count.map((n) => ({
    pos: new Int16Array(n * 12),
    nor: new Int8Array(n * 12),
    col: new Uint8Array(n * 16),
    idx: new Uint32Array(n * 6),
    q: 0,
  }));
  const base = [0, 0, 0];
  const eu = [0, 0, 0];
  const ev = [0, 0, 0];
  for (let i = 0, p = o; i < Q; i++, p += 10) {
    base[0] = dv.getInt16(p, true);
    base[1] = dv.getInt16(p + 2, true);
    base[2] = dv.getInt16(p + 4, true);
    const w = dv.getUint8(p + 6);
    const h = dv.getUint8(p + 7);
    const d = dv.getUint8(p + 8);
    const c = pal[dv.getUint8(p + 9)];
    const axis = d >> 1;
    const sign = d & 1 ? -1 : 1;
    const [ua, va] = OTHER[axis];
    if (sign > 0) base[axis] += 1;
    eu[0] = eu[1] = eu[2] = 0;
    ev[0] = ev[1] = ev[2] = 0;
    eu[ua] = w;
    ev[va] = h;
    const part = parts[c[3] & 1];
    const q = part.q++;
    const v0 = q * 4;
    for (let k = 0; k < 4; k++) {
      const bu = k === 1 || k === 2 ? 1 : 0;
      const bv = k >= 2 ? 1 : 0;
      const pi = (v0 + k) * 3;
      part.pos[pi] = base[0] + eu[0] * bu + ev[0] * bv;
      part.pos[pi + 1] = base[1] + eu[1] * bu + ev[1] * bv;
      part.pos[pi + 2] = base[2] + eu[2] * bu + ev[2] * bv;
      part.nor[pi] = axis === 0 ? sign * 127 : 0;
      part.nor[pi + 1] = axis === 1 ? sign * 127 : 0;
      part.nor[pi + 2] = axis === 2 ? sign * 127 : 0;
      const ci = (v0 + k) * 4;
      part.col[ci] = c[0];
      part.col[ci + 1] = c[1];
      part.col[ci + 2] = c[2];
      part.col[ci + 3] = c[3] & 2 ? 255 : 0;
    }
    const ii = q * 6;
    if (CROSS[axis] * sign > 0) {
      part.idx.set([v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3], ii);
    } else {
      part.idx.set([v0, v0 + 2, v0 + 1, v0, v0 + 3, v0 + 2], ii);
    }
  }
  return parts.map((part) => {
    if (!part.q) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(part.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(part.nor, 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(part.col, 4, true));
    g.setIndex(new THREE.BufferAttribute(part.idx, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  });
}

// Lambert + nhiễu theo từng block và từng "pixel" 1/16 block để mặt phẳng trông như có texture.
// Kênh alpha của màu = block phát sáng.
function blockMaterial(opts = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...opts });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp;\nvarying vec3 vN;\nvarying float vGlow;')
      .replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvN = normal;\nvGlow = color.a;'
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vWp;
varying vec3 vN;
varying float vGlow;
float h31(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
vec3 cell = floor(vWp - vN * 0.01);
vec3 px = floor((vWp - vN * 0.01) * 8.0);
float n = (h31(cell) - 0.5) * 0.10 + (h31(px) - 0.5) * 0.12;
diffuseColor.rgb *= 1.0 + n;
diffuseColor.a = opacity;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow * 1.6;'
      );
  };
  return m;
}

// Tuyết rơi quanh camera
function makeSnow(n) {
  const g = new THREE.BufferGeometry();
  const p = new Float32Array(n * 3);
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    p[i * 3] = Math.random();
    p[i * 3 + 1] = Math.random();
    p[i * 3 + 2] = Math.random();
    s[i] = Math.random();
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(s, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uCenter: { value: new THREE.Vector3() },
      uSize: { value: 160 },
      uScale: { value: 1 },
    },
    vertexShader: `
uniform float uTime; uniform vec3 uCenter; uniform float uSize; uniform float uScale;
attribute float seed; varying float vA;
void main(){
  vec3 p = position;
  p.y = fract(p.y - uTime * (0.025 + seed * 0.02));
  p.x = fract(p.x + sin(uTime * 0.6 + seed * 6.28) * 0.004 + uTime * 0.004);
  vec3 w = uCenter + (p - 0.5) * vec3(uSize, uSize * 0.6, uSize);
  vec4 mv = modelViewMatrix * vec4(w, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.5 + seed * 2.5) * uScale * (60.0 / -mv.z);
  vA = 0.55 + seed * 0.45;
}`,
    fragmentShader: `
varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vec3(0.95, 0.97, 1.0), vA * smoothstep(0.5, 0.1, d));
}`,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  return pts;
}

export class NoelScene {
  constructor(canvas, { zones, lowPower = false, reducedMotion = false, onFrame, onInteract } = {}) {
    this.canvas = canvas;
    this.zones = zones;
    this.lowPower = lowPower;
    this.reducedMotion = reducedMotion;
    this.onFrame = onFrame;
    this.onInteract = onInteract;
    this.cache = new Map();
    this.shown = [];
    this.zoneId = null;
    this.running = false;

    const r = (this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !lowPower,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: new URLSearchParams(location.search).has('shot'),
    }));
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;

    const scene = (this.scene = new THREE.Scene());
    scene.background = SKY;
    scene.fog = new THREE.FogExp2(SKY, 0.0042);
    scene.add(new THREE.HemisphereLight('#c9dcff', '#3a4a6e', 2.1));
    const moon = new THREE.DirectionalLight('#dfe9ff', 1.6);
    moon.position.set(-0.6, 1, 0.35);
    scene.add(moon);

    this.camera = new THREE.PerspectiveCamera(40, 1, 1, 4000);
    // Chuột trái kéo = xoay, chuột phải kéo = dời, lăn = phóng to (chỉ khi đã bấm vào bản đồ). Cảm ứng: 1 ngón xoay, 2 ngón phóng to.
    const c = (this.controls = new OrbitControls(this.camera, canvas));
    c.enableDamping = true;
    c.dampingFactor = 0.08;
    c.rotateSpeed = 0.6;
    c.zoomSpeed = 1.1;
    c.panSpeed = 0.8;
    c.screenSpacePanning = false;
    c.minPolarAngle = 0.12;
    c.maxPolarAngle = 1.48;
    c.autoRotateSpeed = 0.5;
    c.autoRotate = !reducedMotion;
    c.enableZoom = false;
    c.addEventListener('start', () => {
      this.fly = null;
      if (c.autoRotate) c.autoRotate = false;
      this.onInteract?.();
    });
    this.target = c.target;
    this.fly = null;

    this.matSolid = blockMaterial();
    this.matGlass = blockMaterial({ transparent: true, opacity: 0.42, depthWrite: false });

    this.snow = makeSnow(lowPower ? 1500 : 4000);
    scene.add(this.snow);

    if (!lowPower) {
      this.composer = new EffectComposer(r);
      this.composer.addPass(new RenderPass(scene, this.camera));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.5, 0.82);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }

    this.timer = new THREE.Timer();
    this.timer.connect(document);
    this._v = new THREE.Vector3();
    this.resize();
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(canvas);
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.snow.material.uniforms.uScale.value = h / 700;
    this.renderOnce();
  }

  async loadZone(id) {
    if (this.cache.has(id)) return this.cache.get(id);
    const z = this.zones[id];
    const res = await fetch(z.file);
    if (!res.ok) throw new Error('missing ' + z.file);
    let buf = await res.arrayBuffer();
    const head = new Uint8Array(buf, 0, 2);
    if (head[0] === 0x1f && head[1] === 0x8b) {
      // file .gz (máy chủ tĩnh không nén .bin): giải nén ngay trong trình duyệt
      const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'));
      buf = await new Response(stream).arrayBuffer();
    }
    const vox = parseVox(buf);
    const [solid, glass] = buildGeometry(vox);
    const group = new THREE.Group();
    if (solid) group.add(new THREE.Mesh(solid, this.matSolid));
    if (glass) {
      const gm = new THREE.Mesh(glass, this.matGlass);
      gm.renderOrder = 1;
      group.add(gm);
    }
    group.position.set(...vox.origin);
    group.visible = false;
    this.scene.add(group);
    this.cache.set(id, group);
    return group;
  }

  // Chuyển sang khu id; camera đặt theo z.view: [tâm x y z, khoảng cách, độ cao (rad), góc bắt đầu (rad)]
  async show(id) {
    const z = this.zones[id];
    const parts = z.parts || [id];
    const groups = await Promise.all(parts.map((p) => this.loadZone(p)));
    this.shown.forEach((g) => (g.visible = false));
    groups.forEach((g) => (g.visible = true));
    this.shown = groups;
    this.zoneId = id;
    this.home = z.view;
    this.scene.fog.density = z.fog ?? 0.0042;
    this.matGlass.opacity = z.glass ?? 0.42;
    this.reset(true);
  }

  // Về góc nhìn ban đầu của khu (instant = không bay)
  reset(instant = false) {
    const [tx, ty, tz, dist, elev, start] = this.home;
    const c = this.controls;
    c.minDistance = Math.max(12, dist * 0.08);
    c.maxDistance = dist * 1.7;
    const pos = new THREE.Vector3(
      tx + Math.cos(start) * Math.cos(elev) * dist,
      ty + Math.sin(elev) * dist,
      tz + Math.sin(start) * Math.cos(elev) * dist
    );
    this.goTo(new THREE.Vector3(tx, ty, tz), pos, instant);
    this.snow.material.uniforms.uSize.value = Math.max(120, Math.min(dist * 1.2, 600));
  }

  // Bay tới nhìn điểm (x y z) từ khoảng cách dist, giữ hướng đang nhìn
  focus(x, y, z, dist) {
    const t = new THREE.Vector3(x, y, z);
    const dir = this.camera.position.clone().sub(this.target).normalize();
    if (dir.y < 0.45) { dir.y = 0.45; dir.normalize(); }
    this.goTo(t, t.clone().add(dir.multiplyScalar(dist)), this.reducedMotion);
  }

  goTo(target, pos, instant) {
    if (instant) {
      this.fly = null;
      this.target.copy(target);
      this.camera.position.copy(pos);
      this.camera.lookAt(target);
      this.controls.update();
      this.renderOnce();
    } else {
      this.fly = { t0: this.target.clone(), p0: this.camera.position.clone(), t1: target, p1: pos, k: 0 };
    }
  }

  // Nút xoay: góc (rad) quanh tâm đang nhìn
  rotateBy(a) {
    const off = this.camera.position.clone().sub(this.target);
    off.applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
    this.goTo(this.target.clone(), this.target.clone().add(off), this.reducedMotion);
  }

  // Nút phóng to / thu nhỏ: f < 1 = lại gần
  zoomBy(f) {
    const c = this.controls;
    const off = this.camera.position.clone().sub(this.target);
    const d = THREE.MathUtils.clamp(off.length() * f, c.minDistance, c.maxDistance);
    this.goTo(this.target.clone(), this.target.clone().add(off.setLength(d)), this.reducedMotion);
  }

  // Toạ độ màn hình (px trong canvas) của 1 điểm, null nếu ở sau camera
  project(x, y, z) {
    const v = this._v.set(x, y, z).project(this.camera);
    if (v.z > 1) return null;
    return [(v.x + 1) / 2 * this.canvas.clientWidth, (1 - v.y) / 2 * this.canvas.clientHeight];
  }

  frame() {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.1);
    const t = this.timer.getElapsed();
    if (!this.reducedMotion) this.snow.material.uniforms.uTime.value = t;
    if (this.fly) {
      const f = this.fly;
      f.k = Math.min(1, f.k + dt / 0.9);
      const e = f.k < 0.5 ? 4 * f.k ** 3 : 1 - (-2 * f.k + 2) ** 3 / 2;
      this.target.lerpVectors(f.t0, f.t1, e);
      this.camera.position.lerpVectors(f.p0, f.p1, e);
      if (f.k >= 1) this.fly = null;
    }
    this.controls.update(dt);
    this.snow.material.uniforms.uCenter.value.copy(this.target);
    this.draw();
    this.onFrame?.();
  }

  draw() {
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  renderOnce() {
    if (this.shown.length && !this.running) { this.draw(); this.onFrame?.(); }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.renderer.setAnimationLoop(() => this.frame());
  }

  stop() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }
}
