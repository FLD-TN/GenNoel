// Dựng model Blockbench (.bbmodel, ModelEngine) và model item Java (.json) bằng three.js, chỉ để chụp ảnh xoay.
// File model gốc là hàng mua: không đưa lên web, web chỉ nhận ảnh đã chụp (tools/models/render.sh).
import * as THREE from '/node_modules/three/build/three.module.js';

const RAD = Math.PI / 180;

// Góc mặt nhìn từ ngoài vào: [trên-trái, trên-phải, dưới-phải, dưới-trái], giống Blockbench / Minecraft
function corners(f, x1, y1, z1, x2, y2, z2) {
  switch (f) {
    case 'north': return [[x2, y2, z1], [x1, y2, z1], [x1, y1, z1], [x2, y1, z1]];
    case 'south': return [[x1, y2, z2], [x2, y2, z2], [x2, y1, z2], [x1, y1, z2]];
    case 'east': return [[x2, y2, z2], [x2, y2, z1], [x2, y1, z1], [x2, y1, z2]];
    case 'west': return [[x1, y2, z1], [x1, y2, z2], [x1, y1, z2], [x1, y1, z1]];
    case 'up': return [[x1, y2, z1], [x2, y2, z1], [x2, y2, z2], [x1, y2, z2]];
    case 'down': return [[x1, y1, z2], [x2, y1, z2], [x2, y1, z1], [x1, y1, z1]];
  }
}
const NORMAL = { north: [0, 0, -1], south: [0, 0, 1], east: [1, 0, 0], west: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };

// uv mặc định của model Java khi mặt không ghi uv
function autoUV(f, a, b) {
  switch (f) {
    case 'north': return [16 - b[0], 16 - b[1], 16 - a[0], 16 - a[1]];
    case 'south': return [a[0], 16 - b[1], b[0], 16 - a[1]];
    case 'east': return [16 - b[2], 16 - b[1], 16 - a[2], 16 - a[1]];
    case 'west': return [a[2], 16 - b[1], b[2], 16 - a[1]];
    case 'up': return [a[0], a[2], b[0], b[2]];
    case 'down': return [a[0], 16 - b[2], b[0], 16 - a[2]];
  }
}

// 1 khối -> geometry (gốc toạ độ = origin của khối)
function cubeGeometry(el, texSizes, inflate = 0) {
  const o = el.origin || [0, 0, 0];
  const a = el.from;
  const b = el.to;
  const x1 = a[0] - inflate - o[0], y1 = a[1] - inflate - o[1], z1 = a[2] - inflate - o[2];
  const x2 = b[0] + inflate - o[0], y2 = b[1] + inflate - o[1], z2 = b[2] + inflate - o[2];
  const pos = [], nor = [], uv = [], idx = [];
  const groups = [];
  for (const f of ['north', 'south', 'east', 'west', 'up', 'down']) {
    const face = el.faces?.[f];
    if (!face || face.texture === null || face.texture === undefined) continue;
    const ti = face.texture;
    const [tw, th] = texSizes[ti] || texSizes[0];
    const u = face.uv || autoUV(f, a, b);
    if (u[0] === u[2] && u[1] === u[3]) continue;
    const c = corners(f, x1, y1, z1, x2, y2, z2);
    if (f === 'north' || f === 'south' ? x1 === x2 || y1 === y2 : f === 'east' || f === 'west' ? z1 === z2 || y1 === y2 : x1 === x2 || z1 === z2) {
      // mặt phẳng dẹt (độ dày 0) vẫn vẽ: dùng 2 mặt
    }
    const uvs = [[u[0], u[1]], [u[2], u[1]], [u[2], u[3]], [u[0], u[3]]];
    const steps = ((face.rotation || 0) / 90) & 3;
    const base = pos.length / 3;
    for (let i = 0; i < 4; i++) {
      pos.push(...c[i]);
      nor.push(...NORMAL[f]);
      const t = uvs[(i - steps + 4) % 4];
      uv.push(t[0] / tw, 1 - t[1] / th);
    }
    const start = idx.length;
    idx.push(base, base + 3, base + 1, base + 1, base + 3, base + 2);
    groups.push([start, 6, ti]);
  }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  for (const [s, n, ti] of groups) g.addGroup(s, n, ti);
  return g;
}

function loadTex(src) {
  return new Promise((res, rej) => {
    new THREE.TextureLoader().load(src, (t) => {
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
      t.generateMipmaps = false;
      t.colorSpace = THREE.SRGBColorSpace;
      res(t);
    }, undefined, rej);
  });
}

function materials(texs, names) {
  return texs.map((t, i) => {
    const glow = /_e(\.png)?$/i.test(names[i] || '');
    return glow
      ? new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.1, side: THREE.DoubleSide })
      : new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.1, side: THREE.DoubleSide });
  });
}

// ---- Molang tối giản cho khung hình động (đủ cho idle) ----
const M = {
  sin: (d) => Math.sin(d * RAD), cos: (d) => Math.cos(d * RAD), abs: Math.abs, floor: Math.floor, ceil: Math.ceil,
  round: Math.round, sqrt: Math.sqrt, pow: Math.pow, min: Math.min, max: Math.max, pi: Math.PI,
  clamp: (v, a, b) => Math.min(b, Math.max(a, v)), lerp: (a, b, t) => a + (b - a) * t, random: () => 0.5,
  mod: (a, b) => a % b,
};
function molang(v, t) {
  if (typeof v === 'number') return v;
  const s = String(v).trim();
  if (!s) return 0;
  const n = Number(s);
  if (!Number.isNaN(n)) return n;
  try {
    const expr = s.replace(/math\./gi, 'M.').replace(/\b(q|query)\.(anim_time|life_time)\b/gi, 't')
      .replace(/\b(q|query|v|variable|c|context|t|temp)\.\w+/gi, '0');
    return Number(new Function('M', 't', `return (${expr});`)(M, t)) || 0;
  } catch { return 0; }
}
function channelValue(kfs, t) {
  const list = kfs.slice().sort((x, y) => x.time - y.time);
  const val = (k) => { const p = k.data_points[0]; return [molang(p.x, t), molang(p.y, t), molang(p.z, t)]; };
  if (t <= list[0].time) return val(list[0]);
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i], b = list[i + 1];
    if (t >= a.time && t <= b.time) {
      const k = (t - a.time) / (b.time - a.time || 1);
      const va = val(a), vb = val(b);
      return va.map((x, j) => x + (vb[j] - x) * k);
    }
  }
  return val(list[list.length - 1]);
}

// .bbmodel -> Group (đơn vị = pixel, 16 = 1 block)
export async function loadBBModel(json, { anim, time = 0, hide = [] } = {}) {
  const res = json.resolution || { width: 16, height: 16 };
  const texSizes = json.textures.map((t) => [t.uv_width || res.width, t.uv_height || res.height]);
  const texs = await Promise.all(json.textures.map((t) => loadTex(t.source)));
  const mats = materials(texs, json.textures.map((t) => t.name));
  const els = new Map(json.elements.map((e) => [e.uuid, e]));
  const groupsById = new Map((json.groups || []).map((g) => [g.uuid, g]));
  const bones = new Map();
  const skip = new Set(['hitbox', 'shadow', ...hide]);

  function build(node, parent, porigin) {
    if (typeof node === 'string') {
      const el = els.get(node);
      if (!el || (el.type && el.type !== 'cube') || el.export === false) return;
      const geo = cubeGeometry(el, texSizes, el.inflate || 0);
      if (!geo) return;
      const mesh = new THREE.Mesh(geo, mats);
      const o = el.origin || [0, 0, 0];
      mesh.position.set(o[0] - porigin[0], o[1] - porigin[1], o[2] - porigin[2]);
      const r = el.rotation || [0, 0, 0];
      mesh.rotation.order = 'ZYX';
      mesh.rotation.set(r[0] * RAD, r[1] * RAD, r[2] * RAD);
      parent.add(mesh);
      return;
    }
    const g = { ...(groupsById.get(node.uuid) || {}), ...node };
    const nm = String(g.name).toLowerCase();
    // ob_ = hitbox phụ của ModelEngine (không hiện trong game)
    if (skip.has(nm) || nm.startsWith('ob_') || g.export === false) return;
    const obj = new THREE.Group();
    obj.name = g.name;
    const o = g.origin || [0, 0, 0];
    obj.position.set(o[0] - porigin[0], o[1] - porigin[1], o[2] - porigin[2]);
    const r = g.rotation || [0, 0, 0];
    obj.rotation.order = 'ZYX';
    obj.rotation.set(r[0] * RAD, r[1] * RAD, r[2] * RAD);
    parent.add(obj);
    bones.set(g.uuid, obj);
    for (const c of g.children || []) build(c, obj, o);
  }
  const root = new THREE.Group();
  for (const n of json.outliner) build(n, root, [0, 0, 0]);

  const a = anim && (json.animations || []).find((x) => x.name === anim);
  if (a) {
    for (const [uuid, an] of Object.entries(a.animators || {})) {
      const bone = bones.get(uuid) || [...bones.values()].find((b) => b.name === an.name);
      if (!bone || !an.keyframes?.length) continue;
      for (const ch of ['rotation', 'position', 'scale']) {
        const kfs = an.keyframes.filter((k) => k.channel === ch);
        if (!kfs.length) continue;
        const [x, y, z] = channelValue(kfs, time);
        if (ch === 'rotation') {
          bone.rotation.x -= x * RAD;
          bone.rotation.y -= y * RAD;
          bone.rotation.z += z * RAD;
        } else if (ch === 'position') {
          bone.position.x -= x;
          bone.position.y += y;
          bone.position.z += z;
        } else {
          bone.scale.set(x || 1, y || 1, z || 1);
        }
      }
    }
  }
  return root;
}

// model item Java (.json): textures["0"] = "ns:item/ten" -> file ten.png cùng thư mục
export async function loadJavaModel(json, base) {
  const keys = Object.keys(json.textures).filter((k) => k !== 'particle');
  const files = keys.map((k) => base + json.textures[k].split('/').pop() + '.png');
  const texs = await Promise.all(files.map(loadTex));
  const mats = materials(texs, files);
  const texSizes = keys.map(() => [16, 16]);
  const root = new THREE.Group();
  // khối sau phồng ra rất ít để 2 mặt trùng nhau (ruy băng sát mặt hộp) không bị sọc
  json.elements.forEach((e, n) => {
    const r = e.rotation;
    const el = {
      from: e.from, to: e.to, origin: r ? r.origin : [8, 8, 8], faces: {},
    };
    for (const [f, face] of Object.entries(e.faces || {})) {
      el.faces[f] = { uv: face.uv, rotation: face.rotation, texture: keys.indexOf(String(face.texture).replace('#', '')) };
    }
    const geo = cubeGeometry(el, texSizes, n * 0.012);
    if (!geo) return;
    const mesh = new THREE.Mesh(geo, mats);
    mesh.position.set(...el.origin);
    if (r && r.angle) mesh.rotation[r.axis] = r.angle * RAD;
    root.add(mesh);
  });
  root.position.set(-8, 0, -8);
  const wrap = new THREE.Group();
  wrap.add(root);
  return wrap;
}
