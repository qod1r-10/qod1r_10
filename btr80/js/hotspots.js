// Tashqi (yaxlit) 3D model uchun detal nomlari: bosilgan nuqta (ichki koordinatalarda: x — old, y — yuqori, z — o'ng)
// qaysi sohaga tushsa, o'sha detal nomi ko'rsatiladi. Nomlar TO (6-nashr) rasm 3.1, 3.2, 3.4, 4.1, 4.2, 5.1, 5.10, 14.11 bo'yicha.
// Soha: [qism yoki '*', nom, xmin, xmax, ymin, ymax, zmin, zmax] — ro'yxatda birinchi mos kelgani olinadi.
export const HOTSPOTS = [
  // kuzatish lyuklari (old qiya list): oyna va zirhli qopqoq
  ['vision', "Komandirning kuzatish lyuki oynasi", 2.75, 3.4, 1.3, 1.8, 0.05, 0.9],
  ['vision', "Haydovchining kuzatish lyuki oynasi", 2.75, 3.4, 1.3, 1.8, -0.9, -0.05],
  ['*', "Komandirning kuzatish lyuki qopqog'i", 2.45, 3.1, 1.75, 2.3, 0.05, 0.9],
  ['*', "Haydovchining kuzatish lyuki qopqog'i", 2.45, 3.1, 1.75, 2.3, -0.9, -0.05],
  ['vision', "TKN-3MK pribori (komandir)", 1.95, 2.55, 1.85, 2.4, 0.2, 0.8],
  ['vision', "TNPO-115 kuzatish pribori", 1.3, 2.9, 1.4, 2.4, -1.2, 1.2],
  ['vision', "TNP-165A kuzatish pribori (desant)", -1.0, 1.3, 1.4, 2.4, -1.2, 1.2],
  // tom
  ['*', "Komandir lyukining qopqog'i", 1.85, 2.6, 1.85, 2.4, 0.15, 0.85],
  ['*', "Haydovchi lyukining qopqog'i", 1.85, 2.6, 1.85, 2.4, -0.85, -0.15],
  ['*', "Taqsimlash qutisiga kirish lyukining qopqog'i", -0.45, -0.05, 1.9, 2.2, -0.25, 0.15],
  ['hatch_roof', "Desant bo'limi yuqori lyukining qopqog'i", -1.1, -0.35, 1.9, 2.3, -0.9, 0.9],
  ['*', "Desant bo'limi yuqori lyukining qopqog'i", -1.05, -0.45, 1.95, 2.25, 0.3, 0.85],
  ['*', "Desant bo'limi yuqori lyukining qopqog'i", -1.05, -0.45, 1.95, 2.25, -0.85, -0.3],
  ['*', "FVU havo olish qalpog'i", -1.45, -1.05, 1.95, 2.3, -0.65, -0.25],
  // TO rasm 3.4, 17 — antenna kiritish uyasi: modelda alohida 'antenna' qismi (tomchisimon asos, gumbaz va kabel).
  // Rasm 3.4 dagi 19 (suzishda dvigatel havo olish qalpog'i) tashqi modelda yo'q — uning o'rnida antenna asosi turadi,
  // shuning uchun unga soha berilmagan (taxminiy nom qo'yilmaydi).
  ['antenna', "Antenna kiritish uyasi", -1.45, -1.0, 1.95, 2.3, 0.25, 0.95],
  ['*', "Antenna kiritish uyasi", -1.45, -1.0, 1.95, 2.3, 0.5, 0.95],
  ['*', "Havo kirish qopqoqlari (radiatorga)", -2.75, -1.45, 1.9, 2.25, -0.95, 0.95],
  ['*', "Havo chiqish qopqoqlari", -3.4, -2.75, 1.85, 2.25, -0.95, 0.95],
  // yonlar
  ['*', "Akkumulyator batareyalari nishasining qopqog'i", -2.75, -1.75, 1.2, 1.95, 0.95, 1.6],
  ['*', "FVU lyukining qopqog'i", -2.6, -1.6, 1.2, 1.95, -1.6, -0.95],
  ['*', "Yoqilg'i baki quyish bo'g'zining qopqog'i", -3.6, -2.9, 1.5, 2.2, 0.85, 1.6],
  ['*', "Yoqilg'i baki quyish bo'g'zining qopqog'i", -3.6, -2.9, 1.5, 2.2, -1.6, -0.85],
  ['side_doors', "Yon eshikning yuqori tavaqasi", -0.6, 0.6, 1.25, 2.0, -1.6, 1.6],
  ['side_doors', "Yon eshikning pastki tavaqasi (zinapoya)", -0.6, 0.6, 0.4, 1.25, -1.6, 1.6],
  ['*', "PK pulemyotidan o'q otish ambrazurasi", 0.95, 1.4, 1.35, 1.85, 0.95, 1.6],
  ['*', "PK pulemyotidan o'q otish ambrazurasi", 1.0, 1.45, 1.35, 1.85, -1.6, -0.95],
  ['*', "Avtomatdan o'q otish ambrazurasi", 1.8, 2.15, 1.3, 1.8, 0.95, 1.6],
  ['*', "Avtomatdan o'q otish ambrazurasi", 0.25, 0.7, 1.35, 1.85, -1.6, 1.6],
  ['*', "Avtomatdan o'q otish ambrazurasi", -0.35, 0.1, 1.45, 1.85, -1.6, 1.6],
  ['*', "Orqani ko'rish oynasi (zerkalo)", 2.85, 3.5, 1.4, 1.9, 1.1, 1.5],
  ['*', "Orqani ko'rish oynasi (zerkalo)", 2.85, 3.5, 1.4, 1.9, -1.5, -1.1],
  ['*', "So'ndirgich va uning himoya g'ilofi", -3.9, -1.3, 1.55, 2.25, 1.0, 1.6],
  ['*', "So'ndirgich va uning himoya g'ilofi", -3.9, -1.3, 1.55, 2.25, -1.6, -1.0],
  // old va orqa
  ['lights', "FG127 farasi (niqoblash qurilmasi SMU bilan)", 2.8, 3.6, 1.3, 1.75, 0.85, 1.25],
  ['lights', "FG127 farasi (niqoblash qurilmasi SMU bilan)", 2.8, 3.6, 1.3, 1.75, -1.25, -0.85],
  ['lights', "Oldingi fonar (gabarit va burilish ko'rsatkichi)", 2.8, 3.9, 1.0, 1.9, -1.3, 1.3],
  ['lights', "Orqa fonar (gabarit, tormoz signali, burilish ko'rsatkichi)", -4.0, -3.0, 1.0, 2.0, -1.4, 1.4],
  ['*', "Chig'ir trosi chiqadigan lyukning qopqog'i", 3.3, 3.95, 0.6, 1.2, -0.45, 0.45],
  // minora: TO rasm 4.1 (1 — yoritgich, 2 — pritsel kirish oynasining qopqog'i) va rasm 4.2 (44 — yoritgichni mahkamlash kronshteyni)
  ['sight', "Yoritgich", 1.1, 1.4, 2.36, 2.55, -0.15, 0.15],
  ['sight', "Yoritgichni mahkamlash kronshteyni", 1.1, 1.4, 2.2, 2.36, -0.15, 0.15],
  ['turret', "Pritsel kirish oynasining qopqog'i", 1.12, 1.32, 2.05, 2.3, -0.29, -0.19],
  ['turret', "Minora niqobi (KPVT va PKT o'rnatilgan)", 1.35, 1.9, 1.95, 2.6, -0.45, 0.45],
  ['turret', "Minora (BPU-1)", -1, 3, 0, 4, -2, 2],
];
// G'ildirak: o'qdan masofa bo'yicha (m)
export function wheelSub(r) {
  if (r > 0.43) return "KI-80 shinasi (o'q tekkanda ham ishlaydi)";
  if (r > 0.2) return "G'ildirak diski";
  return "G'ildirak gupchagi va shina krani";
}
