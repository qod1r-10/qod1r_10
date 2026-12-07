// Ichki mexanizmlar: dvigatel (krivoship-shatun va gaz taqsimlash), ilashish muftasi va uzatmalar qutisi,
// taqsimlash qutisi, ko'prik differensiali. Har biri update(crank, wheel) bilan harakatlanadi.
// Korpus detallari userData.casing = true — "Kesim" rejimida ular qirqiladi.
import * as THREE from 'three';
import { buildV8 } from './engine3d.js';
import { clutchModel, gearboxGears, diffHousing } from './assets.js';

const Y = new THREE.Vector3(0, 1, 0);
const COL = {
  cast: 0x6f7377, castDark: 0x55595d, steel: 0xc9ccd0, bright: 0xe2e4e6, brass: 0xc9a24a,
  gear: 0xa7adb3, gearDark: 0x7d848b, alu: 0xb9bdc0, red: 0x9b3b2c,
};
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.85, roughness: 0.32, ...o });

function mesh(geo, color, o) { return new THREE.Mesh(geo, mat(color, o)); }
function cylX(r, len, color, seg = 20) { const m = mesh(new THREE.CylinderGeometry(r, r, len, seg), color); m.rotation.z = Math.PI / 2; return m; }

const gearCache = new Map();
function gearGeo(r, width, teeth) {
  const key = r + '|' + width + '|' + teeth;
  if (gearCache.has(key)) return gearCache.get(key);
  const depth = Math.min(0.018, r * 0.16);
  const shape = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const ph = i % 4;
    const rr = ph === 1 || ph === 2 ? r : r - depth;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, Math.max(0.012, r * 0.22), 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 4 });
  g.translate(0, 0, -width / 2);
  gearCache.set(key, g);
  return g;
}
// axis: 'x' | 'y' | 'z' — g'ildirak aylanish o'qi
function gear(r, width, axis, color = COL.gear) {
  const teeth = Math.max(10, Math.round(r * 260));
  const inner = mesh(gearGeo(r, width, teeth), color, { flatShading: true });
  const g = new THREE.Group();
  if (axis === 'x') inner.rotation.y = Math.PI / 2;
  if (axis === 'y') inner.rotation.x = Math.PI / 2;
  g.add(inner);
  g.userData.axis = axis;
  return g;
}
const spin = (g, a) => { g.rotation[g.userData.axis] = a; };

function casing(m) { m.userData.casing = true; return m; }

/* ================= DVIGATEL (KamAZ-7403, V8 90°) ================= */
const S = (o, n) => { o.userData.sub = n; return o; }; // detal nomi (subs.js)
export function buildEngine(v8, kamaz) {
  if (v8) return buildV8(v8, kamaz);
  const root = new THREE.Group();
  const block = new THREE.Group(), crankG = new THREE.Group(), valve = new THREE.Group();
  root.add(block, crankG, valve);
  const AX = new THREE.Vector3(0, -0.16, 0); // tirsakli val o'qi
  crankG.position.copy(AX);
  const R = 0.055, L = 0.19;              // krivoship radiusi, shatun uzunligi
  const BANK = [new THREE.Vector3(0, Math.SQRT1_2, Math.SQRT1_2), new THREE.Vector3(0, Math.SQRT1_2, -Math.SQRT1_2)];
  const THROWS = [-0.33, -0.11, 0.11, 0.33];
  const PHASE = [0, Math.PI / 2, Math.PI * 1.5, Math.PI]; // krestsimon tirsakli val

  // --- korpus (silindrlar bloki, kallaklar, karter) ---
  const castM = (c) => mat(c, { metalness: 0.55, roughness: 0.55 });
  BANK.forEach((d) => {
    const q = new THREE.Quaternion().setFromUnitVectors(Y, d);
    const cyl = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.22, 0.2), castM(COL.cast));
    cyl.quaternion.copy(q); cyl.position.copy(AX).addScaledVector(d, 0.2);
    block.add(casing(cyl));
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.09, 0.22), castM(COL.castDark));
    head.quaternion.copy(q); head.position.copy(AX).addScaledVector(d, 0.355);
    block.add(casing(head));
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 0.17), castM(COL.red));
    cover.quaternion.copy(q); cover.position.copy(AX).addScaledVector(d, 0.42);
    block.add(casing(cover));
  });
  const crankcase = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.2, 0.5), castM(COL.cast));
  crankcase.position.set(0, -0.12, 0); block.add(casing(crankcase));
  const pan = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.12, 0.42), castM(COL.castDark));
  pan.position.set(0, -0.28, 0); block.add(casing(pan));
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.42), castM(COL.castDark));
  front.position.set(-0.54, -0.02, 0); block.add(casing(front));
  block.traverse((o) => { if (o.isMesh) o.userData.part = 'engine'; });

  // --- tirsakli val va maxovik ---
  const main = cylX(0.028, 1.12, COL.bright); crankG.add(main);
  THROWS.forEach((x, i) => {
    const a = PHASE[i];
    const py = Math.cos(a) * R, pz = Math.sin(a) * R;
    for (const dx of [-0.065, 0.065]) {
      const web = mesh(new THREE.BoxGeometry(0.025, 0.12, 0.07), COL.steel);
      web.position.set(x + dx, py / 2, pz / 2);
      web.rotation.x = a;
      crankG.add(web);
    }
    const pin = cylX(0.024, 0.13, COL.bright); pin.position.set(x, py, pz); crankG.add(pin);
  });
  const fly = cylX(0.2, 0.045, COL.steel, 40); fly.position.x = 0.6; crankG.add(fly);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 60), mat(COL.gearDark)); ring.rotation.y = Math.PI / 2; ring.position.x = 0.6; crankG.add(ring);
  const pul = cylX(0.07, 0.04, COL.castDark); pul.position.x = -0.6; crankG.add(pul);
  crankG.traverse((o) => { if (o.isMesh) o.userData.part = 'crank'; });

  // --- porshenlar va shatunlar ---
  const pistons = [];
  const pGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.075, 24);
  const rGeo = new THREE.CylinderGeometry(0.012, 0.016, 1, 10);
  THROWS.forEach((x, i) => {
    BANK.forEach((d, b) => {
      const p = new THREE.Mesh(pGeo, mat(COL.alu, { metalness: 0.7, roughness: 0.35 }));
      p.quaternion.setFromUnitVectors(Y, d);
      const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.004, 4, 24), mat(COL.gearDark));
      ringL.rotation.x = Math.PI / 2; ringL.position.y = 0.02; p.add(ringL);
      const rod = new THREE.Mesh(rGeo, mat(COL.steel));
      p.userData.part = rod.userData.part = ringL.userData.part = 'crank';
      root.add(p, rod);
      pistons.push({ p, rod, d, x: x + (b ? 0.035 : -0.035), a: PHASE[i] });
    });
  });

  // --- gaz taqsimlash: taqsimlash vali va klapanlar ---
  const cam = cylX(0.02, 1.02, COL.bright); cam.position.set(0, 0.02, 0); valve.add(cam);
  const lobes = [];
  THROWS.forEach((x) => {
    for (const dx of [-0.05, 0.05]) {
      const lobe = mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 3), COL.steel);
      lobe.rotation.z = Math.PI / 2; lobe.position.set(x + dx, 0.02, 0); valve.add(lobe); lobes.push(lobe);
    }
  });
  const valves = [];
  pistons.forEach((ps, k) => {
    for (const [dx, ex] of [[-0.022, 0], [0.022, 1]]) {
      const v = new THREE.Group();
      const stem = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.1, 8), COL.bright); stem.position.y = 0.05; v.add(stem);
      const head = mesh(new THREE.CylinderGeometry(0.02, 0.012, 0.008, 16), ex ? COL.brass : COL.bright); v.add(head);
      const spring = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.003, 4, 12), mat(COL.gearDark)); spring.rotation.x = Math.PI / 2; spring.position.y = 0.085; v.add(spring);
      v.quaternion.setFromUnitVectors(Y, ps.d);
      valve.add(v);
      valves.push({ v, base: AX.clone().addScaledVector(ps.d, 0.305).add(new THREE.Vector3(ps.x + dx, 0, 0)), d: ps.d, ph: ps.a + (k % 2) * Math.PI / 2 + (ex ? Math.PI * 0.6 : 0) });
    }
  });
  valve.traverse((o) => { if (o.isMesh) o.userData.part = 'valvetrain'; });

  const tmp = new THREE.Vector3(), pinW = new THREE.Vector3(), dir = new THREE.Vector3();
  function update(crank) {
    crankG.rotation.x = crank;
    for (const ps of pistons) {
      const ang = ps.a + crank;
      pinW.set(ps.x, Math.cos(ang) * R, Math.sin(ang) * R);
      const along = pinW.y * ps.d.y + pinW.z * ps.d.z;
      const perp2 = pinW.y * pinW.y + pinW.z * pinW.z - along * along;
      const s = along + Math.sqrt(L * L - perp2);
      ps.p.position.copy(AX).addScaledVector(ps.d, s + 0.03); ps.p.position.x = ps.x;
      tmp.copy(AX).addScaledVector(ps.d, s); tmp.x = ps.x;
      pinW.add(AX);
      dir.subVectors(tmp, pinW);
      ps.rod.position.copy(pinW).addScaledVector(dir, 0.5);
      ps.rod.scale.y = dir.length();
      ps.rod.quaternion.setFromUnitVectors(Y, dir.normalize());
    }
    cam.rotation.x = crank / 2;
    lobes.forEach((l, i) => { l.rotation.x = crank / 2 + i; });
    for (const v of valves) {
      const lift = Math.pow(Math.max(0, Math.sin(crank / 2 + v.ph)), 4) * 0.022;
      v.v.position.copy(v.base).addScaledVector(v.d, -lift);
    }
  }
  update(0);
  return { root, update };
}

/* ================= ILASHISH MUFTASI VA UZATMALAR QUTISI ================= */
export function buildGearbox(A = {}) {
  const root = new THREE.Group();
  const castM = (c) => mat(c, { metalness: 0.55, roughness: 0.55 });
  // KamAZ-14 tipida: ilashish muftasi karteri (qo'ng'iroq), qovurg'ali karter va uzatmalarni ulash mexanizmi qopqog'i
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.24, 32), castM(COL.cast)); bell.rotation.z = Math.PI / 2; bell.position.x = -0.15; root.add(S(casing(bell), 'Ilashish muftasi karteri'));
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.36), castM(COL.cast)); box.position.x = 0.27; root.add(S(casing(box), 'Uzatmalar qutisi karteri'));
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.22), castM(COL.red)); top.position.set(0.27, 0.245, 0); root.add(S(casing(top), 'Uzatmalarni almashtirish mexanizmi'));
  // uzatmalarni ulash mexanizmi: qisqa richag; uni haydovchi o'rnidagi dastak tortqi orqali buradi (model.js)
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.03), mat(COL.castDark)); arm.position.set(0.27, 0.31, -0.05); arm.rotation.x = 0.4; root.add(S(arm, 'Uzatmalarni almashtirish mexanizmi'));
  const pivotB = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 14), mat(COL.castDark)); pivotB.position.set(0.27, 0.27, 0); root.add(S(pivotB, 'Uzatmalarni almashtirish mexanizmi'));

  // ilashish muftasi: yetaklanuvchi disk va bosim diski
  const clutch = new THREE.Group(); clutch.position.x = -0.16; root.add(S(clutch, 'Ilashish muftasi (disklar)'));
  const disc = cylX(0.2, 0.018, 0x8a6a3a, 40); disc.material.metalness = 0.1; disc.material.roughness = 0.8; clutch.add(disc);
  const plate = cylX(0.19, 0.03, COL.steel, 40); plate.position.x = -0.04; clutch.add(plate);
  for (let i = 0; i < 6; i++) { const s = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), COL.brass); const a = i / 6 * Math.PI * 2; s.rotation.z = Math.PI / 2; s.position.set(-0.08, Math.cos(a) * 0.13, Math.sin(a) * 0.13); clutch.add(s); }

  // vallar
  const IN_Y = 0.07, CT_Y = -0.1, D = IN_Y - CT_Y;
  const inShaft = cylX(0.02, 0.62, COL.bright); inShaft.position.set(0.2, IN_Y, 0); root.add(S(inShaft, "Uzatmalar qutisi vallari va tishli g'ildiraklari"));
  const ctShaft = cylX(0.02, 0.5, COL.bright); ctShaft.position.set(0.27, CT_Y, 0); root.add(S(ctShaft, "Uzatmalar qutisi vallari va tishli g'ildiraklari"));
  const pairs = [];
  const RM = [0.06, 0.1, 0.085, 0.07, 0.05, 0.04]; // doimiy ilashish, 1..5
  const XS = [0.04, 0.12, 0.2, 0.28, 0.36, 0.44];
  RM.forEach((rm, i) => {
    const rc = D - rm;
    const gm = gear(rm, 0.035, 'x', i === 0 ? COL.brass : COL.gear); gm.position.set(XS[i], IN_Y, 0); root.add(S(gm, "Uzatmalar qutisi vallari va tishli g'ildiraklari"));
    const gc = gear(rc, 0.035, 'x', COL.gearDark); gc.position.set(XS[i], CT_Y, 0); root.add(S(gc, "Uzatmalar qutisi vallari va tishli g'ildiraklari"));
    pairs.push({ gm, gc, rm, rc, i });
  });
  // sinxronizator muftalari
  const syncs = [0.16, 0.32].map((x) => { const s = cylX(0.045, 0.03, COL.brass); s.position.set(x, IN_Y, 0); root.add(S(s, 'Sinxronizatorlar')); return s; });
  root.traverse((o) => { if (o.isMesh) o.userData.part = 'gearbox'; });

  let last = 0;
  // Haqiqiy modellar: ilashish muftasi va tishli g'ildiraklar
  let gears3d = null;
  if (A.clutch) { clutch.clear(); clutch.add(clutchModel(A.clutch)); }
  if (A.gearbox) {
    pairs.forEach((p) => { root.remove(p.gm); root.remove(p.gc); });
    syncs.forEach((x) => root.remove(x)); root.remove(inShaft); root.remove(ctShaft);
    gears3d = gearboxGears(A.gearbox);
    root.add(S(gears3d.group, "Uzatmalar qutisi vallari va tishli g'ildiraklari"));
    // karter tishli g'ildiraklarga zich: 0,62 × 0,34 × 0,32 m (oldingi 0,82 × 0,44 × 0,44 haddan katta edi)
    box.geometry.dispose(); box.geometry = new THREE.BoxGeometry(0.62, 0.34, 0.32); box.position.set(0.3, 0.05, 0.06);
    top.position.set(0.3, 0.245, 0.06);
    for (const x of [0.03, 0.3, 0.57]) { const rib = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.34), castM(COL.castDark)); rib.position.set(x, 0.05, 0.06); root.add(S(casing(rib), 'Uzatmalar qutisi karteri')); }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.08, 24), castM(COL.castDark)); cap.rotation.z = Math.PI / 2; cap.position.set(0.65, 0.07, 0); root.add(S(casing(cap), 'Uzatmalar qutisi karteri')); // chiqish vali podshipnigi qopqog'i va flanets
    root.traverse((o) => { if (o.isMesh) o.userData.part = 'gearbox'; });
  }
  // KP moy sovitgichi (TO rasm 7.6 — 17, rasm 7.7, 7.8): karter ostida, qovurg'ali korpus, ichida suzishda dengiz
  // suvi aylanadigan magistral; yonida suv kirish/chiqish shtutserlari
  {
    const oc = new THREE.Group(); const ocM = mat(COL.castDark, { metalness: 0.5, roughness: 0.55 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.05), ocM); oc.add(body);
    for (let i = 0; i < 9; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.16, 0.05), ocM); fin.position.set(-0.13 + i * 0.033, 0, 0.045); oc.add(fin); }
    for (const dx of [-0.08, 0.08]) { const nip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), mat(COL.brass)); nip.rotation.x = Math.PI / 2; nip.position.set(dx, -0.05, 0.08); oc.add(nip); }
    oc.rotation.x = -Math.PI / 2; oc.position.set(gears3d ? 0.22 : 0.18, -0.15, 0.06); // karter ostida, old qismida (TO rasm 7.8)
    casing(body); oc.traverse((o) => { if (o.isMesh) o.userData.part = 'gearbox'; });
    root.add(S(oc, 'Uzatmalar qutisi moy sovitgichi'));
  }
  function update(crank, wheel, gearNo) {
    if (gears3d) gears3d.update(crank);
    clutch.rotation.x = crank;
    const ct = -crank * RM[0] / (D - RM[0]);
    for (const p of pairs) {
      spin(p.gc, ct + p.i * 0.3);
      spin(p.gm, p.i === 0 ? crank : -ct * p.rc / p.rm);
      const on = gearNo === p.i;
      const gmM = p.gm.children[0];
      if (gmM.userData.baseEmissive) gmM.userData.baseEmissive.setHex(on ? 0x664000 : 0x000000);
    }
    inShaft.rotation.x = crank;
    ctShaft.rotation.x = ct;
    // sinxronizator ulangan uzatma tomonga suriladi
    const g = gearNo;
    const tA = g === 1 ? -0.03 : g === 2 ? 0.03 : 0, tB = g === 3 ? -0.03 : g === 4 ? 0.03 : 0;
    syncs[0].position.x += (0.16 + tA - syncs[0].position.x) * 0.2;
    syncs[1].position.x += (0.32 + tB - syncs[1].position.x) * 0.2;
    syncs.forEach((s) => { s.rotation.x = wheel * 3; });
    last = crank;
  }
  return { root, update };
}

/* ================= TAQSIMLASH QUTISI ================= */
export function buildTransfer(A = {}) {
  const root = new THREE.Group();
  const castM = (c) => mat(c, { metalness: 0.55, roughness: 0.55 });
  // BTR-80 taqsimlash qutisi korpusi (ma'ruzadagi qirqim chizmasi bo'yicha): ikki yarim korpus, ajratish
  // chizig'idagi boltlar, yuqorida yetaklovchi val, pastda old va orqa ko'priklarga chiqish vallari.
  const housing = new THREE.Group(); root.add(S(housing, 'Taqsimlash qutisi korpusi'));
  const hm = castM(COL.cast);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.36, 0.34), hm); housing.add(casing(body));
  for (const s of [-1, 1]) {
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.42, 24), hm); boss.rotation.z = Math.PI / 2; boss.position.set(0, s * 0.09, 0); housing.add(casing(boss));
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.36), castM(COL.castDark)); rib.position.y = s * 0.17; housing.add(casing(rib));
  }
  const flangeLine = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.4, 0.38), castM(COL.castDark)); housing.add(casing(flangeLine));
  for (let i = 0; i < 10; i++) {
    const t = i / 10 * Math.PI * 2; const bolt = cylX(0.009, 0.04, COL.steel, 6);
    bolt.position.set(0, Math.max(-0.18, Math.min(0.18, Math.sin(t) * 0.26)), Math.max(-0.18, Math.min(0.18, Math.cos(t) * 0.26))); housing.add(bolt);
  }
  for (const [x, y] of [[-0.25, 0.08], [0.25, -0.08], [-0.25, -0.08]]) {
    const cap = cylX(0.06, 0.05, COL.castDark, 20); cap.position.set(x * 0.92, y, 0); housing.add(cap);
    const fl = cylX(0.07, 0.02, COL.gearDark, 20); fl.position.set(x * 1.06, y, 0); housing.add(fl);
  }
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), mat(COL.steel)); lever.position.set(0.05, 0.26, 0.1); lever.rotation.x = -0.3; housing.add(S(lever, 'Taqsimlash qutisi almashtirish shtogi'));
  const pto = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), hm); pto.position.set(0.08, -0.1, 0.21); housing.add(S(casing(pto), "Vodomyot va chig'ir quvvat olish qutisi"));
  const g1 = gear(0.075, 0.05, 'x'); g1.position.set(-0.05, 0.08, 0); root.add(S(g1, "Taqsimlash qutisi tishli g'ildiraklari"));
  const g2 = gear(0.075, 0.05, 'x', COL.gearDark); g2.position.set(-0.05, -0.08, 0); root.add(S(g2, "Taqsimlash qutisi tishli g'ildiraklari"));
  const g3 = gear(0.05, 0.04, 'x', COL.brass); g3.position.set(0.1, -0.08, 0.1); root.add(S(g3, "Taqsimlash qutisi tishli g'ildiraklari"));
  const diff = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), mat(COL.steel)); diff.position.set(0.08, -0.08, -0.08); root.add(S(diff, "Ko'priklararo differensial"));
  root.traverse((o) => { if (o.isMesh) o.userData.part = 'transfer'; });
  function update(crank, wheel) { spin(g1, wheel * 4); spin(g2, -wheel * 4); spin(g3, wheel * 6); diff.rotation.x = wheel * 4; }
  return { root, update };
}

/* ================= KO'PRIK: BOSH UZATMA VA DIFFERENSIAL ================= */
// Konussimon (bevel) tishli g'ildirak: oddiy tishli g'ildirakni bir tomonga toraytiramiz.
const bevelCache = new Map();
function bevelGeo(r, width, teeth, taper) {
  const key = r + '|' + width + '|' + teeth + '|' + taper;
  if (bevelCache.has(key)) return bevelCache.get(key);
  const g = gearGeo(r, width, teeth).clone();
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getZ(i) + width / 2) / width;           // 0 — keng tomon, 1 — tor tomon
    const k = 1 - taper * t;
    p.setXY(i, p.getX(i) * k, p.getY(i) * k);
  }
  g.computeVertexNormals();
  bevelCache.set(key, g);
  return g;
}
// facing: tor tomoni qaragan yo'nalish (+1/-1) o'q bo'ylab
function bevel(r, width, axis, color, taper = 0.45, facing = 1) {
  const teeth = Math.max(9, Math.round(r * 220));
  const inner = mesh(bevelGeo(r, width, teeth, taper), color, { flatShading: true });
  if (axis === 'z' && facing < 0) inner.rotation.x = Math.PI;
  const wrapG = new THREE.Group(); wrapG.add(inner);
  if (axis === 'x') wrapG.rotation.y = Math.PI / 2 * facing;
  if (axis === 'y') wrapG.rotation.x = -Math.PI / 2 * facing;
  const g = new THREE.Group(); g.add(wrapG); g.userData.axis = axis;
  return g;
}

// Ko'prik lokal o'qlari: x — old (kardan shu tomondan keladi), y — yuqori, z — g'ildiraklar tomon
export function buildDiff(A = {}) {
  const root = new THREE.Group();
  const castM = mat(COL.castDark, { metalness: 0.55, roughness: 0.55 });
  const house = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), castM);
  house.scale.set(1.15, 0.9, 1); root.add(S(casing(house), 'Bosh uzatma karteri'));
  // bosh uzatma: yetaklanuvchi konussimon katta g'ildirak (z o'qi) va yetaklovchi shesternya (x o'qi)
  const ringG = bevel(0.135, 0.032, 'z', COL.brass, 0.32, -1); ringG.position.z = 0.055; root.add(S(ringG, "Yetaklanuvchi konussimon g'ildirak"));
  const pinion = bevel(0.05, 0.07, 'x', COL.gear, 0.5, -1); pinion.position.set(0.1, 0, 0); root.add(S(pinion, 'Yetaklovchi konussimon shesternya'));
  // shesternya vali, podshipniklar va kardan flanetsi
  const pShaft = cylX(0.022, 0.2, COL.steel, 14); pShaft.position.set(0.22, 0, 0); root.add(S(pShaft, 'Yetaklovchi shesternya vali va flanetsi'));
  for (const x of [0.17, 0.25]) { const b = mesh(new THREE.TorusGeometry(0.03, 0.01, 8, 18), COL.bright); b.rotation.y = Math.PI / 2; b.position.set(x, 0, 0); root.add(S(b, 'Yetaklovchi shesternya vali va flanetsi')); }
  const flange = cylX(0.055, 0.02, COL.gearDark, 20); flange.position.set(0.33, 0, 0); root.add(S(flange, 'Yetaklovchi shesternya vali va flanetsi'));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; const bt = cylX(0.007, 0.03, COL.steel, 6); bt.position.set(0.335, Math.cos(a) * 0.038, Math.sin(a) * 0.038); root.add(bt); }
  // Kulachokli differensial (TO rasm 7.31): 1 — chashka, 2 — tashqi yulduzcha (kulachoklari butun eni bo'ylab),
  // 3 — ichki yulduzcha (ikki qator kulachok), 4 va 6 — suxarilar (ikki qator), 7 — separator.
  // Satellit va krestovina yo'q: moment yetaklanuvchi g'ildirakdan separator va suxarilar orqali yulduzchalarga o'tadi.
  const cage = new THREE.Group(); cage.userData.axis = 'z'; root.add(cage);
  const cupM = mat(COL.gearDark, { metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.026, 24, 1, true), cupM);
    cup.rotation.x = Math.PI / 2; cup.position.z = s * 0.047; cage.add(S(cup, 'Differensial chashkasi'));
  }
  // kulachokli profil: r(θ) = r0 + h·cos(nθ) — yulduzcha kulachoklari
  const wavy = (path, r0, h, n, seg = 120) => {
    for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, r = r0 + h * Math.cos(n * t); i ? path.lineTo(Math.cos(t) * r, Math.sin(t) * r) : path.moveTo(Math.cos(t) * r, Math.sin(t) * r); }
    return path;
  };
  const ext = (shape, depth) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 32 }); g.translate(0, 0, -depth / 2); return g; };
  // 2 — tashqi yulduzcha: tashqi tomoni silliq, ichida kulachoklar
  const outerShape = new THREE.Shape(); outerShape.absarc(0, 0, 0.078, 0, Math.PI * 2, false);
  outerShape.holes.push(wavy(new THREE.Path(), 0.0635, 0.0035, 11));
  const starOut = new THREE.Group(); starOut.userData.axis = 'z';
  starOut.add(S(mesh(ext(outerShape, 0.05), COL.gear, { flatShading: true }), 'Tashqi kulachokli yulduzcha'));
  root.add(starOut);
  // 3 — ichki yulduzcha: ikki qator kulachok, ichi shlitsli
  const starIn = new THREE.Group(); starIn.userData.axis = 'z';
  for (const [z, ph] of [[-0.012, 0], [0.012, Math.PI / 10]]) {
    const sh = wavy(new THREE.Shape(), 0.0415, 0.0035, 10);
    const hole = new THREE.Path(); for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI * 2, r = i % 2 ? 0.019 : 0.022; i ? hole.lineTo(Math.cos(t) * r, Math.sin(t) * r) : hole.moveTo(Math.cos(t) * r, Math.sin(t) * r); }
    sh.holes.push(hole);
    const row = S(mesh(ext(sh, 0.021), COL.gearDark, { flatShading: true }), 'Ichki kulachokli yulduzcha');
    row.position.z = z; row.rotation.z = ph; starIn.add(row);
  }
  root.add(starIn);
  // 7 — separator: yulduzchalar orasidagi halqa, chashka bilan birga aylanadi
  const sep = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.05, 36, 1, true), mat(COL.steel, { side: THREE.DoubleSide, metalness: 0.6, roughness: 0.45 }));
  sep.rotation.x = Math.PI / 2; cage.add(S(sep, 'Differensial separatori'));
  // 4 va 6 — suxarilar: separator teshiklarida, ikki qatorda; uchlari yulduzchalar kulachoklariga tiraladi
  const crackerG = new THREE.BoxGeometry(0.021, 0.0075, 0.019);
  for (const [z, off] of [[-0.012, 0], [0.012, 0.5]]) {
    for (let i = 0; i < 12; i++) {
      const t = (i + off) / 12 * Math.PI * 2;
      const c = mesh(crackerG, COL.bright); c.position.set(Math.cos(t) * 0.0515, Math.sin(t) * 0.0515, z); c.rotation.z = t;
      cage.add(S(c, 'Differensial suxarilari'));
    }
  }
  const outs = [-1, 1].map((s) => {
    const o = new THREE.Group(); o.userData.axis = 'z';
    const sh = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 12), COL.steel); sh.rotation.x = Math.PI / 2; o.add(sh);
    for (let i = 0; i < 6; i++) { const sp = mesh(new THREE.BoxGeometry(0.006, 0.006, 0.07), COL.bright); const a = i / 6 * Math.PI * 2; sp.position.set(Math.cos(a) * 0.021, Math.sin(a) * 0.021, s * 0.04); o.add(sp); }
    const fl = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.018, 18), COL.gearDark); fl.rotation.x = Math.PI / 2; fl.position.z = s * 0.085; o.add(fl);
    o.position.z = s * 0.13; root.add(S(o, 'Differensial chiqish vallari')); return o;
  });
  root.traverse((o) => { if (o.isMesh) o.userData.part = 'axles'; });
  if (A.diff) { root.remove(house); root.add(S(diffHousing(A.diff), 'Bosh uzatma karteri')); }
  function update(crank, wheel) {
    const a = wheel * 2.5;
    spin(ringG, a); spin(cage, a);
    spin(pinion, -a * 0.135 / 0.05); pShaft.rotation.x = flange.rotation.x = -a * 0.135 / 0.05;
    // to'g'ri harakatda ikkala yulduzcha separator bilan bir xil tezlikda aylanadi (TO 7.5)
    spin(starOut, a); spin(starIn, a); outs.forEach((g) => spin(g, a));
  }
  return { root, update };
}
