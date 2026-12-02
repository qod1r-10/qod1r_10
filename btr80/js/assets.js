// Sketchfab'dan olingan haqiqiy 3D modellarni BTR ichiga joylash.
// Har bir model ixtiyoriy: yuklanmasa, mech.js dagi sxematik detallar qoladi.
//  KamAZ 740.3 — ChB corp. (CC BY 4.0) · Ilashish muftasi — Er.Praveen.Kumar (CC BY 4.0)
//  Uzatmalar qutisi — avredu (CC BY 4.0) · Differensial korpusi — Anoopbg (CC BY 4.0)
//  Kardan vali — PolyPhantom (CC BY 4.0) · Akkumulyator — NatharaQuetzl · Kardan sharniri — ravindra.mohan09
//  O'rindiq — DeWolfePilot · O't o'chirgich — Renend Studio (Sketchfab Standard)
import * as THREE from 'three';
import { KAMAZ_NAMES, KAMAZ_ISL } from './kamaztab.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const NAMES = ['kamaz', 'clutch', 'gearbox', 'diff', 'driveshaft', 'pkt', 'battery', 'ujoint', 'seat', 'ext'];

export async function loadAssets(loadBin) {
  const loader = new GLTFLoader();
  const out = {};
  await Promise.all(NAMES.map(async (n) => {
    try {
      const buf = await loadBin('models/' + n + '.glb');
      out[n] = (await loader.parseAsync(buf, '')).scene;
      out[n].traverse((o) => {
        if (o.isMesh && !o.geometry.attributes.normal) o.geometry = toCreasedNormals(o.geometry, Math.PI / 5);
      });
    } catch (e) { console.warn('Model yuklanmadi: ' + n, e); }
  }));
  return out;
}

// Modelni o'rab oluvchi guruh: model nuqtasi `pivot` guruh boshiga tushadi
function wrap(scene, { pivot, scale = 1, rot = [0, 0, 0], pos = [0, 0, 0] }) {
  const w = new THREE.Group();
  const m = scene.clone(true);
  m.position.set(-pivot[0], -pivot[1], -pivot[2]);
  w.add(m);
  w.scale.setScalar(scale);
  w.rotation.set(...rot);
  w.position.set(...pos);
  return w;
}
function paint(obj, mat, part, casing = false) {
  obj.traverse((o) => {
    if (!o.isMesh) return;
    if (mat) o.material = new THREE.MeshStandardMaterial(mat);
    o.userData.part = part;
    if (casing) o.userData.casing = true;
    o.castShadow = true; o.receiveShadow = true;
  });
  return obj;
}

// Dvigatel korpusi (dvigatel koordinatalarida: o'q +x maxovik tomonga, tirsakli val o'qi y = -0.16).
// Asl modelda maxovik radiator tomonda edi — 180° burildi (maxovik karteri uzatmalar qutisiga qaraydi).
// Har bir material-mesh orolchalarga bo'linadi va kitob bo'yicha nomlanadi (kamaztab.js); BTR-80 da alohida
// modellashtirilgan yoki dizelda bo'lmagan bo'laklar (turbinalar, ventilyator, starter, kompressor, shkivlar,
// ichki porshen va val) ko'rsatilmaydi.
function splitNamed(mesh, table) {
  const g = mesh.geometry, pos = g.attributes.position, idx = g.index, n = pos.count;
  const par = new Int32Array(n).map((_, i) => i);
  const f = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const u = (a, b) => { a = f(a); b = f(b); if (a !== b) par[a] = b; };
  const seen = new Map();
  for (let i = 0; i < n; i++) { const k = Math.round(pos.getX(i) * 1e3) + ',' + Math.round(pos.getY(i) * 1e3) + ',' + Math.round(pos.getZ(i) * 1e3); if (seen.has(k)) u(i, seen.get(k)); else seen.set(k, i); }
  const tri = idx ? idx.count / 3 : n / 3; const T = (t, k) => (idx ? idx.getX(t * 3 + k) : t * 3 + k);
  for (let t = 0; t < tri; t++) { u(T(t, 0), T(t, 1)); u(T(t, 0), T(t, 2)); }
  const box = new Map(); const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const r = f(i); let b = box.get(r); if (!b) { b = new THREE.Box3(); box.set(r, b); } b.expandByPoint(v.fromBufferAttribute(pos, i)); }
  const label = new Map();
  for (const [r, b] of box) { const c = b.getCenter(new THREE.Vector3()); let best = -1, bd = 1e9; for (const e of table) { const d = (e[0] - c.x) ** 2 + (e[1] - c.y) ** 2 + (e[2] - c.z) ** 2; if (d < bd) { bd = d; best = e[3]; } } label.set(r, best); }
  const groups = new Map();
  for (let t = 0; t < tri; t++) { const l = label.get(f(T(t, 0))); if (l < 0) continue; let a = groups.get(l); if (!a) { a = []; groups.set(l, a); } a.push(T(t, 0), T(t, 1), T(t, 2)); }
  const out = [];
  for (const [l, ix] of groups) {
    const ng = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) ng.setAttribute(k, g.attributes[k]);
    ng.setIndex(ix); const m = new THREE.Mesh(ng, mesh.material); m.name = mesh.name + '_' + l; m.userData.sub = KAMAZ_NAMES[l];
    m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale); out.push(m);
  }
  return out;
}
export function kamazCasing(scene) {
  const src = scene.clone(true);
  const list = []; src.traverse((o) => { if (o.isMesh) list.push(o); });
  for (const m of list) { const t = KAMAZ_ISL[m.name]; if (!t) continue; const parts = splitNamed(m, t); for (const p of parts) m.parent.add(p); m.parent.remove(m); }
  const w = wrap(src, { pivot: [-230, 1046, -6127], scale: 0.001, rot: [0, Math.PI / 2, 0], pos: [0.336, -0.16, -0.006] });
  w.name = 'u_engine'; w.userData.unit = true; // namoyish yoyilmasida korpus bitta bo'lak bo'lib siljiydi
  return paint(w, { color: 0x50565b, metalness: 0.55, roughness: 0.5 }, 'engine', true);
}

// Ilashish muftasi (maxovik, siquvchi disk, richaglar) — tirsakli val bilan aylanadi
export function clutchModel(scene) {
  const w = wrap(scene, { pivot: [0.435, 0.135, -0.23], scale: 0.85, rot: [0, Math.PI / 2, 0] });
  return paint(w, null, 'gearbox');
}

// Uzatmalar qutisi vallari va tishli g'ildiraklari (avtomobil g'ildiragi va amortizator olib tashlanadi)
export function gearboxGears(scene) {
  const AXES = [{ y: 8.4, z: 6.5, k: 1 }, { y: 7.4, z: 10.0, k: -0.62 }, { y: 9.4, z: 11.4, k: 0.45 }];
  const model = scene.clone(true);
  model.updateMatrixWorld(true);
  const keep = [], drop = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    const inside = c.x > -8 && c.x < 14.2 && c.y > 5 && c.y < 11 && c.z > 3 && c.z < 12.5 && Math.max(s.y, s.z) < 5.2;
    (inside ? keep : drop).push({ o, c, s });
  });
  drop.forEach(({ o }) => o.parent.remove(o));
  const pivots = AXES.map((a) => { const p = new THREE.Group(); p.position.set(0, a.y, a.z); p.userData.k = a.k; model.add(p); return p; });
  keep.forEach(({ o, c, s }) => {
    const round = Math.abs(s.y - s.z) < 0.5;
    const ax = AXES.findIndex((a) => Math.hypot(c.y - a.y, c.z - a.z) < 0.4);
    if (round && ax >= 0) {
      pivots[ax].attach(o); // dunyo holatini saqlagan holda val o'qiga ulanadi
    }
  });
  const w = new THREE.Group();
  model.position.set(-3, -8.4, -6.5);
  w.add(model);
  w.scale.setScalar(0.026);
  w.position.set(0.3, 0.07, 0);
  paint(w, null, 'gearbox');
  w.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.metalness = 0.8; o.material.roughness = 0.32; } });
  return { group: w, update(crank) { pivots.forEach((p) => { p.rotation.x = crank * p.userData.k; }); } };
}


export function diffHousing(scene) {
  const w = wrap(scene, { pivot: [136.86, 100.46, -64.4], scale: 0.0042, rot: [0, -Math.PI / 2, 0] });
  return paint(w, { color: 0x4f5458, metalness: 0.55, roughness: 0.5 }, 'axles', true);
}

// Kardan vali: a dan b gacha cho'zilgan nusxa; guruh o'z o'qi (y) atrofida aylanadi
export function driveshaftBetween(scene, a, b, thick = 0.075, uj = null) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const dir = B.clone().sub(A), len = dir.length();
  const g = new THREE.Group();
  g.position.copy(A).add(B).multiplyScalar(0.5);
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  const inner = scene.clone(true);
  inner.rotation.x = -Math.PI / 2;
  inner.scale.set(thick / 1.1, thick / 1.1, len / 7.14);
  g.add(inner);
  // Ikki uchida krestovinali kardan sharnirlari (val bilan birga aylanadi)
  if (uj) for (const sgn of [-1, 1]) {
    const j = uj.clone(true);
    const w = new THREE.Group();
    w.add(j);
    w.rotation.z = Math.PI / 2; // model x o'qi -> val o'qi (y)
    w.scale.setScalar(thick * 7.5);
    w.position.y = sgn * (len / 2 - thick * 0.6);
    g.add(w);
  }
  g.userData.spinShaft = true;
  paint(g, null, 'shafts');
  return g;
}


// Akkumulyator batareyasi (uzunligi ≈0.5 m)
export function batteryModel(scene) {
  return paint(wrap(scene, { pivot: [0, 0.35, 0], scale: 0.053 }), null, 'battery');
}


// Yuk mashinasi o'rindig'i (asosi y=0 da, yuzi +x ga — mashina oldiga qaraydi)
export function seatModel(scene, scale = 0.0037, part = 'driver') {
  return paint(wrap(scene, { pivot: [0, 401.6, 0], scale, rot: [0, Math.PI / 2, 0] }), null, part);
}
// Yonilg'i baki o'rniga harbiy kanistr shaklidagi bak (zaytun rangida)
// Qo'l o't o'chirgichi (balandligi ≈0.5 m)
export function extModel(scene) {
  return paint(wrap(scene, { pivot: [0, -1.81, 0], scale: 0.16 }), null, 'fire');
}

