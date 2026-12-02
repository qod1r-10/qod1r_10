// O'zimiz yasagan batafsil detallar: haydovchi asboblar paneli (ko'rsatkichlari jonli),
// R-163-50U radiostansiyasi, filtr-ventilyatsiya qurilmasi, suv-reaktiv harakatlantirgich (parragi aylanadi).
import * as THREE from 'three';
import { toPP } from './layout.js';

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.45, roughness: 0.55, ...o });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (rt, rb, h, m, seg = 20) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const OLIVE = 0x4f5a37, DARK = 0x2b2e30, STEEL = 0x9ba1a6;
// Detal nomi: sichqoncha ostida va bosilganda qism nomi bilan birga ko'rsatiladi (main.js, subs.js)
const S = (o, n) => { o.userData.sub = n; return o; };

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const redraw = (...a) => { draw(c.getContext('2d'), w, h, ...a); t.needsUpdate = true; };
  redraw();
  return { tex: t, redraw };
}

/* ---------- Haydovchi asboblar paneli (BTR-80 paneli uslubida) ---------- */
// Raqamli shkalali strelkali asbob. ticks: [qiymatlar], vmax — shkala oxiri
function dial(g, x, y, r, value, vmax, ticks, caption, unit, redFrom = null) {
  g.fillStyle = '#5d6455'; g.beginPath(); g.arc(x, y, r * 1.12, 0, 7); g.fill();          // gardish
  g.fillStyle = '#2c302a'; g.beginPath(); g.arc(x, y, r * 1.05, 0, 7); g.fill();
  g.fillStyle = '#0e0f0e'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, ang = (v) => a0 + (a1 - a0) * Math.min(1, Math.max(0, v / vmax));
  if (redFrom !== null) { g.strokeStyle = '#b5332a'; g.lineWidth = r * 0.09; g.beginPath(); g.arc(x, y, r * 0.86, ang(redFrom), a1); g.stroke(); }
  g.strokeStyle = '#ece8da'; g.fillStyle = '#ece8da'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = (ticks.length - 1) * 5;
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n, major = i % 5 === 0;
    g.lineWidth = major ? r * 0.035 : r * 0.018;
    g.beginPath(); g.moveTo(x + Math.cos(a) * r * (major ? 0.74 : 0.8), y + Math.sin(a) * r * (major ? 0.74 : 0.8)); g.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); g.stroke();
  }
  g.font = `bold ${Math.round(r * 0.2)}px sans-serif`;
  ticks.forEach((t, i) => { const a = a0 + (a1 - a0) * i / (ticks.length - 1); g.fillText(String(t), x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56); });
  g.font = `${Math.round(r * 0.15)}px sans-serif`; g.fillText(unit, x, y + r * 0.5);
  if (caption) { g.font = `bold ${Math.round(r * 0.17)}px sans-serif`; g.fillText(caption, x, y - r * 0.3); }
  const a = ang(value);
  g.strokeStyle = '#f1efe6'; g.lineWidth = r * 0.06; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - Math.cos(a) * r * 0.12, y - Math.sin(a) * r * 0.12); g.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); g.stroke();
  g.fillStyle = '#3a3d38'; g.beginPath(); g.arc(x, y, r * 0.1, 0, 7); g.fill();
  g.lineCap = 'butt'; g.textBaseline = 'alphabetic';
}
function plate(g, x, y, w, text) {
  g.fillStyle = '#c9c7bb'; g.fillRect(x - w / 2, y - 11, w, 22);
  g.strokeStyle = '#6f7266'; g.lineWidth = 1.5; g.strokeRect(x - w / 2, y - 11, w, 22);
  g.fillStyle = '#1d1f1b'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText(text, x, y + 5);
}
function toggle(g, x, y, up) {
  g.fillStyle = '#2a2c29'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill();
  g.fillStyle = '#b9bcb4'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
  g.strokeStyle = '#d5d7d0'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + (up ? -24 : 24)); g.stroke(); g.lineCap = 'butt';
}
function lamp(g, x, y, col, on) {
  g.fillStyle = '#3b3e38'; g.beginPath(); g.arc(x, y, 19, 0, 7); g.fill();
  const grd = g.createRadialGradient(x - 4, y - 4, 2, x, y, 15);
  grd.addColorStop(0, on ? '#fff' : col); grd.addColorStop(1, on ? col : shade(col));
  g.fillStyle = grd; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill();
}
const shade = (c) => '#' + c.slice(1).match(/../g).map((h) => Math.round(parseInt(h, 16) * 0.35).toString(16).padStart(2, '0')).join('');
function screw(g, x, y) { g.fillStyle = '#80857a'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.strokeStyle = '#4a4d46'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.stroke(); }

export function buildDashboard() {
  const W = 1600, H = 560;
  const { tex, redraw } = canvasTex(W, H, (g, w, h, kmh = 0, rpm = 0, on = false) => {
    g.fillStyle = '#7e8574'; g.fillRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, 'rgba(255,255,255,0.08)'); grd.addColorStop(1, 'rgba(0,0,0,0.15)');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#5b6152'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    [[30, 30], [w - 30, 30], [30, h - 30], [w - 30, h - 30], [w / 2, 30]].forEach(([x, y]) => screw(g, x, y));
    // kichik asboblar
    const small = [
      ['МАСЛО', 'кгс/см²', on ? 4.2 : 0, 8, [0, 2, 4, 6, 8], 'ДАВЛ. МАСЛА', null],
      ['°C', '', on ? 82 : 20, 120, [40, 60, 80, 100, 120], 'ТЕМП. ЖИДКОСТИ', 100],
      ['°C', '', on ? 75 : 20, 150, [50, 75, 100, 125, 150], 'ТЕМП. МАСЛА', 120],
      ['', '', 0.75, 1, [0, '¼', '½', '¾', 1], 'ТОПЛИВО', null],
      ['A', '', on ? 12 : 0, 60, [-60, -30, 0, 30, 60], 'АМПЕРМЕТР', null],
    ];
    small.forEach(([cap, unit, v, max, ticks, lab, red], i) => {
      const x = 105 + i * 155, y = 150;
      dial(g, x, y, 62, cap === 'A' ? v + 60 : (ticks[0] === 40 ? v - 40 : ticks[0] === 50 ? v - 50 : v), cap === 'A' ? 120 : (ticks[0] === 40 ? 80 : ticks[0] === 50 ? 100 : max), ticks, cap, unit, red !== null ? (ticks[0] === 40 ? red - 40 : red - 50) : null);
      plate(g, x, y + 92, 140, lab);
    });
    // katta asboblar
    dial(g, 955, 175, 118, kmh, 120, [0, 20, 40, 60, 80, 100, 120], '', 'км/ч'); plate(g, 955, 318, 150, 'СПИДОМЕТР');
    g.fillStyle = '#d9d6c8'; g.fillRect(925, 205, 62, 18); g.fillStyle = '#111'; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.fillText('03826', 956, 219);
    dial(g, 1215, 175, 118, rpm / 100, 30, [0, 5, 10, 15, 20, 25, 30], '', 'об/мин ×100', 26); plate(g, 1215, 318, 150, 'ТАХОМЕТР');
    dial(g, 1460, 175, 105, 3.0, 10, [0, 2, 4, 6, 8, 10], 'ШИНЫ', 'кгс/см²'); plate(g, 1460, 318, 130, 'ДАВЛЕНИЕ В ШИНАХ');
    // tumblerlar
    ['ЗАЖИГАНИЕ', 'СТАРТЕР', 'ФАРЫ', 'ОТОПИТЕЛЬ', 'НАСОС', 'ПЕРЕДН. МОСТ', 'ВОДОМЁТ', 'ГАБАРИТЫ', 'ПРИБОРЫ'].forEach((l, i) => {
      const x = 80 + i * 82, y = 330; toggle(g, x, y, on && i !== 1 && i !== 6); g.save(); g.translate(x, y + 58); g.rotate(-0.35); g.fillStyle = '#1d1f1b'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText(l, 0, 0); g.restore();
    });
    plate(g, 410, 430, 640, 'ВЫКЛЮЧАТЕЛИ');
    // nazorat chiroqlari
    [['#c0392b', 'МАСЛО', !on], ['#2e9e4f', 'ТЕРМОСТАТ', on], ['#e0a020', 'ГЕНЕРАТОР', !on], ['#e07b20', 'ТОРМОЗ', false], ['#c0392b', 'ПОЖАР', false], ['#2f6fd0', 'ДАЛЬНИЙ', false]].forEach(([c, l, o], i) => {
      const x = 860 + (i % 3) * 95, y = 400 + Math.floor(i / 3) * 80; lamp(g, x, y, c, o);
      g.fillStyle = '#1d1f1b'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText(l, x, y + 34);
    });
    // knopkalar
    [['СТАРТЕР', '#2a2c29'], ['ЗВУК. СИГНАЛ', '#2a2c29'], ['ЖАЛЮЗИ', '#b0302a'], ['МАССА', '#2a2c29']].forEach(([l, c], i) => {
      const x = 1190 + (i % 2) * 150, y = 400 + Math.floor(i / 2) * 80;
      g.fillStyle = '#3b3e38'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill();
      plate(g, x, y + 36, 120, l);
    });
    g.fillStyle = '#2e322b'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText('БТР-80', 640, 520);
  });
  const g = new THREE.Group();
  const body = box(0.16, 0.32, 0.9, M(0x737a69, { metalness: 0.35, roughness: 0.6 })); g.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.308), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, metalness: 0.15 }));
  face.rotation.y = -Math.PI / 2; face.position.x = -0.081; g.add(face);
  const hood = box(0.12, 0.02, 0.9, M(0x737a69)); hood.position.set(-0.07, 0.165, 0); hood.rotation.z = 0.15; g.add(hood);
  let t = 0;
  return { group: g, update(kmh, rpm, on, dt) { t += dt; if (t > 0.15) { t = 0; redraw(kmh, rpm, on); } } };
}

// BTR-80 ruli: katta, uch kegayli, qora
export function buildSteeringWheel() {
  const g = new THREE.Group();
  const black = M(0x161716, { metalness: 0.1, roughness: 0.55 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.017, 12, 48), black); g.add(rim);
  const hub = cyl(0.045, 0.05, 0.05, black, 20); hub.rotation.x = Math.PI / 2; g.add(hub);
  [Math.PI / 2, Math.PI / 2 + 2.3, Math.PI / 2 - 2.3].forEach((a) => {
    const sp = box(0.2, 0.03, 0.014, black);
    sp.position.set(Math.cos(a) * 0.12, Math.sin(a) * 0.12, -0.01); sp.rotation.z = a; g.add(sp);
  });
  return g;
}

/* ---------- R-163-50U radiostansiyasi ---------- */
export function buildRadio() {
  const { tex } = canvasTex(512, 384, (g, w, h) => {
    g.fillStyle = '#56603f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3b4329'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#101410'; g.fillRect(40, 40, 230, 70);
    g.fillStyle = '#7dff6a'; g.font = 'bold 44px monospace'; g.fillText('43.875', 56, 92);
    g.fillStyle = '#e8e4d2'; g.font = 'bold 26px monospace'; g.fillText('Р-163-50У', 300, 70);
    g.font = '18px monospace'; g.fillText('UQT RADIOSTANSIYA', 300, 98);
    const knob = (x, y, r, lab) => { g.fillStyle = '#1c1e1c'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#9aa'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - r); g.stroke(); g.fillStyle = '#e8e4d2'; g.font = '16px monospace'; g.textAlign = 'center'; g.fillText(lab, x, y + r + 20); g.textAlign = 'left'; };
    knob(90, 200, 34, 'KANAL'); knob(210, 200, 28, 'OVOZ'); knob(320, 200, 28, "SHOVQIN"); knob(430, 200, 34, 'REJIM');
    for (let i = 0; i < 10; i++) { g.fillStyle = '#d8d4c4'; g.fillRect(50 + i * 42, 300, 30, 40); g.fillStyle = '#222'; g.font = '18px monospace'; g.fillText(String(i), 58 + i * 42, 328); }
  });
  const g = new THREE.Group();
  const body = box(0.36, 0.32, 0.42, M(OLIVE)); g.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.315), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  face.rotation.y = Math.PI / 2; face.position.x = 0.181; g.add(face);
  for (const z of [-0.19, 0.19]) { const hnd = box(0.06, 0.02, 0.02, M(STEEL)); hnd.position.set(0.21, 0.13, z); g.add(hnd); }
  const set = box(0.12, 0.05, 0.05, M(DARK)); set.position.set(0.24, -0.08, 0.26); set.rotation.z = 0.4; g.add(set);
  const cord = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 24, Math.PI * 1.4), M(DARK)); cord.position.set(0.22, -0.02, 0.24); cord.rotation.y = Math.PI / 2; g.add(cord);
  const pow = box(0.36, 0.22, 0.3, M(0x434b32)); pow.position.set(0, -0.28, 0); g.add(pow);
  return g;
}

/* ---------- Filtr-ventilyatsiya qurilmasi (FVU) ----------
   TO rasm 1.6 (1), 3.4 (29, 30), 3.1 (14): dvigatel bo'limining old-chap burchagida, to'siq ortida;
   boshqaruv dastaklari to'siqda desant tomonida (rasm 1.5 — 19, 20, 24). Lokal o'qlar: x — old, y — yuqori, z — ichkariga (bortdan uzoqlashadi).
   Tashqi havo tomdagi qalpoq orqali nagnetatel-separatorga keladi (chang ajratiladi), so'ng filtr-yutgich
   (FPT) orqali yoki chetlab o'tish zaslonkasi orqali ichkariga haydaladi va ortiqcha bosim hosil qiladi.
   FPT ni almashtirish uchun chap bortda lyuk bor. */
export function buildFVU() {
  const g = new THREE.Group();
  const body = M(0x6f7f8f), dark = M(0x56636f), olv = M(OLIVE), steel = M(STEEL, { metalness: 0.75, roughness: 0.35 });
  const alongX = (m) => { m.rotation.z = Math.PI / 2; return m; };
  // filtr-yutgich FPT: bort bo'ylab yotiq silindr, qovurg'ali, ikki uchida qopqoq
  const fpt = alongX(cyl(0.12, 0.12, 0.4, body, 28)); g.add(S(fpt, 'Filtr-yutgich (FPT)'));
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.121, 0.007, 6, 28), dark); r.rotation.y = Math.PI / 2; r.position.x = -0.15 + i * 0.1; g.add(S(r, 'Filtr-yutgich (FPT)')); }
  for (const e of [-1, 1]) { const c = alongX(cyl(0.1, 0.12, 0.03, dark, 28)); c.position.x = e * 0.215; c.rotation.z = e * Math.PI / 2; g.add(S(c, 'Filtr-yutgich (FPT)')); }
  for (const e of [-1, 1]) { const strap = box(0.03, 0.2, 0.26, olv); strap.position.set(e * 0.13, -0.08, 0); g.add(S(strap, 'FVU mahkamlash qisqichlari')); } // bortga mahkamlash qisqichlari
  // nagnetatel-separator (spiral korpus) va elektr dvigateli — FPT ning ichki tomonida
  const fan = cyl(0.1, 0.1, 0.12, olv, 24); fan.rotation.x = Math.PI / 2; fan.position.set(0.19, -0.02, 0.17); g.add(S(fan, 'Nagnetatel-separator'));
  const scroll = box(0.12, 0.07, 0.12, olv); scroll.position.set(0.25, -0.08, 0.17); g.add(S(scroll, 'Nagnetatel-separator'));
  const motor = cyl(0.06, 0.06, 0.12, M(DARK), 18); motor.rotation.x = Math.PI / 2; motor.position.set(0.19, -0.02, 0.27); g.add(S(motor, 'Nagnetatel elektr dvigateli'));
  // havo olish quvuri: nagnetateldan tomdagi havo olish qalpog'igacha (rasm 4.4, 30 — qalpoq tomdan biroz chiqib turadi)
  const duct = cyl(0.04, 0.04, 0.24, steel, 14); duct.position.set(0.19, 0.2, 0.05); g.add(S(duct, 'Havo olish quvuri'));
  const elbow = cyl(0.04, 0.04, 0.16, steel, 12); elbow.rotation.x = Math.PI / 2; elbow.position.set(0.19, 0.09, 0.11); g.add(S(elbow, 'Havo olish quvuri')); // nagnetateldan quvurga tirsak
  const roofCap = cyl(0.075, 0.08, 0.06, M(OLIVE, { metalness: 0.3, roughness: 0.7 }), 18); roofCap.position.set(0.19, 0.35, 0.05); g.add(S(roofCap, "Havo olish qalpog'i"));
  // nagnetateldan FPT ga va chetlab o'tish zaslonkasi qutisi (rukoyatka bilan)
  const link = alongX(cyl(0.035, 0.035, 0.12, steel, 12)); link.position.set(0.07, -0.02, 0.13); link.rotation.y = 0.9; g.add(S(link, 'Nagnetateldan FPT ga quvur'));
  const vbox = box(0.1, 0.12, 0.1, dark); vbox.position.set(-0.05, -0.04, 0.17); g.add(S(vbox, 'Klapan qutisi'));
  const handle = box(0.012, 0.012, 0.1, M(0xb5332a)); handle.position.set(-0.05, 0.03, 0.22); g.add(S(handle, 'Klapan qutisi'));
  // tozalangan havo chiqishi (desant bo'limiga)
  const outP = cyl(0.035, 0.035, 0.1, steel, 12); outP.rotation.x = Math.PI / 2; outP.position.set(-0.05, -0.04, 0.25); g.add(S(outP, 'Toza havo chiqish quvuri'));
  return g;
}

/* ---------- Suv-reaktiv harakatlantirgich (vodomyot) ----------
   Lokal o'qlar: x — old, y — yuqori, z — yon. Suv korpus tubidagi panjarali kirish teshigidan
   so'riladi, eksial parrak uni tezlatadi, to'g'rilovchi kurakchalar aylanishni yo'qotadi, oqim orqadagi
   soplodan chiqadi. Ikki suv ruli oqimni chapga-o'ngga og'diradi; quruqlikda chiqish qopqoq bilan yopiladi. */
export function buildWaterjet() {
  const g = new THREE.Group();
  const olv = M(OLIVE, { metalness: 0.35, roughness: 0.6, side: THREE.DoubleSide });
  const steel = M(STEEL, { metalness: 0.8, roughness: 0.3 });
  const bronze = M(0xc39a45, { metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide });
  const flangeAt = (x, r) => { const f = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 32), M(OLIVE, { metalness: 0.4, roughness: 0.55 })); f.rotation.y = Math.PI / 2; f.position.x = x; g.add(S(f, 'Parrak korpusi'));
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const bt = cyl(0.008, 0.008, 0.05, steel, 6); bt.rotation.z = Math.PI / 2; bt.position.set(x, Math.cos(a) * (r + 0.012), Math.sin(a) * (r + 0.012)); g.add(S(bt, 'Parrak korpusi')); } };
  // kirish tunneli: tubdagi teshikdan yuqoriga-orqaga egilgan quvur
  const path = new THREE.CatmullRomCurve3([new THREE.Vector3(0.66, -0.3, 0), new THREE.Vector3(0.6, -0.17, 0), new THREE.Vector3(0.36, -0.02, 0), new THREE.Vector3(0.22, 0, 0)]);
  const tunnel = new THREE.Mesh(new THREE.TubeGeometry(path, 24, 0.2, 24, false), olv); g.add(S(tunnel, 'Suv kirish tunneli'));
  // kirish panjarasi (korpus tubi sathida)
  const grate = new THREE.Group();
  const gFrame = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.016, 6, 28), M(OLIVE, { metalness: 0.4 })); gFrame.scale.set(1.0, 1, 1); gFrame.rotation.x = Math.PI / 2; grate.add(gFrame);
  for (let i = -3; i <= 3; i++) { const bar = box(0.012, 0.03, 0.4 * Math.sqrt(1 - (i / 4) ** 2), steel); bar.position.x = i * 0.045; grate.add(bar); }
  grate.position.set(0.66, -0.33, 0); grate.rotation.z = -0.15; g.add(S(grate, 'Suv kirish panjarasi'));
  // parrak korpusi (flanetsli) va to'g'rilovchi apparat korpusi
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.3, 28, 1, true), olv); housing.rotation.z = Math.PI / 2; housing.position.x = 0.07; g.add(S(housing, 'Parrak korpusi'));
  housing.userData.casing = true;
  flangeAt(0.22, 0.21); flangeAt(-0.08, 0.21);
  const stator = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.2, 28, 1, true), olv); stator.rotation.z = Math.PI / 2; stator.position.x = -0.18; g.add(S(stator, "To'g'rilovchi apparat"));
  stator.userData.casing = true;
  // eksial parrak: 8 ta qiya kurak, gupchak va konussimon qopqoq
  const imp = new THREE.Group(); imp.name = 'impeller';
  const hub = cyl(0.055, 0.065, 0.14, bronze); hub.rotation.z = Math.PI / 2; imp.add(hub);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 16), bronze); cone.rotation.z = -Math.PI / 2; cone.position.x = 0.115; imp.add(cone);
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Group(); p.rotation.x = (i / 8) * Math.PI * 2;
    const blade = box(0.1, 0.14, 0.008, bronze); blade.position.y = 0.125; blade.rotation.y = 0.75; p.add(blade); imp.add(p);
  }
  imp.position.x = 0.08; g.add(S(imp, 'Eksial parrak'));
  // to'g'rilovchi kurakchalar (qo'zg'almas, 6 ta)
  const vaneHub = cyl(0.05, 0.035, 0.18, steel); vaneHub.rotation.z = Math.PI / 2; vaneHub.position.x = -0.18; g.add(S(vaneHub, "To'g'rilovchi apparat"));
  for (let i = 0; i < 6; i++) { const p = new THREE.Group(); p.rotation.x = (i / 6) * Math.PI * 2 + 0.26; const v = box(0.16, 0.15, 0.007, steel); v.position.y = 0.12; v.rotation.y = -0.15; p.add(v); p.position.x = -0.18; g.add(S(p, "To'g'rilovchi apparat")); }
  // soplo
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.2, 28, 1, true), olv); nozzle.rotation.z = Math.PI / 2; nozzle.position.x = -0.38; g.add(S(nozzle, 'Soplo'));
  nozzle.userData.casing = true;
  flangeAt(-0.28, 0.19);
  // yuritma vali: tunnel devoridan o'tadi, kardan sharniri bilan
  const shaft = cyl(0.025, 0.025, 0.62, steel); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.45; g.add(S(shaft, 'Vodomyot yuritma vali'));
  const seal = cyl(0.05, 0.05, 0.05, M(DARK)); seal.rotation.z = Math.PI / 2; seal.position.x = 0.4; g.add(S(seal, 'Vodomyot yuritma vali'));
  const uj = new THREE.Group(); const yk = box(0.05, 0.07, 0.07, M(DARK)); uj.add(yk); const cr = cyl(0.012, 0.012, 0.1, steel, 8); cr.rotation.x = Math.PI / 2; uj.add(cr); uj.position.x = 0.78; g.add(S(uj, 'Vodomyot yuritma vali'));
  // ikki suv ruli (vertikal, soplo ortida) — drive.js rul bilan buradi
  const rudders = [-1, 1].map((s) => {
    const r = new THREE.Group();
    const plate = box(0.2, 0.34, 0.016, M(OLIVE, { metalness: 0.35, roughness: 0.6 })); plate.position.x = -0.09; r.add(plate);
    const axle = cyl(0.014, 0.014, 0.44, steel, 8); r.add(axle);
    r.position.set(-0.52, -0.02, s * 0.09); g.add(S(r, 'Suv rullari')); return r;
  });
  // ruli tortqisi
  const tie = cyl(0.01, 0.01, 0.2, steel, 6); tie.rotation.x = Math.PI / 2; tie.position.set(-0.52, 0.22, 0); g.add(S(tie, 'Suv rullari'));
  // orqaga yurish zaslonkalari (TO rasm 10.7 — 2, 14): rullar ikki yonida, tik o'qlarda; yopilganda oqimni oldinga
  // buradi (orqaga yurish), ochiq holatda bortlarga parallel; rul agregati kojuxi (1) ichida
  for (const s of [-1, 1]) {
    const f = new THREE.Group();
    const fp = box(0.18, 0.3, 0.014, M(OLIVE, { metalness: 0.35, roughness: 0.6 })); fp.position.x = -0.09; f.add(fp);
    const fa = cyl(0.012, 0.012, 0.36, steel, 8); f.add(fa);
    f.position.set(-0.5, -0.02, s * 0.24); g.add(S(f, 'Orqaga yurish zaslonkalari'));
  }
  const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.42, 24, 1, true, Math.PI, Math.PI), M(OLIVE, { metalness: 0.35, roughness: 0.6, side: THREE.DoubleSide }));
  cowl.rotation.z = Math.PI / 2; cowl.rotation.x = Math.PI / 2; cowl.position.set(-0.58, -0.02, 0); cowl.scale.set(1, 1, 0.6); g.add(S(cowl, 'Rul agregati kojuxi')); // rul agregati kojuxi (ostki yarmi ochiq)
  // zirhli chiqish qopqog'i: yuqori sharnirda, quruqlikda yopiq, suvda ochiladi
  const shutter = new THREE.Group();
  const lid = box(0.03, 0.46, 0.5, M(OLIVE, { metalness: 0.35, roughness: 0.6 })); lid.position.y = -0.23; shutter.add(lid);
  for (const zz of [-0.17, 0.17]) { const hg = cyl(0.025, 0.025, 0.08, steel, 10); hg.rotation.x = Math.PI / 2; hg.position.z = zz; shutter.add(hg); }
  const arm = box(0.03, 0.03, 0.22, M(DARK)); arm.position.set(0.08, 0.02, 0); shutter.add(arm);
  shutter.position.set(-0.76, 0.23, 0); g.add(S(shutter, "Vodomyot chiqish qopqog'i (zaslonkasi)"));
  return { group: g, impeller: imp, rudders, shutter };
}

/* ---------- Chig'ir (korpus burun qismida) ----------
   Lokal o'qlar: x — old, y — yuqori, z — yon. Baraban o'qi z bo'ylab, chervyakli reduktor +z yonida,
   yuritma vali orqaga (taqsimlash qutisi tomon) ketadi, tros roliklarli yo'naltirgich orqali oldinga chiqadi. */
export function buildWinch() {
  const g = new THREE.Group();
  const olv = M(OLIVE, { metalness: 0.35, roughness: 0.6 });
  const steel = M(STEEL, { metalness: 0.8, roughness: 0.3 });
  const rope = M(0x5a5d5e, { metalness: 0.7, roughness: 0.45 });
  const L = 0.42, R = 0.075, RF = 0.13;
  // rama: asos va ikki yon devor
  const base = box(0.36, 0.02, L + 0.14, olv); base.position.y = -0.16; g.add(S(base, "Chig'ir ramasi"));
  for (const s of [-1, 1]) { const cheek = box(0.3, 0.3, 0.02, olv); cheek.position.set(0, -0.02, s * (L / 2 + 0.05)); g.add(S(cheek, "Chig'ir ramasi")); }
  // baraban, gardishlari va unga o'ralgan tros (spiral)
  const drum = new THREE.Group();
  const core = cyl(R, R, L, steel, 24); core.rotation.x = Math.PI / 2; drum.add(core);
  for (const s of [-1, 1]) { const fl = cyl(RF, RF, 0.016, olv, 28); fl.rotation.x = Math.PI / 2; fl.position.z = s * (L / 2); drum.add(fl); }
  const turns = 14, layers = 3, pts = [];
  for (let l = 0; l < layers; l++) for (let i = 0; i <= turns * 24; i++) {
    const t = i / (turns * 24), a = t * turns * Math.PI * 2, rr = R + 0.012 + l * 0.02;
    const z = (l % 2 ? 1 - t : t) * (L - 0.04) - (L - 0.04) / 2;
    pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, z));
  }
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * layers * 24, 0.0085, 5), rope); drum.add(S(coil, "Chig'ir trosi"));
  g.add(S(drum, "Chig'ir barabani"));
  // chervyakli reduktor (+z yonida)
  const gb = new THREE.Group();
  const gbody = box(0.24, 0.3, 0.13, olv); gb.add(gbody);
  const cover = cyl(0.1, 0.1, 0.03, olv, 24); cover.rotation.x = Math.PI / 2; cover.position.z = 0.075; gb.add(cover);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const bt = cyl(0.008, 0.008, 0.02, steel, 6); bt.rotation.x = Math.PI / 2; bt.position.set(Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0.095); gb.add(bt); }
  const wormHouse = cyl(0.045, 0.045, 0.32, olv, 16); wormHouse.rotation.z = Math.PI / 2; wormHouse.position.set(0, -0.14, 0); gb.add(wormHouse);
  gb.position.set(0, -0.01, L / 2 + 0.13); g.add(S(gb, 'Chervyakli reduktor'));
  // yuritma vali (orqaga) — shlitsli uchi va sharnir
  const inp = cyl(0.022, 0.022, 0.42, steel, 12); inp.rotation.z = Math.PI / 2; inp.position.set(-0.36, -0.15, L / 2 + 0.13); g.add(S(inp, "Chig'ir yuritma vali"));
  const ujY = box(0.05, 0.06, 0.06, M(DARK)); ujY.position.set(-0.58, -0.15, L / 2 + 0.13); g.add(S(ujY, "Chig'ir yuritma vali"));
  // roliklarli tros yo'naltirgich: 2 ta gorizontal va 2 ta vertikal rolik, rama
  const fair = new THREE.Group();
  const frameM = olv;
  for (const s of [-1, 1]) { const side = box(0.05, 0.22, 0.03, frameM); side.position.z = s * 0.16; fair.add(side); const tb = box(0.05, 0.025, 0.35, frameM); tb.position.y = s * 0.11; fair.add(tb); }
  for (const s of [-1, 1]) { const hr = cyl(0.026, 0.026, 0.3, steel, 14); hr.rotation.x = Math.PI / 2; hr.position.y = s * 0.04; fair.add(hr); }
  for (const s of [-1, 1]) { const vr = cyl(0.026, 0.026, 0.18, steel, 14); vr.position.z = s * 0.11; fair.add(vr); }
  // trosni chiqarish lyukida: old pastki qiya list ichki sirtiga parallel
  fair.position.set(0.17, -0.06, 0); fair.rotation.z = -0.84; g.add(S(fair, "Roliklarli tros yo'naltirgich"));
  // trosning drabandan yo'naltirgichgacha bo'lgan qismi va ilgak
  const top = new THREE.Vector3(0.02, R + 0.05, 0.02);
  const free = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([top, new THREE.Vector3(0.2, 0.02, 0.01), new THREE.Vector3(0.42, -0.07, 0), new THREE.Vector3(0.6, -0.08, 0)]), 24, 0.009, 6), rope); g.add(S(free, "Chig'ir trosi"));
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 18, Math.PI * 1.5), M(DARK)); hook.position.set(0.33, -0.04, 0); hook.rotation.z = Math.PI / 2; g.add(S(hook, "Tros ilgagi"));
  return { group: g, drum };
}

/* ---------- Avtomatik yong'inga qarshi tizim (dvigatel bo'limi) ----------
   Mashina koordinatalarida: ballonlar desant va dvigatel bo'limlari orasidagi to'siqda, kollektor quvurlari
   dvigatel ustidan purkagichlari bilan o'tadi, issiqlik datchiklari quvurlarda, boshqaruv bloki to'siqda. */
export function buildFireSuppression() {
  const g = new THREE.Group();
  const red = M(0xb0302a, { metalness: 0.3, roughness: 0.45 });
  const brass = M(0xc29a4a, { metalness: 0.85, roughness: 0.3 });
  const olv = M(OLIVE, { metalness: 0.35, roughness: 0.6 });
  const pipeM = M(0x7d8580, { metalness: 0.7, roughness: 0.35 });
  const wire = M(0x1a1a1a, { roughness: 0.85, metalness: 0.1 });
  const tube = (pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), Math.max(12, pts.length * 10), r, 8), m);
  const X = -1.42, Y = 1.74;
  // TO 17.1.1, rasm 17.1 (11): ikki 2 litrli ballon («Xladon 114V2») dvigatel bo'limi to'sig'iga qisqichlar bilan
  // mahkamlangan — chap tomonda, jangovar bo'lim tarafidan; tik turadi, boshchasida piropatron va shtutser
  const BXF = -1.3, BYC = 1.22, BZS = [-0.535, -0.4];
  for (const bz of BZS) {
    const c = new THREE.Group();
    const body = cyl(0.06, 0.06, 0.3, red, 24); c.add(body);
    for (const e of [-1, 1]) { const dome = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), red); dome.rotation.x = e > 0 ? 0 : Math.PI; dome.position.y = e * 0.15; c.add(dome); }
    for (const yy of [-0.08, 0.08]) { const strap = new THREE.Mesh(new THREE.TorusGeometry(0.063, 0.008, 6, 24), olv); strap.rotation.x = Math.PI / 2; strap.position.y = yy; c.add(strap); const lug = box(0.07, 0.02, 0.03, olv); lug.position.set(-0.07, yy, 0); c.add(lug); }
    const head = cyl(0.028, 0.032, 0.06, brass, 14); head.position.y = 0.23; c.add(head); // golovka
    const squib = box(0.03, 0.035, 0.03, M(0x8d9094)); squib.position.set(0.035, 0.24, 0); c.add(squib); // piropatron
    const nut = cyl(0.018, 0.018, 0.03, brass, 10); nut.position.y = 0.275; c.add(nut);
    c.position.set(BXF, BYC, bz); g.add(S(c, "Ballon «Xladon 114V2»"));
    // shtutserdan yuqoriga, to'siq orqali dvigatel bo'limiga — taqsimlash tuguniga
    g.add(S(tube([[BXF, BYC + 0.29, bz], [BXF, Y - 0.04, bz], [BXF - 0.06, Y, bz * 0.8], [X, Y, bz * 0.5]], 0.012, pipeM), 'Magistral quvurlar'));
  }
  g.add(S(tube([[X, Y, -0.27], [X, Y, 0.02]], 0.016, pipeM), 'Magistral quvurlar'));
  const tee = cyl(0.028, 0.028, 0.06, brass, 12); tee.position.set(X, Y, 0); g.add(S(tee, 'Taqsimlash tuguni'));
  const CY = 1.86; // kollektorlar dvigatel ustida, tom ostida
  g.add(S(tube([[X, Y, 0], [X - 0.12, Y + 0.06, 0], [X - 0.3, CY, 0]], 0.016, pipeM), 'Magistral quvurlar'));
  const nozzles = [];
  for (const zz of [-0.4, 0.4]) {
    g.add(S(tube([[X - 0.3, CY, 0], [X - 0.36, CY, zz * 0.7], [X - 0.45, CY, zz]], 0.014, pipeM), 'Kollektor quvurlari'));
    g.add(S(tube([[X - 0.45, CY, zz], [-3.2, CY, zz]], 0.014, pipeM), 'Kollektor quvurlari'));
    const endCap = cyl(0.019, 0.019, 0.03, brass, 12); endCap.rotation.z = Math.PI / 2; endCap.position.set(-3.205, CY, zz); g.add(S(endCap, 'Kollektor quvurlari')); // kollektor uchidagi tiqin
    for (const x of [-2.0, -2.45, -2.85, -3.15]) {
      const n = new THREE.Group();
      const body = cyl(0.016, 0.01, 0.05, brass, 10); n.add(body);
      const tip = cyl(0.02, 0.012, 0.015, brass, 10); tip.position.y = -0.03; n.add(tip);
      n.position.set(x, CY - 0.035, zz); g.add(S(n, 'Shtutser-purkagich')); nozzles.push(n);
    }
  }
  // issiqlik datchiklari (termodatchiklar) va ularning simlari
  // taqsimlash qutichasi chap bortda (o'rtada uzatmalar qutisi turadi)
  // TO 17.1.1 (rasm 17.1, 9): rele qutisi dvigatel bo'limida, chap to'rtinchi g'ildirak nishasida
  const RBX = -2.22, RBY = 1.25, BZ = -0.84;
  const box2 = box(0.18, 0.13, 0.06, M(0x8a8f93, { metalness: 0.6 })); box2.position.set(RBX, RBY, BZ); g.add(S(box2, 'PPO rele qutisi'));
  for (let i = 0; i < 4; i++) { const lid = cyl(0.008, 0.008, 0.02, M(STEEL), 6); lid.rotation.x = Math.PI / 2; lid.position.set(RBX - 0.07 + (i % 2) * 0.14, RBY - 0.05 + Math.floor(i / 2) * 0.1, BZ + 0.035); g.add(S(lid, 'PPO rele qutisi')); }
  const sensors = [[-2.2, -0.55], [-2.7, 0.55], [-3.15, -0.55], [-2.45, 0.0]];
  for (const [x, z] of sensors) {
    const sd = cyl(0.025, 0.025, 0.04, M(0xd0d2d4, { metalness: 0.7 }), 14); sd.position.set(x, CY - 0.005, z); g.add(S(sd, 'Termodatchik'));
    // sim kollektor quvuri bo'ylab oldinga, so'ng chap bortdagi qutichaga (dvigatel ustidan kesib o'tmaydi)
    const wz = z === 0 ? -0.06 : z * 0.82;
    g.add(S(tube([[x, CY + 0.02, z], [x + 0.06, CY + 0.025, wz], [RBX - 0.12, CY + 0.025, wz], [RBX - 0.05, CY - 0.02, -0.7], [RBX, 1.55, BZ + 0.05], [RBX, RBY + 0.07, BZ + 0.02]], 0.006, wire), 'Termodatchiklar simlari'));
  }
  // ballon piropatronlariga simlar
  for (const bz of BZS) g.add(S(tube([[RBX + 0.06, RBY + 0.07, BZ + 0.02], [RBX + 0.1, 1.78, -0.74], [X - 0.05, 1.84, -0.62], [X, 1.8, bz - 0.04], [BXF + 0.04, 1.6, bz - 0.03], [BXF + 0.035, BYC + 0.225, bz]], 0.006, wire), 'Piropatronlar simlari'));
  return g;
}

/* ---------- Sovutish tizimi ----------
   Mashina koordinatalarida (x — old, y — yuqori, z — yon). Ma'ruzadagi BTR-80 sovitish tizimi sxemasiga ko'ra
   radiator dvigatel orqasida TIK turadi; uning orqasida kojux (g'ilof) ichida bitta katta ventilyator bor,
   u dvigateldan gidromufta va val orqali aylanadi va issiq havoni korpus orqasidagi jalyuzlarga haydaydi.
   Radiator yonida moy radiatori, tepasida kengaytiruvchi bakcha. Dvigatel markazi (-2.85, 0.95, 0). */
// Agregat koordinatalarida (layout.js PP_OFF bilan korpusga suriladi): radiator dvigatel old (orqaga qaragan) yuzasining
// yuqori qismi bilan orqa qiya list orasida, uning ostida tasma shkivlari qoladi.
const RX = -3.58, RY = 1.34, RH = 0.36;
export const RAD = { RX, RY, H: RH };
export function buildRadiator() {
  // Bo'laklar (namoyish yoyilmasida alohida siljiydi): radiator, ventilyator kojuxi, ventilyator
  const g = new THREE.Group();
  const unit = (name) => { const u = new THREE.Group(); u.name = name; u.userData.unit = true; g.add(u); return u; };
  const rad = unit('u_radiator'), shroudU = unit('u_shroud');
  const coreM = M(0x8a8f86, { metalness: 0.6, roughness: 0.45 });
  const finM = M(0x5f655c, { metalness: 0.6, roughness: 0.5 });
  const tankM = M(0x3d4233, { metalness: 0.5, roughness: 0.5 });
  const W = 0.9, H = RH, T = 0.1;
  // o'zak: qovurg'ali sirt (ko'p yupqa plastinalar)
  const core = box(T, H, W, coreM); core.position.set(RX, RY, 0); rad.add(core);
  for (let i = 0; i < 30; i++) { const f = box(T + 0.01, H - 0.02, 0.004, finM); f.position.set(RX, RY, -W / 2 + 0.015 + i * (W - 0.03) / 29); rad.add(f); }
  // yuqori va pastki bakchalar, yon tirgaklar
  for (const s of [-1, 1]) { const t = box(T + 0.05, 0.08, W + 0.04, tankM); t.position.set(RX, RY + s * (H / 2 + 0.04), 0); rad.add(t); const side = box(T + 0.03, H, 0.03, tankM); side.position.set(RX, RY, s * (W / 2 + 0.015)); rad.add(side); }
  const neck = cyl(0.03, 0.03, 0.06, M(DARK), 14); neck.position.set(RX, RY + H / 2 + 0.06, -0.3); rad.add(neck);
  const capR = cyl(0.04, 0.04, 0.016, M(0x9a9a92, { metalness: 0.8 }), 14); capR.position.set(RX, RY + H / 2 + 0.095, -0.3); rad.add(capR);
  for (const s of [-1, 1]) { const pipeS = cyl(0.035, 0.035, 0.04, tankM, 14); pipeS.rotation.z = Math.PI / 2; pipeS.position.set(RX + 0.065, RY + s * (H / 2 + 0.04), s * 0.3); rad.add(pipeS); }
  // kojux (ventilyator g'ilofi): radiator orqasidagi plastina va halqa
  const shroudM = M(0xb9bcb4, { metalness: 0.5, roughness: 0.45, side: THREE.DoubleSide });
  const plate = new THREE.Shape(); plate.moveTo(-W / 2, -H / 2 - 0.04); plate.lineTo(W / 2, -H / 2 - 0.04); plate.lineTo(W / 2, H / 2 + 0.04); plate.lineTo(-W / 2, H / 2 + 0.04);
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.2, 0, Math.PI * 2, true); plate.holes.push(hole);
  const shroud = new THREE.Mesh(new THREE.ShapeGeometry(plate, 32), shroudM); shroud.rotation.y = Math.PI / 2; shroud.position.set(RX - 0.08, RY, 0); shroudU.add(shroud);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 40, 1, true), shroudM); ring.rotation.z = Math.PI / 2; ring.position.set(RX - 0.105, RY, 0); shroudU.add(ring);
  // ventilyator kronshteyni
  const brace = box(0.03, 0.03, 0.5, tankM); brace.position.set(RX - 0.16, RY, 0); shroudU.add(brace);
  // ventilyator: 8 kurak, gupchak; drive.js 'fan' nomli obyektni o'z y o'qi atrofida aylantiradi
  const fanHolder = new THREE.Group(); fanHolder.name = 'u_fan'; fanHolder.userData.unit = true;
  fanHolder.rotation.z = Math.PI / 2; fanHolder.position.set(RX - 0.135, RY, 0); g.add(fanHolder);
  const fan = new THREE.Group(); fan.name = 'fan'; fan.scale.setScalar(0.72); fanHolder.add(fan);
  const hub = cyl(0.06, 0.06, 0.07, M(DARK), 18); fan.add(hub);
  for (let i = 0; i < 8; i++) { const p = new THREE.Group(); p.rotation.y = i / 8 * Math.PI * 2; const bl = box(0.2, 0.008, 0.075, M(0x3a3d3f, { metalness: 0.5 })); bl.position.x = 0.16; bl.rotation.x = 0.45; p.add(bl); fan.add(p); }
  return g;
}

// shlanglar yo'li (coolflow.js dagi oqim ham shu yo'ldan boradi)
export const HOSE_UP = [[-3.22, 1.48, 0.3], [-3.27, 1.56, 0.3], [-3.4, 1.575, 0.3], [RX + 0.085, RY + RH / 2 + 0.04, 0.3]];
// kallaklardan termostatga suv yig'uvchi quvurlar: kallak ichidan (orqa yuzasi y = 1,18 da x ≈ −3,2) boshlanadi
export const COLL_R = [[-3.15, 1.18, 0.3], [-3.25, 1.21, 0.3], [-3.27, 1.29, 0.3], [-3.22, 1.37, 0.3]];
export const COLL_L = [[-3.15, 1.18, -0.3], [-3.26, 1.24, -0.28], [-3.24, 1.34, -0.14], [-3.21, 1.38, 0.05], [-3.21, 1.39, 0.2], [-3.22, 1.4, 0.27]];
export const HOSE_LOW = [[RX + 0.085, RY - RH / 2 - 0.04, -0.3], [-3.47, 1.03, -0.24], [-3.4, 0.99, -0.14], [-3.32, 0.98, -0.06]];
export function buildCooling() {
  const g = new THREE.Group();
  const unit = (name) => { const u = new THREE.Group(); u.name = name; u.userData.unit = true; g.add(u); return u; };
  const hoseM = M(0x1c1d1c, { metalness: 0.05, roughness: 0.85 });
  const pipe = (pts, r = 0.035, name = '') => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, r, 10, false), hoseM);
    if (name) m.name = name;
    return m;
  };
  // suyuqlik nasosi (dvigatel orqa yuzida) va shkivi
  const pumpU = unit('u_pump');
  const pump = cyl(0.09, 0.09, 0.16, M(0x6b7075), 20); pump.rotation.z = Math.PI / 2; pump.position.set(-3.3, 0.98, 0); pumpU.add(pump);
  const pulley = cyl(0.1, 0.1, 0.03, M(DARK), 24); pulley.rotation.z = Math.PI / 2; pulley.position.set(-3.4, 0.98, 0); pumpU.add(pulley);
  // termostat korpusi (dvigatel ustida, orqa tomonda)
  const thermoU = unit('u_thermo');
  const thermo = cyl(0.06, 0.06, 0.12, M(0x8c8f93), 16); thermo.position.set(-3.22, 1.42, 0.3); thermoU.add(thermo);
  // KamAZ-740: korpusda ikkita termostat (har bir qator uchun); ikkinchisi yonida, umumiy qopqoq bilan
  const thermo2 = cyl(0.06, 0.06, 0.12, M(0x8c8f93), 16); thermo2.position.set(-3.22, 1.42, 0.43); thermoU.add(thermo2);
  const tHouse = box(0.1, 0.05, 0.22, M(0x7d8186)); tHouse.position.set(-3.22, 1.37, 0.365); thermoU.add(tHouse);
  // kengaytiruvchi bakcha: ma'ruza sxemasidagidek ventilyator kojuxi yonida, yuqorida (o'ng tomonda)
  const tankU = unit('u_tank');
  const TX = -3.6, TY = 1.45, TZ = 0.6; // TO rasm 6.45 (5): radiatorning yuqori o'ng burchagida, quyish bo'g'zi tepada
  const tank = box(0.12, 0.22, 0.24, M(0xd7d3c4, { metalness: 0.1, roughness: 0.5 })); tank.position.set(TX, TY, TZ); tankU.add(tank);
  const cap = cyl(0.03, 0.03, 0.04, M(0xb8322a), 12); cap.position.set(TX, TY + 0.13, TZ + 0.05); tankU.add(cap);
  const strap = box(0.13, 0.02, 0.25, M(DARK)); strap.position.set(TX, TY - 0.05, TZ); tankU.add(strap);
  // moy radiatori (tik, asosiy radiator yonida)
  const oilU = unit('u_oilrad');
  const oil = box(0.08, 0.4, 0.22, M(0x7a7f84, { metalness: 0.6, roughness: 0.4 })); oil.position.set(RX - 0.02, RY, -0.59); oilU.add(oil);
  for (let i = 0; i < 8; i++) { const f = box(0.09, 0.38, 0.004, M(0x5c6166)); f.position.set(RX - 0.02, RY, -0.69 + i * 0.028); oilU.add(f); }
  // gidromufta va ventilyator yuritma vali (radiator markazidagi teshik orqali ventilyatorga)
  const cplU = unit('u_coupling');
  // gidromufta dvigatel old yuzasining yuqorisida; tirsakli val shkividan alohida tasma bilan aylanadi
  const CX = -3.44, BX = -3.495, CRY = 0.78; // mufta, tasma tekisligi, tirsakli val o'qi balandligi
  const fluid = cyl(0.08, 0.08, 0.05, M(0x8a8f95), 24); fluid.rotation.z = Math.PI / 2; fluid.position.set(CX, RY, 0); cplU.add(fluid);
  const cpul = cyl(0.06, 0.06, 0.02, M(DARK), 24); cpul.rotation.z = Math.PI / 2; cpul.position.set(BX, RY, 0); cplU.add(cpul);
  const dpul = cyl(0.07, 0.07, 0.02, M(DARK), 24); dpul.rotation.z = Math.PI / 2; dpul.position.set(BX, CRY, 0); cplU.add(dpul);
  const fshaft = cyl(0.02, 0.02, Math.abs(RX - 0.135 - CX), M(STEEL)); fshaft.rotation.z = Math.PI / 2; fshaft.position.set((RX - 0.135 + CX) / 2, RY, 0); cplU.add(fshaft);
  { const pts = []; // ikki shkiv atrofidagi yopiq tasma (y-z tekisligida)
    for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; pts.push(new THREE.Vector3(BX, CRY + Math.sin(a) * 0.072, Math.cos(a) * 0.072)); }
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; pts.push(new THREE.Vector3(BX, RY + Math.sin(a) * 0.062, Math.cos(a) * 0.062)); }
    const belt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.008, 6, true), M(DARK)); cplU.add(belt); }
  // shlanglar: termostat -> radiator yuqori bakchasi; pastki bakcha -> nasos; moy radiatori -> dvigatel
  const TT = RY + RH / 2 + 0.04; // yuqori bakcha markazi
  g.add(pipe(HOSE_UP, 0.035, 'u_hose_up'));
  g.add(pipe(HOSE_LOW, 0.035, 'u_hose_low'));
  g.add(pipe([[RX - 0.02, RY - 0.21, -0.59], [-3.42, 1.02, -0.5], [-3.1, 0.85, -0.32]], 0.02, 'u_oilhose1'));
  g.add(pipe([[RX - 0.02, RY + 0.21, -0.59], [-3.3, 1.47, -0.52], [-3.0, 1.3, -0.35]], 0.02, 'u_oilhose2'));
  // kengaytiruvchi bakcha: radiator yuqori bakchasidan bug' quvuri va nasosga to'ldirish quvuri
  g.add(pipe([[RX, TT + 0.04, 0.38], [RX - 0.02, TT + 0.06, 0.44], [TX, TY + 0.06, TZ - 0.13]], 0.012, 'u_tank_vent'));
  g.add(pipe([[TX, TY - 0.11, TZ], [TX - 0.02, 1.15, 0.6], [-3.6, 1.12, 0.45], [-3.5, 1.1, 0.25], [-3.4, 1.04, 0.13], [-3.32, 0.98, 0.07]], 0.016, 'u_tank_line'));
  // dvigatelga ulanish: ikki qator kallagidan termostatga suv yig'uvchi quvurlar (metall)
  const steelPipe = (pts, r, name) => { const m = pipe(pts, r, name); m.material = M(0x8c9196, { metalness: 0.7, roughness: 0.35 }); return m; };
  g.add(steelPipe(COLL_R, 0.024, 'u_coll_r'));
  g.add(steelPipe(COLL_L, 0.024, 'u_coll_l'));
  // nasosdan ikki qator blok g'iloflariga chiqish quvurlari
  for (const s of [-1, 1]) pumpU.add(steelPipe([[-3.3, 1.04, 0.1 * s], [-3.22, 1.1, 0.24 * s], [-3.05, 1.15, 0.3 * s], [-2.92, 1.15, 0.3 * s]], 0.024, '')); // blok orqa yuzasi y = 1,15 da x ≈ −2,95
  // termostatdan nasosga aylanib o'tish (kichik doira) shlangi
  g.add(pipe([[-3.22, 1.38, 0.3], [-3.24, 1.24, 0.27], [-3.27, 1.1, 0.16], [-3.29, 1.02, 0.08], [-3.3, 0.98, 0.04]], 0.026, 'u_bypass'));
  return g;
}

/* ---------- Dvigatel yuritmalari va jihozlari (KamAZ-7403, BTR-80 TO va IE bo'yicha) ----------
   Tirsakli val shkivi tasmalar orqali suyuqlik nasosi, generator va rul gidrokuchaytirgichi nasosini aylantiradi.
   Ichki koordinatalar: x — old tomon (dvigatel "old" yuzi orqaga, radiator tomonga qaragan), y — yuqori, z — yon. */
export function buildAccessories() {
  const g = new THREE.Group();
  const unit = (name) => { const u = new THREE.Group(); u.name = name; u.userData.unit = true; g.add(u); return u; };
  const metal = (c, o = {}) => M(c, { metalness: 0.6, roughness: 0.4, ...o });
  const cylX = (r, len, m, seg = 24) => { const c = cyl(r, r, len, m, seg); c.rotation.z = Math.PI / 2; return c; };
  const tube = (pts, r, m, seg = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 8), m);
  const pulleyM = metal(0x5d6266), beltM = M(0x161616, { metalness: 0.05, roughness: 0.9 });
  const XP = -3.58; // tasmalar tekisligi
  // 5 — tirsakli val shkivi (ikki ariqli)
  const cp = unit('u_cpulley');
  const cpul = cylX(0.1, 0.07, pulleyM, 36); cpul.position.set(XP - 0.015, 0.78, 0); cp.add(cpul);
  for (const dx of [-0.032, 0.002]) { const gr = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.006, 6, 36), metal(0x3c4044)); gr.rotation.y = Math.PI / 2; gr.position.set(XP + dx, 0.78, 0); cp.add(gr); }
  const hub = cylX(0.03, 0.14, metal(STEEL)); hub.position.set(-3.49, 0.78, 0); cp.add(hub);
  // suyuqlik nasosi shkivi (nasos vali tasmalar tekisligigacha uzaytirilgan)
  const pp = unit('u_ppulley');
  const ppul = cylX(0.06, 0.03, pulleyM, 28); ppul.position.set(XP, 0.98, 0); pp.add(ppul);
  const psh = cylX(0.015, 0.2, metal(STEEL)); psh.position.set(-3.49, 0.98, 0); pp.add(psh);
  // 10 — generator va uning shkivi
  const gen = unit('u_gen');
  const gb = cylX(0.085, 0.2, metal(0x8b9095), 28); gb.position.set(-3.48, 0.95, -0.32); gen.add(gb);
  for (const dx of [-0.06, 0, 0.06]) { const rib = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.005, 6, 28), metal(0x6c7176)); rib.rotation.y = Math.PI / 2; rib.position.set(-3.48 + dx, 0.95, -0.32); gen.add(rib); }
  const gp = cylX(0.05, 0.03, pulleyM); gp.position.set(XP, 0.95, -0.32); gen.add(gp);
  const gfan = cylX(0.07, 0.015, metal(0x44484c)); gfan.position.set(XP + 0.035, 0.95, -0.32); gen.add(gfan);
  const gbr = box(0.12, 0.05, 0.06, metal(0x50565b)); gbr.position.set(-3.42, 0.84, -0.24); gen.add(gbr);
  // TO rasm 14.2 (161, 162): ikkita generator — chap va o'ng; har biriga o'z rele-regulyatori (160, 163)
  {
    const g2 = cylX(0.085, 0.2, metal(0x8b9095), 28); g2.position.set(-3.48, 0.95, 0.32); gen.add(g2);
    for (const dx of [-0.06, 0, 0.06]) { const rib = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.005, 6, 28), metal(0x6c7176)); rib.rotation.y = Math.PI / 2; rib.position.set(-3.48 + dx, 0.95, 0.32); gen.add(rib); }
    const gp2 = cylX(0.05, 0.03, pulleyM); gp2.position.set(XP, 0.95, 0.32); gen.add(gp2);
    const gf2 = cylX(0.07, 0.015, metal(0x44484c)); gf2.position.set(XP + 0.035, 0.95, 0.32); gen.add(gf2);
    const gb2 = box(0.12, 0.05, 0.06, metal(0x50565b)); gb2.position.set(-3.42, 0.84, 0.24); gen.add(gb2);
  }
  // 8 — rul gidrokuchaytirgichi nasosi, 11 — uning bachogi
  const ps = unit('u_pspump');
  const pb = cylX(0.06, 0.15, metal(0x6f757a)); pb.position.set(-3.47, 0.7, 0.3); ps.add(pb);
  const pspul = cylX(0.05, 0.03, pulleyM); pspul.position.set(XP - 0.03, 0.7, 0.3); ps.add(pspul);
  const res = unit('u_psres');
  const rb = cyl(0.05, 0.05, 0.12, metal(0x9aa0a6), 20); rb.position.set(-3.32, 1.1, 0.43); res.add(rb);
  const rc = cyl(0.03, 0.03, 0.025, M(DARK), 16); rc.position.set(-3.32, 1.172, 0.43); res.add(rc);
  res.add(tube([[-3.32, 1.04, 0.43], [-3.38, 0.86, 0.38], [-3.44, 0.75, 0.32]], 0.011, M(0x1c1d1c)));
  // 6 va 4 — tasmalar: shkivlarni o'rab o'tadi (aylana nuqtalarining qavariq qobig'i)
  function beltAround(x, circles, r = 0.008) {
    const pts = [];
    for (const [y, z, rr] of circles) for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([z + Math.cos(a) * (rr + r), y + Math.sin(a) * (rr + r)]); }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    const hull = lo.slice(0, -1).concat(up.slice(0, -1));
    const curve = new THREE.CatmullRomCurve3(hull.map(([z, y]) => new THREE.Vector3(x, y, z)), true);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, r, 6, true), beltM);
    m.scale.set(1, 1, 1);
    return m;
  }
  const b1 = unit('u_belt1'); b1.add(beltAround(XP, [[0.78, 0, 0.1], [0.98, 0, 0.06], [0.95, -0.32, 0.05], [0.95, 0.32, 0.05]]));
  const b2 = unit('u_belt2'); b2.add(beltAround(XP - 0.03, [[0.78, 0, 0.1], [0.7, 0.3, 0.05]]));
  // 16 — kompressor (KamAZ-740 da maxovik karteri ustida, shesternya orqali aylanadi)
  const co = unit('u_comp');
  const cb = box(0.2, 0.13, 0.13, metal(0x5f656a)); cb.position.set(-2.2, 1.3, -0.2); co.add(cb);
  const ch = box(0.12, 0.05, 0.15, metal(0x777d82)); ch.position.set(-2.2, 1.39, -0.2); co.add(ch);
  for (let i = 0; i < 4; i++) { const fin = box(0.13, 0.006, 0.16, metal(0x8a9095)); fin.position.set(-2.2, 1.42 + i * 0.014, -0.2); co.add(fin); }
  const cg = cylX(0.055, 0.05, metal(0x4a4f54)); cg.position.set(-2.325, 1.28, -0.2); co.add(cg);
  co.add(tube([[-2.2, 1.37, -0.12], [-2.1, 1.39, -0.18], [-2.0, 1.36, -0.22]], 0.012, metal(0x9aa0a6))); // havo chiqish quvuri — havo ballonining quvuriga ulanadi
  // 18 — filtrli moy quyish bo'g'zi
  const of = unit('u_oilfill');
  const ofp = cyl(0.025, 0.025, 0.24, metal(0x6f757a)); ofp.position.set(-2.4, 1.36, -0.38); of.add(ofp);
  const ofc = cyl(0.042, 0.042, 0.035, M(DARK)); ofc.position.set(-2.4, 1.495, -0.38); of.add(ofc);
  // 31 — moy satxi ko'rsatgichi va uning quvuri
  const ds = unit('u_dipstick');
  // TO rasm 6.6 (2): moy o'lchagich maxovik uchida, chap tomonda, quyish bo'g'zi yonida; karterdan chiqib yuqoriga
  ds.add(tube([[-2.42, 0.72, -0.16], [-2.42, 0.78, -0.4], [-2.42, 0.95, -0.62], [-2.42, 1.15, -0.66], [-2.42, 1.3, -0.66]], 0.008, metal(0xa9aeb3), 30));
  const dh = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 16), M(0xc0392b)); dh.position.set(-2.42, 1.33, -0.66); ds.add(dh);
  // 32 — chiqarish kollektorlari (har bir silindr qatorining tashqi tomonida) turbinaga boradi.
  // TO va IE rasm 7.1 (5, 20): ikki turbokompressor maxovik tomonida. Rasm 7.44: chiqarish qurilmasi — ikki kollektor,
  // egiluvchan metall yengli ikki qabul quvuri va ikki so'ndirgich. So'ndirgichlar KORPUS TASHQARISIDA, dvigatel bo'limi
  // yon tomonlarining yuqori qirrasi bo'ylab tayanchlarga mahkamlangan (himoya g'ilofi ostida); chiqish uchida chang
  // so'rish va g'ilofni sovitish ejektorlari. Gaz yo'li: kollektor → turbina → qabul quvuri → so'ndirgich → orqaga.
  const ex = unit('u_exhaust'), tk = unit('u_turbo'), mf = unit('u_muffler');
  const exM = metal(0x7a5a45, { metalness: 0.5, roughness: 0.6 });
  const turbM = metal(0x5d5550, { metalness: 0.55, roughness: 0.55 }), compM = metal(0xb9bdc0, { metalness: 0.7, roughness: 0.3 });
  const P = (x, y, z) => toPP([x, y, z]); // korpus koordinatasidan agregat koordinatasiga
  for (const s of [-1, 1]) {
    ex.add(tube([[-3.2, 1.2, 0.52 * s], [-2.9, 1.2, 0.52 * s], [-2.5, 1.2, 0.52 * s], [-2.38, 1.23, 0.52 * s], [-2.31, 1.28, 0.52 * s]], 0.03, exM, 50));
    for (const x of [-2.6, -2.78, -2.96, -3.14]) ex.add(tube([[x, 1.2, 0.52 * s], [x, 1.19, 0.47 * s], [x, 1.18, 0.44 * s]], 0.02, exM, 6));
    // turbokompressor: turbina (orqada, cho'yan) va kompressor (oldinda, alyuminiy) "chig'anoq" korpuslari, o'rtada podshipnik korpusi
    const T = new THREE.Group(); T.position.set(-2.24, 1.32, 0.52 * s);
    const tb = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.03, 10, 24), turbM); tb.rotation.y = Math.PI / 2; tb.position.x = -0.07; T.add(tb);
    const tbc = cylX(0.05, 0.05, turbM); tbc.position.x = -0.07; T.add(tbc);
    const cp = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.03, 10, 24), compM); cp.rotation.y = Math.PI / 2; cp.position.x = 0.06; T.add(cp);
    const cpc = cylX(0.055, 0.05, compM); cpc.position.x = 0.06; T.add(cpc);
    T.add(cylX(0.035, 0.08, metal(0x6c7176)));
    const inl = cylX(0.03, 0.05, compM); inl.position.x = 0.11; T.add(inl); // kompressor kirish bo'g'izi
    tk.add(T);
    // kompressordan kiritish kollektorining old uchiga (dvigatel ustida, silindr qatorlari orasida)
    tk.add(tube([[-2.18, 1.36, 0.5 * s], [-2.19, 1.44, 0.42 * s], [-2.28, 1.4, 0.3 * s], [-2.39, s > 0 ? 1.3 : 1.22, 0.22 * s]], 0.026, compM, 24));
    // qabul quvuri (rasm 7.44, 6): turbinadan tashqariga va yuqoriga, korpus yon qirrasidagi yon patrubok (1) orqali
    // tashqaridagi so'ndirgichning old uchiga; o'rtasida egiluvchan metall yeng (dvigatel tebranishini qoplaydi)
    const recv = [[-2.31, 1.32, 0.56 * s], [-2.34, 1.39, 0.67 * s], [-2.22, 1.5, 0.8 * s], P(-1.86, 1.81, 0.94 * s), P(-1.76, 1.88, 1.0 * s)];
    ex.add(tube(recv, 0.035, exM, 60));
    const rc = new THREE.CatmullRomCurve3(recv.map((q) => new THREE.Vector3(...q)));
    for (let i = 0; i < 7; i++) { const t = 0.3 + i * 0.035, q = rc.getPointAt(t), d = rc.getTangentAt(t); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.006, 6, 16), metal(0x9aa0a6)); ring.position.copy(q); ring.lookAt(q.clone().add(d)); ex.add(ring); }
    // so'ndirgich (21): yotiq silindr, korpus tashqarisida, uchlari konussimon; tasmali qisqichlar (7) bilan tayanchlarga
    const mufM = metal(0x6e6a63, { metalness: 0.45, roughness: 0.6 });
    const MX0 = -1.74, MX1 = -3.36, MY = 1.9, MZ = 1.05 * s;
    const mb = cylX(0.09, MX0 - MX1, mufM); mb.position.set(...P((MX0 + MX1) / 2, MY, MZ)); mf.add(mb);
    for (const [x, d] of [[MX0, 1], [MX1, -1]]) { const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.09, 24), mufM); cone.rotation.z = -d * Math.PI / 2; cone.position.set(...P(x + d * 0.045, MY, MZ)); mf.add(cone); }
    for (const x of [-2.0, -2.75, -3.2]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.009, 6, 24), M(DARK)); band.rotation.y = Math.PI / 2; band.position.set(...P(x, MY, MZ)); mf.add(band); }
    // chiqish uchida ejektorlar (20 — chang so'rish, 18 — g'ilofni sovitish): gaz orqaga chiqadi
    const ej = cylX(0.045, 0.14, M(DARK)); ej.position.set(...P(-3.52, MY, MZ)); mf.add(ej);
    const ej2 = cylX(0.055, 0.05, M(DARK)); ej2.position.set(...P(-3.6, MY, MZ)); mf.add(ej2);
    if (s > 0) {
      // chang so'rish shlangi: havo filtridan (o'ng tomonda) bort bo'ylab o'ng so'ndirgich ejektoriga
      mf.add(tube([P(-3.5, 1.86, 1.0), P(-3.42, 1.81, 0.93), P(-3.2, 1.81, 0.9), P(-2.75, 1.83, 0.88), P(-2.1, 1.83, 0.82), P(-1.9, 1.78, 0.8), [-2.12, 1.2, 0.84], [-2.18, 0.8, 0.8], [-2.22, 0.56, 0.7], [-2.22, 0.59, 0.66]], 0.012, M(0x1c1d1c), 60));
      // chang so'rish klapani (TO rasm 6.33, 8): o'ng bortda; ikkinchi tarmoq (3) chap so'ndirgich ejektoriga
      const vb = box(0.08, 0.07, 0.07, M(0x3b3f3a)); vb.position.set(...P(-2.62, 1.82, 0.86)); mf.add(vb);
      mf.add(tube([P(-2.62, 1.8, 0.82), P(-2.6, 1.8, 0.6), P(-2.58, 1.8, 0), P(-2.6, 1.8, -0.6), P(-2.8, 1.83, -0.9), P(-3.3, 1.84, -0.92), P(-3.42, 1.81, -0.95), P(-3.5, 1.86, -1.0)], 0.012, M(0x1c1d1c), 60));
    }
  }
  // 19 — havo filtri va havo yuborish quvuri
  // TO 6.3.1, rasm 6.30: havo filtri bo'limning o'ng tomonida, to'rtinchi g'ildirak nishasi ustida; tozalangan havo turbokompressorlarga boradi
  const af = unit('u_airf');
  // TO 6.3.1: filtr o'ng to'rtinchi g'ildirak nishasi ustida (dvigatel bo'limida)
  const AFX = -2.27, AFY = 0.83, AFZ = 0.68;
  // TO rasm 6.31: yotiq silindrsimon korpus (o'qi bo'ylama), tepasida kirish patrubki (2), oldingi yonida chiqish (9),
  // pastda chang so'rish patrubki (8), orqa qopqog'i (6) qulflar bilan
  const afM = metal(0x6b7a5a, { metalness: 0.3, roughness: 0.6 });
  const afb = cylX(0.16, 0.44, afM); afb.position.set(AFX, AFY, AFZ); af.add(afb);
  for (const dx of [-0.13, 0.13]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.008, 6, 32), M(DARK)); band.rotation.y = Math.PI / 2; band.position.set(AFX + dx, AFY, AFZ); af.add(band); }
  const afl = cylX(0.165, 0.05, metal(0x55613f)); afl.position.set(AFX - 0.245, AFY, AFZ); af.add(afl); // qopqoq
  const inP = cyl(0.06, 0.06, 0.1, afM, 18); inP.position.set(AFX - 0.04, AFY + 0.2, AFZ); af.add(inP); // kirish patrubki
  const inCap = cyl(0.08, 0.07, 0.05, M(DARK), 18); inCap.position.set(AFX - 0.04, AFY + 0.27, AFZ); af.add(inCap); // havo olish qalpog'i
  const dust = cyl(0.03, 0.03, 0.06, M(DARK), 12); dust.position.set(AFX + 0.05, AFY - 0.18, AFZ); af.add(dust); // chang patrubki
  const ind = cyl(0.018, 0.018, 0.05, M(0xb33a2a), 10); ind.position.set(AFX + 0.16, AFY + 0.17, AFZ - 0.05); af.add(ind); // ifloslanish ko'rsatkichi
  // chiqish (oldingi uchidan) — o'ng turbokompressorning kompressor kirish bo'g'iziga
  af.add(tube([[AFX + 0.22, AFY, AFZ], [AFX + 0.3, AFY + 0.04, AFZ - 0.04], [-2.0, 1.2, 0.58], [-2.07, 1.3, 0.54], [-2.1, 1.32, 0.52]], 0.045, metal(0x4a4f54), 30));
  // 17, 33, 34, 51, 52 — ishga tushirishdan oldingi isitgich: qozon, quyish varonkasi, yoqilg'i bachogi, quvurlar
  const ht = unit('u_heater');
  const hb = cylX(0.065, 0.3, metal(0x5e6b4a, { metalness: 0.35 })); hb.position.set(-2.32, 0.72, -0.64); ht.add(hb);
  const hcap = cylX(0.07, 0.03, M(DARK)); hcap.position.set(-2.16, 0.72, -0.64); ht.add(hcap);
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.012, 0.06, 18, 1, true), metal(0x9aa0a6, { side: THREE.DoubleSide })); fun.position.set(-2.42, 1.08, -0.64); ht.add(fun);
  ht.add(tube([[-2.42, 1.05, -0.64], [-2.42, 0.9, -0.64], [-2.4, 0.78, -0.64]], 0.009, metal(0x9aa0a6), 8));
  const htank = box(0.1, 0.12, 0.08, metal(0x8b9095)); htank.position.set(-2.12, 0.95, -0.68); ht.add(htank);
  ht.add(tube([[-2.12, 0.89, -0.68], [-2.14, 0.8, -0.66], [-2.17, 0.74, -0.64]], 0.006, M(0x1c1d1c), 8));
  ht.add(tube([[-2.47, 0.72, -0.64], [-2.6, 0.7, -0.55], [-2.7, 0.72, -0.46]], 0.016, M(0x1c1d1c), 12));
  ht.position.set(0.16, 0, 0.05); // 4-ko'prik g'ildirak arkasidan oldinroqda
  return g;
}

/* ---------- Moylash tizimi (ma'ruza 5/1 sxemasi bo'yicha) ----------
   Ichki koordinatalar: x — old tomon, y — yuqori, z — chap/o'ng. Dvigatel x −3.5…−2.1 oralig'ida,
   tirsakli val o'qi y ≈ 0.79 da. Har bir agregat — alohida bo'lak (namoyish yoyilmasi uchun). */
export function buildLubrication() {
  const g = new THREE.Group();
  const unit = (name) => { const u = new THREE.Group(); u.name = name; u.userData.unit = true; g.add(u); return u; };
  const bodyM = M(0x7c858b, { metalness: 0.6, roughness: 0.4 });
  const darkM = M(DARK);
  const pipeM = M(0x9a7b4f, { metalness: 0.5, roughness: 0.45 });
  const tube = (pts, r = 0.014) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 30, r, 8), pipeM);
  // moy nasosi (ikki seksiyali: moylash va radiator seksiyalari) karter ichida, moy qabul qilgich bilan
  const pu = unit('u_oilpump');
  const pb = box(0.16, 0.09, 0.13, bodyM); pb.position.set(-2.62, 0.6, 0); pu.add(pb);
  for (const dz of [-0.035, 0.035]) { const sec = cyl(0.04, 0.04, 0.14, darkM, 16); sec.rotation.z = Math.PI / 2; sec.position.set(-2.62, 0.6, dz); pu.add(sec); }
  pu.add(tube([[-2.7, 0.58, 0], [-2.8, 0.54, 0], [-2.9, 0.53, 0]], 0.016));
  const net = cyl(0.06, 0.06, 0.012, M(0x55595c), 20); net.position.set(-2.93, 0.515, 0); pu.add(net);
  // to'liq oqimli moy filtri (16): bitta korpusda ikkita filtrlovchi element
  const ff = unit('u_ff');
  const ffBase = box(0.22, 0.05, 0.11, bodyM); ffBase.position.set(-2.55, 1.1, -0.52); ff.add(ffBase);
  for (const dx of [-0.055, 0.055]) { const c = cyl(0.045, 0.045, 0.2, M(0x9aa2a8, { metalness: 0.6 }), 18); c.position.set(-2.55 + dx, 0.98, -0.52); ff.add(c); }
  // markazdan qochma moy filtri (27): qo'ng'iroqsimon qopqoq, ichida aylanuvchi rotor
  const cf = unit('u_cf');
  const cfb = cyl(0.075, 0.08, 0.13, bodyM, 24); cfb.position.set(-3.1, 1.0, -0.47); cf.add(cfb);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), bodyM); dome.position.set(-3.1, 1.065, -0.47); cf.add(dome);
  const nut = cyl(0.018, 0.018, 0.03, darkM, 6); nut.position.set(-3.1, 1.145, -0.47); cf.add(nut);
  // moy issiqlik almashtirgichi (9): moy sovitish suyuqligi bilan soviydi
  const he = unit('u_he');
  const heb = cyl(0.05, 0.05, 0.3, M(0x8b9196, { metalness: 0.6 }), 20); heb.rotation.z = Math.PI / 2; heb.position.set(-2.9, 0.64, -0.44); he.add(heb);
  for (const dx of [-0.16, 0.16]) { const capE = cyl(0.056, 0.056, 0.025, darkM, 20); capE.rotation.z = Math.PI / 2; capE.position.set(-2.9 + dx, 0.64, -0.44); he.add(capE); }
  // moy quvurlari
  g.add(S(tube([[-2.55, 0.62, -0.06], [-2.55, 0.7, -0.4], [-2.55, 0.88, -0.52]]), 'Moy quvurlari'));
  g.add(S(tube([[-2.7, 0.6, -0.06], [-2.95, 0.66, -0.35], [-3.1, 0.935, -0.47]]), 'Moy quvurlari'));
  g.add(S(tube([[-3.1, 1.0, -0.4], [-3.1, 0.88, -0.36], [-3.1, 0.85, -0.32]], 0.012), 'Moy quvurlari'));
  // moy radiatoridan qaytgan moy issiqlik almashtirgichga (radiator shlangining davomi)
  g.add(S(tube([[-3.0, 1.3, -0.35], [-2.96, 1.05, -0.33], [-2.98, 0.8, -0.4], [-3.08, 0.68, -0.44]], 0.014), 'Moy quvurlari'));
  // to'liq oqimli filtrdan bosh moy magistraliga (blokka)
  g.add(S(tube([[-2.5, 1.1, -0.47], [-2.47, 1.05, -0.38], [-2.45, 0.98, -0.3]], 0.013), 'Moy quvurlari'));
  // bosh magistraldan: kompressorga moy uzatish quvuri va undan to'kish quvuri; YuBYoN ga moy; gidromuftaga moy
  g.add(S(tube([[-2.4, 0.95, -0.28], [-2.32, 1.1, -0.3], [-2.24, 1.24, -0.26]], 0.009), 'Moy quvurlari'));
  g.add(S(tube([[-2.18, 1.235, -0.16], [-2.16, 1.05, -0.12], [-2.12, 0.9, -0.1]], 0.011), 'Moy quvurlari'));
  g.add(S(tube([[-2.45, 0.93, 0.12], [-2.45, 1.12, 0.06], [-2.5, 1.26, 0.06], [-2.55, 1.29, 0.06]], 0.008), 'Moy quvurlari'));
  g.add(S(tube([[-3.3, 0.95, 0.12], [-3.36, 1.15, 0.08], [-3.34, 1.34, 0.03]], 0.01), 'Moy quvurlari'));
  g.add(S(tube([[-2.74, 0.64, -0.44], [-2.7, 0.56, -0.25], [-2.75, 0.53, -0.04]]), 'Moy quvurlari'));
  return g;
}

/* ---------- Ishga tushirish va o't oldirish yordamchilari ----------
   Elektr starter maxovik tishli gardishini aylantiradi; sovuq havoda kiritish kollektorlaridagi
   alangali shamlar (elektrofakel) havoni qizdiradi. Dizelda yoqilg'i siqilgan qaynoq havoda o'zi alangalanadi. */
// Kuch kabeli: o'ng bortdagi akkumulyator qisqichidan (korpusda) starter tortish relesigacha (agregatda)
export const START_CABLE = [[...toPP([-2.1, 1.76, 0.92])], [...toPP([-2.0, 1.55, 0.78])], [...toPP([-2.05, 1.25, 0.62])], [...toPP([-2.3, 1.08, 0.45])], [-2.62, 0.74, 0.34]];
export function buildStarter() {
  const g = new THREE.Group();
  const unit = (name) => { const u = new THREE.Group(); u.name = name; u.userData.unit = true; g.add(u); return u; };
  const bodyM = M(0x3f4447, { metalness: 0.55, roughness: 0.45 });
  const st = unit('u_starter');
  const body = cyl(0.065, 0.065, 0.26, bodyM, 24); body.rotation.z = Math.PI / 2; body.position.set(-2.58, 0.6, 0.3); st.add(body);
  const endc = cyl(0.05, 0.065, 0.04, M(DARK), 24); endc.rotation.z = Math.PI / 2; endc.position.set(-2.73, 0.6, 0.3); st.add(endc);
  const sol = cyl(0.035, 0.035, 0.16, M(0x6b7075, { metalness: 0.6 }), 18); sol.rotation.z = Math.PI / 2; sol.position.set(-2.55, 0.69, 0.32); st.add(sol); // tortish relesi
  const term = cyl(0.012, 0.012, 0.04, M(0xb33a2a), 8); term.position.set(-2.62, 0.735, 0.32); st.add(term);
  const shaft = cyl(0.014, 0.014, 0.16, M(STEEL), 10); shaft.rotation.z = Math.PI / 2; shaft.position.set(-2.4, 0.598, 0.25); st.add(shaft);
  // shesternya: maxovik gardishi bilan ilashadi; main.js uni tirsakli valga nisbatan aylantiradi
  const pin = new THREE.Group(); pin.name = 'starterPinion'; pin.position.set(-2.35, 0.594, 0.2); st.add(pin);
  const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.045, 11), M(0xc4c8cc, { metalness: 0.85, roughness: 0.3, flatShading: true }));
  gear.rotation.z = Math.PI / 2; pin.add(gear);
  // akkumulyatordan starterga kuch kabeli
  const cableM = M(0x161616, { metalness: 0.1, roughness: 0.85 });
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(START_CABLE.map((p) => new THREE.Vector3(...p))), 80, 0.012, 6), cableM);
  cable.name = 'u_cable'; g.add(cable);
  // elektrofakel: elektromagnitli klapan va ikki alangali sham (har bir silindr qatorining kiritish kollektorida)
  const ef = unit('u_efakel');
  const valve = box(0.06, 0.05, 0.06, M(0x6b7075)); valve.position.set(-3.15, 1.46, 0); ef.add(valve);
  const flames = new THREE.Group(); flames.name = 'efFlames'; flames.visible = false;
  const flameM = new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
  for (const s of [-1, 1]) {
    const plug = cyl(0.013, 0.013, 0.07, M(0xb8bcc0, { metalness: 0.8 }), 12); plug.position.set(-3.25, 1.39, 0.16 * s); ef.add(plug);
    const hex = cyl(0.02, 0.02, 0.02, M(DARK), 6); hex.position.set(-3.25, 1.43, 0.16 * s); ef.add(hex);
    const pipeF = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-3.15, 1.46, 0), new THREE.Vector3(-3.2, 1.48, 0.08 * s), new THREE.Vector3(-3.25, 1.44, 0.16 * s)]), 16, 0.006, 6), M(STEEL));
    ef.add(pipeF);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 14, 1, true), flameM);
    fl.rotation.x = Math.PI; fl.position.set(-3.25, 1.29, 0.16 * s); fl.userData.noReg = true; fl.raycast = () => {};
    flames.add(fl);
  }
  g.add(flames);
  return g;
}

/* ---------- Komandir o'rni jihozlari ----------
   Komandir guruhi lokal koordinatalarida: x — old, y — yuqori (o'rindiq asosi y≈0), z — o'ngga (bort tomon). */
export function buildCommanderKit() {
  const g = new THREE.Group();
  const OLV = M(0x56603f, { metalness: 0.35, roughness: 0.6 });
  // TKN-3: tomga osilgan kuzatish pribori, ikki okulyar komandir tomonga (-x)
  const tkn = new THREE.Group();
  const body = box(0.16, 0.22, 0.22, OLV); tkn.add(body);
  const head = cyl(0.07, 0.07, 0.16, OLV, 16); head.position.y = 0.17; tkn.add(head);
  for (const dz of [-0.045, 0.045]) { const eye = cyl(0.026, 0.03, 0.09, M(DARK), 14); eye.rotation.z = Math.PI / 2; eye.position.set(-0.12, -0.02, dz); tkn.add(eye); const cupE = cyl(0.032, 0.032, 0.02, M(0x111111, { roughness: 0.9 }), 14); cupE.rotation.z = Math.PI / 2; cupE.position.set(-0.17, -0.02, dz); tkn.add(cupE); }
  const handle = box(0.03, 0.03, 0.14, M(DARK)); handle.position.set(-0.05, -0.13, 0); tkn.add(handle);
  tkn.position.set(0.42, 0.56, 0.02); g.add(S(tkn, "TKN-3 kuzatish pribori")); // boshi korpus tomidan biroz chiqadi
  // Infraqizil yoritgich (tom ustida, TKN-3 bilan birga buriladi)
  const ir = new THREE.Group();
  const lampB = cyl(0.11, 0.09, 0.14, OLV, 20); lampB.rotation.z = Math.PI / 2; ir.add(lampB);
  const lens = cyl(0.1, 0.1, 0.01, M(0x3a1010, { emissive: 0x220000, roughness: 0.2 }), 20); lens.rotation.z = Math.PI / 2; lens.position.x = 0.075; ir.add(lens);
  const stand = cyl(0.015, 0.015, 0.18, M(DARK)); stand.position.y = -0.14; ir.add(stand);
  ir.position.set(0.48, 0.84, 0.05); g.add(S(ir, "OU-3GK infraqizil yoritgich")); // tom ustida, TKN-3 yonida
  // R-174 ichki aloqa qurilmasi (o'ng devorda)
  const ic = box(0.14, 0.16, 0.06, OLV); ic.position.set(0.05, 0.5, 0.36); g.add(S(ic, "R-174 ichki aloqa apparati"));
  for (let i = 0; i < 2; i++) { const k = cyl(0.018, 0.018, 0.03, M(STEEL), 10); k.rotation.x = Math.PI / 2; k.position.set(0.02 + i * 0.06, 0.52, 0.33); g.add(S(k, "R-174 ichki aloqa apparati")); }
  // Komandir pulti: kichik panel, uchta asbob, tumblerlar
  const panel = box(0.12, 0.2, 0.36, OLV); panel.position.set(0.72, 0.34, 0.02); g.add(S(panel, "Komandir pulti"));
  for (let i = 0; i < 3; i++) { const d = cyl(0.04, 0.04, 0.02, M(0x0e0f0e), 18); d.rotation.z = Math.PI / 2; d.position.set(0.655, 0.38, -0.1 + i * 0.1); g.add(S(d, "Komandir pulti")); const r = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 20), M(STEEL)); r.rotation.y = Math.PI / 2; r.position.set(0.655, 0.38, -0.1 + i * 0.1); g.add(r); }
  for (let i = 0; i < 4; i++) { const t = cyl(0.006, 0.006, 0.04, M(STEEL), 6); t.rotation.z = Math.PI / 2 - 0.4; t.position.set(0.64, 0.29, -0.12 + i * 0.08); g.add(S(t, "Komandir pulti")); }
  // kabellar
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.05, 0.5, 0.36), new THREE.Vector3(0.2, 0.6, 0.36), new THREE.Vector3(0.42, 0.5, 0.12)]), 24, 0.01, 6), M(0x141414, { roughness: 0.9 }));
  g.add(S(cable, "R-174 ichki aloqa apparati"));
  return g;
}
