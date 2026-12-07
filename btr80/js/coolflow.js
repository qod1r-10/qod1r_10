// Sovutish tizimidagi suyuqlik oqimi: kichik va katta doira.
// Har bir yo'l bo'lagi ingichka "nur" naycha; uning ustida strelkalar suyuqlik yo'nalishida harakatlanadi.
// Rang: ko'k — radiatorda sovigan suyuqlik, sariq — iliq, qizil — dvigateldan chiqqan issiq suyuqlik.
// Koordinatalar model.js dagi ichki tizimda: x — old tomon, y — yuqori, z — chap/o'ng.
import * as THREE from 'three';
import { RAD, HOSE_UP, HOSE_LOW, COLL_R, COLL_L } from './details.js';

// Koordinatalar kuch agregati guruhida (layout.js): radiator va shlanglar details.js dagi bilan bir xil
const { RX, RY, H } = RAD;
const PUMP = [-3.3, 0.98, 0];
const COLD = new THREE.Color('#2f9bff'), WARM = new THREE.Color('#ffb02e'), HOT = new THREE.Color('#ff3b1f');
const SPACING = 0.09; // strelkalar orasidagi masofa, m

function arrowTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.32)'; g.fillRect(0, 0, 128, 32);
  g.fillStyle = '#fff';
  g.beginPath(); g.moveTo(40, 0); g.lineTo(88, 16); g.lineTo(40, 32); g.lineTo(58, 16); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Umumiy oqim to'plami (sovutish, moylash, ta'minlash uchun): har bir doira — alohida guruh,
// seg() bilan yo'l bo'laklari qo'shiladi, update() strelkalarni suradi.
export function makeFlow(name, keys) {
  const group = new THREE.Group();
  group.name = name;
  const tex = arrowTexture();
  const mat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });
  const sets = {};
  for (const k of keys) { sets[k] = new THREE.Group(); group.add(sets[k]); }
  // bitta yo'l bo'lagi: nuqtalar, boshlang'ich va oxirgi rang
  function seg(key, pts, c0, c1 = c0, r = 0.013) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p.clone() : new THREE.Vector3(...p))), false, 'centripetal');
    const len = curve.getLength();
    const tubular = Math.max(12, Math.round(len / 0.025));
    const radial = 8;
    const geo = new THREE.TubeGeometry(curve, tubular, r, radial, false);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / SPACING);
    const col = new Float32Array(geo.attributes.position.count * 3);
    const cc = new THREE.Color();
    for (let i = 0; i <= tubular; i++) {
      cc.copy(c0).lerp(c1, i / tubular);
      for (let j = 0; j <= radial; j++) { const k = (i * (radial + 1) + j) * 3; col[k] = cc.r; col[k + 1] = cc.g; col[k + 2] = cc.b; }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 6;
    m.raycast = () => {};
    sets[key].add(m);
  }
  let circuit = keys[0];
  function setCircuit(c) { circuit = c; for (const k of keys) sets[k].visible = k === c; }
  setCircuit(keys[0]);
  function update(dt, speed) { tex.offset.x -= dt * speed / SPACING; }
  return { group, sets, seg, setCircuit, update, get circuit() { return circuit; } };
}

export function buildCoolFlow() {
  const F = makeFlow('coolflow', ['large', 'small']);
  const seg = (target, pts, c0, c1, r) => F.seg(target === 'small' ? 'small' : 'large', pts, c0, c1, r);
  const sets = { small: 'small', large: 'large' };

  // Dvigatel ichidagi yo'l (ikkala doirada bir xil, faqat rangi farq qiladi):
  // nasos -> blok g'ilofi (orqaga) -> kallak g'ilofi (oldinga) -> suv yig'uvchi quvur -> termostat
  function engineLoop(target, cIn, cMid, cOut) {
    for (const s of [-1, 1]) {
      // nasosdan har bir qator blok g'ilofiga (details.js dagi nasos chiqish quvurlari bo'ylab)
      seg(target, [PUMP, [-3.3, 1.04, 0.1 * s], [-3.22, 1.1, 0.24 * s], [-3.05, 1.15, 0.3 * s]], cIn, cIn);
      // blok g'ilofi (qatordagi to'rtala silindr atrofida, blok ichida) maxovik tomonga.
      // TO rasm 6.59: qatorlar orasida orqada ko'ndalang kanal yo'q — har bir qator suyuqligi o'z kallagiga ko'tariladi
      const block = [];
      for (let k = 0; k <= 8; k++) block.push([-3.05 + k * 0.094, k % 2 ? 1.16 : 1.14, 0.3 * s]);
      seg(target, block, cIn, cMid);
      seg(target, [[-2.3, 1.15, 0.3 * s], [-2.27, 1.165, 0.31 * s], [-2.3, 1.18, 0.31 * s]], cMid, cMid);
      // kallak g'ilofi oldinga (suv yig'uvchi quvurlar tomon)
      const head = [];
      for (let k = 0; k <= 8; k++) head.push([-2.33 - k * 0.1025, 1.18, (k % 2 ? 0.25 : 0.29) * s]);
      seg(target, head, cMid, cOut);
    }
    // suv yig'uvchi quvurlar termostatga (details.js dagi quvurlar bilan bir yo'ldan; kallak ichidan boshlanadi)
    seg(target, COLL_R, cOut, cOut);
    seg(target, COLL_L, cOut, cOut);
  }

  // KICHIK DOIRA: termostat yopiq — suyuqlik aylanib o'tish shlangi orqali yana nasosga
  engineLoop(sets.small, WARM, WARM, WARM);
  seg(sets.small, [[-3.22, 1.38, 0.3], [-3.24, 1.24, 0.27], [-3.27, 1.1, 0.16], [-3.29, 1.02, 0.08], PUMP], WARM, WARM);

  // KATTA DOIRA: termostat ochiq — yuqori shlang, radiator, pastki shlang, nasos
  engineLoop(sets.large, COLD, WARM, HOT);
  const tops = RY + H / 2 + 0.04, bots = RY - H / 2 - 0.04;
  seg(sets.large, [[-3.22, 1.4, 0.3], ...HOSE_UP, [RX, tops, 0.3]], HOT, HOT);
  // radiator: yuqori bakcha bo'ylab tarqaladi, o'zakdagi naychalardan pastga tushadi, pastki bakchada yig'iladi
  seg(sets.large, [[RX, tops, 0.3], [RX, tops, 0], [RX, tops, -0.38]], HOT, HOT);
  for (const z of [0.36, 0.12, -0.12, -0.36]) seg(sets.large, [[RX, tops - 0.03, z], [RX, RY, z], [RX, bots + 0.03, z]], HOT, COLD, 0.011);
  seg(sets.large, [[RX, bots, 0.38], [RX, bots, 0], [RX, bots, -0.3]], COLD, COLD);
  seg(sets.large, [[RX, bots, -0.3], ...HOSE_LOW, PUMP], COLD, COLD);


  // Raqamli yorliqlar: suyuqlik o'tadigan qismlar tartibi bilan (paneldagi ro'yxat bilan bir xil).
  // unit — yoyilmada yorliq qaysi bo'lak bilan birga siljishi.
  const L = (n, text, pos, unit, fn) => ({ n, text, pos, unit, fn });
  const common = [
    L(1, 'Suyuqlik nasosi', [-3.17, 1.03, 0], 'u_pump', "Tirsakli valdan tasma orqali aylanib, suyuqlikni dvigatel g'iloflari va radiator orqali majburan aylantiradi."),
    L(2, "Silindrlar bloki g'ilofi", [-2.75, 0.88, 0.34], 'u_engine', "Silindr gilzalarini o'rab turgan bo'shliq: suyuqlik gilzalar issiqligini olib ketadi."),
    L(3, "Silindrlar kallagi g'ilofi", [-2.45, 1.3, 0.34], 'u_engine', "Kallakdagi yonish kamerasi va klapanlar atrofini sovitadi."),
    L(4, "Suv yig'uvchi quvurlar", [-3.08, 1.31, 0.3], 'u_coll_r', "Ikkala qator kallagidan isigan suyuqlikni yig'ib, termostatga olib boradi."),
  ];
  const labels = {
    small: [...common,
      L(5, 'Termostat (yopiq)', [-3.2, 1.5, 0.32], 'u_thermo', "Suyuqlik 80 °C dan sovuq: termostat yopiq, suyuqlikni radiatorga o'tkazmaydi — dvigatel tezroq qiziydi."),
      L(6, "Aylanib o'tish shlangi", [-3.27, 1.12, 0.22], 'u_bypass', "Termostat yopiqligida suyuqlikni radiatorni chetlab yana nasosga qaytaradi."),
      L('C', "Sovitish suyuqligi datchiklari", [-3.24, 1.26, -0.36], 'u_coolsens', "Chap suv quvurida: suyuqlik harorati ko'rsatkichi datchigi va suyuqlik qizib ketishi signal lampasi datchigi (TO rasm 14.22)."),
      L('D', "Bug'-havo klapani", [-3.64, 1.58, 0.67], 'u_steamvalve', "Kengaytiruvchi bakcha tiqinida: suyuqlik qizib bosim oshganda bug'ni chiqaradi, sovib vakuum hosil bo'lganda havoni kiritadi — tizim yorilib ketmaydi va siqilmaydi (TO 6.5.3)."),
      L('E', "Gidromufta ulagichi", [-3.45, 1.17, 0.19], 'u_cplswitch', "Gidromuftaga moy berilishini boshqaradi: A holatida suyuqlik harorati 86–90 °C ga yetganda ventilyator avtomatik ulanadi, P holatida doimiy ishlaydi, O holatida o'chiriladi (TO 6.5.7.2)."),
    ],
    large: [...common,
      L(5, 'Termostat (ochiq)', [-3.2, 1.5, 0.32], 'u_thermo', "80 °C da ochila boshlab, 93 °C da to'liq ochiladi va issiq suyuqlikni radiatorga yo'naltiradi."),
      L(6, 'Yuqori shlang', [-3.34, 1.66, 0.3], 'u_hose_up', "Termostatdan chiqqan issiq suyuqlikni radiatorning yuqori bakchasiga olib boradi."),
      L(7, 'Radiator', [RX, RY + 0.05, -0.42], 'u_radiator', "Issiq suyuqlik yupqa naychalarda oqib, ventilyator haydagan havoga issiqlik beradi va soviydi."),
      L(8, 'Pastki shlang', [-3.47, 1.0, -0.32], 'u_hose_low', "Radiatorda sovigan suyuqlikni nasosga qaytaradi."),
      L('A', 'Kengaytiruvchi bakcha', [-3.6, 1.5, 0.6], 'u_tank', "Qiziganda kengaygan suyuqlikni qabul qiladi, tizimni to'ldirib turadi va bug'ni chiqaradi."),
      L('B', 'Ventilyator', [-3.72, 1.34, 0], 'u_fan', "Radiator orqali havo oqimini hosil qiladi; dvigateldan gidromufta orqali aylanadi."),
      L('C', "Sovitish suyuqligi datchiklari", [-3.24, 1.26, -0.36], 'u_coolsens', "Chap suv quvurida: suyuqlik harorati ko'rsatkichi datchigi va suyuqlik qizib ketishi signal lampasi datchigi (TO rasm 14.22)."),
      L('D', "Bug'-havo klapani", [-3.64, 1.58, 0.67], 'u_steamvalve', "Kengaytiruvchi bakcha tiqinida: suyuqlik qizib bosim oshganda bug'ni chiqaradi, sovib vakuum hosil bo'lganda havoni kiritadi — tizim yorilib ketmaydi va siqilmaydi (TO 6.5.3)."),
      L('E', "Gidromufta ulagichi", [-3.45, 1.17, 0.19], 'u_cplswitch', "Gidromuftaga moy berilishini boshqaradi: A holatida suyuqlik harorati 86–90 °C ga yetganda ventilyator avtomatik ulanadi, P holatida doimiy ishlaydi, O holatida o'chiriladi (TO 6.5.7.2)."),
    ],
  };
  return { group: F.group, sets: F.sets, setCircuit: F.setCircuit, update: F.update, labels, get circuit() { return F.circuit; } };
}
