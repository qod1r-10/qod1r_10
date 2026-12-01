// BTR-80 ning soddalashtirilgan (sxematik) 3D modeli.
// O'qlar: x — uzunlik bo'ylab (old tomon +x), y — yuqoriga, z — eni bo'ylab.
// Har bir mesh'ga userData.part beriladi — u parts.js dagi qism id'si bilan bir xil.
import * as THREE from 'three';
import { buildEngine, buildGearbox, buildTransfer, buildDiff } from './mech.js';
import { buildDashboard, buildRadio, buildFVU, buildWaterjet, buildCooling, buildSteeringWheel, buildCommanderKit, buildWinch, buildFireSuppression, buildRadiator, buildLubrication, buildStarter, buildAccessories } from './details.js';
import { PP_OFF, toPP, MASSA_SW } from './layout.js';
import { driveshaftBetween, batteryModel, seatModel, extModel } from './assets.js';

const C = {
  armor: 0x5a6640, armorDark: 0x46502f, rubber: 0x1d1e1b, hub: 0x4c5534,
  steel: 0xb4b7b2, darkSteel: 0x45484a, engine: 0x6d7175, gear: 0x8a9096,
  shaft: 0xd2d5d8, tank: 0x8f7d3c, seat: 0x6e5236, glass: 0x22404f,
  radio: 0x3f4d3c, lamp: 0xfff1c2, fvu: 0x7d8a96, battery: 0x2b2e35, radiator: 0x9aa0a6,
};
// Metall detallar yaltiroq, bo'yalgan va yumshoq detallar xira
const MATTE = new Set([0x5a6640, 0x46502f, 0x1d1e1b, 0x4c5534, 0x8f7d3c, 0x6e5236, 0x3f4d3c, 0x2b2e35, 0x7d8a96]);

function mat(color, opts = {}) {
  const metal = !MATTE.has(color);
  return new THREE.MeshStandardMaterial({ color, roughness: metal ? 0.34 : 0.75, metalness: metal ? 0.85 : 0.12, ...opts });
}

function box(w, h, d, color, opts) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts)); }
function cyl(rt, rb, h, color, seg = 18, opts) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, opts)); }

const Y = new THREE.Vector3(0, 1, 0);
function cylBetween(a, b, r, color, seg = 12) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const dir = B.clone().sub(A);
  const m = cyl(r, r, dir.length(), color, seg);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(Y, dir.normalize());
  return m;
}

// Kesimlar bo'ylab korpus sirtini "loft" qilish
function prof(bY, bW, wY, wW, rY, rW) {
  return [[bY, -bW], [wY, -wW], [rY, -rW], [rY, rW], [wY, wW], [bY, bW]];
}
function loft(stations) {
  const pos = [];
  const v = (x, p) => [x, p[0], p[1]];
  const tri = (a, b, c) => pos.push(...a, ...b, ...c);
  const m = stations[0].p.length;
  for (let i = 0; i < stations.length - 1; i++) {
    const s0 = stations[i], s1 = stations[i + 1];
    for (let j = 0; j < m; j++) {
      const k = (j + 1) % m;
      const a = v(s0.x, s0.p[j]), b = v(s0.x, s0.p[k]), c = v(s1.x, s1.p[k]), d = v(s1.x, s1.p[j]);
      tri(a, b, c); tri(a, c, d);
    }
  }
  for (const s of [stations[0], stations[stations.length - 1]]) {
    const cy = s.p.reduce((t, p) => t + p[0], 0) / m;
    const ctr = [s.x, cy, 0];
    for (let j = 0; j < m; j++) tri(ctr, v(s.x, s.p[j]), v(s.x, s.p[(j + 1) % m]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

// Sirt bo'ylab qiya joylashgan yupqa plastinka (lyuk, eshik va h.k.)
function onSlopeX(mesh, x0, y0, x1, y1, offset = 0.025) {
  // x-y tekisligida qiya sirt (old/orqa listlar)
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len; // tashqi normal
  mesh.rotation.z = Math.atan2(dy, dx);
  mesh.position.x = (x0 + x1) / 2 + nx * offset;
  mesh.position.y = (y0 + y1) / 2 + ny * offset;
  return mesh;
}

export const AXLES_X = [2.115, 0.765, -0.765, -2.115];

// Haqiqiy 3D modelda (models/btr80.glb) bor tashqi qismlar
const REAL_PARTS = new Set(['hull', 'hatch_front', 'hatch_roof', 'side_doors', 'vision', 'turret', 'kpvt', 'pkt', 'sight', 'smoke',
  'wheels', 'suspension', 'trimvane', 'lights', 'antenna', 'gunner']);
export const REAL_AXLES_X = [2.16, 0.755, -0.935, -2.41];

// exterior=false: faqat ichki qismlar (tashqi ko'rinish haqiqiy modeldan olinadi)
export function buildBTR80({ exterior = true, v8 = null, assets = {} } = {}) {
  const AX = exterior ? AXLES_X : REAL_AXLES_X;
  const mechs = [];
  const addMech = (m, pos, parent = root) => {
    m.root.position.set(...pos);
    m.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    parent.add(m.root);
    mechs.push(m);
  };
  const root = new THREE.Group();
  root.name = 'BTR-80';
  // Kuch agregati guruhi: ichidagi qismlar o'z koordinatalarida, guruh esa PP_OFF ga suriladi (layout.js)
  const PP = new THREE.Group(); PP.name = 'powerpack'; PP.position.set(...PP_OFF); root.add(PP);
  root.userData.pp = PP;
  const [PDX, PDY] = PP_OFF;

  const tag = (part, obj) => { obj.traverse(o => { if (o.isMesh) { o.userData.part = part; o.castShadow = true; o.receiveShadow = true; } }); return obj; };
  const add = (part, obj, parent = root) => {
    tag(part, obj);
    if (!exterior && REAL_PARTS.has(part)) return obj; // haqiqiy modelda bor
    if (!exterior && part === 'radiator' && obj.isMesh && obj.position.y > 2) return obj; // tomdagi jalyuzlar
    parent.add(obj); return obj;
  };

  /* ---------- KORPUS ---------- */
  const hullGeo = loft([
    { x: 3.85, p: prof(0.95, 0.85, 1.05, 1.2, 1.15, 0.95) },
    { x: 3.3, p: prof(0.55, 1.0, 1.1, 1.42, 1.6, 1.05) },
    { x: 2.4, p: prof(0.5, 1.0, 1.1, 1.42, 2.0, 1.0) },
    { x: -3.3, p: prof(0.5, 1.0, 1.1, 1.42, 2.0, 1.0) },
    { x: -3.8, p: prof(0.75, 0.95, 1.15, 1.38, 1.9, 0.95) },
  ]);
  const hull = new THREE.Mesh(hullGeo, mat(C.armor, { side: THREE.DoubleSide, flatShading: true }));
  add('hull', hull);
  // korpus qovurg'alari (yon ustidagi to'siq planka)
  for (const s of [-1, 1]) {
    const rail = box(6.9, 0.05, 0.08, C.armorDark);
    rail.position.set(-0.3, 1.12, s * 1.44);
    add('hull', rail);
  }

  // Haydovchi va komandir lyuklari (tom, minora oldida)
  for (const s of [-1, 1]) {
    const h = new THREE.Group();
    const lid = box(0.55, 0.06, 0.55, C.armorDark); h.add(lid);
    const hinge = cyl(0.03, 0.03, 0.5, C.darkSteel, 8); hinge.rotation.x = Math.PI / 2; hinge.position.set(-0.27, 0.03, 0); h.add(hinge);
    const handle = box(0.04, 0.04, 0.2, C.darkSteel); handle.position.set(0.18, 0.05, 0); h.add(handle);
    h.position.set(2.08, 2.03, s * 0.47);
    add('hatch_front', h);
  }
  // Desant lyuklari
  for (const x of [-0.55, -1.35]) for (const s of [-1, 1]) {
    const h = new THREE.Group();
    const lid = box(0.62, 0.05, 0.6, C.armorDark); h.add(lid);
    const rim = box(0.68, 0.025, 0.66, C.darkSteel); rim.position.y = -0.03; h.add(rim);
    h.position.set(x, 2.03, s * 0.5);
    add('hatch_roof', h);
  }

  // Yon eshiklar (2- va 3-ko'prik orasida)
  for (const s of [-1, 1]) {
    const upAng = Math.atan2(0.42, 0.9); // yuqori yon list qiyaligi
    const upper = box(0.62, 0.72, 0.05, C.armorDark);
    upper.position.set(0, 1.55, s * 1.235);
    upper.rotation.x = -s * upAng;
    add('side_doors', upper);
    const lowAng = Math.atan2(0.42, 0.6); // pastki yon list
    const lower = box(0.42, 0.56, 0.05, C.armorDark);
    lower.position.set(0, 0.84, s * 1.23);
    lower.rotation.x = s * lowAng;
    add('side_doors', lower);
    const handle = box(0.16, 0.04, 0.04, C.darkSteel);
    handle.position.set(0.15, 1.45, s * 1.3);
    add('side_doors', handle);
  }

  // Kuzatish oynalari (old qiya list) va yon priborlar
  for (const s of [-1, 1]) {
    const glass = box(0.62, 0.035, 0.5, C.glass, { metalness: 0.5, roughness: 0.2 });
    onSlopeX(glass, 3.3, 1.6, 2.4, 2.0, 0.02);
    glass.position.z = s * 0.47;
    add('vision', glass);
    const cover = box(0.66, 0.04, 0.06, C.armorDark);
    onSlopeX(cover, 3.3, 1.6, 2.4, 2.0, 0.05);
    cover.position.z = s * 0.47 + s * 0.27;
    add('vision', cover);
    // TO rasm 14.19: oyna tozalagich — cho'tka (1) richag (9) da, pastki chetidagi o'qqa o'rnatilgan
    const wArm = box(0.36, 0.01, 0.012, C.darkSteel); onSlopeX(wArm, 3.28, 1.609, 2.92, 1.769, 0.05); wArm.position.z = s * 0.47 - 0.12; add('vision', wArm);
    const wBlade = box(0.34, 0.016, 0.02, 0x161616); onSlopeX(wBlade, 3.27, 1.613, 2.93, 1.765, 0.04); wBlade.position.z = s * 0.47 - 0.12; add('vision', wBlade);
    const wPiv = cyl(0.015, 0.015, 0.03, C.darkSteel, 10); wPiv.position.set(3.3, 1.63, s * 0.47 - 0.12); add('vision', wPiv);
    for (const x of [1.65, -0.15, -0.95, -1.75]) {
      const peri = box(0.16, 0.1, 0.07, C.glass, { metalness: 0.4, roughness: 0.3 });
      peri.position.set(x, 1.82, s * 1.11);
      peri.rotation.x = -s * Math.atan2(0.42, 0.9);
      add('vision', peri);
    }
  }

  /* ---------- QUROLLANISH ---------- */
  const TX = 1.0;
  const turret = new THREE.Group();
  const tBody = cyl(0.5, 0.74, 0.5, C.armor, 10, { flatShading: true }); tBody.position.y = 0.25; turret.add(tBody);
  const tRing = cyl(0.78, 0.8, 0.06, C.armorDark, 24); tRing.position.y = 0.0; turret.add(tRing);
  const tTop = cyl(0.42, 0.5, 0.04, C.armorDark, 10); tTop.position.y = 0.52; turret.add(tTop);
  const mantlet = box(0.32, 0.3, 0.42, C.armorDark); mantlet.position.set(0.6, 0.3, 0); turret.add(mantlet);
  turret.position.set(TX, 2.0, 0);
  add('turret', turret);

  const kpvt = new THREE.Group();
  const recv = box(0.9, 0.16, 0.16, C.darkSteel); recv.position.set(0.25, 0, 0); kpvt.add(recv);
  const barrel = cyl(0.05, 0.05, 2.0, C.darkSteel, 14, { metalness: 0.6, roughness: 0.4 }); barrel.rotation.z = Math.PI / 2; barrel.position.x = 1.6; kpvt.add(barrel);
  const shroud = cyl(0.08, 0.08, 0.9, C.darkSteel, 14, { metalness: 0.5, roughness: 0.45 }); shroud.rotation.z = Math.PI / 2; shroud.position.x = 1.1; kpvt.add(shroud);
  const muzzle = cyl(0.075, 0.075, 0.18, C.darkSteel, 14); muzzle.rotation.z = Math.PI / 2; muzzle.position.x = 2.62; kpvt.add(muzzle);
  kpvt.position.set(TX + 0.4, 2.32, 0.07);
  add('kpvt', kpvt);

  const pkt = new THREE.Group();
  const pRecv = box(0.5, 0.09, 0.08, C.darkSteel); pRecv.position.x = 0.15; pkt.add(pRecv);
  const pBar = cyl(0.022, 0.022, 0.7, C.darkSteel, 10, { metalness: 0.6 }); pBar.rotation.z = Math.PI / 2; pBar.position.x = 0.7; pkt.add(pBar);
  pkt.position.set(TX + 0.5, 2.3, -0.16);
  add('pkt', pkt);

  const sight = new THREE.Group();
  const sBody = box(0.2, 0.22, 0.16, C.darkSteel); sight.add(sBody);
  const sHead = box(0.12, 0.1, 0.18, C.glass, { metalness: 0.5, roughness: 0.2 }); sHead.position.set(0.06, 0.15, 0); sight.add(sHead);
  const sHood = box(0.16, 0.04, 0.22, C.armorDark); sHood.position.set(0.04, 0.22, 0); sight.add(sHood);
  sight.position.set(TX + 0.18, 2.58, 0.22);
  add('sight', sight);

  const smoke = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const zz = -0.42 + i * 0.168;
    const tube = cyl(0.045, 0.045, 0.24, C.armorDark, 10);
    tube.position.set(0, 0, zz);
    tube.rotation.z = Math.PI * 0.22; // orqaga-yuqoriga qiya
    tube.rotation.x = zz * 0.6;
    smoke.add(tube);
  }
  const smokeBar = box(0.08, 0.06, 0.95, C.darkSteel); smokeBar.position.set(0.06, -0.08, 0); smoke.add(smokeBar);
  smoke.position.set(TX - 0.62, 2.42, 0);
  add('smoke', smoke);

  /* ---------- YURISH QISMI ---------- */
  const tyreProfile = [[0.28, -0.19], [0.47, -0.19], [0.53, -0.17], [0.56, -0.11], [0.56, 0.11], [0.53, 0.17], [0.47, 0.19], [0.28, 0.19]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const tyreGeo = new THREE.LatheGeometry(tyreProfile, 32);
  for (const x of AX) for (const s of [-1, 1]) {
    const w = new THREE.Group();
    const tyre = new THREE.Mesh(tyreGeo, mat(C.rubber, { roughness: 0.95, metalness: 0, side: THREE.DoubleSide }));
    tyre.rotation.x = Math.PI / 2; w.add(tyre);
    const hub = cyl(0.29, 0.29, 0.34, C.hub, 20); hub.rotation.x = Math.PI / 2; w.add(hub);
    const cap = cyl(0.12, 0.14, 0.42, C.darkSteel, 12); cap.rotation.x = Math.PI / 2; w.add(cap);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bolt = cyl(0.022, 0.022, 0.39, C.steel, 6); bolt.rotation.x = Math.PI / 2;
      bolt.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0); w.add(bolt);
    }
    w.position.set(x, 0.56, s * 1.22);
    add('wheels', w);
  }

  for (const x of AX) {
    // BTR-80 da osma mustaqil: ko'prik bu korpusga mahkamlangan bosh uzatma, g'ildiraklarga yarim o'qlar boradi.
    // Yaxlit balka faqat soddalashtirilgan (haqiqiy modelsiz) ko'rinishda chiziladi.
    if (exterior) add('axles', cylBetween([x, 0.56, -1.08], [x, 0.56, 1.08], 0.075, C.darkSteel));
    // bosh uzatma (reduktor) korpus ichida, tubdan pastga chiqmaydi; 4-ko'prikdagisi dvigatel karteri ostida
    { const d = buildDiff(assets); addMech(d, [x, exterior ? 0.58 : (x < -2 ? 0.63 : 0.67), 0]); if (!exterior) d.root.scale.setScalar(0.75); }
    // bosh uzatma korpus tubidan biroz ko'tarilib turadi: ustida pol qopqog'i (korpus qismi)
    if (!exterior && x > 1.5) { // 1-ko'prik boshqaruv bo'limida; 2- va 3-ko'prik pol listlari ostida, 4-si dvigatel ostida
      const cov = new THREE.Group();
      const cm = mat(0x5b6650, { metalness: 0.4, roughness: 0.7 });
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.42), cm); top.position.y = 0.83; cov.add(top);
      for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.27, 0.03), cm); w.position.set(0, 0.7, sz * 0.2); cov.add(w); }
      for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.27, 0.42), cm); w.position.set(sx * 0.27, 0.7, 0); cov.add(w); }
      cov.position.x = x; cov.name = 'axleCover';
      cov.traverse((o) => { if (o.isMesh) o.userData.part = 'hull'; });
      root.add(cov);
    }
    for (const s of [-1, 1]) {
      const red = cyl(0.13, 0.13, 0.16, C.darkSteel, 14); red.rotation.x = Math.PI / 2;
      red.position.set(x, 0.56, s * 0.98);
      add('axles', red);
      // osma: torsion richag va amortizator
      const arm = cylBetween([x - 0.35, 0.62, s * 0.62], [x, 0.58, s * 0.95], 0.045, C.steel, 8);
      add('suspension', arm);
      const torsion = cylBetween([x - 0.35, 0.62, s * 0.62], [x - 1.0, 0.62, s * 0.62], 0.03, C.steel, 8);
      add('suspension', torsion);
      const shock = cylBetween([x + 0.05, 0.66, s * 0.92], [x + 0.22, 1.15, s * 0.82], 0.05, C.gear, 10);
      add('suspension', shock);
      const spring = cylBetween([x + 0.1, 0.8, s * 0.89], [x + 0.18, 1.03, s * 0.85], 0.075, C.engine, 10);
      add('suspension', spring);
    }
  }

  /* ---------- DVIGATEL-TRANSMISSIYA ---------- */
  // Batafsil mexanizmlar (mech.js): dvigatel, uzatmalar qutisi, taqsimlash qutisi
  // KamAZ korpusi uzunroq (maxovik karteri bilan), shuning uchun uzatmalar qutisi biroz oldinga suriladi
  // Uzatmalar qutisi uzunlik bo'yicha biroz ixchamlashtirilgan (GBS), shunda agregat dvigatel bo'limiga sig'adi
  const GBS = assets.kamaz ? 0.85 : 1;
  const GBX = assets.kamaz ? -1.86 : -2.12;
  const ENG = [-2.85, 0.95, 0];
  const engine = buildEngine(v8, assets.kamaz);
  addMech(engine, ENG, PP);
  const gbox = buildGearbox(assets);
  addMech(gbox, [GBX, 0.88, 0], PP);
  gbox.root.scale.x = GBS;
  const gbOut = [GBX + (assets.gearbox ? 0.72 : 0.24) * GBS + PDX, 0.86 + PDY, 0]; // chiqish vali flanetsi (korpus koordinatasida)
  // Uzatmalarni ulash tortqisi: haydovchi o'rnidagi dastakdan pol bo'ylab orqadagi uzatmalar qutisigacha
  {
    const rodM = mat(0x8a9096, { metalness: 0.7, roughness: 0.35 });
    const gx = GBX + 0.27 * GBS + PDX; // uzatmalarni ulash mexanizmi (qopqoq ustida)
    const pts = [[2.72, 0.66, -0.11], [2.55, 0.7, -0.46], [0.3, 0.72, -0.48], [gx + 0.42, 0.72, -0.46], [gx + 0.16, 1.0, -0.32], [gx, 1.16 + PDY, -0.05]];
    const rod = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 120, 0.009, 6), rodM);
    add('driver', rod); // tortqi haydovchi boshqaruv organlariga kiradi (uzatmalar qutisi tanlanganda butun mashina bo'ylab yonmasin)
    for (const x of [1.6, 0.3, -0.6]) { const br = box(0.03, 0.08, 0.04, C.darkSteel); br.position.set(x, 0.76, -0.48); add('driver', br); } // pol listiga osilgan kronshteynlar
  }
  // Kuch agregati osmasi (TO rasm 6.1): ilashish karteri yonlarida ikki oldingi tayanch (rezina yostiq 14, kronshteynlar,
  // korpus balkasi 9); dvigatelning old uchi ostidagi orqa tayanch (yostiq 23) vodomyot vali ustida, soddalashtirishda ko'rsatilmagan
  {
    const mnt = new THREE.Group(); const rub = mat(0x1a1b1a, { metalness: 0, roughness: 0.9 });
    const fx = GBX - 0.02 * GBS + PDX;
    const beam = box(0.12, 0.08, 0.86, C.armorDark); beam.position.set(fx, 0.74, 0); mnt.add(beam);
    for (const sz of [-1, 1]) {
      const post = box(0.1, 0.16, 0.08, C.darkSteel); post.position.set(fx, 0.86, sz * 0.36); mnt.add(post);
      const pad = cyl(0.06, 0.06, 0.07, 0x1a1b1a, 16); pad.material = rub; pad.position.set(fx, 0.97, sz * 0.36); mnt.add(pad);
      const arm = box(0.08, 0.05, 0.14, C.darkSteel); arm.position.set(fx, 1.02, sz * 0.3); mnt.add(arm);
    }
    add('engine', mnt);
  }
  addMech(buildTransfer(assets), [-0.05, 0.78, 0]);
  // RK moy bakchasi (TO rasm 7.20): RK ning o'ng tomonida, tubga kronshteynlarda; RK moy radiatorlari (kalorifer turi,
  // ventilyatorli) dvigatel bo'limida dvigatelning ikki yonidagi bort listlarida (TO 7.2, rasm 7.18 — 10, 19)
  {
    const rk = new THREE.Group(); const tm = mat(0x5a6052, { metalness: 0.45, roughness: 0.55 });
    const tank = cyl(0.09, 0.09, 0.12, 0x5a6052, 20); tank.material = tm; tank.scale.x = 1.5; tank.position.set(-0.05, 0.62, 0.42); rk.add(tank);
    const tcap = cyl(0.04, 0.04, 0.03, C.darkSteel, 14); tcap.position.set(-0.05, 0.695, 0.42); rk.add(tcap);
    rk.add(cylBetween([-0.05, 0.62, 0.32], [-0.05, 0.66, 0.2], 0.012, 0x1c1d1c, 8)); // RK karteriga shlang
    for (const sz of [-1, 1]) {
      const rad = new THREE.Group();
      const core = box(0.26, 0.2, 0.06, 0x7a7f84); rad.add(core);
      for (let i = 0; i < 7; i++) { const f = box(0.004, 0.2, 0.065, 0x5c6166); f.position.x = -0.11 + i * 0.037; rad.add(f); }
      const fan = cyl(0.075, 0.075, 0.03, 0x2b2e30, 18); fan.rotation.x = Math.PI / 2; fan.position.z = -sz * 0.05; rad.add(fan);
      rad.position.set(-2.7, 1.32, sz * 0.62); rk.add(rad);
    }
    add('transfer', rk);
  }

  const shaft = (a, b, r) => (assets.driveshaft ? add('shafts', driveshaftBetween(assets.driveshaft, a, b, r * 1.9, assets.ujoint)) : add('shafts', cylBetween(a, b, r, C.shaft, 10)));
  shaft(gbOut, [0.16, 0.8, 0], 0.045);
  for (const x of AX) {
    const from = x > 0 ? [0.16, 0.74, 0.08] : [-0.26, 0.74, -0.08];
    shaft(from, [x + (x > 0 ? -0.16 : 0.16), x < -2 ? 0.64 : 0.68, 0], 0.04);
  }
  // Suv-reaktiv harakatlantirgichga val: taqsimlash qutisidan pol ostida, 3- va 4-ko'prik reduktorlari yonidan uning kardaniga
  { const wp = [[-0.4, 0.72, 0.12], [-0.75, 0.7, 0.32], [-2.5, 0.7, 0.32], [-2.74, 0.71, 0.24], [-2.66, 0.72, 0.02]];
    for (let i = 1; i < wp.length; i++) add('shafts', cylBetween(wp[i - 1], wp[i], 0.026, C.shaft, 8)); }
  // Oraliq tayanchlar (TO rasm 7.23 — 7, 15, 21; rasm 7.28): podshipnikli korpus tubdagi kronshteynlarda —
  // 1-ko'prik kardanida, 4-ko'prik kardanida va suv-reaktiv harakatlantirgich valida
  {
    const sup = new THREE.Group();
    const support = (p, dir) => {
      const g = new THREE.Group();
      const hous = cyl(0.06, 0.06, 0.08, C.darkSteel, 16); hous.rotation.z = Math.PI / 2; g.add(hous);
      const foot = box(0.08, 0.1, 0.16, C.armorDark); foot.position.y = -0.08; g.add(foot);
      g.position.set(...p); g.rotation.y = dir; sup.add(g);
    };
    const lerp = (a2, b2, t) => a2.map((v, i) => v + (b2[i] - v) * t);
    const AX0 = AX[0], AX3 = AX[3];
    support(lerp([0.16, 0.74, 0.08], [AX0 - 0.16, 0.68, 0], 0.5), Math.atan2(-0.08, AX0 - 0.32));
    support(lerp([-0.26, 0.74, -0.08], [AX3 + 0.16, 0.64, 0], 0.5), Math.atan2(0.08, -(AX3 + 0.42)));
    support([-1.3, 0.7, 0.32], 0);
    add('shafts', sup);
  }

  for (const s of [-1, 1]) {
    // BTR-80 yonilg'i baki: korpus yon devoriga moslangan to'rtburchak bak (qovurg'alari va quyish bo'g'izi bilan)
    { const t = new THREE.Group();
      const body = box(0.42, 0.9, 0.34, C.tank); t.add(body);
      for (const yy of [-0.25, 0, 0.25]) { const rib = box(0.43, 0.025, 0.35, C.armorDark); rib.position.y = yy; t.add(rib); }
      const neck = cyl(0.05, 0.05, 0.08, C.darkSteel, 14); neck.position.set(0.1, 0.49, 0); t.add(neck);
      const capT = cyl(0.065, 0.065, 0.03, C.darkSteel, 14); capT.position.set(0.1, 0.54, 0); t.add(capT);
      const strap = box(0.03, 0.92, 0.36, C.darkSteel); strap.position.x = -0.12; t.add(strap); const strap2 = strap.clone(); strap2.position.x = 0.12; t.add(strap2);
      t.position.set(-3.13, 1.32, s * 0.82); /* yuqori burchagi yon qiya listga tegmaydi */ t.name = s < 0 ? 'u_tank_l' : 'u_tank_r'; t.userData.unit = true; add('fuel', t); continue; }
    const tank = box(0.36, 0.95, 0.5, C.tank);
    tank.position.set(-1.8, 1.32, s * 0.72);
    add('fuel', tank);
    const capT = cyl(0.06, 0.06, 0.06, C.darkSteel, 10); capT.position.set(-1.8, 1.82, s * 0.72);
    add('fuel', capT);
  }
  // Baklarni ulash krani va baklardan unga boruvchi quvurlar (korpus koordinatalarida): pol ostidan, yon tomonlar bo'ylab
  const KRAN = [-1.5, 0.96, -0.45];
  const FEED = [-1, 1].map((s) => [[-3.0, 0.9, 0.74 * s], [-2.85, 0.74, 0.6 * s], [-2.2, 0.72, 0.55 * s], [-1.78, 0.74, 0.55 * s],
    ...(s > 0 ? [[-1.64, 0.76, 0.1], [-1.56, 0.82, -0.36]] : [[-1.58, 0.84, -0.5]]), [-1.52, 0.92, -0.45]]);
  root.userData.fuelFeed = { kran: KRAN, feed: FEED };
  // Yonilg'i tizimi (agregat koordinatalarida; korpusdagi bak va kran nuqtalari toPP bilan o'tkaziladi): baklardan taqsimlash krani, dag'al va mayin tozalash filtrlari, qo'l nasosi orqali
  // dvigatelning yuqori bosimli yonilg'i nasosiga (YuBYoN, silindr qatorlari orasida) boradi.
  {
    const fs = new THREE.Group();
    const steelM = mat(C.steel), darkM = mat(C.darkSteel), lineM = mat(0x2a2a26, { metalness: 0.3, roughness: 0.6 });
    const pipe = (pts, r = 0.012) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 30, r, 6), lineM);
    const valve = new THREE.Group(); const vb = box(0.1, 0.08, 0.12, C.darkSteel); valve.add(vb); const lever = cylBetween([0, 0.04, 0], [0.12, 0.12, 0], 0.01, C.steel, 6); valve.add(lever);
    valve.position.set(...toPP(KRAN)); valve.name = 'u_kran'; valve.userData.unit = true; fs.add(valve); // baklarni ulash krani (bo'lim old devori yonida, chapda)
    const U = (name) => { const u = new THREE.Group(); u.name = name; u.userData.unit = true; fs.add(u); return u; };
    const uCoarse = U('u_coarse'), uFine = U('u_fine'), uPrime = U('u_prime'), uTnvd = U('u_tnvd');
    const coarse = cyl(0.06, 0.06, 0.18, C.steel, 16); coarse.position.set(-2.05, 0.85, -0.32); uCoarse.add(coarse);   // dag'al filtr
    const cbowl = cyl(0.05, 0.04, 0.06, 0x8a8f95, 16); cbowl.position.set(-2.05, 0.73, -0.32); uCoarse.add(cbowl);
    // mayin filtr (TO rasm 6.20): ikki seksiyali — umumiy korpus va ikkita stakan
    for (const dx of [-0.065, 0.065]) { const fine = cyl(0.055, 0.05, 0.22, 0x9aa0a6, 16); fine.position.set(-2.12 + dx, 1.15, 0.32); uFine.add(fine); }
    const fcap = box(0.26, 0.04, 0.13, C.darkSteel); fcap.position.set(-2.12, 1.28, 0.32); uFine.add(fcap);
    const prime = box(0.08, 0.12, 0.08, C.darkSteel); prime.position.set(-2.2, 1.0, -0.12); uPrime.add(prime);       // qo'l nasosi
    const knob = cyl(0.02, 0.02, 0.06, 0x141414, 10); knob.position.set(-2.2, 1.09, -0.12); uPrime.add(knob);
    const tnvd = box(0.36, 0.14, 0.14, 0x6f7377); tnvd.position.set(-2.62, 1.36, 0); uTnvd.add(tnvd);               // YuBYoN
    for (let k = 0; k < 8; k++) { const o = cyl(0.008, 0.008, 0.06, C.steel, 6); o.position.set(-2.76 + k * 0.04, 1.45, 0); uTnvd.add(o); }
    for (const pts of FEED) fs.add(pipe(pts.map(toPP)));
    const kl = toPP(KRAN);
    // ishga tushirishdan oldingi isitgich bachogiga yoqilg'i quvuri (krandan)
    fs.add(pipe([[kl[0] - 0.04, kl[1] + 0.06, kl[2] - 0.04], [kl[0] - 0.14, kl[1] + 0.12, -0.56], [-1.98, 0.92, -0.62]], 0.006));
    fs.add(pipe([[kl[0] - 0.02, kl[1] + 0.04, kl[2]], [kl[0] - 0.12, kl[1] + 0.2, -0.4], [-2.05, 0.95, -0.32]]));
    fs.add(pipe([[-2.05, 0.95, -0.32], [-2.2, 0.95, -0.12]]));
    fs.add(pipe([[-2.2, 1.06, -0.12], [-2.15, 1.1, 0.15], [-2.12, 1.05, 0.32]]));
    fs.add(pipe([[-2.12, 1.28, 0.32], [-2.3, 1.38, 0.15], [-2.45, 1.37, 0.02]]));
    // past bosimli yoqilg'i nasosi (PBYoN) YuBYoN orqa qopqog'ida
    const pbyon = box(0.08, 0.08, 0.08, C.darkSteel); pbyon.position.set(-2.42, 1.33, 0.05); uTnvd.add(pbyon);
    // yuqori bosimli quvurlar: YuBYoN seksiyalaridan har bir forsunkaga; drenaj va qaytarish quvurlari
    const hpPaths = [], drainPaths = [];
    if (engine.injectors && engine.injectors.length) {
      const inj = engine.injectors.map((j) => ({ ...j, top: j.top.clone().add(new THREE.Vector3(...ENG)), tip: j.tip.clone().add(new THREE.Vector3(...ENG)) }));
      root.userData.injectors = inj;
      const byX = [...inj].sort((a, b) => a.top.x - b.top.x);
      const hpM = mat(0xa9aeb3, { metalness: 0.8, roughness: 0.3 });
      const uHp = U('u_hp');
      byX.forEach((j, k) => {
        const xo = -2.76 + k * 0.04, t = j.top;
        const pts = [[xo, 1.48, 0], [xo, 1.53, 0], [(xo + t.x) / 2, Math.max(1.53, t.y + 0.1), t.z * 0.5], [t.x, t.y + 0.05, t.z * 0.95], [t.x, t.y, t.z]];
        hpPaths.push(pts);
        uHp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 30, 0.006, 6), hpM));
      });
      // drenaj: har bir qator forsunkalari tepasidan YuBYoN oldiga
      for (const side of [-1, 1]) {
        const row = inj.filter((j) => Math.sign(j.top.z) === side).sort((a, b) => a.top.x - b.top.x);
        if (!row.length) continue;
        const pts = [...row.map((j) => [j.top.x, j.top.y + 0.025, j.top.z]), [-2.4, row[0].top.y + 0.06, row[0].top.z * 0.6], [-2.4, 1.42, 0.03 * side]];
        drainPaths.push(pts);
        fs.add(pipe(pts, 0.006));
      }
    }
    // qaytarish quvuri: YuBYoN dan baklarga
    const ret = [[-2.4, 1.42, 0], [-2.6, 1.52, 0.25], [-3.0, 1.52, 0.6], [...toPP([-3.13, 1.82, 0.8])], [...toPP([-3.13, 1.77, 0.8])]];
    const ret2 = ret.map(([x, y, z]) => [x, y, -z]);
    fs.add(pipe(ret, 0.009)); fs.add(pipe(ret2, 0.009));
    root.userData.fuelPaths = { hp: hpPaths, drain: drainPaths, ret: [ret, ret2] };
    add('fuel', fs, PP);
  }

  // Dvigatel yuritmalari va jihozlari: shkivlar, tasmalar, generator, kompressor va boshqalar
  add('acc', buildAccessories(), PP);
  // Havo balloni (TO va IE rasm 2.6, 15): kompressordan siqilgan havo — tormozlar va shinalardagi bosimni boshqarish tizimi uchun
  {
    const ab = new THREE.Group(); ab.name = 'u_aircyl'; ab.userData.unit = true;
    const bm = mat(0x6d7a5c, { metalness: 0.4, roughness: 0.55 });
    const body = cylBetween([-2.84, 1.62, 0.66], [-2.3, 1.62, 0.66], 0.09, 0x6d7a5c, 20); body.material = bm; ab.add(body);
    for (const x of [-2.84, -2.3]) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 8), bm); d.scale.x = 0.35; d.position.set(x, 1.62, 0.66); ab.add(d); }
    for (const x of [-2.72, -2.42]) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.093, 0.008, 6, 20), mat(C.darkSteel)); st.rotation.y = Math.PI / 2; st.position.set(x, 1.62, 0.66); ab.add(st); }
    const drain = cyl(0.012, 0.012, 0.04, C.steel, 8); drain.position.set(-2.57, 1.51, 0.66); ab.add(drain); // kondensat jo'mragi
    const line = [[-2.26, 1.62, 0.66], [-2.0, 1.63, 0.66], [-1.84, 1.65, -0.5], [-1.78, 1.66, -0.22]];
    ab.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line.map((p) => new THREE.Vector3(...p))), 30, 0.01, 6), mat(C.steel)));
    add('acc', ab);
  }
  // Moylash tizimi (ma'ruza 5/1): moy nasosi, filtrlar, issiqlik almashtirgich, quvurlar
  add('oil', buildLubrication(), PP);
  // Ishga tushirish: starter, kuch kabeli, elektrofakel (alangali shamlar)
  const starter = buildStarter();
  add('starter', starter, PP);
  root.userData.starterPinion = starter.getObjectByName('starterPinion');
  root.userData.efFlames = starter.getObjectByName('efFlames');
  root.userData.efFlames.traverse((o) => { if (o.isMesh) o.userData.part = 'starter'; });


  // Radiator dvigatel orqasida tik turadi, orqasida ventilyator (ma'ruzadagi sxema bo'yicha)
  add('radiator', buildRadiator(), PP);
  const cooling = add('radiator', buildCooling(), PP); // nasos, termostat, bakcha, moy radiatori, gidromufta, shlanglar
  // moy radiatori va uning shlanglari moylash tizimiga tegishli
  for (const n of ['u_oilrad', 'u_oilhose1', 'u_oilhose2']) cooling.getObjectByName(n)?.traverse((o) => { if (o.isMesh) o.userData.part = 'oil'; });
  // tomdagi jalyuzlar (radiatorga tegishli)
  for (let i = 0; i < 7; i++) {
    const louver = box(0.07, 0.03, 1.5, C.armorDark);
    louver.position.set(-2.4 - i * 0.14, 2.02, 0);
    add('radiator', louver);
  }

  /* ---------- SUZISH ---------- */
  const wjB = buildWaterjet();
  const wj = wjB.group;
  // TO va IE: suv-reaktiv harakatlantirgich korpus orqasida, 4-ko'prik reduktori ortida; kirish panjarasi tubda, chiqish qopqog'i orqa qiya listda
  wj.scale.set(0.5, 0.42, 0.5);
  wj.position.set(-3.03, 0.74, 0);
  if (wjB.shutter) { wjB.shutter.rotation.z = 0.4; wjB.shutter.scale.y = 0.7; } // qopqoq qiya list sirtida yotadi
  root.userData.impeller = wjB.impeller;
  root.userData.rudders = wjB.rudders;
  wjB.rudders.forEach((r) => { r.scale.y = 0.75; }); // pastki qirrasi ko'tarilib boruvchi tubga tegmaydi
  add('waterjet', wj);
  // Suv chiqarish (trap) nasosi: dvigatel bo'limi tubida, chap tomonda; chiqish shlangi chap bort orqali
  {
    const bp = new THREE.Group(); bp.name = 'u_bilge'; bp.userData.unit = true;
    const mot = cylBetween([-2.92, 0.68, -0.42], [-3.06, 0.68, -0.42], 0.055, 0x3f4a35, 16); bp.add(mot);
    const vol = cylBetween([-3.06, 0.68, -0.42], [-3.13, 0.68, -0.42], 0.07, C.darkSteel, 18); bp.add(vol);
    const grid = cyl(0.05, 0.05, 0.02, C.steel, 14); grid.position.set(-3.1, 0.6, -0.42); bp.add(grid);
    bp.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-3.1, 0.75, -0.42], [-3.13, 0.82, -0.55], [-3.16, 0.82, -0.68], [-3.18, 0.8, -0.74]].map((p) => new THREE.Vector3(...p))), 20, 0.022, 8), mat(C.rubber)));
    add('waterjet', bp);
  }

  const tv = new THREE.Group();
  const plate = box(0.62, 0.035, 2.0, C.armorDark); tv.add(plate);
  for (const zz of [-0.7, 0, 0.7]) { const rib = box(0.56, 0.05, 0.04, C.armor); rib.position.set(0, 0.03, zz); tv.add(rib); }
  onSlopeX(tv, 3.3, 0.55, 3.85, 0.95, -0.05);
  add('trimvane', tv);

  /* ---------- CHIG'IR (burun qismida) ---------- */
  const wB = buildWinch();
  wB.group.position.set(2.8, 0.88, 0.07); // burun qismida pol ko'tarilgani uchun ramka pastki qirrasi pol ustida
  root.userData.winchDrum = wB.drum;
  add('winch', wB.group);
  // chig'ir yuritmasining kardan vallari: taqsimlash qutisidan reduktorgacha
  add('winch', cylBetween([0.24, 0.74, 0.2], [2.05, 0.73, 0.41], 0.022, C.shaft, 10)); // pol listlari ostidan
  add('winch', cylBetween([2.05, 0.73, 0.41], [2.22, 0.73, 0.41], 0.022, C.shaft, 10));

  /* ---------- AVTOMATIK YONG'INGA QARSHI TIZIM ---------- */
  add('ppo', buildFireSuppression());

  /* ---------- BOSHQARUV BO'LIMI ---------- */
  function seat(back = 0.5) {
    const g = new THREE.Group();
    const base = box(0.44, 0.1, 0.44, C.seat); g.add(base);
    const bk = box(0.08, back, 0.44, C.seat); bk.position.set(-0.2, back / 2, 0); g.add(bk);
    const leg = cyl(0.03, 0.03, 0.4, C.darkSteel, 8); leg.position.y = -0.24; g.add(leg);
    return g;
  }
  const drv = new THREE.Group();
  if (assets.seat) { const m = seatModel(assets.seat); m.position.set(-0.05, -0.44, 0.055); m.scale.x *= 0.85; drv.add(m); } // arka va 1-ko'prik reduktori qopqog'i orasida
  else { const dSeat = seat(); dSeat.position.set(0, 0, 0); drv.add(dSeat); }
  const col = cylBetween([0.62, 0.05, 0], [0.38, 0.38, 0], 0.03, C.darkSteel, 8); drv.add(col);
  // Rul chambaragi: haqiqiy model bo'lsa o'sha, bo'lmasa halqa. steerSpin guruhi yurishda rul bilan buriladi.
  const wheel = new THREE.Group();
  wheel.position.set(0.38, 0.4, 0);
  wheel.rotation.set(0.55, Math.PI / 2, 0, 'YXZ'); drv.add(wheel);
  const steerSpin = new THREE.Group(); steerSpin.name = 'steerSpin'; wheel.add(steerSpin);
  steerSpin.add(buildSteeringWheel()); // BTR-80 ruli: katta, uch kegayli
  const dashB = buildDashboard(); // ko'rsatkichlari yurishda jonli o'zgaradi
  dashB.group.position.set(0.8, 0.36, 0.12); drv.add(dashB.group);
  root.userData.dash = dashB;
  // «MASSA» tugmasi va o't oldirish kaliti — paneldagi "МАССА" va "СТАРТЕР" belgilari ustida (o't oldirish namoyishida harakatlanadi)
  const massaBtn = cyl(0.014, 0.014, 0.016, 0x2a2c29, 18); massaBtn.rotation.z = Math.PI / 2; massaBtn.position.set(0.706, 0.25, 0.417); massaBtn.name = 'massaBtn'; drv.add(massaBtn);
  const ign = new THREE.Group(); ign.name = 'u_ignkey'; ign.position.set(0.712, 0.294, 0.3345); drv.add(ign);
  { const bez = cyl(0.022, 0.022, 0.012, 0x8a9096, 20); bez.rotation.z = Math.PI / 2; bez.position.x = -0.004; ign.add(bez);
    for (const [a, c] of [[0, 0xdedfd6], [-Math.PI / 4, 0x9fd36b], [-Math.PI / 2, 0xe0a33a]]) { const mk = box(0.002, 0.006, 0.003, c); mk.position.set(-0.011, Math.cos(a) * 0.026, -Math.sin(a) * 0.026); ign.add(mk); } }
  const ignKey = new THREE.Group(); ignKey.name = 'ignKey'; ignKey.position.x = -0.012; ign.add(ignKey);
  { const blade = box(0.014, 0.03, 0.007, 0x2b2d31); blade.position.x = -0.007; ignKey.add(blade);
    const bow = box(0.006, 0.022, 0.026, 0x1d1f22); bow.position.set(-0.016, 0.018, 0); ignKey.add(bow); }
  root.userData.startCtl = { massaBtn, ignKey };
  // Boshqaruv bo'limi isitgichi (otopitel): haydovchi va komandir o'rtasida, chig'ir ustida
  {
    const ht = new THREE.Group(); ht.name = 'u_cabheater';
    const hb = box(0.22, 0.18, 0.26, 0x56603f); ht.add(hb);
    const gr = cyl(0.075, 0.075, 0.02, C.darkSteel, 20); gr.rotation.z = Math.PI / 2; gr.position.x = -0.115; ht.add(gr);
    for (let i = -2; i <= 2; i++) { const b = box(0.005, 0.13, 0.012, C.steel); b.position.set(-0.127, 0, i * 0.028); ht.add(b); }
    const sw = cyl(0.012, 0.012, 0.03, 0x141414, 8); sw.rotation.z = Math.PI / 2; sw.position.set(-0.115, 0.07, 0.1); ht.add(sw);
    ht.position.set(0.55, 0.17, 0.47); drv.add(ht);
  }
  // Pedallar (BTR-80 kabinasi suratiga ko'ra): ilashish muftasi, tormoz (qovurg'ali kvadrat) va baland yonilg'i pedali
  const pedalPad = (w, h, zz, x, y) => {
    const g = new THREE.Group();
    const pad = box(0.02, h, w, C.darkSteel); g.add(pad);
    for (let i = 0; i < Math.round(h / 0.018); i++) { const rib = box(0.008, 0.006, w * 0.9, C.steel); rib.position.set(-0.012, -h / 2 + 0.01 + i * 0.018, 0); g.add(rib); }
    g.position.set(x, y, zz); g.rotation.z = 0.35; drv.add(g);
  };
  // burun qismida pol ko'tarilib boradi: pedallar pol ustida
  pedalPad(0.09, 0.09, -0.13, 0.56, -0.2);
  pedalPad(0.09, 0.09, 0.03, 0.56, -0.2);
  pedalPad(0.07, 0.2, 0.17, 0.58, -0.18);
  for (const zz of [-0.13, 0.03]) drv.add(cylBetween([0.6, -0.15, zz], [0.7, 0.15, zz], 0.012, C.darkSteel, 6));
  drv.add(cylBetween([0.62, 0.05, 0], [0.72, -0.12, 0], 0.035, C.darkSteel, 10)); // rul ustuni burun qismidagi ko'tarilgan polgacha
  const boot = cyl(0.07, 0.09, 0.08, C.rubber, 14); boot.position.set(0.72, -0.13, 0); boot.rotation.z = 0.5; drv.add(boot);
  // Dastaklar (o'ng tomonda): uzatmalar qutisi, taqsimlash qutisi (pastki uzatma va 1-2 ko'priklarni ulash),
  // suv-reaktiv harakatlantirgich yuritmasi, chig'ir yuritmasi va to'xtash tormozi
  [[0.42, 0.36, 0.46, 0.2], [0.52, 0.46, 0.38, -0.15], [0.34, 0.5, 0.34, 0.1], [0.26, 0.42, 0.4, 0.05], [0.6, 0.3, 0.32, -0.1], [0.18, 0.28, 0.42, 0.25]].forEach(([x, zz, len, tilt]) => {
    const fy = Math.max(0.56, 0.57 + (2.3 + x - 2.8) * 0.9) + 0.02 - 0.95; // pol sathi (burun qismida ko'tariladi)
    const top = [x + Math.sin(tilt) * len * 0.3, fy + len, zz];
    drv.add(cylBetween([x, fy, zz], top, 0.011, C.steel, 8));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), mat(0x141414, { metalness: 0.1, roughness: 0.4 }));
    knob.position.set(...top); drv.add(knob);
    const base = box(0.08, 0.03, 0.06, C.armorDark); base.position.set(x, fy + 0.01, zz); drv.add(base);
  });
  drv.position.set(2.3, 0.95, -0.47);
  add('driver', drv);

  const cmd = new THREE.Group();
  if (assets.seat) { const m = seatModel(assets.seat); m.position.set(-0.05, -0.44, -0.055); m.scale.x *= 0.85; cmd.add(m); }
  else { const cSeat = seat(); cmd.add(cSeat); }
  cmd.add(buildCommanderKit()); // TKN-3, IQ yoritgich, R-174, komandir pulti
  cmd.position.set(2.3, 0.95, 0.47);
  add('commander', cmd);

  const gun = new THREE.Group();
  const gSeat = seat(0.35); gun.add(gSeat);
  const strap = cylBetween([0, 0.05, 0], [0, 0.85, 0], 0.025, C.darkSteel, 6); strap.position.x = -0.05; gun.add(strap);
  gun.position.set(TX - 0.1, 1.15, 0);
  add('gunner', gun);

  /* ---------- DESANT BO'LIMI ---------- */
  const seats = new THREE.Group();
  const BL = assets.kamaz ? 1.35 : 2.2;
  // skameyka old uchi o'q otuvchi o'rindig'i aylanish doirasidan (minora o'qidan ≈0,56 m) tashqarida qoladi
  const seatsX = assets.kamaz ? -0.255 : -0.62;
  const SEAT_Y = assets.kamaz ? 1.31 : 1.01, FLOOR_Y = 0.84, TUN_Y = 1.18; // o'rindiq, pol listi va tunnel qopqog'i ustki sathi
  // tunnelning orqa (baland) qismi: uzatmalar qutisi chiqish flanetsi va kardan vali ustida
  const HX = -0.76, HUMP_Y = 1.255;
  {
    // Desantchilar skameykalari: o'rtada orqama-orqa, yon devorlarga (ambrazuralarga) qaragan.
    // Metall quvur ramka, to'q rangli charm o'rindiq va suyanchiqlar, har tomonda 3 kishilik.
    const LEATHER = mat(0x2e2522, { metalness: 0.05, roughness: 0.75 }), TUBE = mat(0x9aa09a, { metalness: 0.75, roughness: 0.35 });
    const n = 3, segL = BL / n;
    const tube = (a, b, r = 0.016) => { const m = cylBetween(a, b, r, 0x9aa09a, 8); m.material = TUBE; seats.add(m); };
    for (const sd of [-1, 1]) {
      for (let i = 0; i < n; i++) {
        const x = -BL / 2 + segL * (i + 0.5);
        const cu = new THREE.Mesh(new THREE.BoxGeometry(segL - 0.04, 0.08, 0.36), LEATHER); cu.position.set(x, 0, sd * 0.24); seats.add(cu);
        const bk = new THREE.Mesh(new THREE.BoxGeometry(segL - 0.04, 0.4, 0.07), LEATHER); bk.position.set(x, 0.3, sd * 0.06); bk.rotation.x = sd * -0.08; seats.add(bk);
      }
      tube([-BL / 2, -0.05, sd * 0.42], [BL / 2, -0.05, sd * 0.42]);   // o'rindiq old quvuri
      tube([-BL / 2, 0.52, sd * 0.02], [BL / 2, 0.52, sd * 0.02]);       // suyanchiq tepasidagi quvur
      for (let i = 0; i <= n; i++) {
        const x = -BL / 2 + segL * i;
        tube([x, FLOOR_Y - SEAT_Y, sd * 0.4], [x, -0.05, sd * 0.42]);       // oyoq (pol listiga tayanadi)
        tube([x, -0.05, sd * 0.42], [x, -0.05, 0]);                        // ko'ndalang
      }
    }
    for (let i = 0; i <= n; i++) { const x = -BL / 2 + segL * i, xa = x + seatsX; tube([x, (xa < HX ? HUMP_Y : TUN_Y) - SEAT_Y, 0], [x, 0.52, 0], 0.02); }  // markaziy ustunlar (tunnel qopqog'iga tayanadi)
  }
  seats.position.set(seatsX, SEAT_Y, 0);
  add('troop_seats', seats);

  // Pol listlari (TO va IE, 2.6-band: "pol listlari, o'rindiqlar va dvigatel ostida transmissiya agregatlari"):
  // ko'priklar reduktorlari, kardan vallari va tortqilar ostida qoladi. O'rtada — taqsimlash qutisi va kardan valini
  // yopuvchi tunnel (qopqoq), desantchilar o'rindig'i aynan shu tunnel ustiga o'rnatilgan.
  if (!exterior) {
    const fl = new THREE.Group(); fl.name = 'floorPlates';
    const plM = mat(0x5b6650, { metalness: 0.35, roughness: 0.75 }), boltM = mat(C.darkSteel);
    const plate = (x0, x1, z0, z1) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0 - 0.01, 0.02, z1 - z0 - 0.01), plM); p.position.set((x0 + x1) / 2, FLOOR_Y - 0.01, (z0 + z1) / 2); fl.add(p);
      for (const bx of [x0 + 0.04, x1 - 0.04]) for (const bz of [z0 + 0.04, z1 - 0.04]) { const b = cyl(0.012, 0.012, 0.01, C.darkSteel, 6); b.material = boltM; b.position.set(bx, FLOOR_Y + 0.004, bz); fl.add(b); }
    };
    const TX0 = -1.0, TX1 = 0.45, TZ = 0.28;
    for (const s of [-1, 1]) { plate(TX0, -0.3, s > 0 ? TZ : -0.6, s > 0 ? 0.6 : -TZ); plate(-0.3, TX1, s > 0 ? TZ : -0.6, s > 0 ? 0.6 : -TZ); }
    plate(TX1, 1.15, -0.6, 0.6); plate(1.15, 1.85, -0.6, 0.6);
    // 2-ko'prik reduktori ustidagi ko'tariladigan qopqoq (dastali)
    { const hdl = box(0.12, 0.015, 0.025, C.darkSteel); hdl.position.set(0.76, FLOOR_Y + 0.01, 0.2); fl.add(hdl); }
    // tunnel: yon devorlari va ustki qopqog'i
    const tun = new THREE.Group(); tun.name = 'u_tunnel';
    // orqa qismi baland (uzatmalar qutisi chiqish flanetsi va kardan vali), o'rindiq undan oldinda boshlanadi
    for (const [a, b, h] of [[TX0, HX, HUMP_Y], [HX, TX1, TUN_Y]]) {
      const top = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.02, TZ * 2), plM); top.position.set((a + b) / 2, h - 0.01, 0); tun.add(top);
      for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(b - a, h - FLOOR_Y, 0.02), plM); w.position.set((a + b) / 2, (h + FLOOR_Y) / 2, s * TZ); tun.add(w); }
    }
    { const st = new THREE.Mesh(new THREE.BoxGeometry(0.02, HUMP_Y - TUN_Y, TZ * 2), plM); st.position.set(HX, (HUMP_Y + TUN_Y) / 2, 0); tun.add(st); }
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.02, TUN_Y - FLOOR_Y, TZ * 2), plM); fr.position.set(TX1, (TUN_Y + FLOOR_Y) / 2, 0); tun.add(fr);
    fl.add(tun);
    fl.traverse((o) => { if (o.isMesh) { o.userData.part = 'hull'; o.castShadow = false; o.receiveShadow = true; } });
    root.add(fl);
  }

  // Bir o'rinli buklanadigan o'rindiqlar (TO rasm 3.19; rasm 1.3 — 26, 29): haydovchi va komandir orqasida,
  // ko'ndalang quvurga kronshteynlar bilan osilgan; chapdagisida yurishda o'q otuvchi, o'ngdagisida avtomatchi o'tiradi
  {
    const ss = new THREE.Group();
    const frameM = mat(C.darkSteel), padM = mat(0x2f3a2a, { metalness: 0.05, roughness: 0.9 });
    const tubeX = 1.36;
    const tubeBar = cylBetween([tubeX, 0.82, -0.75], [tubeX, 0.82, 0.75], 0.022, C.darkSteel, 10); ss.add(tubeBar); // ko'ndalang quvur
    for (const sz of [-1, 1]) {
      const seat = new THREE.Group();
      const cushion = box(0.34, 0.07, 0.36, 0x2f3a2a); cushion.material = padM; cushion.position.set(0, 0.04, 0); seat.add(cushion);
      const back = box(0.06, 0.36, 0.34, 0x2f3a2a); back.material = padM; back.position.set(-0.17, 0.25, 0); seat.add(back);
      for (const dz of [-0.14, 0.14]) { const br = box(0.18, 0.03, 0.03, C.darkSteel); br.material = frameM; br.position.set(-0.08, -0.01, dz); seat.add(br); } // kronshteynlar
      seat.position.set(tubeX + 0.17, 0.83, sz * 0.5);
      seat.rotation.y = Math.PI; // oldinga (haydovchi/komandir orqasiga) emas, orqaga — jangovar bo'limga qaragan
      ss.add(seat);
    }
    add('troop_seats', ss);
  }

  // Shaxsiy qurol ukladkasi (TO rasm 4.28, 4.29): 1-g'ildiraklar nishasi ustida (har bir bortda 2 ta avtomat —
  // biri qiya klipslarda, biri tik xomutda), o'ng 2-3-g'ildiraklar nishasi ustida AKM, AKS-74 va РПГ-7 hamda
  // РПГ-7 vystrellari sumkalari. Qurollar soddalashtirilgan siluet sifatida.
  {
    const wp = new THREE.Group();
    const gunM = mat(0x2a2b2a, { metalness: 0.6, roughness: 0.45 }), woodM = mat(0x6b4a2b, { metalness: 0.05, roughness: 0.8 });
    // qurollar bort devori bo'ylab (devor qiyaligiga moslab), nisha ustida; lean — devorga og'ish (z bo'yicha)
    const rifle = (x, y, z, sd, tilt = 0) => {
      const r = new THREE.Group();
      const barrel = cyl(0.011, 0.011, 0.3, 0x2a2b2a, 8); barrel.material = gunM; barrel.position.y = 0.3; r.add(barrel);
      const body = box(0.045, 0.24, 0.032, 0x2a2b2a); body.material = gunM; body.position.y = 0.03; r.add(body);
      const mag = box(0.028, 0.11, 0.028, 0x2a2b2a); mag.material = gunM; mag.position.set(0.045, 0.0, 0); mag.rotation.z = -0.35; r.add(mag);
      const stock = box(0.04, 0.17, 0.028, 0x6b4a2b); stock.material = woodM; stock.position.y = -0.18; r.add(stock);
      const fore = box(0.036, 0.1, 0.032, 0x6b4a2b); fore.material = woodM; fore.position.y = 0.19; r.add(fore);
      r.position.set(x, y, z); r.rotation.set(-sd * 0.35, 0, tilt); wp.add(r); return r;
    };
    const clip = (x, y, z) => { const c = box(0.04, 0.025, 0.05, C.darkSteel); c.position.set(x, y, z); wp.add(c); };
    for (const sd of [-1, 1]) { // 1-g'ildiraklar nishasi ustida (rasm 4.28): biri qiya, biri tik
      const z = sd * 0.98; rifle(1.5, 1.55, z, sd, 0.6); rifle(1.72, 1.55, z, sd); clip(1.5, 1.37, sd * 1.03); clip(1.72, 1.35, sd * 1.03);
    }
    // o'ng 2-g'ildirak nishasi ustida AKM va AKS-74, 3-g'ildirak nishasi ustida РПГ-7 va vystrel sumkalari (rasm 4.29)
    rifle(0.72, 1.5, 1.02, 1); rifle(0.86, 1.5, 1.02, 1); clip(0.72, 1.3, 1.08); clip(0.86, 1.3, 1.08);
    const rpg = new THREE.Group();
    const tube = cyl(0.022, 0.022, 0.72, 0x3b4a2a, 12); tube.position.y = 0.12; rpg.add(tube);
    const cup = cyl(0.034, 0.028, 0.1, 0x3b4a2a, 12); cup.position.y = -0.27; rpg.add(cup); // orqa voronka
    const grip = box(0.03, 0.08, 0.03, 0x6b4a2b); grip.material = woodM; grip.position.set(0.04, 0.05, 0); rpg.add(grip);
    const sight = box(0.02, 0.045, 0.02, 0x2a2b2a); sight.position.set(0, 0.22, -0.025); rpg.add(sight);
    rpg.position.set(-1.0, 1.58, 1.0); rpg.rotation.x = -0.35; wp.add(rpg);
    for (const x of [-0.82, -0.69]) { const bag = box(0.11, 0.34, 0.09, 0x6f6a4a); bag.material = mat(0x6f6a4a, { metalness: 0, roughness: 0.95 }); bag.position.set(x, 1.5, 1.0); bag.rotation.x = -0.35; wp.add(bag); } // vystrel sumkalari
    clip(-1.0, 1.38, 1.06);
    // TVN-5 tungi ko'rish asbobi yashigi — chap 2-g'ildirak nishasi ustida (rasm 5.12)
    { const tb = box(0.36, 0.24, 0.2, 0x4d5636); tb.position.set(0.8, 1.32, -0.98); tb.rotation.x = 0.35; wp.add(tb);
      const th = box(0.12, 0.02, 0.03, C.darkSteel); th.position.set(0.8, 1.45, -0.94); th.rotation.x = 0.35; wp.add(th); }
    // 9K34 (zenit raketa kompleksi) har bir bortda tom ostida, kronshteynlarda (rasm 4.30, 1)
    for (const [sd, x0, x1] of [[1, -0.65, 0.62], [-1, -0.3, 1.2]]) {
      const t = cylBetween([x0, 1.88, sd * 0.76], [x1, 1.88, sd * 0.76], 0.04, 0x4a5a3a, 16); wp.add(t);
      for (const x of [x0 + 0.15, x1 - 0.15]) { const h = box(0.04, 0.1, 0.03, C.darkSteel); h.position.set(x, 1.93, sd * 0.78); wp.add(h); }
    }
    add('stowage', wp);
  }

  // To'siqdagi boshqaruv organlari, desant bo'limi tomonidan (TO rasm 1.5; 6.2.4, 6.2.7.2):
  // o'ngda — baklarni almashtirish va to'kish kranlari dastagi (32, 36) va ikkinchi qo'l yonilg'i nasosi;
  // chapda — FVU klapan qutisi dastagi (19) va zaglushkalar (20, 24)
  {
    const BX = -1.4;
    const fp = new THREE.Group();
    const plateK = box(0.02, 0.22, 0.2, C.armorDark); plateK.position.set(BX, 1.15, 0.62); fp.add(plateK);
    for (const [y, a] of [[1.2, 0.5], [1.1, -0.5]]) { const h = box(0.03, 0.02, 0.14, 0xb5332a); h.position.set(BX + 0.03, y, 0.62); h.rotation.x = a; fp.add(h); } // kran dastaklari
    const pump = cyl(0.03, 0.03, 0.16, 0x8b9095, 14); pump.position.set(BX + 0.04, 1.15, 0.8); fp.add(pump); // qo'l nasosi
    const ph = cyl(0.025, 0.025, 0.04, 0x1c1d1c, 12); ph.position.set(BX + 0.04, 1.25, 0.8); fp.add(ph);
    add('fuel', fp);
    const vp = new THREE.Group();
    const plateF = box(0.02, 0.2, 0.22, C.armorDark); plateF.position.set(BX, 1.35, -0.7); vp.add(plateF);
    const vh = box(0.03, 0.02, 0.14, 0xb5332a); vh.position.set(BX + 0.03, 1.38, -0.7); vh.rotation.x = 0.6; vp.add(vh);
    for (const dz of [-0.07, 0.07]) { const pl = cyl(0.035, 0.035, 0.03, 0x4f5a37, 14); pl.rotation.z = Math.PI / 2; pl.position.set(BX + 0.02, 1.29, -0.7 + dz); vp.add(pl); }
    add('fvu', vp);
  }

  // Desant bo'limida joylangan jihozlar: patron qutilari va suv kanistrlari (yon devorlar bo'ylab)
  {
    const st = new THREE.Group();
    const ammoBox = (x, zz) => { const g = new THREE.Group(); const b = box(0.3, 0.18, 0.16, 0x4f5a37); g.add(b); const lid = box(0.31, 0.02, 0.17, 0x3e4729); lid.position.y = 0.1; g.add(lid); const h = box(0.1, 0.015, 0.02, C.darkSteel); h.position.set(0, 0.12, 0); g.add(h); g.position.set(x, exterior ? 0.67 : 0.93, zz); st.add(g); };
    const can = (x, zz, y = 0.68) => { const g = new THREE.Group(); const b = box(0.14, 0.34, 0.24, 0x55603c); g.add(b); const cap = cyl(0.025, 0.025, 0.04, C.darkSteel, 10); cap.position.set(0.04, 0.19, 0.07); g.add(cap); const hd = box(0.03, 0.03, 0.18, C.darkSteel); hd.position.set(-0.02, 0.19, -0.02); g.add(hd); g.position.set(x, y, zz); st.add(g); };
    // patron qutilari desant o'rindig'i ostida, suv kanistrlari g'ildirak arkalari ustida (arka ichida emas)
    // pol listida, tunnel yonida, o'rindiq ostida
    for (const sd of [-1, 1]) for (const x of exterior ? [-0.62, -0.22, 0.18] : [-0.7, -0.25, 0.2]) ammoBox(x, sd * (exterior ? 0.25 : 0.37));
    can(-1.05, -0.8, 1.6); can(0.62, 0.8, 1.6);
    // TO va IE rasm 2.5: aptechka (29) o'ng bortda, ZIP qutisi (25) jangovar bo'lim polida
    const aid = new THREE.Group();
    const ab = box(0.26, 0.18, 0.08, 0x56603f); aid.add(ab);
    for (const [w, h] of [[0.1, 0.03], [0.03, 0.1]]) { const c = box(w, h, 0.005, 0xc0392b); c.position.z = -0.042; aid.add(c); }
    aid.position.set(-0.55, 1.64, 1.02); aid.rotation.x = -Math.atan2(0.42, 0.9); st.add(aid);
    const zip = new THREE.Group();
    const zb = box(0.4, 0.18, 0.24, 0x4f5a37); zip.add(zb);
    const zl = box(0.41, 0.02, 0.25, 0x3e4729); zl.position.y = 0.1; zip.add(zl);
    for (const sx of [-1, 1]) { const h = box(0.02, 0.02, 0.08, C.darkSteel); h.position.set(sx * 0.21, 0.05, 0); zip.add(h); }
    zip.position.set(1.42, exterior ? 0.67 : 0.93, 0.38); st.add(zip);
    add('stowage', st);
  }

  // Ikkita qo'l o't o'chirgichi OU-2 (TO 17.2, rasm 17.1 — 1 va 13): biri chap 3-g'ildirak nishasida,
  // ikkinchisi dvigatel bo'limi to'sig'ida, o'ng tomonda (jangovar bo'lim tarafidan)
  if (assets.ext) for (const [x, y, z] of [[-0.6, 1.1, -0.79], [-1.28, 0.8, 0.5]]) { const e = extModel(assets.ext); e.position.set(x, y, z); add('fire', e); }

  // Ambrazuralar (TO va IE rasm 4.1, 4.2, 5.31): o'ng bortda 4 ta — eshikda (11), eshik oldida (9), PK pulemyoti
  // uchun (4) va oldinda komandir yonida (7); chap bortda 3 ta — eshikda (12), eshik oldida (11) va PK uchun (10).
  // Chap bortning old qismida haydovchi o'tiradi, shuning uchun u yerda ambrazura yo'q. Joylari haqiqiy 3D modeldagi
  // ambrazura uyalari bilan bir xil; yuqori yon list qiyaligi: normal (0; 0,57; 0,82), sirt z = 1,228 − (y − 1,486)·0,71.
  {
    const ang = Math.atan2(0.57, 0.82), sideZ = (y) => 1.228 - (y - 1.486) * 0.71;
    // [bort, x, y, chuqurlik]: haqiqiy modeldagi uchburchak uyalar ichkariga ~7 sm botiq, shuning uchun
    // ulardagi tayanchlar chuqurroq o'rnatiladi (aks holda gardish korpusdan tashqariga chiqib qoladi)
    const PORTS = [[1, -0.14, 1.62, 0.05], [1, 0.46, 1.6, 0.16], [1, 1.12, 1.6, 0.16], [1, 1.98, 1.52, 0.05],
      [-1, -0.1, 1.62, 0.05], [-1, 0.46, 1.6, 0.16], [-1, 1.2, 1.6, 0.16]];
    for (const [s, x, y, depth] of PORTS) {
      // TO va IE rasm 5.32–5.34: zirhli gardish ichida sharsimon tayanch (avtomat/pulemyot uchun), qopqoq va zashchyolka
      const port = new THREE.Group();
      const fl = cyl(0.08, 0.08, 0.02, C.armorDark, 24); fl.rotation.x = Math.PI / 2; port.add(fl);
      // TO rasm 4.25: shar tayanch to'rtburchak gardishli uyaga o'rnatilgan, yonida qopqoq dastagi (sektor bilan)
      const plate = box(0.2, 0.2, 0.012, C.armorDark); plate.position.z = s * 0.006; port.add(plate);
      const lever = cyl(0.008, 0.008, 0.12, C.steel, 8); lever.rotation.z = 0.7; lever.position.set(0.09, -0.07, -s * 0.02); port.add(lever);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), mat(0x1c1d1c)); knob.position.set(0.135, -0.115, -s * 0.02); port.add(knob);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.058, 20, 14), mat(C.darkSteel)); ball.position.z = -s * 0.02; port.add(ball);
      const bore = cyl(0.018, 0.018, 0.13, 0x0c0c0c, 12); bore.rotation.x = Math.PI / 2; bore.position.z = -s * 0.03; port.add(bore);
      const latch = box(0.05, 0.02, 0.02, C.steel); latch.position.set(0, 0.075, -s * 0.015); port.add(latch);
      port.position.set(x, y - (depth - 0.05) * 0.57, s * (sideZ(y) - depth * 0.82));
      port.rotation.x = -s * ang;
      add('firing_ports', port);
    }
    // O'ng oldingi ambrazura (7) haqiqiy modelda chizilmagan — tashqaridan zirhli gardish va qopqoq qo'shiladi
    const out = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 10, 28), mat(0x4b5034, { metalness: 0.35, roughness: 0.7 })); out.add(ring);
    const lid = cyl(0.068, 0.068, 0.018, 0x4b5034, 24, { metalness: 0.35, roughness: 0.7 }); lid.rotation.x = Math.PI / 2; lid.position.z = 0.012; out.add(lid);
    const hinge = box(0.05, 0.025, 0.025, C.darkSteel); hinge.position.set(0, -0.085, 0.01); out.add(hinge);
    out.position.set(1.98, 1.52, sideZ(1.52) + 0.012);
    out.rotation.x = -ang;
    add('firing_ports', out);
  }

  /* ---------- ELEKTR VA ALOQA ---------- */
  const radio = buildRadio();
  radio.position.set(1.68, 1.58, 0.74); // yon devor qiyaligidan chiqmasligi uchun ichkariroqda
  add('radio', radio);

  const ant = new THREE.Group();
  const aBase = cyl(0.07, 0.09, 0.12, C.darkSteel, 12); ant.add(aBase);
  const aRod = cyl(0.008, 0.015, 1.9, C.darkSteel, 6); aRod.position.y = 1.0; ant.add(aRod);
  ant.position.set(-0.1, 2.06, 0.82);
  add('antenna', ant);

  for (const s of [-1, 1]) {
    const lamp = new THREE.Group();
    const housing = cyl(0.1, 0.1, 0.14, C.darkSteel, 16); housing.rotation.z = Math.PI / 2; lamp.add(housing);
    const lens = cyl(0.085, 0.085, 0.02, C.lamp, 16, { emissive: 0x6b5a20, roughness: 0.2 }); lens.rotation.z = Math.PI / 2; lens.position.x = 0.08; lamp.add(lens);
    const guard = box(0.04, 0.24, 0.04, C.darkSteel); guard.position.set(0.12, 0, 0); lamp.add(guard);
    // TO rasm 14.11: FG127 farasi niqoblash qurilmasi (SMU) bilan — yuqorida tirqishli disk ustida soyabon (kozirek), pastki qopqoq
    const visor = box(0.13, 0.012, 0.2, C.darkSteel); visor.position.set(0.15, 0.085, 0); visor.rotation.z = -0.12; lamp.add(visor);
    const smuDisk = box(0.006, 0.07, 0.15, C.darkSteel); smuDisk.position.set(0.094, 0.045, 0); lamp.add(smuDisk); // yuqori yarmi — tirqishli disk
    for (const dy of [0.03, 0.055]) { const slit = box(0.008, 0.006, 0.11, 0x111111); slit.position.set(0.095, dy, 0); lamp.add(slit); }
    lamp.position.set(3.45, 1.5, s * 0.98);
    add('lights', lamp);
    if (s > 0) { // TO 14.2.3: tovush signali — o'ng fara ortidagi kronshteynda
      const horn = cyl(0.05, 0.045, 0.04, C.darkSteel, 16); horn.rotation.z = Math.PI / 2; horn.position.set(3.42, 1.36, 0.84); add('lights', horn);
      const hBr = box(0.03, 0.08, 0.02, C.darkSteel); hBr.position.set(3.4, 1.42, 0.84); add('lights', hBr);
    }
    const ir = cyl(0.06, 0.06, 0.1, 0x5a1010, 12, { emissive: 0x200000 }); ir.rotation.z = Math.PI / 2;
    ir.position.set(3.38, 1.66, s * 0.78);
    add('lights', ir);
  }

  // Akkumulyatorlar: orqa g'ildirak arkasi ustidagi nishada, mashinaning o'ng bortida (TO va IE, rasm 4.2, 13-pozitsiya)
  for (const xx of [-1.86, -2.38]) {
    if (assets.battery) { const b = batteryModel(assets.battery); b.position.set(xx, 1.59, 0.98); add('battery', b); continue; }
    const bat = box(0.5, 0.26, 0.26, C.battery);
    bat.position.set(xx, 1.59, 0.98);
    add('battery', bat);
    for (const dz of [-0.07, 0.07]) { const term = cyl(0.02, 0.02, 0.04, 0xb33a2a, 8); term.position.set(xx + dz * 2, 1.74, 0.98); add('battery', term); }
  }
  // akkumulyatorlar tokchasi
  { const shelf = box(1.08, 0.03, 0.32, C.armorDark); shelf.position.set(-2.12, 1.445, 0.98); add('battery', shelf); }
  // Akkumulyatorlar uzgichi (massa uzgichi): masofadan boshqariladi — haydovchi «MASSA» tugmasini bosganda
  // kontakt richagi akkumulyatorlar minusini korpusga ulaydi (o't oldirish namoyishida harakatlanadi)
  {
    const ms = new THREE.Group(); ms.name = 'u_massa'; ms.userData.unit = true;
    const [mx, my, mz] = MASSA_SW, fz = mz - 0.045; // old (ichki) yuzasi
    const body = box(0.1, 0.12, 0.09, 0x3b3f3a); body.position.set(mx, my, mz); ms.add(body);
    const coil = cyl(0.028, 0.028, 0.06, 0x6b7075, 14); coil.position.set(mx, my + 0.09, mz); ms.add(coil);
    for (const dx of [-0.03, 0.03]) { const st = cyl(0.009, 0.009, 0.014, 0xb87333, 10); st.rotation.x = Math.PI / 2; st.position.set(mx + dx, my + 0.02, fz - 0.007); ms.add(st); }
    const lever = new THREE.Group(); lever.name = 'massaLever'; lever.position.set(mx - 0.03, my + 0.02, fz - 0.016); ms.add(lever);
    const bar = box(0.07, 0.012, 0.008, 0xc98a3c); bar.position.x = 0.03; lever.add(bar);
    lever.rotation.z = 0.6; // uzilgan holat
    const cab = (pts) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, 0.008, 6), mat(C.rubber)); ms.add(m); };
    cab([[-1.72, 1.76, 0.98], [-1.64, 1.72, 0.95], [-1.54, 1.62, 0.89], [mx - 0.03, my + 0.02, fz - 0.012]]);      // akkumulyator minusidan
    cab([[mx + 0.03, my + 0.02, fz - 0.012], [mx + 0.06, my - 0.03, fz], [mx + 0.06, my - 0.08, mz + 0.1], [mx + 0.05, my - 0.1, mz + 0.16]]); // korpusga (massa)
    { const lug = box(0.05, 0.03, 0.26, C.darkSteel); lug.position.set(mx + 0.05, my - 0.1, mz + 0.29); ms.add(lug); // korpusga payvandlangan massa kronshteyni
      const bolt = cyl(0.014, 0.014, 0.03, C.steel, 10); bolt.position.set(mx + 0.05, my - 0.08, mz + 0.16); ms.add(bolt); } // sim uchi bolt bilan qotirilgan
    add('battery', ms);
    root.userData.massaLever = lever;
  }

  // ФВУ: dvigatel bo'limining old-chap burchagida, to'siq ortida (TO rasm 1.6 — 1; tomda lyuk 29 va havo olish
  // qalpog'i 30 — rasm 3.4; chap bortda FPT lyuki — rasm 3.1, 14). Boshqaruv dastaklari to'siqda, desant tomonida
  // (rasm 1.5 — 19, 20, 24). Lokal +z ichkariga (chap bortda dunyo +z bilan bir xil).
  const fvu = buildFVU();
  fvu.position.set(-1.85, 1.45, -0.92);
  add('fvu', fvu);

  root.userData.mechs = mechs;
  return root;
}
