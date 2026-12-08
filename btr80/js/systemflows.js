// Moylash, ta'minlash va ishga tushirish tizimlaridagi oqimlar (ma'ruzalar 5/1 va 6/1 sxemalari bo'yicha).
// Koordinatalar kuch agregati guruhida (layout.js): x — old tomon, y — yuqori, z — chap/o'ng.
// Korpusga mahkamlangan nuqtalar (baklar, kran, akkumulyator) toPP bilan o'tkaziladi.
// Har bir tizimda ikkita doira/rejim bor; yorliqlar raqami paneldagi ro'yxat bilan bir xil.
import * as THREE from 'three';
import { makeFlow } from './coolflow.js';
import { START_CABLE } from './details.js';
import { toPP, MASSA_SW, IGN_KEY, V8_DX } from './layout.js';

const C = (h) => new THREE.Color(h);
const L = (n, text, pos, unit, fn) => ({ n, text, pos, unit, fn });

/* ---------------- MOYLASH ---------------- */
const OIL_HOT = C('#e0782a'), OIL = C('#f0a030'), OIL_COOL = C('#f7d66a'), OIL_DRAIN = C('#9a5f2a');
export function buildOilFlow() {
  const F = makeFlow('oilflow', ['main', 'rad']);
  for (const k of ['main', 'rad']) F.seg(k, [[-2.93, 0.53, 0], [-2.8, 0.545, 0], [-2.66, 0.6, 0]], OIL_DRAIN, OIL);
  // asosiy: nasosning moylash seksiyasi -> to'liq oqimli filtr -> bosh magistral -> podshipniklar, koromislolar
  F.seg('main', [[-2.58, 0.62, -0.03], [-2.55, 0.7, -0.4], [-2.55, 0.86, -0.52]], OIL, OIL);
  F.seg('main', [[-2.6, 0.9, -0.52], [-2.6, 1.07, -0.52], [-2.5, 1.07, -0.52], [-2.5, 0.92, -0.52]], OIL, OIL_COOL, 0.011);
  F.seg('main', [[-2.5, 1.1, -0.47], [-2.47, 1.05, -0.38], [-2.45, 0.98, -0.3], [-2.45, 0.93, 0.12]], OIL_COOL, OIL_COOL);
  // kompressor podshipniklariga va undan to'kish; YuBYoN podshipnigiga (ma'ruza 5/1 sxemasi: 1, 2)
  F.seg('main', [[-2.45, 0.93, 0.12], [-2.42, 0.95, -0.15], [-2.4, 0.95, -0.28], [-2.32, 1.1, -0.3], [-2.24, 1.24, -0.26]], OIL_COOL, OIL, 0.009);
  F.seg('main', [[-2.18, 1.235, -0.16], [-2.16, 1.05, -0.12], [-2.12, 0.9, -0.1]], OIL, OIL_DRAIN, 0.01);
  F.seg('main', [[-2.45, 0.93, 0.12], [-2.45, 1.12, 0.06], [-2.5, 1.26, 0.06], [-2.55, 1.29, 0.06]], OIL_COOL, OIL, 0.008);
  F.seg('main', [[-2.45, 0.93, 0.12], [-2.9, 0.93, 0.12], [-3.3, 0.93, 0.12]], OIL_COOL, OIL_COOL, 0.015);
  // tirsakli valning 5 ta o'zak podshipnigi (val dvigatel blokida, layout.js V8_DX)
  for (const x of [-2.45, -2.61, -2.77, -2.93, -3.09]) F.seg('main', [[x, 0.93, 0.12], [x, 0.86, 0.07], [x, 0.79, 0.01]], OIL_COOL, OIL, 0.01);
  for (const x of [-2.55, -3.0]) F.seg('main', [[x, 0.93, 0.12], [x, 0.97, 0.07], [x, 1.0, 0.02]], OIL_COOL, OIL, 0.009);
  for (const s of [-1, 1]) {
    for (const x of [-2.6, -3.15]) F.seg('main', [[x, 0.93, 0.12], [x, 1.05, 0.18 * s + 0.02], [x, 1.2, 0.28 * s]], OIL_COOL, OIL, 0.01);
    F.seg('main', [[-2.5, 1.2, 0.28 * s], [-2.9, 1.21, 0.28 * s], [-3.27, 1.2, 0.28 * s]], OIL, OIL_HOT, 0.011);
    F.seg('main', [[-3.27, 1.2, 0.3 * s], [-3.33, 0.92, 0.28 * s], [-3.27, 0.62, 0.15 * s], [-3.0, 0.53, 0.04 * s]], OIL_HOT, OIL_DRAIN);
  }
  F.seg('main', [[-3.3, 0.93, 0.12], [-3.3, 0.96, 0.12], [-3.37, 1.12, 0.07], [-3.43, 1.28, 0.02]], OIL_COOL, OIL); // gidromufta
  F.seg('main', [[-2.87, 0.76, 0], [-2.87, 0.6, 0], [-2.86, 0.54, 0]], OIL_HOT, OIL_DRAIN, 0.011);
  // radiator: nasosning radiator seksiyasi -> markazdan qochma filtr -> moy radiatori -> issiqlik almashtirgich -> karter
  F.seg('rad', [[-2.7, 0.6, -0.04], [-2.95, 0.66, -0.35], [-3.1, 0.93, -0.47]], OIL_HOT, OIL_HOT);
  F.seg('rad', [[-3.1, 0.95, -0.47], [-3.1, 1.08, -0.47]], OIL_HOT, OIL_HOT, 0.011);
  F.seg('rad', [[-3.1, 1.02, -0.42], [-3.1, 0.88, -0.36], [-3.42, 1.02, -0.5], [-3.6, 1.13, -0.59]], OIL_HOT, OIL_HOT);
  F.seg('rad', [[-3.6, 1.14, -0.5], [-3.6, 1.2, -0.68], [-3.6, 1.27, -0.5], [-3.6, 1.34, -0.68], [-3.6, 1.41, -0.5], [-3.6, 1.48, -0.68], [-3.6, 1.55, -0.59]], OIL_HOT, OIL_COOL, 0.011);
  F.seg('rad', [[-3.6, 1.55, -0.59], [-3.3, 1.47, -0.52], [-3.0, 1.3, -0.35], [-2.96, 1.05, -0.33], [-2.98, 0.8, -0.4], [-3.08, 0.68, -0.44]], OIL_COOL, OIL_COOL);
  F.seg('rad', [[-3.06, 0.64, -0.44], [-2.74, 0.64, -0.44]], OIL_COOL, OIL_COOL, 0.015);
  F.seg('rad', [[-2.74, 0.64, -0.44], [-2.7, 0.56, -0.25], [-2.78, 0.53, -0.03]], OIL_COOL, OIL_DRAIN);
  // poddondagi moy (28 l tizim sig'imining asosiy qismi): poddon devori namoyishda yarim shaffof, ichida moy sathi ko'rinadi
  {
    const sump = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.085, 0.36),
      new THREE.MeshBasicMaterial({ color: 0xd88a22, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }));
    sump.position.set(-2.63, 0.535, -0.05); sump.renderOrder = 5; sump.raycast = () => {};
    F.group.add(sump);
  }
  const common = [
    L(1, 'Moy poddoni (karter)', [-2.45, 0.5, -0.24], 'u_engine', "Dvigatel moyini saqlaydi; ishqalanish nuqtalaridan oqib tushgan moy shu yerga qaytadi."),
    L(2, "Moy qabul qilgich va moy nasosi", [-2.62, 0.55, 0.1], 'u_oilpump', "Qabul qilgich to'ri orqali moyni so'rib, ikki seksiyali nasos uni bosim bilan tizimga haydaydi: biri — moylashga, ikkinchisi — sovitishga."),
  ];
  const labels = {
    main: [...common,
      L(3, "To'liq oqimli moy filtri", [-2.55, 1.15, -0.56], 'u_ff', "Bosh magistralga boradigan butun moyni mexanik zarrachalardan tozalaydi."),
      L(4, 'Bosh moy magistrali', [-2.72, 0.93, 0.12], 'u_engine', "Silindrlar blokidagi kanal: tozalangan moyni barcha ishqalanish nuqtalariga taqsimlaydi."),
      L(5, "Tirsakli val o'zak va shatun podshipniklari", [-3.09, 0.76, 0.03], 'u_engine', "Vkladishlar orasiga bosim bilan kelgan moy moy pardasi hosil qilib, ishqalanishni kamaytiradi va podshipniklarni sovitadi."),
      L(6, 'Taqsimlash vali podshipniklari', [-2.72, 1.0, 0], 'u_engine', "Taqsimlash vali tayanch bo'yinlari magistraldan bosim bilan moylanadi."),
      L(7, 'Koromislo vtulkalari, shtanga va turtkichlar', [-2.85, 1.24, 0.3], 'u_engine', "Kallakdagi harakatlanuvchi detallarga moy boradi, so'ng shtangalar bo'ylab karterga oqib tushadi."),
      L(8, 'Ventilyator gidromuftasi', [-3.44, 1.46, 0.04], 'u_coupling', "Gidromuftaning ishchi suyuqligi — dvigatel moyi: muftaga moy berilganda ventilyator aylanadi."),
      L(9, 'Kompressor va YuBYoN podshipniklari', [-2.22, 1.5, -0.2], 'u_comp', "Yordamchi agregatlar podshipniklari ham bosh magistraldan moylanadi, moy karterga qaytadi."),
      L(10, "Moy datchiklari", [-2.62, 0.95, -0.45], 'u_oilsens', "Moy filtri korpusida: moy bosimi ko'rsatkichi datchigi, avariya bosimi signal datchigi va filtr ifloslanishi datchigi; karterda — moy harorati datchigi. Ko'rsatkichlar va signal lampalari haydovchi panelida (TO rasm 14.22)."),
      L(11, "Karter ventilyatsiyasi (sapun)", [-2.82, 0.78, -0.3], 'u_breather', "Karterga sizib o'tgan gazlarni sapun va shlang orqali chiqaradi: karterda bosim oshmaydi, moy salnik va zichlagichlardan siqilib chiqmaydi (TO 6.4.7)."),
    ],
    rad: [...common,
      L(3, 'Markazdan qochma moy filtri', [-3.1, 1.16, -0.47], 'u_cf', "Rotor moy bosimi ta'sirida tez aylanib, moydagi mayda zarrachalarni markazdan qochma kuch bilan devorlarga ajratadi."),
      L(4, 'Moy radiatori', [-3.6, 1.62, -0.6], 'u_oilrad', "Moyni havo oqimida sovitadi; sovuq havoda kran bilan o'chiriladi."),
      L(5, 'Moy issiqlik almashtirgichi', [-2.9, 0.56, -0.5], 'u_he', "Moy issiqligini sovitish suyuqligiga beradi va moy haroratini barqaror ushlaydi."),
    ],
  };
  return { ...F, labels };
}

/* ---------------- TA'MINLASH ---------------- */
const FUEL = C('#ffd24a'), FUEL_P = C('#ff9a2a'), FUEL_HP = C('#ff3d24'), FUEL_RET = C('#b9a05a');
export function buildFuelFlow(ud) {
  const F = makeFlow('fuelflow', ['feed', 'ret']);
  const P = ud.fuelPaths || { hp: [], drain: [], ret: [] };
  const FF = ud.fuelFeed || { kran: [-1.5, 0.96, -0.45], feed: [] };
  [-1, 1].forEach((s, i) => {
    F.seg('feed', [[-3.13, 1.55, 0.84 * s], [-3.1, 1.0, 0.8 * s], [-3.0, 0.9, 0.74 * s]].map(toPP), FUEL, FUEL);
    if (FF.feed[i]) F.seg('feed', FF.feed[i].map(toPP), FUEL, FUEL);
  });
  const kl = toPP(FF.kran);
  F.seg('feed', [[kl[0] - 0.02, kl[1] + 0.04, kl[2]], [kl[0] - 0.12, kl[1] + 0.2, -0.4], [-2.05, 0.95, -0.32]], FUEL, FUEL);
  F.seg('feed', [[-2.05, 0.95, -0.32], [-2.06, 0.78, -0.33], [-2.04, 0.95, -0.3], [-2.2, 0.95, -0.12]], FUEL, FUEL, 0.011);
  F.seg('feed', [[-2.2, 1.06, -0.12], [-2.15, 1.1, 0.15], [-2.12, 1.05, 0.32]], FUEL_P, FUEL_P);
  F.seg('feed', [[-2.12, 1.05, 0.32], [-2.12, 1.28, 0.32]], FUEL_P, FUEL_P, 0.011);
  F.seg('feed', [[-2.12, 1.28, 0.32], [-2.3, 1.38, 0.15], [-2.45, 1.37, 0.02]], FUEL_P, FUEL_P);
  F.seg('feed', [[-2.44, 1.37, 0], [-2.6, 1.37, 0], [-2.78, 1.37, 0]], FUEL_P, FUEL_HP, 0.015);
  for (const pts of P.hp) F.seg('feed', pts, FUEL_HP, FUEL_HP, 0.008);
  for (const j of ud.injectors || []) F.seg('feed', [j.top, j.tip], FUEL_HP, FUEL_HP, 0.008);
  for (const pts of P.drain) F.seg('ret', pts, FUEL_RET, FUEL_RET, 0.008);
  for (const pts of P.ret) F.seg('ret', pts, FUEL_RET, FUEL_RET, 0.011);
  F.seg('ret', [[-2.7, 1.37, 0], [-2.42, 1.4, 0]], FUEL_RET, FUEL_RET, 0.01);
  const hp0 = P.hp[3] || P.hp[0], j0 = (ud.injectors || [])[0];
  const mid = hp0 ? hp0[2] : [-2.6, 1.55, 0];
  const injPos = j0 ? j0.top.toArray() : [-2.6, 1.2, 0.35];
  const labels = {
    feed: [
      L(1, "Yoqilg'i baklari (2 × 150 l)", toPP([-3.13, 1.86, -0.84]), 'u_tank_l', "Yoqilg'i zaxirasini saqlaydi: dvigatel bo'limining chap va o'ng devorlarida ikkita zirhlangan bak."),
      L(2, "Yoqilg'i taqsimlash krani", [kl[0], kl[1] + 0.1, kl[2]], 'u_kran', "Yoqilg'i qaysi bakdan (yoki ikkalasidan) olinishini tanlaydi yoki yo'lni yopadi."),
      L(3, "Dag'al tozalash filtri", [-2.05, 0.66, -0.32], 'u_coarse', "Yoqilg'idan yirik zarrachalar va suvni ajratib oladi."),
      L(4, "Past bosimli nasos (PBYoN) va qo'l nasosi", [-2.2, 1.14, -0.12], 'u_prime', "PBYoN yoqilg'ini baklardan so'rib, filtrlar orqali YuBYoN ga past bosim bilan uzatadi; qo'l nasosi ishga tushirishdan oldin tizimni to'ldirib, havoni chiqaradi."),
      L(5, 'Mayin tozalash filtri', [-2.12, 1.34, 0.32], 'u_fine', "YuBYoN plunjer juftlari va forsunkalarni asrash uchun yoqilg'ini eng mayda zarrachalardan tozalaydi."),
      L(6, "Yuqori bosimli yoqilg'i nasosi (YuBYoN)", [-2.62, 1.5, 0], 'u_tnvd', "Yoqilg'ini silindrlarning ishlash tartibi bo'yicha, kerakli paytda va miqdorda, yuqori bosim bilan forsunkalarga haydaydi."),
      L(7, 'Yuqori bosimli quvurlar', mid, 'u_hp', "YuBYoN seksiyalaridan yuqori bosimli yoqilg'ini har bir forsunkaga olib boradi; barcha quvurlar bir xil uzunlikda."),
      L(8, 'Forsunkalar → silindr', injPos, null, "Yoqilg'ini siqilib qizigan havoga mayda zarrachalar holida purkaydi; u o'z-o'zidan alangalanadi."),
      L(9, "Purkashni ilgarilatish muftasi", [-2.84, 1.44, 0], 'u_advance', "YuBYoN yuritmasida: aylanishlar oshgan sari yuklar markazdan qochma kuch bilan tarqalib, kulachokli valni burab qo'yadi — yoqilg'i oldinroq purkaladi (TO 6.2.8)."),
      L(10, "Yoqilg'i uzatishni boshqarish yuritmasi", toPP([-1.95, 1.74, -0.3]), 'u_throttle', "Haydovchi yoqilg'i pedalini bosganda tortqilar pol ostidan dvigatel bo'limiga o'tib, YuBYoN rostlagichi richagini buradi — yoqilg'i berilishi va aylanishlar soni oshadi; yong'inga qarshi tizim ishga tushganda yuritma uziladi (TO 6.2.11)."),
      L(11, "Yoqilg'i o'lchagich datchiklari", toPP([-3.25, 1.84, -0.84]), 'u_fgauge', "Har bir bak tepasida: qalqovichli reostat datchik bakdagi yoqilg'i sathini paneldagi ko'rsatkichga uzatadi; ko'rsatkich qaysi bakni ko'rsatishi paneldagi almashtirgich bilan tanlanadi (TO 6.2.3, 14.4.2)."),
    ],
    ret: [
      L(1, 'Forsunkalar', injPos, null, "Igna va korpus orasidan sizib chiqqan ortiqcha yoqilg'ini drenajga chiqaradi."),
      L(2, 'Drenaj quvurlari', P.drain[0] ? P.drain[0][1] : [-2.8, 1.2, 0.35], null, "Har bir qator forsunkalaridan sizgan yoqilg'ini yig'adi."),
      L(3, 'YuBYoN', [-2.62, 1.5, 0], 'u_tnvd', "Nasosdan ortib qolgan yoqilg'ini qaytarish quvuriga chiqaradi."),
      L(4, 'Qaytarish quvuri', [-2.7, 1.72, 0.45], null, "Ortiqcha yoqilg'ini baklarga qaytaradi."),
      L(5, "Yoqilg'i baklari", toPP([-3.13, 1.86, 0.84]), 'u_tank_r', "Qaytgan yoqilg'ini qabul qiladi."),
    ],
  };
  return { ...F, labels };
}

/* ---------------- ISHGA TUSHIRISH (O'T OLDIRISH) ---------------- */
const AMP = C('#ffe14d'), AMP2 = C('#fff6b0'), CTRL = C('#9fd3ff'), GEN = C('#6dff8a');
// Bosqichlar (main.js): massa ulanadi → kalit START: akkumulyator starterni aylantiradi → dvigatel ishladi: tokni generator beradi.
// 'massa', 'starter' va 'gen' to'plamlari bosqichga qarab yoqiladi; 'cold' — sovuq havoda elektrofakel.
export function buildStartFlow() {
  const F = makeFlow('startflow', ['starter', 'cold', 'massa', 'gen']);
  const cable = START_CABLE;
  const [mx, my, mz] = MASSA_SW, fz = mz - 0.045;
  // massa: akkumulyator minusi → uzgich kontakti → korpus
  F.seg('massa', [[-1.72, 1.76, 0.98], [-1.64, 1.72, 0.95], [-1.54, 1.62, 0.89], [mx - 0.03, my + 0.02, fz - 0.012], [mx + 0.03, my + 0.02, fz - 0.012], [mx + 0.06, my - 0.03, fz], [mx + 0.06, my - 0.08, mz + 0.1], [mx + 0.05, my - 0.1, mz + 0.16]].map(toPP), AMP2, AMP, 0.011);
  for (const k of ['starter', 'cold']) F.seg(k, cable, AMP2, AMP, 0.016);
  F.seg('starter', [[-2.62, 0.72, 0.32], [-2.5, 0.62, 0.3], [-2.38, 0.6, 0.25]].map(([x, y, z]) => [x + V8_DX, y, z]), AMP, AMP, 0.012); // starter V8_DX ga surilgan
  // boshqaruv toki: kalitdan (asboblar panelidan) pol ostidan tortish relesiga
  const k0 = IGN_KEY;
  F.seg('starter', [[k0[0] - 0.02, k0[1], k0[2]], [2.9, 1.05, -0.05], [2.75, 0.8, 0.2], [2.4, 0.76, 0.45], [-0.9, 0.76, 0.5], [-1.6, 0.95, 0.55], [-2.2 + V8_DX, 1.04, 0.45], [-2.38 + V8_DX, 1.03, 0.34]].map(toPP), CTRL, CTRL, 0.008);
  // dvigatel ishlagach: generatordan akkumulyatorga (zaryadlash) va iste'molchilarga
  F.seg('gen', [[-3.36, 1.04, -0.32], [-3.3, 1.25, -0.25], [-3.05, 1.48, 0.0], [-2.7, 1.52, 0.35], toPP([-2.25, 1.8, 0.85]), toPP([-2.1, 1.76, 0.92])], GEN, GEN, 0.013);
  F.seg('cold', [cable[1], [-2.6, 1.45, 0.4], [-3.05, 1.45, 0.2], [-3.25, 1.43, 0.16]], AMP, AMP, 0.01);
  F.seg('cold', [[-3.05, 1.45, 0.2], [-3.2, 1.47, 0], [-3.25, 1.43, -0.16]], AMP, AMP, 0.01);
  F.seg('cold', [[-2.12, 1.28, 0.32], [-2.6, 1.55, 0.12], [-3.0, 1.52, 0.02], [-3.15, 1.47, 0]], FUEL, FUEL, 0.009);
  const BAT = "Ikkita 12ST-85R1 akkumulyator batareyasi (har biri 24 V, parallel ulangan; bort tarmog'iga himoya bloki BZA orqali — TO 14.1.1) faqat ishga tushirish paytida starterga katta tok beradi; dvigatel ishlagach generatordan zaryadlanadi.";
  const batL = (n) => ({ ...L(n, 'Akkumulyator batareyalari (24 V)', toPP([-1.86, 1.73, 0.98]), null, BAT), part: 'battery' });
  const labels = {
    starter: [
      L(1, "«MASSA» tugmasi va akkumulyatorlar uzgichi", toPP([MASSA_SW[0], MASSA_SW[1] + 0.12, MASSA_SW[2]]), 'u_massa', "Haydovchi «MASSA» tugmasini bosganda masofadan boshqariladigan uzgich akkumulyatorlar minusini korpusga ulaydi va mashina tarmog'iga tok beriladi. To'xtab turganda massa uziladi — akkumulyatorlar zaryadsizlanmaydi."),
      batL(2),
      L(3, "O't oldirish kaliti", toPP(IGN_KEY), 'u_ignkey', "I holatda asboblar va boshqaruv zanjirlari ulanadi; II (START) holatda tortish relesiga boshqaruv toki beriladi. Qo'yib yuborilsa, kalit o'zi I holatga qaytadi."),
      L(4, 'Kuch kabeli', [-2.27, 1.0, 0.66], 'u_cable', "Akkumulyatordan starterga bir necha yuz amperli ishga tushirish tokini o'tkazadi."),
      L(5, 'Starter tortish relesi', [-2.5 + V8_DX, 0.78, 0.33], 'u_starter', "Boshqaruv toki kelganda shesternyani maxovik gardishiga kiritadi va kuch kontaktlarini tutashtirib, starter elektrodvigateliga tok beradi."),
      L(6, 'Starter elektrodvigateli', [-2.68 + V8_DX, 0.5, 0.33], 'u_starter', "Ketma-ket qo'zg'atishli doimiy tok dvigateli: tirsakli valni dvigatel o't oladigan tezlikda aylantiradi."),
      L(7, 'Shesternya va maxovik tishli gardishi', [-2.33 + V8_DX, 0.52, 0.2], 'u_starter', "Shesternya gardishga ilashib tirsakli valni aylantiradi; dvigatel ishlagach erkin yurish muftasi starterni himoya qiladi va shesternya maxovikdan chiqadi."),
      L(8, 'Generator', [-3.48, 1.1, -0.32], 'u_gen', "Ikkita generator (chap va o'ng) dvigatel ishlagach tasma orqali aylanadi: barcha iste'molchilarni tok bilan ta'minlaydi va akkumulyatorlarni zaryadlaydi; har birining kuchlanishini o'z rele-regulyatori ushlab turadi (TO rasm 14.2)."),
    ],
    cold: [
      batL(1),
      L(2, "Elektromagnitli yoqilg'i klapani", [-3.15, 1.53, 0], 'u_efakel', "Elektrofakel yoqilganda ochilib, yoqilg'ini alangali shamlarga beradi."),
      L(3, 'Alangali shamlar (kiritish kollektorlarida)', [-3.25, 1.47, 0.18], 'u_efakel', "Qizdirish spirali yoqilg'ini bug'latib yoqadi; alanga kiritish kollektoridagi havoni qizdiradi va dizel sovuqda oson o't oladi."),
      L(4, "Mayin filtrdan yoqilg'i", [-2.6, 1.6, 0.12], null, "Elektrofakel uchun yoqilg'i dvigatelning yoqilg'i tizimidan, mayin filtrdan keyin olinadi."),
    ],
  };
  return { ...F, labels };
}
