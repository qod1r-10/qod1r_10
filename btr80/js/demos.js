// "Qo'shimcha" bo'limi: dvigatelning mexanizmlari va tizimlarini alohida, ishlab turgan holda ko'rsatish.
// Har bir namoyishda faqat shu qismlar ko'rinadi, dvigatel uzluksiz ishlaydi, "Yoyilma" o'chiriladi.
//   show  — to'liq ko'rinadigan qismlar
//   xray  — yarim shaffof (ichidagi oqim yoki harakat ko'rinishi uchun)
//   faint — juda xira kontekst (dvigatel korpusi)
// labels: modeldagi detal (mesh) yoki bo'lak (unit) nomi va uning chegaraviy qutisidagi nisbiy nuqta (0…1) bo'yicha yorliq;
//         fn — bosilganda chiqadigan vazifasi.

export const STROKES = [
  ['Kiritish', "Porshen pastga yuradi, kiritish klapani ochiq: silindrga havo so'riladi."],
  ['Siqish', 'Ikkala klapan yopiq, porshen yuqoriga yuradi: havo siqilib, 500–700 °C gacha qiziydi.'],
  ["Ish yo'li", "Forsunka yonilg'i purkaydi, u qizigan havoda o'z-o'zidan alangalanadi; gazlar porshenni pastga itaradi."],
  ['Chiqarish', 'Chiqarish klapani ochiq, porshen yuqoriga yuradi: ishlatilgan gazlar silindrdan chiqariladi.'],
];

export const DEMOS = [
  {
    id: 'engine',
    from: 'engine',
    kind: 'Umumiy',
    name: 'Dvigatelning umumiy tuzilishi',
    show: ['engine', 'acc', 'starter'], xray: ['radiator', 'oil', 'fuel'], context: ['gearbox'], faint: [],
    view: [0.4, 0.9, 1],
    focus: [[-3.6, 0.75, -1.15], [-1.65, 2.0, 1.15]], // kamera dvigatel va uning ikki yonidagi tashqi so'ndirgichlarga qaratiladi
    desc: "KamAZ-7403 — 8 silindrli, V-simon, to'rt taktli, turbonaddivli dizel dvigatel. U ikki mexanizm (krivoship-shatun va gaz taqsimlash) va to'rt tizimdan (sovitish, moylash, ta'minlash, o't oldirish) iborat. Raqam, ro'yxat qatori yoki qismning o'zi bosilsa, uning nomi va vazifasi chiqadi.",
    list: [['Quvvat', '260 o.k. (2600 ayl/daq)'], ['Ish hajmi', '10,85 l'], ['Siqish darajasi', '16'], ['Ishlash tartibi', '1-5-4-2-6-3-7-8']],
    labels: [
      { n: 1, unit: 'u_engine', at: [0.5, 0.95, 0.5], text: 'Silindrlar bloki, kallaklar va karter', fn: "Dvigatelning asosiy korpusi: ichida krivoship-shatun va gaz taqsimlash mexanizmlari, sovitish suyuqligi g'iloflari va moy kanallari joylashgan." },
      { n: 2, unit: 'u_turbo', at: [0.5, 0.5, 0.5], text: 'Turbokompressorlar', fn: "Chiqindi gaz energiyasi bilan aylanib, silindrlarga havoni bosim bilan haydaydi — dvigatel quvvati oshadi." },
      { n: 3, unit: 'u_tnvd', at: [0.5, 1, 0.5], text: "Yuqori bosimli yoqilg'i nasosi (YuBYoN)", fn: "Silindr qatorlari orasida turadi; yoqilg'ini ishlash tartibi bo'yicha yuqori bosim bilan forsunkalarga haydaydi." },
      { n: 4, unit: 'u_gen', at: [0.5, 0.5, 0.5], text: 'Generator', fn: "Ikkita generator (chap va o'ng) dvigatel ishlagach tasma orqali aylanadi: barcha iste'molchilarni tok bilan ta'minlaydi va akkumulyatorlarni zaryadlaydi; har birining kuchlanishini o'z rele-regulyatori ushlab turadi (TO rasm 14.2)." },
      { n: 5, unit: 'u_comp', at: [0.5, 1, 0.5], text: 'Kompressor', fn: "Tormoz tizimi va shinalardagi bosimni boshqarish tizimi uchun havo siqadi; dvigateldan shesternya orqali aylanadi." },
      { n: 6, unit: 'u_pump', at: [0.5, 0.5, 0.5], text: 'Suyuqlik nasosi', fn: "Tirsakli valdan tasma orqali aylanib, suyuqlikni dvigatel g'iloflari va radiator orqali majburan aylantiradi." },
      { n: 7, unit: 'u_airf', at: [0.5, 0.8, 0.5], text: 'Havo filtri', fn: "Bo'limning o'ng tomonida, to'rtinchi g'ildirak nishasi ustida turadi (TO 6.3.1); dvigatelga kiradigan havoni ikki bosqichda changdan tozalaydi, ajratilgan chang ejektorlar orqali tashqariga chiqariladi." },
      { n: 8, unit: 'u_exhaust', at: [0.2, 0.5, 0.9], text: 'Chiqarish kollektorlari', fn: "Silindrlardan chiqqan gazlarni yig'ib, turbinalarga, so'ng so'ndirgichlarga olib boradi." },
      { n: 9, unit: 'u_muffler', at: [0.5, 0.7, 0.9], text: "So'ndirgichlar", fn: "Korpus tashqarisida, dvigatel bo'limining ikki yon tomonida, himoya g'iloflari ostida turadi; chiqindi gaz shovqinini pasaytiradi, chiqish uchidagi ejektor esa havo filtridan changni so'rib oladi." },
      { n: 10, unit: 'u_starter', at: [0.5, 0.5, 0.5], text: 'Starter', fn: "Ishga tushirishda akkumulyator tokidan aylanib, shesternyasi orqali maxovikni aylantiradi." },
    ],
    fig: 'engine',
  },
  {
    id: 'kshm',
    from: 'crank', // "Asosiy qismlar"dagi shu qismdan namoyishga o'tish tugmasi
    kind: 'Mexanizm',
    name: 'Krivoship-shatun mexanizmi',
    show: ['crank'], xray: [], faint: ['engine'],
    view: [0.55, 0.45, 1], // kamera yo'nalishi (ichki tizimda: x — old, y — yuqori, z — yon)
    desc: "Porshenning ilgarilama-qaytma harakatini tirsakli valning aylanma harakatiga aylantiradi. KamAZ-740 da 8 ta silindr ikki qatorda V-simon (90°) joylashgan, tirsakli valning har bir tirsagiga ikkita shatun ulangan.",
    live: 'strokes',
    list: [
      ['Harakatlanuvchi qismlar', "porshen, porshen halqalari, porshen barmog'i, shatun, ishqalanish podshipniklari (vkladishlar), tirsakli val, maxovik"],
      ['Harakatsiz qismlar', "silindrlar bloki, blok kallagi, gilzalar, karter"],
      ['Silindr diametri va porshen yo\'li', '120 × 120 mm'],
      ['Ishlash tartibi', '1-5-4-2-6-3-7-8'],
      ['Porshen halqalari', "2 ta kompression va 1 ta moy sidiruvchi (TO rasm 6.11)"],
    ],
    note: "Bitta ish sikli tirsakli valning ikki aylanishida (720°) bajariladi: har bir taktda porshen bir chetki nuqtadan (YuChN yoki PChN) ikkinchisiga yuradi. Yuqoridagi ko'rsatkich 1-silindrda hozir qaysi takt ketayotganini bildiradi.",
    // har bir yorliq boshqa silindrda: raqamlar bir joyga to'planmaydi
    labels: [
      { n: 1, mesh: 'piston_2', at: [0.5, 1, 0.5], text: 'Porshen', fn: "Yonish gazlari bosimini qabul qilib, uni porshen barmog'i va shatun orqali tirsakli valga uzatadi; kiritish, siqish va chiqarish taktlarida havo va gazlarni suradi." },
      { n: 2, mesh: 'pring_c1_5', at: [0.5, 0.5, 0.5], text: 'Yuqori kompression xalqa', fn: "Porshen bilan silindr devori orasini zichlaydi: siqilgan havo va gazlarning karterga o'tishiga yo'l qo'ymaydi, porshen issiqligini silindr devoriga uzatadi." },
      { n: 3, mesh: 'rod_6', at: [0.5, 0.5, 0.5], text: 'Shatun', fn: "Porshenni tirsakli val bo'yni bilan bog'laydi: porshenning ilgarilama-qaytma harakatini valning aylanma harakatiga aylantiradi." },
      { n: 4, mesh: 'crank', at: [0.25, 0.5, 0.5], text: 'Tirsakli val', fn: "Shatunlardan kelgan kuchlarni burovchi momentga aylantiradi va uni maxovik orqali transmissiyaga uzatadi; gaz taqsimlash mexanizmi va yordamchi agregatlarni aylantiradi." },
      { n: 5, mesh: 'crank', at: [1, 0.95, 0.5], text: 'Maxovikni tishli gardishi', fn: "Maxovik tirsakli valning bir tekis aylanishini ta'minlaydi va porshenlarni chetki nuqtalardan o'tkazadi; uning tishli gardishiga ishga tushirishda starter shesternyasi ilashadi." },
      { n: 'G', gas: 0, text: "Silindr ichidagi gaz: ko'k — havo, oq — siqilgan havo, sariq-qizil — yonish, kulrang — ishlatilgan gazlar", fn: "1-silindrdagi takt: kiritishda havo kiradi, siqishda u qiziydi, ish yo'lida purkalgan yoqilg'i yonadi, chiqarishda ishlatilgan gazlar chiqariladi." },
    ],
    fig: 'crank',
  },
  {
    id: 'gtm',
    from: 'valvetrain', // "Asosiy qismlar"dagi shu qismdan namoyishga o'tish tugmasi
    kind: 'Mexanizm',
    name: 'Gaz taqsimlash mexanizmi',
    show: ['valvetrain'], xray: ['crank'], faint: ['engine'],
    view: [0.3, 0.8, 1],
    desc: "Silindrlarga havo kiritish va ishlatilgan gazlarni chiqarish uchun klapanlarni o'z vaqtida ochib-yopadi. KamAZ-740 da klapanlar kallakda (yuqorida), taqsimlash vali esa blokda, silindr qatorlari orasida joylashgan.",
    live: 'valves',
    list: [
      ['Tuzilishi', "taqsimlash vali (mushtchalar bilan), turtqichlar, shtanga, koromislo (o'qi bilan), prujina, qulflar, klapanlar, yuritma shesternyasi"],
      ['Harakat yo\'li', "yuritma shesternyasi → taqsimlash vali mushtchasi → turtqich → shtanga → koromislo → klapan"],
      ['Klapanni yopadi', 'klapan prujinasi (mushtcha turtqichni surmay qo\'yganda)'],
      ['Tezliklar nisbati', 'taqsimlash vali tirsakli valdan 2 marta sekin aylanadi'],
      ['Klapan fazalari', "kiritish: YuChN dan 13° oldin ochilib, PChN dan 49° keyin yopiladi; chiqarish: PChN dan 66° oldin ochilib, YuChN dan 10° keyin yopiladi (TO rasm 6.13)"],
    ],
    note: "Tirsakli val ikki marta aylanganda har bir klapan bir marta ochiladi. Pastdagi ko'rsatkich 1-silindr klapanlarining holatini bildiradi.",
    labels: [
      { n: 1, mesh: 'crank', at: [0.25, 0.2, 0.5], text: 'Tirsakli val (harakat manbai)', fn: "Taqsimlash shesternyalari orqali taqsimlash valini o'zidan 2 marta sekin aylantiradi." },
      { n: 2, mesh: 'cam', at: [0.7, 0.5, 0.5], text: 'Taqsimlash vali mushtumchalari', fn: "Har bir mushtumcha o'z vaqtida turtgichni ko'tarib, tegishli klapanni ochadi; mushtumcha o'tib ketgach, klapanni prujina yopadi." },
      { n: 3, mesh: 'push_3', at: [0.5, 0.5, 0.5], text: 'Turtgich shtangasi', fn: "Turtgich harakatini kallakdagi koromisloga uzatadi." },
      { n: 4, mesh: 'valve_9', at: [0.5, 1, 0.5], text: 'Kiritish klapani', fn: "Kiritish taktida ochilib silindrga havo kiritadi, qolgan taktlarda prujina uni yopiq ushlaydi." },
      { n: 'G', gas: 0, text: "Silindr ichidagi gaz: klapan ochilganda havo kiradi yoki gaz chiqadi", fn: "Kiritish klapani ochiq — havo kiradi; chiqarish klapani ochiq — ishlatilgan gazlar chiqadi; ikkalasi yopiq — siqish va ish yo'li." },
    ],
    fig: 'valvetrain',
  },
  {
    id: 'cool',
    from: 'radiator', // "Asosiy qismlar"dagi shu qismdan namoyishga o'tish tugmasi
    kind: 'Tizim',
    name: 'Sovutish tizimi',
    show: [], xray: ['radiator'], context: ['engine'], faint: [],
    swatches: [['#ff3b1f', 'issiq'], ['#ffb02e', 'iliq'], ['#2f9bff', 'radiatorda sovigan']],
    view: [-0.25, 0.6, 1],
    desc: "Suyuqlik bilan sovitiladigan, majburiy aylanishli yopiq tizim. Nasos suyuqlikni dvigatel g'iloflari orqali haydaydi, suyuqlik qaysi doirada aylanishini esa termostat hal qiladi.",
    circuits: {
      small: {
        title: 'Kichik doira',
        when: "Dvigatel sovuq, suyuqlik 80 °C dan past. Termostat yopiq: suyuqlik radiatorga bormaydi, shuning uchun dvigatel tezroq qiziydi.",
        steps: ['Suyuqlik nasosi', "Silindrlar bloki g'ilofi", "Silindrlar kallagi g'ilofi", "Suv yig'uvchi quvurlar", 'Termostat (yopiq)', "Aylanib o'tish shlangi", 'yana suyuqlik nasosiga'],
      },
      large: {
        title: 'Katta doira',
        when: "Dvigatel qizigan: termostat 80 °C da ochila boshlaydi, 93 °C da to'liq ochiladi. Issiq suyuqlik radiatorda ventilyator haydagan havo bilan soviydi.",
        steps: ['Suyuqlik nasosi', "Silindrlar bloki g'ilofi", "Silindrlar kallagi g'ilofi", "Suv yig'uvchi quvurlar", 'Termostat (ochiq)', 'Yuqori shlang', 'Radiator: yuqori bakcha → o\'zak → pastki bakcha', 'Pastki shlang', 'yana suyuqlik nasosiga'],
      },
    },
    thermostat: true, // panelda harorat surgichi: termostat qaysi haroratda qanday ishlashini ko'rsatadi
    list: [
      ['Termostat', "80 °C da ochila boshlaydi, 93 °C da to'liq ochiladi"],
      ['Sovitish suyuqligi (TO 6.5)', "OJ-40 «Lena» (−40 °C gacha) yoki OJ-65 «Lena» (−60 °C gacha), butun yil davomida; zaxira — TOSOL-A 40M va TOSOL-A 65M"],
      ['Radiator', "trubka-lentali, olti qatorli, alyuminiy qotishmasidan; radiator, kengaytiruvchi bakcha va ventilyator kojuxi bilan alohida agregat bo'lib, korma qismida to'rtta rezina tayanchga o'rnatilgan"],
      ['Moy radiatorlari', "ikkita, qovurg'ali alyuminiy quvurdan, asosiy radiatorga mahkamlangan (TO rasm 6.42)"],
      ['Ventilyator yuritmasi', "gidromufta orqali; ulagichda ikki rejim: A — avtomatik (suyuqlik 86–90 °C ga yetganda moy berilib, ventilyator ulanadi) va P — doimiy ulangan (TO rasm 6.56–6.58)"],
    ],
    note: "Kengaytiruvchi bakcha suyuqlik qizib kengayganda ortiqchasini qabul qiladi va tizimni to'ldirib turadi. Ventilyator dvigateldan gidromufta orqali aylanadi. Oddiy suv qishda muzlab, blok va radiatorni yorib yuborishi, issiqda esa quyqa hosil qilishi mumkin, shuning uchun tosol yoki antifriz quyiladi.",
    fig: 'radiator',
  },
  {
    id: 'oil',
    from: 'oil',
    kind: 'Tizim',
    name: 'Moylash tizimi',
    show: ['oil'], xray: [], context: ['engine', 'acc', 'radiator', 'fuel'], faint: ['crank', 'valvetrain'],
    faintUnits: ['u_muffler'], // oldingi so'ndirgich dvigatel blokini to'smasin
    seeSubs: ['Moy poddoni (karter)'], // 1 — poddon yarim shaffof: ichidagi moy ko'rinadi
    view: [0.15, 0.55, -1],
    swatches: [['#e0782a', 'issiq moy'], ['#f7d66a', 'sovigan, tozalangan moy'], ['#9a5f2a', 'karterga qaytayotgan moy']],
    desc: "Ishqalanuvchi detallarga moy uzatib, ularning yeyilishini kamaytiradi, sovitadi va tozalaydi. KamAZ-7403 da moylash kombinatsiyalangan: asosiy podshipniklar bosim bilan, silindr devorlari va boshqa detallar sachratib moylanadi.",
    circuits: {
      main: {
        title: 'Bosim bilan moylash',
        when: "Moy nasosining moylash seksiyasi moyni poddondan so'rib, to'liq oqimli filtr orqali bosh moy magistraliga haydaydi. Magistraldan moy tirsakli val va taqsimlash vali podshipniklariga, koromislolarga, ventilyator gidromuftasiga, kompressor va YuBYoN podshipniklariga boradi, so'ng karterga oqib tushadi.",
        steps: ['Moy poddoni (karter)', 'Moy qabul qilgich va moy nasosi', "To'liq oqimli moy filtri", 'Bosh moy magistrali', "Tirsakli val o'zak va shatun podshipniklari", 'Taqsimlash vali podshipniklari', 'Koromislo vtulkalari, shtanga va turtkichlar', 'Ventilyator gidromuftasi', 'Kompressor va YuBYoN podshipniklari', 'moy karterga oqib tushadi'],
      },
      rad: {
        title: 'Sovitish va tozalash',
        when: "Nasosning radiator seksiyasi moyni markazdan qochma filtrga, moy radiatoriga va issiqlik almashtirgichga yuboradi, keyin moy karterga qaytadi. Kran yopilsa, moy radiatorga bormaydi.",
        steps: ['Moy poddoni (karter)', 'Moy qabul qilgich va moy nasosi', 'Markazdan qochma moy filtri', 'Moy radiatori', 'Moy issiqlik almashtirgichi', 'moy karterga qaytadi'],
      },
    },
    list: [
      ['Tizim sig\'imi', '28 l'],
      ['Moy bosimi', '4–4,5 kgk/sm² (2600 ayl/daq), salt ishlashda kamida 1 kgk/sm²'],
      ['Moy', 'M-10G₂K'],
    ],
    note: "Nazorat: moy bosimi va harorati haydovchi asboblar panelidagi ko'rsatkichlarda kuzatiladi; moy harorati 90 °C dan oshsa yoki bosim tushsa, ogohlantiruvchi chiroq yonadi.",
    fig: 'oil',
  },
  {
    id: 'fuel',
    from: 'fuel',
    kind: 'Tizim',
    name: "Ta'minlash tizimi",
    show: ['fuel'], xray: ['crank'], context: ['engine'], faint: [],
    view: [0.35, 0.7, 1],
    focus: [[-3.5, 0.6, -1.0], [-1.6, 2.0, 1.0]], // kamera dvigatel va ikki yon bakka qaratiladi (pedal tortqisi butun korpus bo'ylab kadrni kengaytirmasin)
    swatches: [['#ffd24a', 'past bosim'], ['#ff3d24', 'yuqori bosim'], ['#b9a05a', 'qaytayotgan yoqilg\'i']],
    live: 'strokes',
    desc: "Yoqilg'ini saqlaydi, tozalaydi va dvigatel silindrlariga ishlash tartibiga mos ravishda, o'z vaqtida, yuqori bosim bilan, aniq miqdorda purkab beradi. Yoqilg'i: dizel (yozgi L, qishki Z, arktik A).",
    circuits: {
      feed: {
        title: "Yoqilg'i yo'li",
        when: "Bakdagi yoqilg'i kran va dag'al filtr orqali past bosimli nasosga, u yerdan mayin filtr orqali YuBYoN ga keladi. YuBYoN uni yuqori bosim bilan quvurlar orqali forsunkalarga haydaydi, forsunka silindrga to'zitib purkaydi.",
        steps: ["Yoqilg'i baklari (2 × 150 l)", "Yoqilg'i taqsimlash krani", "Dag'al tozalash filtri", "Past bosimli nasos (PBYoN) va qo'l nasosi", 'Mayin tozalash filtri', "Yuqori bosimli yoqilg'i nasosi (YuBYoN)", 'Yuqori bosimli quvurlar', 'Forsunkalar → silindr'],
      },
      ret: {
        title: 'Ortiqcha yoqilg\'i qaytishi',
        when: "Forsunkalardan sizib chiqqan va YuBYoN dan ortib qolgan yoqilg'i drenaj quvurlari orqali yig'ilib, baklarga qaytariladi.",
        steps: ['Forsunkalar', 'Drenaj quvurlari', 'YuBYoN', 'Qaytarish quvuri', "Yoqilg'i baklari"],
      },
    },
    list: [
      ['Baklar sig\'imi', '300 l (2 × 150 l)'],
      ['YuBYoN', "plunjerli, 8 seksiyali; aylanishlar rostlagichi va ilgarilatish muftasi bilan"],
      ['YuBYoN modeli', "334: plunjer diametri 9 mm, bir siklda 96 mm³ yoqilg'i, kulachokli val 1300 ayl/daq (TO 6.2.6)"],
      ['Mayin filtr', "ikki seksiyali, tizimning eng baland nuqtasida; havo klapan-jikler orqali bakka chiqariladi (TO rasm 6.20, 6.21)"],
      ['Silindrlarga uzatish tartibi', '1-5-4-2-6-3-7-8'],
      ['Forsunka', "yopiq turdagi, ko'p teshikli, ignali"],
      ['Forsunka tavsifi', "model 271: 4 ta teshik (Ø 0,32 mm), igna 21,5 MPa (215 kgs/sm²) bosimda ko'tariladi; kallakka skoba bilan mahkamlangan (TO 6.2.9)"],
    ],
    note: "Silindrdagi sariq konus — forsunka purkayotgan yoqilg'i. U siqish taktining oxirida, siqilib qizigan havoga purkaladi.",
    fig: 'fuel',
  },
  {
    id: 'start',
    from: 'starter',
    kind: 'Tizim',
    name: "O't oldirish (ishga tushirish) tizimi",
    show: ['starter'], xray: ['battery', 'crank'], context: ['engine'], faint: [],
    xrayUnits: ['u_gen'], // 8 — generator (o't olgandan keyin tokni u beradi)
    view: [0.1, 0.5, 1],
    focus: [[-3.3, 0.75, -0.6], [-1.55, 1.95, 1.1]], // kamera dvigatel atrofiga qaratiladi (akkumulyator oldinda, kabel bo'ylab)
    swatches: [['#ffe14d', 'akkumulyator toki'], ['#9fd3ff', 'boshqaruv toki (kalitdan)'], ['#6dff8a', 'generator toki'], ['#ffd24a', 'yoqilg\'i']],
    live: 'strokes',
    desc: "KamAZ-7403 dizel dvigatelida uchqun (svecha) yo'q: siqish taktining oxirida havo 500–700 °C gacha qiziydi va forsunka purkagan yoqilg'i unda o'z-o'zidan alangalanadi. Dvigatelni o't oldirish uchun uni starter bilan aylantirish kerak; sovuq havoda elektrofakel havoni oldindan qizdiradi.",
    circuits: {
      starter: {
        title: 'Starter bilan ishga tushirish',
        when: "Avval «MASSA» tugmasi bosiladi, keyin kalit «START» holatiga buraladi. Akkumulyator faqat ishga tushirish paytida starterga tok beradi; dvigatel ishlagach tokni generator beradi va akkumulyatorni zaryadlaydi.",
        steps: ["«MASSA» tugmasi va akkumulyatorlar uzgichi", 'Akkumulyator batareyalari (24 V)', "O't oldirish kaliti", 'Kuch kabeli', 'Starter tortish relesi', 'Starter elektrodvigateli', 'Shesternya va maxovik tishli gardishi', 'Generator'],
        // bosqichlar avtomatik ketma-ket ko'rsatiladi (har biri bosilsa, o'sha bosqichda to'xtaydi)
        phases: [
          { title: "Dvigatel to'xtagan", text: "Massa uzilgan: akkumulyatorlar mashina tarmog'idan ajratilgan, zanjirlarda tok yo'q.", dur: 1.6 },
          { title: "«MASSA» tugmasi bosildi", text: "Akkumulyatorlar uzgichi minusni korpusga ulaydi — mashina tarmog'iga tok beriladi. Kalit I holatga buraladi: asboblar va boshqaruv zanjirlari tok oladi.", dur: 2.8 },
          { title: "Kalit «START» holatida", text: "Kalitdan tortish relesiga boshqaruv toki boradi. Rele shesternyani maxovik gardishiga kiritadi va starterni akkumulyatorga ulaydi: starter tirsakli valni aylantiradi, silindrlarda havo siqilib qiziydi, purkalgan yoqilg'i alangalanadi.", dur: 4.6 },
          { title: 'Dvigatel ishladi', text: "Kalit qo'yib yuboriladi va I holatga qaytadi: rele uziladi, shesternya maxovikdan chiqadi, starter to'xtaydi. Endi barcha iste'molchilarni generator ta'minlaydi va akkumulyatorni zaryadlaydi — akkumulyator tok bermaydi." },
        ],
      },
      cold: {
        title: 'Sovuq havoda: elektrofakel',
        when: "Sovuq havoda elektromagnitli klapan ochilib, alangali shamlarga yoqilg'i beriladi; shamlar uni yoqib, kiritish kollektoridagi havoni qizdiradi. Qizigan havo silindrda yaxshiroq alangalanadi.",
        steps: ['Akkumulyator batareyalari (24 V)', "Elektromagnitli yoqilg'i klapani", 'Alangali shamlar (kiritish kollektorlarida)', "Mayin filtrdan yoqilg'i"],
      },
    },
    note: "Yuqoridagi ko'rsatkichda 1-silindrdagi takt: «Ish yo'li» boshida silindr qizarib yonadi — bu siqilishdan o'z-o'zidan alangalanish.",
    fig: 'battery',
  },
];

