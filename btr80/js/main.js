import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { loadV8 } from './engine3d.js';
import { loadAssets } from './assets.js';
import { buildBTR80, AXLES_X, REAL_AXLES_X } from './model.js';
import { createDrive, FLOW_PARTS, FLOW_STEPS } from './drive.js';
import { createCutaway } from './cutaway.js';
import { createExplode } from './explode.js';
import { addSignature, syncSignature } from './signature.js';
import { VEHICLE, CATEGORIES, FIGS } from './parts.js';
import { DEMOS, STROKES } from './demos.js';
import { buildCoolFlow } from './coolflow.js';
import { buildOilFlow, buildFuelFlow, buildStartFlow } from './systemflows.js';
import { createDemoExplode } from './demoexplode.js';
import { tr, getLang, setLang, translateDom, localize } from './i18n.js';
import { UNIT_SUB, MESH_SUB, SUB_FN } from './subs.js';
import { HOTSPOTS, wheelSub } from './hotspots.js';
import { BOOK_FIGS } from './bookfigs.js';
// TO kitobidan olingan rasmlar ma'ruza rasmlaridan keyin qo'shiladi
for (const [k, list] of Object.entries(BOOK_FIGS)) FIGS[k] = [...(FIGS[k] || []), ...list];

const $ = (s) => document.querySelector(s);
// Oflayn (bitta fayl) versiyada fayllar ichki xotiradan olinadi
const asset = (p) => (window.__asset ? window.__asset(p) : p);

/* ---------- Ko'rinish rejimi: kunduzgi / tungi ----------
   Foydalanuvchi sarlavhadagi tugma bilan tanlaydi, tanlov shu brauzerda eslab qolinadi (standart: tungi).
   Chap menyu paneli CSS da har doim tungi ranglarda. */
function setMode(mode, save) {
  document.documentElement.dataset.mode = mode;
  document.querySelectorAll('[data-mode-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modeSet === mode)));
  if (save) { try { localStorage.setItem('btr80-mode', mode); } catch (e) { /* saqlab bo'lmasa ham ishlaydi */ } }
}
let savedMode = null;
try { savedMode = localStorage.getItem('btr80-mode'); } catch (e) { /* saqlangan tanlov yo'q */ }
setMode(savedMode === 'light' ? 'light' : 'dark', false);
document.querySelectorAll('[data-mode-set]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.modeSet, true)));

/* ---------- Chap menyu panelini ekranga sig'dirish ----------
   Yotiq va past ekranlarda (masalan, sensorli interaktiv doska) panel ichidagi hamma narsa — ma'lumot va
   "Asosiy qismlar" ro'yxati — aylantirmasdan ko'rinishi uchun panel ichi zoom bilan kichraytiriladi. */
const panelEl = $('.panel'), panelIn = $('.panel-in');
const FIT_MIN = 0.72;
let fitQueued = false;
function fitPanel() {
  fitQueued = false;
  panelIn.style.zoom = '';
  panelIn.style.height = '';
  if (!window.matchMedia('(min-width: 861px)').matches) return;
  const H = panelEl.clientHeight;
  if (!H) return;
  let z = 1;
  for (let i = 0; i < 6; i++) {
    const need = panelEl.scrollHeight; // panel ichining haqiqiy (kichraytirilgan) balandligi
    if (need <= H + 1) break;
    const nz = Math.max(FIT_MIN, z * (H / need) * (i ? 0.99 : 1));
    if (Math.abs(nz - z) < 0.002) break;
    z = nz;
    panelIn.style.zoom = String(z);
    if (z === FIT_MIN) break;
  }
  // panel ichi ekran balandligiga teng: menyu doim to'liq ko'rinadi, matn sig'masa faqat yuqoridagi ma'lumot qismi aylanadi
  panelIn.style.height = (H / z) + 'px';
}
function queueFit() { if (!fitQueued) { fitQueued = true; requestAnimationFrame(fitPanel); } }
window.addEventListener('resize', queueFit);
panelEl.addEventListener('load', queueFit, true);   // rasmlar yuklanganda balandlik o'zgaradi
panelEl.addEventListener('toggle', queueFit, true); // "Belgilar" ochilganda
if (document.fonts) document.fonts.ready.then(queueFit);
const viewer = $('#viewer');
const tagEl = $('#tag');
const tipEl = $('#tip');

/* ---------- Ma'lumotlar indeksi ---------- */
const PART = new Map();      // partId -> { part, cat }
const CAT = new Map();       // catId -> cat
for (const cat of CATEGORIES) {
  CAT.set(cat.id, cat);
  for (const p of cat.parts) PART.set(p.id, { part: p, cat });
}
const ARMOR_PARTS = new Set(['hull', 'hatch_front', 'hatch_roof', 'side_doors', 'vision', 'turret', 'radiator', 'firing_ports']);

/* ---------- Sahna ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (e) {
  $('#loading').textContent = tr("Brauzeringiz WebGL'ni qo'llab-quvvatlamaydi. Boshqa brauzerda oching.");
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
// soya xaritasi har kadrda emas, faqat sahnada nimadir o'zgarganda qayta hisoblanadi (frame() ga qarang)
renderer.shadowMap.autoUpdate = false;
let quality = 1; // 1 — to'liq sifat; sekin qurilmada adaptQuality() pasaytiradi
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
viewer.prepend(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
const HOME = { pos: new THREE.Vector3(8.2, 4.6, 8.6), target: new THREE.Vector3(0, 1.1, 0) };
camera.position.copy(HOME.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.zoomToCursor = true; // kursor (barmoq) turgan joyga yaqinlashadi
controls.screenSpacePanning = true;
controls.dampingFactor = 0.08;
controls.minDistance = 2.5;
controls.maxDistance = 26;
controls.maxPolarAngle = Math.PI * 0.495;
controls.autoRotateSpeed = 0.8;

scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3a2a, 0.55));
const sun = new THREE.DirectionalLight(0xffffff, 1.8);
sun.position.set(6, 11, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
sun.shadow.bias = -0.0005;
scene.add(sun);
// orqa tomondan yumshoq yorug'lik: BTR ning orqa qismi (vodomyot qopqog'i, fonarlar) qorong'i bo'lib qolmasligi uchun
const rearFill = new THREE.DirectionalLight(0xfff4e6, 1.1);
rearFill.position.set(-3, 6, -10);
scene.add(rearFill);
const sideFill = new THREE.DirectionalLight(0xe8f0ff, 0.45);
sideFill.position.set(-9, 4, 2);
scene.add(sideFill);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.22 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

let grid;
// Podium: ko'rgazmadagi kabi dumaloq tribuna va to'rt burchakda projektorlar ("Podium" tugmasi bilan yoqiladi;
// yoyilma, yurgizish, kesim va namoyishlarda avtomatik yashiriladi)
const stage = new THREE.Group(); stage.visible = false; scene.add(stage);
{
  const top = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.75, 0.14, 96), new THREE.MeshStandardMaterial({ color: 0x2b2e31, metalness: 0.6, roughness: 0.35 }));
  top.position.y = -0.07; top.receiveShadow = false; stage.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.68, 0.035, 10, 120), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.9, roughness: 0.25, emissive: 0x3a2a08 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.0; stage.add(rim);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 5.0, 0.06, 96), new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.8 }));
  base.position.y = -0.17; stage.add(base);
  for (const [x, z] of [[6.4, 6.4], [-6.4, 6.4], [6.4, -6.4], [-6.4, -6.4]]) {
    const st = new THREE.Group(); st.position.set(x, 0, z); stage.add(st);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 3.6, 12), new THREE.MeshStandardMaterial({ color: 0x1c1e21, metalness: 0.7, roughness: 0.4 })); pole.position.y = 1.8; st.add(pole);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.06, 20), pole.material); foot.position.y = 0.03; st.add(foot);
    const head = new THREE.Group(); head.position.y = 3.65; st.add(head);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.3, 18), new THREE.MeshStandardMaterial({ color: 0x4a4e53, metalness: 0.7, roughness: 0.35 })); can.rotation.x = Math.PI / 2; head.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 18), new THREE.MeshBasicMaterial({ color: 0xfff3d6 })); lens.position.z = 0.155; head.add(lens);
    head.lookAt(0, 1.1, 0);
    const sp = new THREE.SpotLight(0xfff1d8, 90, 18, 0.4, 0.55, 1.6); sp.position.set(x, 3.65, z); sp.target.position.set(0, 1.0, 0);
    stage.add(sp); stage.add(sp.target);
  }
}
function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
const HL = new THREE.Color();
function applyTheme() {
  if (grid) { scene.remove(grid); grid.geometry.dispose(); grid.material.dispose(); }
  const gc = new THREE.Color(cssVar('--grid') || '#888');
  grid = new THREE.GridHelper(40, 40, gc, gc);
  grid.material.transparent = true;
  grid.material.opacity = 0.45;
  grid.position.y = 0.001;
  scene.add(grid);
  HL.set(cssVar('--hl') || '#f0a43a');
}
applyTheme();
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-mode'] });

/* ---------- Model ---------- */
// Tashqi ko'rinish: haqiqiy teksturali model (models/btr80.glb). Ichki qismlar: model.js dagi sxematik detallar.
// models/btr80.glb; u bo'lmasa (ba'zi hostinglar .glb bermaydi) base64 JSON nusxasi
async function loadGLB(path = 'models/btr80.glb') {
  const r = await fetch(path);
  if (r.ok && (r.headers.get('content-type') || '').indexOf('html') < 0) return r.arrayBuffer();
  const j = await (await fetch(path + '.json')).json();
  const bin = atob(j.data), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

async function loadRealModel() {
  const tl = new THREE.TextureLoader();
  const tex = (f, color = true) => new Promise((res, rej) => tl.load(asset('models/' + f), (t) => {
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 4;
    res(t);
  }, undefined, rej));
  const [gltf, mbC, mbMR, dtC, dtMR, liC, whC] = await Promise.all([
    loadGLB().then((buf) => new GLTFLoader().parseAsync(buf, '')),
    tex('metalbase_color.jpg'), tex('metalbase_mr.jpg', false), tex('details_color.jpg'), tex('details_mr.jpg', false),
    tex('lights_color.jpg'), tex('wheels_color.jpg'),
  ]);
  const M = {
    MetalBase: { map: mbC, metalnessMap: mbMR, roughnessMap: mbMR, metalness: 1, roughness: 1 },
    Details: { map: dtC, metalnessMap: dtMR, roughnessMap: dtMR, metalness: 1, roughness: 1 },
    Lights: { map: liC, roughness: 0.5, metalness: 0.2 },
    Wheels: { map: whC, roughness: 0.92, metalness: 0 },
  };
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const [part, matName] = o.name.split('__');
    // Modelning tomidagi silindrsimon qutilar avtomatik ajratishda "radiator" deb belgilangan edi — ular korpusga tegishli
    o.userData.part = part === 'radiator' ? 'hull' : part;
    o.material = new THREE.MeshStandardMaterial({ name: matName, ...(M[matName] || {}) });
    o.castShadow = true;
    o.receiveShadow = true;
  });
  return gltf.scene;
}

let real = null;
try { real = await loadRealModel(); } catch (e) { console.warn("Haqiqiy model yuklanmadi, sxematik model ko'rsatiladi", e); }
const model = new THREE.Group();
let v8 = null;
try { v8 = await loadV8(loadGLB); } catch (e) { console.warn("V8 dvigatel modeli yuklanmadi, sxematik dvigatel ko'rsatiladi", e); }
const assets = await loadAssets(loadGLB).catch(() => ({}));
const interior = buildBTR80({ exterior: !real, v8, assets });
if (real) {
  interior.rotation.y = -Math.PI / 2; // sxematik modelda old tomon +x, haqiqiy modelda +z
  model.add(real);
}
model.add(interior);
scene.add(model);
const meshes = [];
const meshesByPart = new Map();
// Korpus ichidagi qismlar: korpus yopiq (shaffof emas) turganda ular ko'rinmaydi, shuning uchun chizilmaydi.
// Bu kadr tezligini bir necha barobar oshiradi (1480 ta detaldan ~1000 tasi ichkarida).
const INSIDE_PARTS = new Set(['engine', 'crank', 'valvetrain', 'gearbox', 'transfer', 'shafts', 'axles', 'fuel', 'radiator', 'oil', 'acc',
  'starter', 'ppo', 'winch', 'waterjet', 'driver', 'commander', 'troop_seats', 'stowage', 'radio', 'battery', 'fvu', 'fire', 'bilge', 'elec', 'nbc']);
// Soyani faqat tashqi qismlar tashlaydi (ichkaridagilar soyasi korpus ostida qoladi).
const CAST_PARTS = new Set(['hull', 'turret', 'wheels', 'side_doors', 'hatch_front', 'hatch_roof', 'trimvane', 'kpvt', 'pkt', 'sight', 'smoke', 'lights', 'vision', 'antenna']);
const underObj = (o, root) => { for (let a = o; a; a = a.parent) if (a === root) return true; return false; };
function registerMesh(o) {
  const inInterior = underObj(o, interior);
  o.userData.inside = inInterior && INSIDE_PARTS.has(o.userData.part);
  o.userData.cast = CAST_PARTS.has(o.userData.part) && (real ? underObj(o, real) : true);
  if (inInterior) o.receiveShadow = false;
  o.material = o.material.clone();
  o.material.envMapIntensity = 0.7;
  o.userData.baseEmissive = o.material.emissive.clone();
  o.userData.op = 1;
  o.userData.state = 'normal';
  meshes.push(o);
  const id = o.userData.part;
  if (!meshesByPart.has(id)) meshesByPart.set(id, []);
  meshesByPart.get(id).push(o);
}
model.traverse((o) => { if (o.isMesh && !o.userData.noReg) registerMesh(o); });

const drive = createDrive({ scene, real, interior, axles: real ? REAL_AXLES_X : AXLES_X, getGrid: () => grid, shadowGround: ground, assets });
drive.extra.forEach(registerMesh);
for (let i = meshes.length - 1; i >= 0; i--) if (meshes[i].userData.removed) { const m = meshes[i]; meshes.splice(i, 1); const l = meshesByPart.get(m.userData.part); l.splice(l.indexOf(m), 1); }

const cut = createCutaway({ renderer, meshes, root: model });
const explode = createExplode(meshes);
// Muallif yozuvi korpusning ikki yonida
const signature = real ? await addSignature(real).catch((e) => { console.warn(e); return []; }) : [];
// Sovutish suyuqligi oqimi ("Qo'shimcha" bo'limidagi namoyish uchun; qismlar ro'yxatiga kirmaydi)
// Tizimlardagi oqimlar ("Qo'shimcha" namoyishlari uchun; qismlar ro'yxatiga kirmaydi)
const flows = { cool: buildCoolFlow(), oil: buildOilFlow(), fuel: buildFuelFlow(interior.userData), start: buildStartFlow() };
// oqimlar kuch agregati koordinatalarida quriladi va shu guruhga qo'shiladi (layout.js)
const ppGroup = interior.userData.pp || interior;
const ppOff = ppGroup === interior ? new THREE.Vector3() : ppGroup.position.clone();
for (const f of Object.values(flows)) { f.group.visible = false; ppGroup.add(f.group); }
const GAS_DEMOS = new Set(['kshm', 'gtm', 'fuel', 'start']); // silindr ichidagi gaz ko'rinadigan namoyishlar
const DEMO = new Map(DEMOS.map((d) => [d.id, d]));
const demoExp = createDemoExplode(interior);
const v8gas = interior.getObjectByName('v8gas'); // silindr ichidagi gaz (engine3d.js)
const meshByName = new Map();
for (const m of meshes) if (m.name && !meshByName.has(m.name)) meshByName.set(m.name, m);

/* ---------- Holat ---------- */
const state = { cat: null, part: null, open: null, xray: false, demo: null, demoFrom: null, only: 0, paused: false, // 0 — atrof xira, 1 — faqat tizim, 2 — faqat tizim, hammasi yaxlit
  circuits: { cool: 'large', oil: 'main', fuel: 'feed', start: 'starter' }, coolT: 95, labels: true };
// {k} o'rniga qiymat qo'yiladigan tarjima
const trf = (str, vars) => tr(str).replace(/\{(\w+)\}/g, (_, k) => vars[k]);
// namoyish pastidagi tugmalar izohi (namoyish turiga qarab)
const HINTS = {
  Tizim: "«Yoyilma» shu tizimning o'z qismlarini ajratadi, ishlash to'xtamaydi. «Rentgen» atrofdagi BTR ni yashiradi: tizim qoladi, dvigatel korpusi shaffof bo'lib, ichidan o'tayotgan oqim ko'rinadi. «Faqat» atrofdagi BTR qismlarini yashiradi. «Raqamlar» modeldagi raqamlarni yoqadi yoki o'chiradi; raqam yoki qism bosilsa, uning nomi va vazifasi chiqadi. «Pauza» harakatni to'xtatadi, «Sekin» 4 marta sekinlashtiradi, «Kesim» ichini ochadi.",
  Mexanizm: "«Yoyilma» shu mexanizmning o'z qismlarini ajratadi, ishlash to'xtamaydi. «Rentgen» atrofdagi BTR ni yashiradi: mexanizm qoladi, dvigatel korpusi shaffof bo'lib, ichidagi harakat ko'rinadi. «Faqat» atrofdagi BTR qismlarini yashiradi. «Raqamlar» modeldagi raqamlarni yoqadi yoki o'chiradi; raqam yoki qism bosilsa, uning nomi va vazifasi chiqadi. «Pauza» harakatni to'xtatadi, «Sekin» 4 marta sekinlashtiradi, «Kesim» ichini ochadi.",
  Umumiy: "«Yoyilma» dvigatelning o'z qismlarini ajratadi, ishlash to'xtamaydi. «Rentgen» atrofdagi BTR ni yashiradi va dvigatel qismlarini shaffof qiladi. «Faqat» atrofdagi BTR qismlarini yashiradi. Qism bosilsa, uning nomi va vazifasi chiqadi. «Pauza» harakatni to'xtatadi, «Sekin» 4 marta sekinlashtiradi, «Kesim» ichini ochadi.",
};
const circuitOf = (id) => state.circuits[id];
// o't oldirish bosqichlari: i — joriy bosqich, t — undagi vaqt, auto — o'zi keyingisiga o'tadimi
const startPh = { i: 0, t: 0, auto: true, shown: -1 };
function resetStartPhases() { startPh.i = 0; startPh.t = 0; startPh.auto = true; startPh.shown = -1; }
// bosqich ko'rinishi: dvigatel aylanishi, shesternya, «MASSA» uzgichi, kalit, oqim to'plamlari va panel
const KEY_ANG = [0, Math.PI / 4, Math.PI / 2, Math.PI / 4];
function applyStartPhase(dt) {
  const D = DEMO.get('start'), c = D.circuits.starter, ud = interior.userData, F = flows.start;
  const cold = circuitOf('start') === 'cold';
  if (!cold && startPh.auto) {
    startPh.t += dt;
    while (startPh.i < c.phases.length - 1 && startPh.t > c.phases[startPh.i].dur) { startPh.t -= c.phases[startPh.i].dur; startPh.i++; }
    if (startPh.i === c.phases.length - 1) startPh.auto = false;
  }
  const i = cold ? 2 : startPh.i;
  drive.state.spinMul = i < 2 ? 0 : i === 2 ? 0.26 : 1;
  const pin = ud.starterPinion;
  if (pin) {
    if (pin.userData.x0 === undefined) pin.userData.x0 = pin.position.x;
    const eng = i === 2;
    pin.position.x += ((eng ? pin.userData.x0 : pin.userData.x0 - 0.03) - pin.position.x) * Math.min(1, dt * 10);
    if (eng) pin.rotation.x = -drive.state.crank * 7.8;
  }
  if (ud.massaLever) ud.massaLever.rotation.z += ((i >= 1 ? 0 : 0.6) - ud.massaLever.rotation.z) * Math.min(1, dt * 8);
  const sc = ud.startCtl;
  if (sc) {
    if (sc.massaBtn.userData.x0 === undefined) sc.massaBtn.userData.x0 = sc.massaBtn.position.x;
    sc.massaBtn.position.x = sc.massaBtn.userData.x0 + (i >= 1 ? 0.006 : 0);
    sc.ignKey.rotation.x += (KEY_ANG[i] - sc.ignKey.rotation.x) * Math.min(1, dt * 8);
  }
  if (F) {
    F.sets.massa.visible = i >= 1;
    if (!cold) { F.sets.starter.visible = i === 2; F.sets.gen.visible = i === 3; }
  }
  if (startPh.shown !== i && !cold) {
    startPh.shown = i;
    document.querySelectorAll('[data-phase]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.phase === i)));
    const tx = document.getElementById('ph-text'); if (tx) tx.textContent = tr(c.phases[i].text);
    const kg = document.getElementById('ph-keyg'); if (kg) kg.setAttribute('transform', `rotate(${[0, 45, 90, 45][i]} 32 32)`);
    const ms = document.getElementById('ph-massa'); if (ms) ms.classList.toggle('on', i >= 1);
  }
}

function focusIds() {
  if (state.part) return new Set([state.part]);
  if (state.cat) return new Set(CAT.get(state.cat).parts.map((p) => p.id));
  if (drive.state.flow) return FLOW_PARTS;
  return null;
}

// namoyishda Rentgen: ro'yxatdagi o'rniga ko'ra holat (asosiy — ochiq, ichidan o'tadigan — yarim shaffof, korpus — arvoh)
const XRAY_STATE = { show: 'show', xray: 'see', context: 'shell', faint: 'faint' };
const CONNECT = {
  shafts: ['gearbox', 'transfer', 'axles', 'waterjet', 'winch'], transfer: ['shafts', 'gearbox'], gearbox: ['engine', 'shafts', 'transfer'],
  axles: ['shafts', 'halfshafts'], halfshafts: ['axles', 'wheels', 'brakes'], brakes: ['wheels', 'halfshafts'], suspension: ['wheels', 'halfshafts'],
  wheels: ['brakes', 'suspension', 'halfshafts'], steering: ['wheels', 'driver'], waterjet: ['shafts'], winch: ['shafts'],
  engine: ['gearbox', 'acc', 'radiator', 'oil', 'fuel', 'starter'], acc: ['engine'], radiator: ['engine'], oil: ['engine'], fuel: ['engine'], starter: ['engine', 'battery'],
  crank: ['engine'], valvetrain: ['engine'], ppo: ['engine'], bilge: ['waterjet'], battery: ['starter'],
};
function applyMeshStates() {
  const D = state.demo ? DEMO.get(state.demo) : null;
  if (D) {
    // Namoyish: odatda mexanizm/tizim va dvigatel yaxlit (ochiq) ko'rinadi, atrofdagi BTR xira.
    // "Rentgen" bosilsa atrofdagi BTR yashiriladi; mexanizm yoki tizim qoladi: asosiy qismlari ochiq, ichidan oqim
    // o'tadigan qismlari yarim shaffof, dvigatel esa "arvoh" kabi xira ko'rinadi — suyuqlik, moy, yoqilg'i va tok
    // aynan qaysi qismlardan o'tayotgani ko'rinib turadi.
    // "Faqat" atrofdagi BTR qismlarini yashiradi. Namoyishga aloqasi yo'q ichki qismlar chizilmaydi (tezlik uchun).
    // faintUnits: namoyishda ko'rinishni to'sadigan bo'laklar (masalan, moylashda oldingi so'ndirgich) xira chiziladi
    const fu = D.faintUnits ? new Set(D.faintUnits) : null;
    const underUnit = (m) => { for (let o = m; o; o = o.parent) if (fu.has(o.name)) return true; return false; };
    // xrayUnits: boshqa qismga tegishli, lekin namoyishda raqam bilan ko'rsatiladigan bo'laklar (masalan, o't oldirishda generator)
    const xu = D.xrayUnits ? new Set(D.xrayUnits) : null;
    const inXU = (m) => { for (let o = m; o; o = o.parent) if (xu.has(o.name)) return true; return false; };
    for (const m of meshes) {
      const id = m.userData.part;
      let own = D.show.includes(id) ? 'show' : D.xray.includes(id) ? 'xray' : (D.context || []).includes(id) ? 'context' : D.faint.includes(id) ? 'faint' : null;
      if (!own && xu && inXU(m)) own = 'xray';
      if (own) m.userData.state = !state.xray ? 'show' : XRAY_STATE[own];
      else m.userData.state = state.xray || state.only || m.userData.inside ? 'hidden' : 'dim';
      if (own && fu && underUnit(m)) m.userData.state = 'faint';
      // seeSubs: ichini ko'rsatish kerak bo'lgan detal (masalan, moylashda moy poddoni) yarim shaffof
      if (own && D.seeSubs && D.seeSubs.includes(subOf(m))) m.userData.state = 'see';
      // ro'yxatdan yoki modeldan tanlangan qism yorishadi, tizimning qolgan qismlari xiralashadi
      if (pickSet) m.userData.state = pickSet.has(m) ? 'focus' : own ? 'context' : m.userData.state;
    }
    return;
  }
  const f = focusIds();
  // tanlangan qismga bevosita ulangan agregatlar yarim shaffof ko'rinadi (val yoki quvur havoda osilib qolmasligi uchun)
  const near = new Set(); if (f) for (const id of f) for (const c of CONNECT[id] || []) if (!f.has(c)) near.add(c);
  for (const m of meshes) {
    const id = m.userData.part;
    if (f) m.userData.state = f.has(id) ? 'focus' : near.has(id) ? 'context' : 'dim';
    else m.userData.state = state.xray && ARMOR_PARTS.has(id) ? 'ghost' : 'normal';
    if (m.userData.ghost && m.userData.state !== 'focus') m.userData.state = 'hidden';
  }
}

/* ---------- Kamera harakati ---------- */
let fly = null;
function flyTo(pos, target, ms = 900) {
  fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target, start: performance.now(), ms };
}
function flyToMeshes(list) {
  const b = new THREE.Box3();
  list.forEach((m) => b.expandByObject(m));
  const center = b.getCenter(new THREE.Vector3());
  const size = b.getSize(new THREE.Vector3()).length();
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const aspectFix = Math.max(1, 1.2 / camera.aspect);
  const dist = Math.max(2.6, (size * 0.75 / Math.tan(fov / 2)) * aspectFix);
  const dir = camera.position.clone().sub(controls.target).normalize();
  if (dir.y < 0.3) { dir.y = 0.4; dir.normalize(); }
  flyTo(center.clone().addScaledVector(dir, dist), center);
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- Tanlash ---------- */
const reduceMotionPref = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function selectCategory(id, { toggle = true } = {}) {
  leaveDemo();
  const same = state.cat === id && !state.part;
  if (same && toggle) { state.open = state.open === id ? null : id; }
  else { state.open = id; }
  state.cat = id; state.part = null;
  applyMeshStates();
  flyToMeshes(CAT.get(id).parts.flatMap((p) => meshesByPart.get(p.id) || []));
  render();
}
function selectPart(id, fromModel = false, keepSub = false) {
  if (!keepSub) state.sub = null;
  if (window.matchMedia('(min-width: 861px)').matches) $('.side-info').scrollTo({ top: 0, behavior: reduceMotionPref() ? 'auto' : 'smooth' });
  else if (!fromModel) window.scrollTo({ top: 0, behavior: reduceMotionPref() ? 'auto' : 'smooth' }); // telefonda: menyudan tanlansa, model ko'rinadi
  const info = PART.get(id);
  if (!info) return;
  // Mexanizm yoki tizim bo'lgan qism (sovitish, moylash, KShM, ...) "Qo'shimcha"dagi namoyish bilan aynan bir xil ochiladi
  const demoFor = DEMOS.find((d) => d.from === id);
  if (demoFor) { selectDemo(demoFor.id, id); return; }
  leaveDemo();
  state.part = id; state.cat = info.cat.id; state.open = info.cat.id;
  applyMeshStates();
  flyToMeshes(meshesByPart.get(id) || []);
  render();
  if (fromModel && window.matchMedia('(min-width: 861px)').matches) {
    const btn = document.querySelector(`[data-part="${id}"]`);
    if (btn) btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}
function resetView() {
  leaveDemo();
  state.sub = null;
  state.cat = null; state.part = null; state.open = null;
  applyMeshStates();
  flyTo(HOME.pos.clone(), HOME.target.clone());
  render();
}

/* ---------- Namoyishda tanlangan qism (yorliq, ro'yxat qatori yoki modeldagi detal) ---------- */
let pickSet = null, pickKey = null;
function clearPick() { pickSet = null; pickKey = null; }

/* ---------- "Qo'shimcha": mexanizm va tizimlar namoyishi ---------- */
const labelsEl = $('#dlabels');
let demoLabels = [];
// fromPart — "Asosiy qismlar" menyusidan tanlangan bo'lsa, shu qism id'si (menyu va yo'l ko'rsatkichida shu bo'lim ochiq turadi)
function selectDemo(id, fromPart = null) {
  const D = DEMO.get(id);
  if (!D) return;
  if (explode.state.on) { explode.set(false); explode.undo(); }
  demoExp.reset();
  $('#btn-explode').setAttribute('aria-pressed', 'false');
  if (drive.state.on) $('#btn-drive').click();
  if (drive.state.flow) $('#btn-flow').click();
  clearPick();
  setXray(false);
  state.demo = id; state.cat = null; state.part = null;
  if (id === 'start') resetStartPhases();
  drive.state.spinMul = 1;
  state.demoFrom = fromPart;
  state.open = fromPart ? PART.get(fromPart).cat.id : '_extra';
  // namoyishda "Yurgizish" va "Kuch oqimi" kerak emas
  $('#btn-drive').hidden = true; $('#btn-flow').hidden = true;
  $('#btn-xray').title = tr("Atrofdagi BTR yashiriladi; mexanizm yoki tizim qoladi, dvigatel korpusi shaffof bo'lib, ichidagi oqim ko'rinadi");
  $('#btn-explode').title = tr("Faqat shu mexanizm yoki tizimning o'z qismlari ajraladi");
  $('#btn-only').hidden = false;
  syncOnlyBtn();
  $('#btn-labels').hidden = false;
  for (const [k, f] of Object.entries(flows)) f.group.visible = k === id;
  if (flows[id]) flows[id].setCircuit(circuitOf(id));
  if (v8gas) v8gas.visible = GAS_DEMOS.has(id);
  buildDemoLabels();
  applyMeshStates();
  // kamera: har bir namoyish uchun tanlangan burchakdan
  const b = new THREE.Box3();
  if (D.focus) b.set(new THREE.Vector3(...D.focus[0]), new THREE.Vector3(...D.focus[1])).applyMatrix4(interior.matrixWorld);
  else {
    [...D.show, ...D.xray].flatMap((p) => meshesByPart.get(p) || []).forEach((m) => b.expandByObject(m));
    if (flows[id]) b.expandByObject(flows[id].group);
  }
  const center = b.getCenter(new THREE.Vector3());
  const size = b.getSize(new THREE.Vector3()).length();
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const dist = Math.max(2.2, (size * 0.62 / Math.tan(fov / 2)) * Math.max(1, 1.2 / camera.aspect));
  const dir = new THREE.Vector3(...(D.view || [0.5, 0.5, 1])).normalize().transformDirection(interior.matrixWorld);
  flyTo(center.clone().addScaledVector(dir, dist), center, 1100);
  render();
  $('.side-info').scrollTop = 0;
  if (!window.matchMedia('(min-width: 861px)').matches) window.scrollTo({ top: 0, behavior: reduceMotionPref() ? 'auto' : 'smooth' });
}
function leaveDemo() {
  if (!state.demo) return;
  state.demo = null;
  catLabelsFor = undefined;
  drive.state.spinMul = 1;
  state.demoFrom = null;
  clearPick();
  demoExp.reset();
  $('#btn-explode').setAttribute('aria-pressed', 'false');
  for (const f of Object.values(flows)) f.group.visible = false;
  if (v8gas) v8gas.visible = false;
  if (interior.userData.efFlames) interior.userData.efFlames.visible = false;
  state.only = 0;
  syncOnlyBtn();
  $('#btn-only').hidden = true;
  $('#btn-labels').hidden = true;
  hidePop();
  setXray(false);
  $('#btn-drive').hidden = false; $('#btn-flow').hidden = false;
  $('#btn-xray').title = tr("Zirh shaffof bo'ladi, ichki qismlar ko'rinadi");
  $('#btn-explode').title = tr("BTR qismlarga ajralib havoda yoyiladi; qayta bosilsa yig'iladi");
  labelsEl.innerHTML = ''; demoLabels = [];
}
function buildDemoLabels() {
  labelsEl.innerHTML = ''; demoLabels = [];
  hidePop();
  const D = DEMO.get(state.demo);
  if (!D) return;
  const list = flows[state.demo]
    ? flows[state.demo].labels[circuitOf(state.demo)].map((l) => ({ ...l, local: new THREE.Vector3(...l.pos).add(ppOff) }))
    : (D.labels || []).map((l) => ({ ...l, at: l.at || [0.5, 0.5, 0.5], obj: l.gas !== undefined ? (v8gas && v8gas.children[l.gas]) : l.unit ? interior.getObjectByName(l.unit) : meshByName.get(l.mesh) })).filter((l) => l.obj);
  // yorliq qaysi qismlarga tegishli (bosilganda shu qismlar yorishadi)
  for (const l of list) {
    const set = new Set();
    const unit = l.unit ? interior.getObjectByName(l.unit) : null;
    if (unit) unit.traverse((o) => { if (o.isMesh && o.userData.part) set.add(o); });
    else if (l.obj && l.obj.isMesh && l.gas === undefined) set.add(l.obj);
    else if (l.part) (meshesByPart.get(l.part) || []).forEach((m) => set.add(m));
    l.meshSet = set;
  }
  makeLabelEls(list);
}
// modelda faqat raqam (chetga chiqarilgan, ingichka chiziq bilan qismga ulangan); bosilsa nomi va vazifasi chiqadi
function makeLabelEls(list) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'dl-lines'); labelsEl.appendChild(svg);
  list.forEach((l, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'dl' + (typeof l.n === 'string' ? ' dl-side' : '');
    el.innerHTML = `<b>${esc(l.n)}</b>`;
    el.title = l.text;
    el.dataset.dl = String(i);
    labelsEl.appendChild(el);
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line'); svg.appendChild(line);
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', '2.6'); svg.appendChild(dot);
    demoLabels.push({ ...l, el, line, dot, sx: 0, sy: 0 });
  });
  labelsEl.hidden = !state.labels;
}
const lblBox = new THREE.Box3(), lblV = new THREE.Vector3(), lblInv = new THREE.Matrix4();
// Yorliqlarni joylash: langar nuqtasi qism ustida, raqam esa barcha langarlar markazidan tashqariga ~46 px surilgan;
// so'ng raqamlar bir-biriga tegmasligi uchun itariladi (bir joyga to'planib qolmaydi)
function updateDemoLabels() {
  if (!demoLabels.length || !state.labels) return;
  const w = viewer.clientWidth, h = viewer.clientHeight;
  lblInv.copy(interior.matrixWorld).invert();
  const vis = [];
  for (const l of demoLabels) {
    if (l.local) {
      lblV.copy(l.local).applyMatrix4(interior.matrixWorld);
      const off = l.unit ? demoExp.offsetOf(l.unit) : null;
      if (off) lblV.add(off);
      lblV.applyMatrix4(lblInv);
    } else {
      // detal chegarasi ichki tizimda (x — old, y — yuqori, z — yon) olinadi, keyin nisbiy nuqta
      lblBox.setFromObject(l.obj).applyMatrix4(lblInv);
      lblV.set(
        lblBox.min.x + (lblBox.max.x - lblBox.min.x) * l.at[0],
        lblBox.min.y + (lblBox.max.y - lblBox.min.y) * l.at[1],
        lblBox.min.z + (lblBox.max.z - lblBox.min.z) * l.at[2]);
    }
    lblV.applyMatrix4(interior.matrixWorld);
    lblV.project(camera);
    let hide = lblV.z > 1 || explode.state.on;
    if (l.obj && (!l.obj.visible || !l.obj.parent.visible)) hide = true; // masalan, yoyilmada yashirilgan gaz
    l.hide = hide;
    l.ax = (lblV.x * 0.5 + 0.5) * w; l.ay = (-lblV.y * 0.5 + 0.5) * h;
    if (!hide) vis.push(l);
  }
  let cx = 0, cy = 0;
  vis.forEach((l) => { cx += l.ax; cy += l.ay; });
  if (vis.length) { cx /= vis.length; cy /= vis.length; }
  for (const l of vis) {
    let dx = l.ax - cx, dy = l.ay - cy, d = Math.hypot(dx, dy);
    if (d < 1) { dx = 0; dy = -1; d = 1; }
    l.sx = l.ax + (dx / d) * 46; l.sy = l.ay + (dy / d) * 46;
  }
  const R = 25, M = 14;
  for (let it = 0; it < 10; it++) {
    for (let a = 0; a < vis.length; a++) for (let b = a + 1; b < vis.length; b++) {
      const A = vis[a], B = vis[b];
      let dx = B.sx - A.sx, dy = B.sy - A.sy, d = Math.hypot(dx, dy);
      if (d >= R) continue;
      if (d < 0.01) { dx = 1; dy = 0.3; d = 1.04; }
      const push = (R - d) / 2;
      A.sx -= (dx / d) * push; A.sy -= (dy / d) * push; B.sx += (dx / d) * push; B.sy += (dy / d) * push;
    }
    for (const l of vis) { l.sx = Math.min(w - M, Math.max(M, l.sx)); l.sy = Math.min(h - M, Math.max(M, l.sy)); }
  }
  for (const l of demoLabels) {
    l.el.hidden = l.hide;
    l.line.style.display = l.dot.style.display = l.hide ? 'none' : '';
    if (l.hide) continue;
    l.el.style.transform = `translate(${Math.round(l.sx)}px, ${Math.round(l.sy)}px) translate(-50%, -50%)`;
    l.line.setAttribute('x1', l.ax.toFixed(1)); l.line.setAttribute('y1', l.ay.toFixed(1));
    l.line.setAttribute('x2', l.sx.toFixed(1)); l.line.setAttribute('y2', l.sy.toFixed(1));
    l.dot.setAttribute('cx', l.ax.toFixed(1)); l.dot.setAttribute('cy', l.ay.toFixed(1));
    l.el.classList.toggle('is-on', !state.demo && l.partId ? state.part === l.partId : pickKey === 'lbl|' + l.n);
  }
}
// Asosiy qism (bo'lim) tanlanganda: uning ichki qismlari modelda raqamlanadi; raqam bosilsa, shu qism ajralib ko'rinadi
let catLabelsFor;
function syncCatLabels() {
  if (state.demo) return;
  const id = state.cat || null;
  if (id === catLabelsFor) return;
  catLabelsFor = id;
  labelsEl.innerHTML = ''; demoLabels = []; hidePop();
  $('#btn-labels').hidden = !id;
  if (!id) return;
  const inv = interior.matrixWorld.clone().invert(), box = new THREE.Box3();
  const list = CAT.get(id).parts.map((p, i) => {
    const ms = meshesByPart.get(p.id) || [];
    if (!ms.length) return null;
    // raqam qismning eng katta detali markaziga qo'yiladi: qism detallari bir-biridan uzoqda bo'lsa
    // (masalan, taqsimlash qutisi va uning dvigatel bo'limidagi moy radiatorlari) umumiy markaz bo'sh joyga tushardi
    let best = null, bv = -1; const sz = new THREE.Vector3();
    for (const m of ms) { box.makeEmpty().expandByObject(m); if (box.isEmpty()) continue; box.getSize(sz); const v = sz.x * sz.y * sz.z + 1e-6 * (sz.x + sz.y + sz.z); if (v > bv) { bv = v; best = box.clone(); } }
    if (!best) return null;
    // nuqta detalning ustki yuzasida: markaz ko'pincha boshqa detal ichida qolib, raqam havoda osilgandek ko'rinardi
    const lb = best.applyMatrix4(inv), local = lb.getCenter(new THREE.Vector3()); local.y = lb.max.y;
    return { n: i + 1, text: p.name, fn: firstSentence(p.desc), local, partId: p.id, meshSet: new Set(ms) };
  }).filter(Boolean);
  makeLabelEls(list);
  labelsEl.hidden = !state.labels;
}
// Yorliq yoki qism bosilganda: nomi va vazifasi (kichik oynada) va shu qismlar modelda yorishadi
const popEl = $('#dpop');
function hidePop() { if (popEl) popEl.hidden = true; }
function showPop(title, n, body, x, y) {
  if (!popEl) return;
  popEl.innerHTML = `<button type="button" class="dpop-x" aria-label="${esc(tr('Yopish'))}">×</button>` +
    `<p class="dpop-h">${n !== null && n !== undefined ? `<b>${esc(n)}</b>` : ''}<span>${esc(title)}</span></p>` + (body ? `<p class="dpop-b">${esc(body)}</p>` : '');
  popEl.hidden = false;
  const r = viewer.getBoundingClientRect(), pw = popEl.offsetWidth, ph = popEl.offsetHeight;
  const px = Math.min(r.width - pw - 8, Math.max(8, x - r.left + 14)), py = Math.min(r.height - ph - 8, Math.max(8, y - r.top + 14));
  popEl.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px)`;
}
function selectLabel(l, x, y, fly = false) {
  const key = 'lbl|' + l.n;
  if (pickKey === key) { clearPick(); hidePop(); applyMeshStates(); render(); return; }
  clearPick();
  if (l.meshSet && l.meshSet.size) { pickKey = key; pickSet = l.meshSet; }
  applyMeshStates();
  render();
  if (fly && pickSet) flyToPick([...pickSet]);
  showPop(l.text, l.n, l.fn || '', x, y);
}
// tanlangan detal ekranda ajralib ko'rinishi uchun kamera unga yaqinlashadi (yo'nalish saqlanadi)
function flyToPick(list) {
  const b = new THREE.Box3();
  list.forEach((m) => b.expandByObject(m));
  if (b.isEmpty()) return;
  const center = b.getCenter(new THREE.Vector3()), size = b.getSize(new THREE.Vector3()).length();
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const dist = Math.max(1.1, (size * 0.9 / Math.tan(fov / 2)) * Math.max(1, 1.2 / camera.aspect));
  const dir = camera.position.clone().sub(controls.target).normalize();
  flyTo(center.clone().addScaledVector(dir, dist), center, 800);
}
// paneldagi ro'yxat qatori bosilganda: shu raqamli yorliq tanlanadi (oyna yorliq yonida chiqadi)
function pickListLabel(n) {
  const l = demoLabels.find((q) => String(q.n) === String(n));
  if (!l) return;
  const vr = viewer.getBoundingClientRect(), br = l.el.hidden ? null : l.el.getBoundingClientRect();
  selectLabel(l, br ? br.left + br.width / 2 : vr.left + vr.width / 2, br ? br.top + br.height / 2 : vr.top + vr.height / 3, true);
}
// namoyishda modeldagi qism bosilganda: unga tegishli yorliq, bo'lmasa qismning o'zi
function pickDemo(x, y) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(meshes.filter((m) => m.visible && m.userData.op > 0.1), false);
  if (!hits.length) { clearPick(); hidePop(); applyMeshStates(); render(); return; }
  const m = hits[0].object;
  const l = demoLabels.find((q) => q.meshSet && q.meshSet.has(m));
  if (l) { selectLabel(l, x, y); return; }
  const P = PART.get(m.userData.part);
  if (!P) return;
  clearPick(); pickKey = 'part|' + P.part.id; pickSet = new Set(meshesByPart.get(P.part.id) || []);
  applyMeshStates();
  const sb = subOf(m);
  if (sb) showPop(subLabel(P.part.name, sb), null, tr(SUB_FN[sb] || '') || firstSentence(P.part.desc), x, y);
  else showPop(P.part.name, null, firstSentence(P.part.desc), x, y);
  render();
}
const firstSentence = (s) => { const k = s.search(/[.!?](\s|$)/); return k > 0 ? s.slice(0, k + 1) : s; };
labelsEl.addEventListener('click', (e) => {
  const b = e.target.closest('.dl');
  if (!b) return;
  const l = demoLabels[+b.dataset.dl];
  if (!l) return;
  if (!state.demo && l.partId) selectPart(l.partId); // asosiy qismlar: shu qism tanlanadi va ajralib ko'rinadi
  else selectLabel(l, e.clientX, e.clientY, true);
});
if (popEl) popEl.addEventListener('click', (e) => { if (e.target.closest('.dpop-x')) { clearPick(); hidePop(); applyMeshStates(); render(); } });
// 1-silindrdagi takt va klapanlar holati (tirsakli val burchagidan)
let liveT = 0;
function updateDemoLive(dt) {
  const D = state.demo ? DEMO.get(state.demo) : null;
  if (!D || !D.live || !v8 || !v8.meta) return;
  liveT += dt;
  if (liveT < 0.08) return;
  liveT = 0;
  const el = document.getElementById('demo-live');
  if (!el) return;
  const FOUR = Math.PI * 4;
  const c0 = v8.meta.cyl[0];
  const cyc = (((c0.psi0 + drive.state.crank) % FOUR) + FOUR) % FOUR;
  const k = Math.min(3, Math.floor(cyc / Math.PI));
  el.querySelectorAll('.stroke').forEach((s, i) => s.classList.toggle('is-on', i === k));
  const deg = Math.round((cyc / FOUR) * 720);
  const txt = el.querySelector('.live-text');
  if (D.live === 'valves') {
    const inOpen = cyc < Math.PI, exOpen = cyc > Math.PI * 3;
    txt.textContent = `${tr('Kiritish klapani')}: ${tr(inOpen ? 'ochiq' : 'yopiq')} · ${tr('Chiqarish klapani')}: ${tr(exOpen ? 'ochiq' : 'yopiq')} · ${tr('sikl burchagi')} ${deg}°`;
  } else txt.textContent = `${trf('{s} takti', { s: STROKES[k][0] })}: ${STROKES[k][1]} (${tr('sikl burchagi')} ${deg}° / 720°)`;
}
// Termostat holati harorat bo'yicha (KamAZ-740: 80 °C da ochila boshlaydi, 93 °C da to'liq ochiq)
function thermoOpen(t) { return Math.max(0, Math.min(1, (t - 80) / 13)); }
function thermoText(t) {
  const k = thermoOpen(t);
  if (k <= 0) return tr("Termostat yopiq: suyuqlik faqat kichik doirada aylanadi, dvigatel tezroq qiziydi.");
  if (k >= 1) return tr("Termostat to'liq ochiq: hamma suyuqlik radiator orqali o'tib soviydi.");
  return trf("Termostat qisman ochiq (taxminan {p} %): suyuqlikning bir qismi radiatorga, qolgani kichik doiraga o'tadi.", { p: Math.round(k * 100) });
}
function setCoolT(t, final) {
  state.coolT = t;
  const want = t < 80 ? 'small' : 'large';
  const tv = document.getElementById('cool-tv'), ts = document.getElementById('cool-ts');
  if (tv) tv.textContent = `${t} °C`;
  if (ts) ts.textContent = thermoText(t);
  if (final && state.circuits.cool !== want) {
    state.circuits.cool = want; flows.cool.setCircuit(want); buildDemoLabels(); render();
    const r = document.getElementById('cool-t'); if (r) r.focus();
  }
}
document.addEventListener('input', (e) => { if (e.target.id === 'cool-t') setCoolT(+e.target.value, false); });
document.addEventListener('change', (e) => { if (e.target.id === 'cool-t') setCoolT(+e.target.value, true); });

// O't oldirish bosqichlari: kalit holati (0 — o'chiq, I — asboblar, II — START), «MASSA» belgisi va bosqichlar ro'yxati
function phasesHTML(c) {
  return `<div class="phases" id="phases">
    <div class="ph-ctl" aria-hidden="true">
      <svg viewBox="0 0 64 64" class="ph-key"><circle cx="32" cy="32" r="25" class="ph-kb"/><text x="32" y="12">0</text><text x="48" y="18">I</text><text x="55" y="36">II</text>
        <g id="ph-keyg"><rect x="29" y="12" width="6" height="22" rx="2"/><circle cx="32" cy="32" r="6"/></g></svg>
      <span class="ph-massa" id="ph-massa">${esc(tr('MASSA'))}</span>
    </div>
    <ol class="ph-list">${c.phases.map((p, i) => `<li><button type="button" class="ph-btn" data-phase="${i}" aria-pressed="false"><b>${i}</b>${esc(tr(p.title))}</button></li>`).join('')}</ol>
    <p class="ph-text" id="ph-text"></p>
    <button type="button" class="demo-link" data-phase-replay="1">${esc(tr('▶ Qaytadan ko\'rsatish'))}</button>
  </div>`;
}
function demoHTML(D) {
  let h = `<p class="eyebrow">${state.demoFrom ? esc(PART.get(state.demoFrom).cat.name) : esc(tr("Qo'shimcha"))} · ${esc(tr(D.kind))}</p><h2>${esc(D.name)}</h2><p>${esc(D.desc)}</p>`;
  if (D.thermostat) {
    h += `<div class="thermo"><label for="cool-t">${esc(tr('Sovitish suyuqligi harorati'))}: <b id="cool-tv">${state.coolT} °C</b></label>
      <input type="range" id="cool-t" min="40" max="105" step="1" value="${state.coolT}">
      <div class="thermo-scale" aria-hidden="true"><span>40</span><span>80</span><span>93</span><span>105 °C</span></div>
      <p id="cool-ts" class="thermo-state">${thermoText(state.coolT)}</p></div>`;
  }
  if (D.circuits) {
    h += `<div class="seg" role="group" aria-label="${esc(tr('Ish rejimi'))}">${Object.entries(D.circuits).map(([k, c]) =>
      `<button type="button" class="seg-btn" data-circuit="${k}" aria-pressed="${circuitOf(D.id) === k}">${esc(c.title)}</button>`).join('')}</div>`;
    const c = D.circuits[circuitOf(D.id)];
    // kichik harf bilan boshlangan qadam — boshiga qaytish (masalan, "yana suyuqlik nasosiga")
    h += `<p class="circ-when">${esc(c.when)}</p>${c.phases ? phasesHTML(c) : ''}<ol class="steps">${c.steps.map((s, i) => /^\p{Ll}/u.test(s)
      ? `<li class="back" data-n="↺">${esc(s)}</li>` : `<li data-n="${i + 1}"><button type="button" class="step-btn" data-ln="${i + 1}">${esc(s)}</button></li>`).join('')}</ol>`;
    const extra = flows[D.id].labels[circuitOf(D.id)].filter((l) => typeof l.n === 'string');
    if (extra.length) h += `<ul class="steps steps-side">${extra.map((l) => `<li data-n="${esc(l.n)}"><button type="button" class="step-btn" data-ln="${esc(l.n)}">${esc(l.text)}</button></li>`).join('')}</ul>`;
    if (D.swatches) h += `<p class="swatches">${D.swatches.map(([c, t]) => `<span><i class="sw" style="background:${c}"></i>${esc(t)}</span>`).join('')}</p>`;
  }
  if (D.live) {
    h += `<div class="live" id="demo-live"><p class="eyebrow">${esc(tr('1-silindr hozir'))}</p><div class="strokes">${STROKES.map(([n]) => `<span class="stroke">${esc(n)}</span>`).join('')}</div><p class="live-text"></p></div>`;
  }
  if (D.labels) h += `<p class="eyebrow legend-t">${esc(tr('Modeldagi raqamlar'))}</p><ol class="steps">${D.labels.map((l) => `<li data-n="${esc(l.n)}"><button type="button" class="step-btn" data-ln="${esc(l.n)}">${esc(l.text)}</button></li>`).join('')}</ol>`;
  if (D.list) h += `<dl class="specs">${D.list.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  if (D.note) h += `<p class="hint">${esc(D.note)}</p>`;
  h += `<p class="hint">${esc(tr(HINTS[D.kind] || HINTS.Umumiy))}</p>`;
  return h + figsHTML(D.fig);
}

/* ---------- Panel ---------- */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// bo'limdagi qismlar raqamlari bilan (modeldagi raqamlar bilan bir xil); bosilsa, shu qism tanlanib ajralib ko'rinadi
function catPartsHTML(cat) {
  return `<p class="eyebrow legend-t">${esc(tr("Bo'limdagi qismlar"))}</p><ol class="steps">${cat.parts.map((p, i) =>
    `<li data-n="${i + 1}"${state.part === p.id ? ' class="is-on"' : ''}><button type="button" class="step-btn" data-part="${p.id}">${esc(p.name)}</button></li>`).join('')}</ol>`;
}
function specsHTML(specs) {
  if (!specs || !specs.length) return '';
  return `<dl class="specs">${specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}

function figsHTML(key, heading = tr("Rasmlar: ma'ruza va TO kitobi")) {
  const list = FIGS[key];
  if (!list || !list.length) return '';
  return `<div class="figs"><p class="eyebrow">${esc(heading)}</p>${list.map(([src, title, legend, source], i) => `
    <figure class="fig">
      <button class="fig-img" type="button" data-fig="${key}|${i}" aria-label="${esc(tr('Kattalashtirish'))}: ${esc(title)}"><img src="${asset('img/' + src)}" alt="${esc(title)}" loading="lazy"></button>
      <figcaption><b>${esc(title)}</b>${legend ? `<details><summary>${esc(tr('Belgilar'))}</summary><p>${esc(legend)}</p></details>` : ''}<span class="src">${esc(source)}</span></figcaption>
    </figure>`).join('')}</div>`;
}

function openFig(key, i) {
  const [src, title, legend, source] = FIGS[key][i];
  const box = $('#lightbox');
  box.innerHTML = `<div class="lb-inner"><img src="${asset('img/' + src)}" alt="${esc(title)}"><div class="lb-cap"><b>${esc(title)}</b>${legend ? `<p>${esc(legend)}</p>` : ''}<span class="src">${esc(source)}</span></div><button class="lb-close" type="button" aria-label="${esc(tr('Yopish'))}">✕</button></div>`;
  box.hidden = false;
  box.querySelector('.lb-close').focus();
}
$('#lightbox').addEventListener('click', (e) => { if (e.target.id === 'lightbox' || e.target.closest('.lb-close')) $('#lightbox').hidden = true; });

function extraHTML() {
  const open = state.open === '_extra';
  const item = (d) => `
      <li><button class="part${state.demo === d.id ? ' is-active' : ''}" data-demo="${d.id}" aria-pressed="${state.demo === d.id}">
        <span class="dot" aria-hidden="true"></span>${esc(d.name)}</button></li>`;
  const group = (kind, title) => `<li class="sub-h">${esc(tr(title))}</li>${DEMOS.filter((d) => d.kind === kind).map(item).join('')}`;
  const items = open ? `<ul class="parts" id="parts-extra">${group('Umumiy', 'Dvigatel')}${group('Mexanizm', 'Mexanizmlar')}${group('Tizim', 'Tizimlar')}</ul>` : '';
  return `<li class="cat cat-extra${state.demo && !state.demoFrom ? ' is-active' : ''}${open ? ' is-open' : ''}">
    <button class="cat-btn" data-extra="1" aria-expanded="${open}" aria-controls="parts-extra">
      <span class="cat-name">${esc(tr("Qo'shimcha: dvigatel mexanizmlari va tizimlari"))}</span>
      <span class="count">${DEMOS.length}</span>
      <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5 7.5 6 4 9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>${items}</li>`;
}

function render() {
  const info = $('#info');
  const crumbs = [`<button class="crumb" data-act="home">${VEHICLE.name}</button>`];
  if (state.cat) crumbs.push(`<button class="crumb" data-cat-crumb="${state.cat}">${esc(CAT.get(state.cat).name)}</button>`);
  if (state.part) crumbs.push(`<span class="crumb current">${esc(PART.get(state.part).part.name)}</span>`);
  if (state.demo) {
    const fromCat = state.demoFrom ? PART.get(state.demoFrom).cat : null;
    crumbs.push(fromCat ? `<button class="crumb" data-cat-crumb="${fromCat.id}">${esc(fromCat.name)}</button>` : `<span class="crumb current">${esc(tr("Qo'shimcha"))}</span>`,
      `<span class="crumb current">${esc(DEMO.get(state.demo).name)}</span>`);
  }
  $('#crumbs').innerHTML = crumbs.join('<span class="sep" aria-hidden="true">›</span>');

  if (state.demo) {
    info.innerHTML = demoHTML(DEMO.get(state.demo));
  } else if (state.part) {
    const { part, cat } = PART.get(state.part);
    const subBox = state.sub ? `<div class="subpick"><p class="eyebrow">${esc(tr('Bosilgan detal'))}</p><h3>${esc(tr(state.sub))}</h3>${SUB_FN[state.sub] ? `<p>${esc(tr(SUB_FN[state.sub]))}</p>` : ''}</div>` : '';
    info.innerHTML = `<p class="eyebrow">${esc(cat.name)}</p><h2>${esc(part.name)}</h2>${subBox}<p>${esc(part.desc)}</p>${specsHTML(part.specs)}${catPartsHTML(cat)}${figsHTML(part.id)}`;
  } else if (state.cat) {
    const cat = CAT.get(state.cat);
    info.innerHTML = `<p class="eyebrow">${esc(trf('Asosiy qism · {n} ta ichki qism', { n: cat.parts.length }))}</p><h2>${esc(cat.name)}</h2><p>${esc(cat.desc)}</p><p class="hint">${esc(tr("Ichki qismlardan birini tanlang: uning BTR ichidagi joyi ko'rsatiladi."))}</p>${catPartsHTML(cat)}`;
  } else if (drive.state.on || drive.state.flow) {
    info.innerHTML = `<p class="eyebrow">${esc(tr('Yurgizish rejimi'))}</p><h2>${esc(tr('Kuch qanday uzatiladi'))}</h2>
      <p>${esc(tr("Dvigateldan chiqqan aylanish sakkizala g'ildirakka shu zanjir orqali yetib boradi. «Kuch oqimi» tugmasini bosing: yo'l modelda ko'rinadi."))}</p>
      <ol class="flow">${FLOW_STEPS.map(([n, d]) => `<li><b>${esc(n)}</b><span>${esc(d)}</span></li>`).join('')}</ol>${figsHTML('_flow')}`;
  } else {
    info.innerHTML = `<p class="eyebrow">${esc(tr("Taktik-texnik ma'lumotlar"))}</p><h2>${esc(VEHICLE.full)}</h2><p>${esc(VEHICLE.desc)}</p>${specsHTML(VEHICLE.specs)}${figsHTML('_vehicle')}`;
  }

  $('#cats').innerHTML = CATEGORIES.map((cat, i) => {
    const open = state.open === cat.id;
    const active = state.cat === cat.id || (state.demoFrom && PART.get(state.demoFrom).cat.id === cat.id);
    const sel = (p) => state.part === p.id || state.demoFrom === p.id;
    const parts = open ? `<ul class="parts" id="parts-${cat.id}">${cat.parts.map((p) => `
        <li><button class="part${sel(p) ? ' is-active' : ''}" data-part="${p.id}" aria-pressed="${sel(p)}">
          <span class="dot" aria-hidden="true"></span>${esc(p.name)}</button></li>`).join('')}</ul>` : '';
    return `<li class="cat${active ? ' is-active' : ''}${open ? ' is-open' : ''}">
      <button class="cat-btn" data-cat="${cat.id}" aria-expanded="${open}" aria-controls="parts-${cat.id}">
        <span class="cat-name">${esc(cat.name)}</span>
        <span class="count">${cat.parts.length}</span>
        <svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5 7.5 6 4 9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>${parts}</li>`;
  }).join('') + extraHTML();
  syncCatLabels();

  $('#btn-reset').disabled = false; // har doim ishlaydi: qo'lda aylantirilgan kamerani ham qaytaradi
  queueFit();
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.cat) selectCategory(t.dataset.cat);
  else if (t.dataset.extra) { state.open = state.open === '_extra' ? null : '_extra'; render(); }
  else if (t.dataset.demo) selectDemo(t.dataset.demo);
  else if (t.dataset.ln !== undefined && state.demo) pickListLabel(t.dataset.ln);
  else if (t.dataset.circuit && state.demo) {
    state.circuits[state.demo] = t.dataset.circuit; flows[state.demo].setCircuit(t.dataset.circuit);
    if (state.demo === 'cool') state.coolT = t.dataset.circuit === 'small' ? 65 : 95;
    if (state.demo === 'start') resetStartPhases();
    buildDemoLabels(); render();
  }
  else if (t.dataset.phase !== undefined && state.demo === 'start') { startPh.i = +t.dataset.phase; startPh.t = 0; startPh.auto = false; startPh.shown = -1; }
  else if (t.dataset.phaseReplay && state.demo === 'start') resetStartPhases();
  else if (t.dataset.part) selectPart(t.dataset.part);
  else if (t.dataset.catCrumb) selectCategory(t.dataset.catCrumb, { toggle: false });
  else if (t.dataset.act === 'home') resetView();
  else if (t.dataset.fig) { const [k, i] = t.dataset.fig.split('|'); openFig(k, +i); }
});
$('#btn-reset').addEventListener('click', resetView);
function setXray(on) { state.xray = on; $('#btn-xray').setAttribute('aria-pressed', String(on)); }
$('#btn-xray').addEventListener('click', (e) => {
  setXray(!state.xray);
  applyMeshStates();
});
$('#btn-rotate').addEventListener('click', (e) => {
  controls.autoRotate = !controls.autoRotate;
  e.currentTarget.setAttribute('aria-pressed', controls.autoRotate);
});
// Podium: tribuna va projektorlar; yoqilganda kamera BTR atrofida sekin aylanadi
let stageOn = false;
$('#btn-stage').addEventListener('click', (e) => {
  stageOn = !stageOn;
  e.currentTarget.setAttribute('aria-pressed', stageOn);
  controls.autoRotate = stageOn; $('#btn-rotate').setAttribute('aria-pressed', stageOn);
  if (stageOn) resetView();
});
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('#lightbox').hidden) { $('#lightbox').hidden = true; return; }
  resetView();
});

$('#btn-drive').addEventListener('click', (e) => {
  if (state.demo) { leaveDemo(); state.open = null; applyMeshStates(); }
  const on = !drive.state.on;
  drive.setOn(on);
  e.currentTarget.setAttribute('aria-pressed', on);
  $('#hud').hidden = !on;
  $('#pad').hidden = !on;
  viewer.classList.toggle('is-driving', on);
  if (on) {
    controls.autoRotate = false;
    $('#btn-rotate').setAttribute('aria-pressed', 'false');
    if (!state.cat) flyTo(new THREE.Vector3(-6.5, 4.6, -9.5), HOME.target.clone());
  }
  render();
});
$('#btn-cut').addEventListener('click', (e) => {
  const on = !cut.state.on;
  cut.set(on);
  e.currentTarget.setAttribute('aria-pressed', on);
  if (on && !state.cat && !state.demo) flyTo(new THREE.Vector3(8.4, 3.4, 2.2), new THREE.Vector3(0, 1.1, -0.2), 1400);
});
$('#btn-explode').addEventListener('click', (e) => {
  if (state.demo) {
    // namoyishda: faqat shu mexanizm/tizim qismlari yoyiladi
    const on = !demoExp.state.on;
    demoExp.set(on, meshes.filter((m) => ['show', 'xray', 'context', 'faint', 'see', 'shell'].includes(m.userData.state)));
    e.currentTarget.setAttribute('aria-pressed', on);
    // ajralgan qismlar sig'ishi uchun kamera biroz uzoqlashadi (yig'ilganda qaytadi)
    const k = on ? 1.5 : 1 / 1.5;
    flyTo(controls.target.clone().add(camera.position.clone().sub(controls.target).multiplyScalar(k)), controls.target.clone(), 1000);
    return;
  }
  const on = !explode.state.on;
  explode.set(on);
  e.currentTarget.setAttribute('aria-pressed', on);
  if (!state.cat) {
    if (on) flyTo(new THREE.Vector3(9.5, 7.2, 11.5), new THREE.Vector3(0, 2.4, 0), 1300);
    else flyTo(HOME.pos.clone(), HOME.target.clone(), 1300);
  }
});
// "Faqat": atrofdagi BTR qismlarini yashiradi / qayta xira ko'rsatadi
// "Raqamlar": modeldagi raqamli yorliqlarni yoqish/o'chirish
$('#btn-labels').addEventListener('click', (e) => {
  state.labels = !state.labels;
  e.currentTarget.setAttribute('aria-pressed', String(state.labels));
  labelsEl.hidden = !state.labels;
  if (state.labels) updateDemoLabels();
});
function syncOnlyBtn() {
  const b = $('#btn-only');
  b.title = tr(state.only ? "Atrofdagi BTR qismlari yana xira ko'rinadi" : "Atrofdagi BTR qismlari yashiriladi, faqat dvigatel qoladi");
  b.setAttribute('aria-pressed', String(!!state.only));
}
$('#btn-only').addEventListener('click', () => {
  state.only = state.only ? 0 : 1;
  syncOnlyBtn();
  applyMeshStates();
});
// "Pauza": barcha harakat (dvigatel, mexanizmlar, oqimlar, yurish) to'xtaydi; qayta bosilsa davom etadi
$('#btn-pause').addEventListener('click', (e) => {
  state.paused = !state.paused;
  e.currentTarget.setAttribute('aria-pressed', String(state.paused));
  e.currentTarget.textContent = tr(state.paused ? 'Davom ettirish' : 'Pauza');
});
$('#btn-slow').addEventListener('click', (e) => {
  drive.state.slow = !drive.state.slow;
  e.currentTarget.setAttribute('aria-pressed', drive.state.slow);
});
$('#btn-flow').addEventListener('click', (e) => {
  if (state.demo) { leaveDemo(); state.open = null; }
  const on = !drive.state.flow;
  drive.setFlow(on);
  e.currentTarget.setAttribute('aria-pressed', on);
  if (on) { state.cat = null; state.part = null; }
  applyMeshStates();
  render();
});

/* ---------- 3D da bosish va ko'rsatish ---------- */
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function pickMesh(clientX, clientY) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(meshes.filter((m) => m.visible), false);
  if (!hits.length) return null;
  const visible = hits.find((h) => h.object.userData.state !== 'dim' && h.object.userData.state !== 'ghost');
  const h = visible || hits[0];
  lastHit.copy(h.point).applyMatrix4(interior.matrixWorld.clone().invert()); lastHitObj = h.object;
  return h.object;
}
const lastHit = new THREE.Vector3(); let lastHitObj = null;
function pick(clientX, clientY) { const m = pickMesh(clientX, clientY); return m ? m.userData.part : null; }
// Detal nomi (subs.js): mesh yoki uning ota guruhlaridagi nom; topilmasa — null (faqat qism nomi ko'rsatiladi)
function subOf(m) {
  // tashqi yaxlit model (korpus, minora, g'ildiraklar): nom bosilgan nuqta joyidan
  if (m === lastHitObj && real && underObj(m, real)) {
    const part = m.userData.part, p = lastHit;
    if (part === 'wheels') { const b = new THREE.Box3().setFromObject(m).applyMatrix4(interior.matrixWorld.clone().invert()); const c = b.getCenter(new THREE.Vector3()); return wheelSub(Math.hypot(p.x - c.x, p.y - c.y)); }
    for (const [pt, name, x0, x1, y0, y1, z0, z1] of HOTSPOTS) if ((pt === '*' || pt === part) && p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p.z >= z0 && p.z <= z1) return name;
  }
  for (let a = m; a && a !== interior && a !== model; a = a.parent) {
    if (a.userData.sub) return a.userData.sub;
    if (a.name && UNIT_SUB[a.name]) return UNIT_SUB[a.name];
    if (a.name) for (const [rx, n] of MESH_SUB) if (rx.test(a.name)) return n;
  }
  return null;
}
const subLabel = (partName, sub) => (sub && tr(sub) !== partName ? `${partName} › ${tr(sub)}` : partName);
// Bosish: qisqa va joyidan siljimagan bosish qismni tanlaydi; aylantirish uchun bosish tanlamaydi.
// Ikki marta tez bosish (yoki ikki marta teginish) umumiy ko'rinishga qaytaradi.
let down = null, lastTap = null, tapTimer = null;
renderer.domElement.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now(), touch: e.pointerType !== 'mouse' }; fly = null; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  const held = performance.now() - down.t;
  const limit = down.touch ? 12 : 6;
  down = null;
  if (moved > limit || held > 350) { lastTap = null; return; }
  const now = performance.now();
  if (lastTap && now - lastTap.t < 380 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) {
    clearTimeout(tapTimer); lastTap = null;
    resetView();
    return;
  }
  lastTap = { t: now, x: e.clientX, y: e.clientY };
  const x = e.clientX, y = e.clientY;
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => { if (state.demo) { pickDemo(x, y); return; } const m = pickMesh(x, y), id = m && m.userData.part; if (id) { state.sub = subOf(m); selectPart(id, true, true); } }, 260);
});
let hoverReq = null;
renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || e.buttons) { tipEl.hidden = true; return; }
  if (hoverReq) return;
  hoverReq = requestAnimationFrame(() => {
    hoverReq = null;
    const m = pickMesh(e.clientX, e.clientY), id = m && m.userData.part;
    if (!id) { tipEl.hidden = true; renderer.domElement.style.cursor = ''; return; }
    const r = viewer.getBoundingClientRect();
    // namoyishda: aynan shu detalning raqami va nomi (yorlig'i bo'lsa)
    const l = state.demo ? demoLabels.find((q) => q.meshSet && q.meshSet.has(m)) : null;
    tipEl.textContent = l ? `${l.n}. ${l.text}` : subLabel(PART.get(id).part.name, subOf(m));
    tipEl.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 14}px)`;
    tipEl.hidden = false;
    renderer.domElement.style.cursor = 'pointer';
  });
});
renderer.domElement.addEventListener('pointerleave', () => { tipEl.hidden = true; });

/* ---------- Kadr ---------- */
function resize() {
  const w = viewer.clientWidth, h = viewer.clientHeight;
  if (!w || !h) return;
  // tasvir piksellari soni ~2,4 mln dan oshmaydi (4K doskada ham), sekin qurilmada yana kamayadi
  const dpr = Math.max(0.6, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (w * h))) * quality);
  if (Math.abs(renderer.getPixelRatio() - dpr) > 0.01) renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(viewer);
resize();

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = new THREE.Clock();
const tmpBox = new THREE.Box3();
const tmpV = new THREE.Vector3();
let shadowDirty = 5;
document.addEventListener('click', () => { shadowDirty = 40; }, true);
const hullMesh = (meshesByPart.get('hull') || [])[0];

/* ---------- Sifatni qurilmaga moslash ----------
   Katta ekranlarda (masalan, interaktiv doska) chizish o'lchami cheklanadi. Kadr tezligi past bo'lsa,
   avval soyalar o'chiriladi, keyin tasvir aniqligi pasaytiriladi. */
let qT = 0, qN = 0, qBad = 0;
const qStart = performance.now() + 3000;
function adaptQuality(dt) {
  if (quality <= 0.55 || performance.now() < qStart) return;
  qT += dt; qN++;
  if (qT < 2.5) return;
  const avg = qT / qN; qT = 0; qN = 0;
  // ketma-ket ikki o'lchovda ham sekin bo'lsagina (vaqtinchalik tutilish emas) sifat pasaytiriladi
  if (avg < 1 / 24) { qBad = 0; return; }
  if (++qBad < 2) return;
  qBad = 0;
  if (sun.castShadow) sun.castShadow = false;
  else quality = Math.max(0.55, quality - 0.2);
  resize();
}

const TARGET_OP = { normal: 1, focus: 1, dim: 0.07, ghost: 0.16, hidden: 0, show: 1, xray: 0.38, context: 0.24, faint: 0.12, see: 0.5, shell: 0.2 };

function frame() {
  const dt = Math.min(clock.getDelta(), 0.1);
  const t = clock.elapsedTime;
  const fade = 1 - Math.exp(-dt * 9);
  if (fly) {
    const k = reduceMotion ? 1 : Math.min(1, (performance.now() - fly.start) / fly.ms);
    const e = ease(k);
    camera.position.lerpVectors(fly.p0, fly.p1, e);
    controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (k >= 1) fly = null;
  }
  drive.state.hideWorld = !!(state.part || state.cat || state.demo);
  drive.state.idle = cut.state.on || !!state.demo; // namoyishda dvigatel doim ishlaydi
  explode.undo();
  demoExp.undo();
  const mdt = state.paused ? 0 : dt; // pauzada harakat to'xtaydi
  drive.update(mdt);
  cut.update(dt, reduceMotion);
  explode.apply(dt, reduceMotion);
  demoExp.apply(dt, reduceMotion);
  // yoyilgan holatda oqim va gaz yashiriladi (ular qismlar bilan birga ajralmaydi)
  const assembled = demoExp.state.p < 0.02;
  for (const [k, f] of Object.entries(flows)) f.group.visible = state.demo === k && assembled;
  if (v8gas) v8gas.visible = GAS_DEMOS.has(state.demo) && assembled;
  if (flows[state.demo]) flows[state.demo].update(mdt, drive.state.slow ? 0.08 : 0.32);
  // termostat qisman ochiq bo'lsa, ikkala doira ham ko'rinadi
  if (state.demo === 'cool' && assembled) {
    const k = thermoOpen(state.coolT);
    flows.cool.sets.small.visible = k < 1;
    flows.cool.sets.large.visible = k > 0;
  }
  // starter shesternyasi maxovik gardishi bilan ilashib aylanadi; sovuq havoda alangali shamlar yonadi
  const ud = interior.userData;
  if (state.demo === 'start') {
    applyStartPhase(mdt);
    if (ud.efFlames) {
      ud.efFlames.visible = circuitOf('start') === 'cold' && assembled;
      const fl = 0.85 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7.3);
      ud.efFlames.children.forEach((c) => c.scale.set(1, fl, 1));
    }
  }
  // podium faqat umumiy ko'rinishda: yoyilma, yurgizish, kesim yoki namoyishda qismlar yer ostiga kirib ketmasligi uchun yashiriladi
  stage.visible = stageOn && !explode.state.on && explode.state.p < 0.01 && !drive.state.on && !drive.state.flow && !cut.state.on && !state.demo;
  if (grid) grid.visible = !stage.visible;
  // podium ustida soya tekisligi yashiriladi: ikkalasi y=0 da turib bir-birini almashib chizardi (soya titrardi)
  ground.visible = !stage.visible && !drive.state.on;
  controls.update();

  const pulse = reduceMotion ? 0.45 : 0.38 + 0.22 * Math.sin(t * 3.4);
  // korpus yopiq va hech narsa tanlanmagan bo'lsa, ichki qismlar chizilmaydi
  const enclosed = !state.demo && !state.part && !state.cat && !drive.state.flow && !state.xray && !cut.state.on
    && explode.state.p === 0 && (!hullMesh || hullMesh.userData.op >= 0.999);
  let changed = false;
  for (const m of meshes) {
    const u = m.userData, mt = m.material;
    const target = TARGET_OP[u.state];
    if (u.op !== target) changed = true;
    u.op += (target - u.op) * fade;
    if (Math.abs(target - u.op) < 0.002) u.op = target;
    mt.opacity = u.op;
    const tr = u.op < 0.999;
    if (mt.transparent !== tr) { mt.transparent = tr; mt.needsUpdate = true; }
    mt.depthWrite = u.op > 0.5;
    if (u.state === 'focus') mt.emissive.copy(HL).multiplyScalar(pulse);
    else mt.emissive.copy(u.baseEmissive);
    m.castShadow = u.cast && u.op > 0.5;
    m.visible = u.op > 0.003 && !(enclosed && u.inside);
    m.renderOrder = u.state === 'focus' ? 2 : 0;
  }

  // tanlangan qism nomi yorlig'i
  const ids = focusIds();
  if (ids && (state.part || state.cat)) {
    tmpBox.makeEmpty();
    ids.forEach((id) => (meshesByPart.get(id) || []).forEach((m) => tmpBox.expandByObject(m)));
    tmpBox.getCenter(tmpV);
    tmpV.y = tmpBox.max.y + 0.15;
    tmpV.project(camera);
    const w = viewer.clientWidth, h = viewer.clientHeight;
    const x = (tmpV.x * 0.5 + 0.5) * w, y = (-tmpV.y * 0.5 + 0.5) * h;
    tagEl.textContent = state.part ? PART.get(state.part).part.name : CAT.get(state.cat).name;
    tagEl.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
    tagEl.hidden = tmpV.z > 1;
  } else tagEl.hidden = true;

  syncSignature(signature);
  // soya faqat nimadir o'zgarganda yangilanadi: yurish, yoyilma, kesim, xiralashish yoki tugma bosilgandan keyin
  const exP = explode.state.p;
  if (shadowDirty > 0 || changed || drive.state.on || (exP > 0 && exP < 1) || cut.state.moving) {
    renderer.shadowMap.needsUpdate = true;
    if (shadowDirty > 0) shadowDirty--;
  }
  adaptQuality(dt);
  renderer.render(scene, camera);
  updateDemoLabels();
  updateDemoLive(dt);
  requestAnimationFrame(frame);
}

// Til: o'zbek / rus / ingliz. Ma'lumot matnlari joyida almashtiriladi, sahifa qayta chiziladi.
function applyLang(l) {
  if (l) setLang(l);
  for (const o of [VEHICLE, CATEGORIES, FIGS, DEMOS, STROKES, FLOW_STEPS]) localize(o);
  for (const f of Object.values(flows)) localize(f.labels);
  translateDom();
  document.title = tr('BTR-80 tuzilishi');
  document.querySelectorAll('[data-lang-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.langSet === getLang())));
  syncOnlyBtn();
  $('#btn-pause').textContent = tr(state.paused ? 'Davom ettirish' : 'Pauza');
  $('#btn-xray').title = state.demo ? tr("Atrofdagi BTR yashiriladi; mexanizm yoki tizim qoladi, dvigatel korpusi shaffof bo'lib, ichidagi oqim ko'rinadi") : tr("Zirh shaffof bo'ladi, ichki qismlar ko'rinadi");
  $('#btn-explode').title = state.demo ? tr("Faqat shu mexanizm yoki tizimning o'z qismlari ajraladi") : tr("BTR qismlarga ajralib havoda yoyiladi; qayta bosilsa yig'iladi");
  startPh.shown = -1;
  catLabelsFor = undefined;
  render();
  if (state.demo) buildDemoLabels();
  queueFit();
}
document.querySelectorAll('[data-lang-set]').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.langSet)));
applyLang();
applyMeshStates();
requestAnimationFrame(() => { frame(); $('#loading').hidden = true; });
