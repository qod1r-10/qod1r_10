// KPVT va PKT pulemyotlarining minora ichidagi qismlari (modelda faqat stvollar bor).
// Koordinatalar qurol beshigi o'qiga nisbatan: +z — stvol yo'nalishi, gorizontal holatda.
import * as THREE from 'three';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.75, roughness: 0.38, ...o });
const GUN = 0x2f3236, GUN2 = 0x3d4147, STEEL = 0x9ea3a8, BRASS = 0xc39a45, OLIVE = 0x4d5634, BELT = 0x5b5548;
const S = (o, n) => { o.userData.sub = n; return o; }; // detal nomi (subs.js)

function box(w, h, d, c, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); return m; }
function cylZ(r, len, c, x, y, z, seg = 20) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), M(c)); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); return m; }

// Lentadagi patronlar
function belt(n, start, step, caliberR, caseLen, bulletLen) {
  const g = new THREE.Group();
  const caseGeo = new THREE.CylinderGeometry(caliberR * 1.25, caliberR * 1.4, caseLen, 10);
  const bulGeo = new THREE.ConeGeometry(caliberR, bulletLen, 10);
  const linkGeo = new THREE.BoxGeometry(caliberR * 3.2, caliberR * 0.9, caseLen * 0.55);
  for (let i = 0; i < n; i++) {
    const p = start(i);
    const c = new THREE.Group();
    const cs = new THREE.Mesh(caseGeo, M(BRASS, { metalness: 0.9, roughness: 0.3 })); cs.rotation.x = Math.PI / 2; c.add(cs);
    const bl = new THREE.Mesh(bulGeo, M(0x6b4a2a)); bl.rotation.x = Math.PI / 2; bl.position.z = caseLen / 2 + bulletLen / 2; c.add(bl);
    const ln = new THREE.Mesh(linkGeo, M(BELT, { metalness: 0.6 })); ln.position.y = caliberR * 1.4; c.add(ln);
    c.position.set(p[0], p[1], p[2]);
    if (p[3]) c.rotation.x = p[3];
    g.add(c);
  }
  return S(g, 'Patron lentasi');
}

export function buildKPVT() {
  const g = new THREE.Group();
  const Y = -0.04, X = -0.01;
  // zatvor qutisi (korobka) va qopqoq
  g.add(S(box(0.15, 0.17, 0.78, GUN, X, Y, -0.46), "KPVT zatvor qutisi"));
  g.add(S(box(0.16, 0.05, 0.62, GUN2, X, Y + 0.11, -0.42), "Lenta qabul qilgich qopqog'i"));          // lenta qabul qilgich qopqog'i
  g.add(S(box(0.2, 0.06, 0.12, GUN2, X, Y + 0.09, -0.22), "Lenta uzatuvchi mexanizm"));            // lenta uzatuvchi mexanizm
  for (const z of [-0.68, -0.5, -0.32]) g.add(S(box(0.162, 0.012, 0.02, STEEL, X, Y + 0.09, z), "Lenta qabul qilgich qopqog'i"));
  g.add(S(box(0.14, 0.15, 0.06, GUN2, X, Y, -0.88), "Orqa bufer"));                  // orqa bufer
  g.add(S(cylZ(0.035, 0.06, STEEL, X, Y, -0.93), "Orqa bufer"));
  g.add(S(box(0.03, 0.03, 0.16, STEEL, X + 0.095, Y + 0.02, -0.5), "Qayta zaryadlash dastagi"));  // qayta zaryadlash dastagi
  g.add(S(box(0.05, 0.04, 0.04, 0x8a2a20, X + 0.095, Y - 0.05, -0.75), "Elektr tepki (elektrospusk)")); // elektr tepki
  // stvol kojuxi (teshikli) — minoradan chiqquncha
  const jacket = cylZ(0.052, 0.36, GUN2, X, Y, -0.02, 24); g.add(S(jacket, "Stvol kojuxi"));
  for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const h = box(0.012, 0.012, 0.05, 0x0d0e0f, X + Math.cos(a) * 0.05, Y + Math.sin(a) * 0.05, -0.15 + i * 0.085);
    h.rotation.z = a; g.add(S(h, "Stvol kojuxi"));
  }
  // patron qutisi va lenta (chap tomonda)
  const boxX = X + 0.21;
  g.add(S(box(0.2, 0.24, 0.42, OLIVE, boxX, Y - 0.16, -0.45), "KPVT patron qutisi"));
  g.add(S(box(0.21, 0.02, 0.43, 0x3c432a, boxX, Y - 0.03, -0.45), "KPVT patron qutisi"));
  g.add(belt(9, (i) => {
    const t = i / 8;
    return [boxX - 0.04 - t * 0.12, Y - 0.04 + Math.sin(t * Math.PI) * 0.09, -0.45 + (i % 2) * 0.004, Math.PI / 2];
  }, 0, 0.0145, 0.075, 0.035));
  // gilza chiqarish trubkasi
  const chute = cylZ(0.035, 0.32, STEEL, X, Y - 0.2, -0.38); chute.rotation.x = Math.PI / 2 + 0.9; g.add(S(chute, "Gilza chiqarish trubkasi"));
  g.traverse((o) => { if (o.isMesh) { o.userData.part = 'kpvt'; o.castShadow = true; } });
  return g;
}

export function buildPKT() {
  const g = new THREE.Group();
  const Y = -0.04, X = -0.18;
  g.add(S(box(0.075, 0.1, 0.5, GUN, X, Y, -0.32), "PKT zatvor qutisi"));                    // zatvor qutisi
  g.add(S(box(0.08, 0.03, 0.26, GUN2, X, Y + 0.065, -0.24), "PKT zatvor qutisi"));          // qopqoq
  g.add(S(box(0.05, 0.06, 0.08, GUN2, X, Y - 0.02, -0.6), "PKT zatvor qutisi"));            // orqa plastina
  g.add(S(cylZ(0.018, 0.34, GUN2, X, Y, -0.02, 14), "PKT stvoli"));                  // stvolning ichki qismi
  g.add(S(cylZ(0.008, 0.3, STEEL, X, Y - 0.032, -0.04, 8), "PKT stvoli"));           // gaz kamerasi trubkasi
  g.add(S(box(0.02, 0.03, 0.05, 0x8a2a20, X, Y - 0.07, -0.5), "Elektr tepki (elektrospusk)"));        // elektr tepki
  // patron qutisi (250 ta) va lenta (o'ng tomonda)
  const bx = X - 0.13;
  g.add(S(box(0.11, 0.18, 0.28, OLIVE, bx, Y - 0.12, -0.3), "PKT patron qutisi"));
  g.add(belt(7, (i) => {
    const t = i / 6;
    return [bx + 0.03 + t * 0.07, Y - 0.02 + Math.sin(t * Math.PI) * 0.05, -0.3, Math.PI / 2];
  }, 0, 0.0078, 0.054, 0.03));
  const chute = cylZ(0.02, 0.2, STEEL, X, Y - 0.14, -0.28); chute.rotation.x = Math.PI / 2 + 0.9; g.add(S(chute, "Gilza chiqarish trubkasi"));
  g.traverse((o) => { if (o.isMesh) { o.userData.part = 'pkt'; o.castShadow = true; } });
  return g;
}

// 1PZ-2 nishon qurilmasining minora ichidagi qismi: periskop tanasi va okulyar
export function buildSightBody() {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.42, 20), M(GUN2)); tube.position.y = -0.27; g.add(S(tube, "1PZ-2 nishon qurilmasi"));
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.2), M(GUN)); body.position.set(0, -0.5, -0.06); g.add(S(body, "1PZ-2 nishon qurilmasi"));
  const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.038, 0.1, 16), M(0x151515, { metalness: 0.1, roughness: 0.9 }));
  eye.rotation.x = Math.PI / 2; eye.position.set(0, -0.48, -0.2); g.add(S(eye, "1PZ-2 nishon qurilmasi"));
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 12), M(STEEL)); knob.rotation.z = Math.PI / 2; knob.position.set(0.1, -0.52, -0.04); g.add(S(knob, "1PZ-2 nishon qurilmasi"));
  g.traverse((o) => { if (o.isMesh) { o.userData.part = 'sight'; o.castShadow = true; } });
  return g;
}

// Haqiqiy PKT (fotoskaner: «PKT Machinegun photoscan» — MikeRTV, CC BY 4.0), tagligidan ajratib olingan.
// Skanerda stvol -y tomonga qaragan, taglik +z tomonda; bu yerda stvol +z ga, taglik pastga buriladi.
export function pktModel(scene) {
  const u1 = new THREE.Vector3(0.115, 1, 0).normalize(); // dulodan orqaga
  const u2 = new THREE.Vector3(0, 0, 1);                 // taglik tomoni
  const u3 = new THREE.Vector3().crossVectors(u1, u2);
  const v1 = new THREE.Vector3(0, 0, -1), v2 = new THREE.Vector3(0, -1, 0), v3 = new THREE.Vector3().crossVectors(v1, v2);
  const U = new THREE.Matrix4().makeBasis(u1, u2, u3), V = new THREE.Matrix4().makeBasis(v1, v2, v3);
  const R = V.multiply(U.transpose());
  const g = new THREE.Group();
  const m = scene.clone(true);
  const muzzle = new THREE.Vector3(0.908, -1.38, -0.30);
  m.position.copy(muzzle).negate();
  const rot = new THREE.Group();
  rot.quaternion.setFromRotationMatrix(R);
  rot.add(m);
  g.add(rot);
  g.position.set(-0.18, -0.04, 0.27);
  g.traverse((o) => {
    if (!o.isMesh) return;
    o.userData.part = 'pkt'; o.castShadow = true;
    if (o.material) { o.material = o.material.clone(); o.material.metalness = 0.35; o.material.roughness = 0.6; }
  });
  return g;
}

// Minora ichi (BPU-1): tishli pogon halqasi, minora osti karkasi, burish va ko'tarish qo'l g'ildirakchalari
// reduktorlari bilan, nishon qurilmasi tanasi, patron qutilari, osma o'q otuvchi o'rindig'i.
// Minora burilish guruhi koordinatalarida: (0,0,0) — pogon markazi poldan pastda, minora tagi y≈2.0; +z — old.
export function buildTurretInterior() {
  const g = new THREE.Group();
  const OL = 0x56603f, OL2 = 0x4a5236, part = (o, p) => { o.traverse((m) => { if (m.isMesh) { m.userData.part = p; m.castShadow = true; } }); return o; };
  const Y0 = 1.97;
  // pogon: sharikli tayanch halqasi va ichki tishli gardish
  const ringO = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.03, 10, 64), M(STEEL)); ringO.rotation.x = Math.PI / 2; ringO.position.y = Y0 - 0.03; g.add(S(part(ringO, 'turret'), "Minora pogoni (sharikli tayanch)"));
  const teeth = new THREE.Group();
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; const t = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.04, 0.03), M(GUN2)); t.position.set(Math.cos(a) * 0.56, Y0 - 0.02, Math.sin(a) * 0.56); t.rotation.y = -a; teeth.add(t); }
  g.add(S(part(teeth, 'turret'), "Pogonning tishli gardishi"));
  // minora osti karkasi: pastki halqa va ustunlar
  const cageY = 1.18;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.02, 8, 48), M(OL)); ringB.rotation.x = Math.PI / 2; ringB.position.y = cageY; g.add(S(part(ringB, 'turret'), "Minora osti karkasi"));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const p0 = new THREE.Vector3(Math.cos(a) * 0.46, cageY, Math.sin(a) * 0.46), p1 = new THREE.Vector3(Math.cos(a) * 0.56, Y0 - 0.04, Math.sin(a) * 0.56);
    const d = p1.clone().sub(p0); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, d.length(), 8), M(OL));
    r.position.copy(p0).add(p1).multiplyScalar(0.5); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(S(part(r, 'turret'), "Minora osti karkasi"));
  }
  // qo'l g'ildirakchalari (burish — chapda, ko'tarish — o'ngda) va reduktorlar
  const handwheel = (x, y, z, rotY) => {
    const w = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 28), M(OL2)); w.add(rim);
    for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.012), M(OL2)); sp.rotation.z = (k / 4) * Math.PI; w.add(sp); }
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), M(0x2a2420, { metalness: 0.1, roughness: 0.7 })); knob.rotation.x = Math.PI / 2; knob.position.set(0.09, 0, 0.03); w.add(knob);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.12), M(OL)); box.position.z = -0.1; w.add(box);
    w.position.set(x, y, z); w.rotation.y = rotY; return w;
  };
  g.add(S(part(handwheel(0.34, 1.72, 0.1, Math.PI / 2), 'turret'), "Minora burish mexanizmi"));   // burish mexanizmi
  g.add(S(part(handwheel(-0.3, 1.78, 0.25, -Math.PI / 2), 'turret'), "Ko'tarish mexanizmi")); // ko'tarish mexanizmi
  // patron qutilari (KPVT — o'ngda, PKT — chapda) va gilza trubkalari
  const ammo = (x, z, w, h, d, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(OL)); b.position.set(x, 1.7, z); const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, 0.02, d + 0.01), M(OL2)); lid.position.set(x, 1.7 + h / 2, z); const grp = new THREE.Group(); grp.add(b, lid); return part(grp, p); };
  g.add(S(ammo(-0.38, 0.0, 0.16, 0.26, 0.36, 'kpvt'), "KPVT patron qutisi"));
  g.add(S(ammo(0.36, 0.42, 0.12, 0.2, 0.26, 'pkt'), "PKT patron qutisi"));
  // osma o'q otuvchi o'rindig'i (karkas halqasiga ilingan)
  // TO va IE rasm 5.5: o'rindiq minora karkasiga osilgan — yumaloq yumshoq o'rindiq, qiya suyanchiq, ramka, oyoq tayanchi
  const seat = new THREE.Group();
  const LEATHER = M(0x3a2b24, { metalness: 0.05, roughness: 0.78 }), FRAME = M(OL);
  const rounded = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
  const pad = (w, h, d) => { const g2 = new THREE.ExtrudeGeometry(rounded(w, h, 0.05), { depth: d, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3, curveSegments: 6 }); g2.translate(0, 0, -d / 2); return new THREE.Mesh(g2, LEATHER); };
  const cushion = pad(0.32, 0.3, 0.04); cushion.rotation.x = -Math.PI / 2; seat.add(cushion);
  const pan = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.015, 0.32), FRAME); pan.position.y = -0.035; seat.add(pan);
  const back = pad(0.28, 0.22, 0.035); back.position.set(0, 0.16, -0.17); back.rotation.x = -0.18; seat.add(back);
  for (const sx of [-0.16, 0.16]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), FRAME); arm.position.set(sx, -0.17, -0.12); arm.rotation.x = 0.5; seat.add(arm);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 8), FRAME); up.position.set(sx, 0.12, -0.19); up.rotation.x = -0.18; seat.add(up);
  }
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), FRAME); foot.rotation.z = Math.PI / 2; foot.position.set(0, -0.32, 0.2); seat.add(foot);
  // TO rasm 4.5: o'rindiq minora kronshteyniga (1) egilgan shtanga (4) orqali osilgan; suyanchiq (5) shtangada
  const rod = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.62, -0.26], [0, 0.32, -0.26], [0, 0.02, -0.2], [0, -0.06, -0.08], [0, -0.06, 0.06]].map((p) => new THREE.Vector3(...p))), 30, 0.016, 8), FRAME); seat.add(rod);
  const brk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), FRAME); brk.position.set(0, 0.64, -0.26); seat.add(brk);
  seat.position.set(0, 1.28, -0.3); g.add(S(part(seat, 'gunner'), "O'q otuvchining osma o'rindig'i"));
  return g;
}
