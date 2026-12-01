// BTR-80 qismlari: chap paneldagi menyu va 3D modeldagi obyektlar shu id'lar orqali bog'lanadi.

export const VEHICLE = {
  name: 'BTR-80',
  full: 'Zirhli transportyor BTR-80',
  desc: "Sakkiz g'ildirakli (8×8) suzuvchi zirhli transportyor. Motoatchilar bo'linmasini jang maydoniga olib borish, ularni o'q bilan qo'llab-quvvatlash va o'qotar quroldan himoya qilish uchun mo'ljallangan. 1984-yilda qurollanishga qabul qilingan.",
  specs: [
    ['Ekipaj', '3 + 7 desant'],
    ['Jangovar massa', '13,6 t'],
    ["O'lchamlari", '7,65 × 2,90 × 2,41 m'],
    ['Dvigatel', 'KamAZ-7403, 260 o.k.'],
    ['Eng katta tezlik', '80 km/soat, suvda 9'],
    ['Yurish zaxirasi', '600 km'],
    ["G'ildirak formulasi", '8×8'],
    ['Qurollanish', '14,5 mm KPVT, 7,62 mm PKT'],
  ],
};

export const CATEGORIES = [
  {
    id: 'korpus',
    name: 'Zirhli korpus',
    desc: "Payvandlangan po'lat zirh listlaridan yasalgan germetik korpus. Ichki qismi boshqaruv, jangovar, desant va dvigatel-transmissiya bo'limlariga bo'lingan.",
    parts: [
      { id: 'hull', name: 'Korpus', desc: "Qiya joylashtirilgan zirh listlari o'q va snaryad parchalariga chidamlilikni oshiradi. Korpus germetik bo'lgani uchun mashina suzib o'ta oladi. Ichkarida desant va jangovar bo'lim poli olinadigan listlardan iborat: ularning ostida ko'priklar reduktorlari, kardan vallari va boshqaruv tortqilari joylashgan.", specs: [['Material', "Zirhli po'lat"], ['Turi', 'Payvandlangan, germetik']] },
      { id: 'hatch_front', name: 'Haydovchi va komandir lyuklari', desc: "Boshqaruv bo'limi tomidagi ikki lyuk. Ekipaj mashinaga shu lyuklar orqali chiqadi va tushadi." },
      { id: 'hatch_roof', name: "Desant bo'limi lyuklari", desc: "Desant bo'limi tomidagi lyuklar. Desantchilar ular orqali chiqadi va yuqoriga qarab o't ochishi mumkin." },
      { id: 'side_doors', name: 'Yon eshiklar', desc: "Ikkinchi va uchinchi ko'priklar orasida, har ikki yonda joylashgan. Yuqori qismi yonga, pastki qismi pastga ochilib zinapoya bo'ladi. Desantchilar g'ildiraklar panasida chiqadi." },
      { id: 'vision', name: 'Kuzatish oynalari va priborlari', desc: "Haydovchi va komandir oldidagi o'q o'tmaydigan oynalar jangda zirhli qopqoqlar bilan yopiladi; har bir oynada elektr dvigatelli tozalagich bor, qishda oynalar elektr bilan isitiladi va havo bilan puflanadi (TO rasm 14.19, 21.1). Korpus yonlaridagi periskopik priborlar orqali atrof kuzatiladi." },
    ],
  },
  {
    id: 'qurol',
    name: 'Qurollanish',
    desc: "Bir kishilik konussimon minorada 14,5 mm KPVT va u bilan juftlashtirilgan 7,62 mm PKT pulemyotlari o'rnatilgan.",
    parts: [
      { id: 'turret', name: 'Minora', desc: "360° buriladigan konussimon minora. Ichida o'q otuvchining joyi, nishonga olish va burish mexanizmlari joylashgan.", specs: [['Burilish', '360°'], ["Ko'tarish burchagi", '−4° … +60°']] },
      { id: 'kpvt', name: '14,5 mm KPVT pulemyoti', desc: "Yirik kalibrli asosiy pulemyot. Yengil zirhlangan texnika, o'q otish nuqtalari va past uchayotgan havo nishonlariga qarshi qo'llaniladi.", specs: [['Kalibr', '14,5×114 mm'], ["O'q-dorilar", '500 ta']] },
      { id: 'pkt', name: '7,62 mm PKT pulemyoti', desc: "KPVT bilan juftlashtirilgan pulemyot. Tirik kuch va himoyalanmagan nishonlarni yo'q qilish uchun.", specs: [['Kalibr', '7,62×54 mm'], ["O'q-dorilar", '2000 ta']] },
      { id: 'sight', name: '1PZ-2 nishon qurilmasi', desc: "Periskopik optik nishon. Yer va havo nishonlariga o'q otishda pulemyotlarni nishonga olish uchun.", specs: [['Kattalashtirish', '1,2× va 4×']] },
      { id: 'smoke', name: '902V «Tucha» tutun granata otgichlari', desc: "Minoraning orqa qismidagi 6 ta otgich. Tutun pardasi hosil qilib, mashinani dushman kuzatuvidan yashiradi.", specs: [['Soni', '6 ta'], ['Kalibr', '81 mm']] },
    ],
  },
  {
    id: 'dvigatel',
    name: "Dvigatel-transmissiya bo'limi",
    desc: "Korpusning orqa qismida joylashgan. Dvigatel, uning tizimlari va kuchni g'ildiraklarga uzatuvchi agregatlardan iborat.",
    parts: [
      { id: 'engine', name: 'KamAZ-740 dvigateli', desc: "8 silindrli, V-simon, to'rt taktli, turbonaddivli, suyuqlik bilan sovutiladigan dizel dvigatel.", specs: [['Quvvat', '260 o.k.'], ['Silindrlar', '8 (V8)'], ['Ish hajmi', '10,85 l']] },
      { id: 'acc', name: 'Dvigatel yuritmalari va jihozlari', desc: "Tirsakli val shkivi tasmalar orqali suyuqlik nasosi, generator va rul gidrokuchaytirgichi nasosini aylantiradi. Kompressor tormoz tizimi va g'ildiraklarga havo siqadi (KamAZ-740 da shesternya orqali aylanadi), siqilgan havo o'ng bortdagi havo ballonida saqlanadi (TO 9.4). Havo bo'limning o'ng tomonidagi havo filtridan ikki turbokompressorga (maxovik tomonida, har bir qator ustida), ulardan kiritish kollektorlariga boradi. Chiqindi gaz kollektorlardan turbinalarga, so'ng egiluvchan metall yengli qabul quvurlari orqali korpus tashqarisidagi ikki so'ndirgichga o'tadi: ular dvigatel bo'limining ikki yon tomonida, yuqori qirra bo'ylab himoya g'iloflari ostida mahkamlangan (TO va IE rasm 7.44). So'ndirgich chiqishidagi ejektorlar havo filtridan changni so'rib, gaz bilan birga orqaga chiqaradi. Shu yerda moy quyish bo'g'zi, moy satxi ko'rsatkichi va ishga tushirishdan oldingi isitgich ham bor." },
      { id: 'crank', name: 'Krivoship-shatun mexanizmi', desc: "Porshenning ilgarilama-qaytma harakatini tirsakli valning aylanma harakatiga aylantiradi. Qo'zg'aluvchan qismlari: porshen, porshen halqalari va barmog'i, shatun, tirsakli val, maxovik. Qo'zg'almas qismlari: silindrlar bloki, karter, silindr kallagi.", specs: [['Silindrlar', '8, V-simon 90°'], ['Diametr × porshen yo\'li', '120 × 120 mm']] },
      { id: 'valvetrain', name: 'Gaz taqsimlash mexanizmi', desc: "Silindrlarga havo kiritish va ishlatilgan gazlarni chiqarish uchun klapanlarni o'z vaqtida ochib-yopadi. Taqsimlash vali harakatni tirsakli valdan oladi va undan 2 marta sekin aylanadi.", specs: [['Klapanlar', 'kirituvchi va chiqaruvchi, 16 ta'], ['Taqsimlash vali', 'tirsakli valdan 2 marta sekin']] },
      { id: 'radiator', name: 'Sovutish tizimi', desc: "Suyuqlik bilan sovitiladigan yopiq tizim. Suyuqlik nasosi sovitish suyuqligini dvigatel g'ilofi orqali haydaydi; termostat dvigatel qizigunga qadar uni kichik doirada aylantiradi, qizigach radiatorga (katta doiraga) yo'naltiradi. Radiator dvigatel old yuzasining yuqori qismi bilan orqa qiya list orasida tik o'rnatilgan, uning ostida tasma shkivlari qoladi. Radiator orqasidagi kojux ichida ventilyator bor: u tirsakli val shkividan alohida tasma bilan aylanadigan gidromufta va radiator markazidan o'tgan val orqali aylanadi, havoni tomdagi jalyuzlardan so'rib, radiator orqali o'tkazadi va korpus orqasidan chiqaradi. Korpusda ikkita termostat bor. Kengaytiruvchi bakcha o'ng tomonda, orqa list yonida; moy radiatori chap tomonda, dvigatel moyini sovitadi.", specs: [['Sovutish suyuqligi', '48 l antifriz'], ["Me'yoriy harorat", '85–95 °C'], ['Doiralar', 'kichik va katta']] },
      { id: 'oil', name: 'Moylash tizimi', desc: "Bosim ostida va sachratib moylanadigan kombinatsiyalangan tizim. Moy nasosi karterdan moyni olib, to'liq oqimli filtr orqali bosh moy magistraliga haydaydi; u yerdan moy tirsakli val va taqsimlash vali podshipniklariga, koromislo vtulkalariga boradi va karterga oqib tushadi. Nasosning radiator seksiyasi moyni markazdan qochma filtr, moy radiatori va issiqlik almashtirgich orqali sovitib, tozalab turadi.", specs: [['Tizim sig\'imi', '28 l'], ['Moy bosimi', '4–4,5 kgk/sm² (2600 ayl/daq)'], ['Salt ishlashda', 'kamida 1 kgk/sm²'], ['Moy', 'M-10G₂K']] },
      { id: 'ppo', name: "Avtomatik yong'inga qarshi tizim", desc: "Ikkita 2 litrli ballon «Xladon 114V2» (1–1,2 kg, siqilgan havo bilan 7,5–8,5 MPa) dvigatel bo'limi to'sig'ida, chap tomonda, jangovar bo'lim tarafidan qisqichlar bilan mahkamlangan. Dvigatel bo'limidagi to'rtta termodatchik harorat keskin oshganini sezsa, chap 4-g'ildirak nishasidagi rele qutisi ballon piropatronlarini portlatadi; aralashma quvurlar orqali to'rtta shtutser-purkagichga boradi, bir vaqtda yoqilg'i uzatish yuritmasi uziladi va havo kirish/chiqish qopqoqlari avtomatik yopiladi. Paneldagi 1 BALLON 2 tugmalari bilan tizimni haydovchi qo'lda ham ishga tushira oladi (TO 17.1, rasm 17.1–17.4)." },
      { id: 'gearbox', name: 'Ilashish muftasi va uzatmalar qutisi', desc: "Ikki diskli quruq ilashish muftasi va 5 pog'onali mexanik uzatmalar qutisi dvigatel bilan bir blokda o'rnatilgan. Barcha uzatmalarda shesternyalar doimiy ilashishda, 2–5-uzatmalarda sinxronizatorlar bor: ular uzatmalarni shovqinsiz ulaydi; yurgizish rejimida ulangan juftlik yorishadi. Quti orqada, dvigatelga mahkamlangan; haydovchi uni o'z o'rindig'i yonidagi dastak bilan boshqaradi: dastak harakati pol ostidagi tortqi orqali qutidagi ulash mexanizmiga uzatiladi.", specs: [['Uzatmalar', '5 old + 1 orqa'], ['Boshqarish', 'haydovchi dastagi va tortqi orqali'], ['Ilashish muftasi', '142 modeli: quruq, ikki diskli, periferik prujinali (24 ta), 785 N·m (TO 7.1)'], ['Ilashish yuritmasi', 'gidravlik: pedal yonidagi bosh silindr va ishchi silindr']] },
      { id: 'transfer', name: 'Taqsimlash qutisi', desc: "Burovchi momentni oldingi va orqa ko'priklar o'rtasida taqsimlaydi. Ikki diapazonli, differensialni blokirovka qilish mumkin. Suv-reaktiv harakatlantirgich uchun quvvat olish qurilmasi shu yerda. Ichida simmetrik bo'lmagan, blokirovka qilinadigan differensial (satellitlar bilan), 1- va 2-ko'priklarni ulash muftalari, suv-reaktiv harakatlantirgich va chig'irga quvvat olish shesternyalari bor; orqa uchida to'xtash tormozining barabani o'rnatilgan. Moy ikki seksiyali ichki nasos bilan aylantiriladi va ventilyatorli ikkita moy radiatorida sovitiladi (TO rasm 7.17, 7.18)." },
      { id: 'shafts', name: 'Kardan uzatmalari', desc: "Jami 19 ta val (TO 7.4): uzatmalar qutisidan taqsimlash qutisiga oraliq val, taqsimlash qutisidan to'rtta ko'prikka, ko'priklardan g'ildirak reduktorlariga, suv-reaktiv harakatlantirgichga va chig'irga. Uzun vallar tubga payvandlangan kronshteynlardagi uchta oraliq tayanchga o'rnatilgan (1- va 4-ko'priklar hamda suv-reaktiv harakatlantirgich valida). Sharnirlar igna podshipnikli krestovinali, vallar shlitsli — uzunligi o'zgara oladi." },
      { id: 'fuel', name: "Ta'minlash tizimi", desc: "Ikkita zirhlangan yonilg'i baki (har biri 150 l) mashina orqasida, dvigatel bo'limining chap va o'ng devorlariga mahkamlangan. Baklardan quvurlar pol ostidan bo'lim old devori yonidagi baklarni ulash kraniga keladi (undan isitgich bachogiga ham quvur bor). Kran orqali yonilg'i dag'al tozalash filtriga, qo'l nasosi va mayin tozalash filtridan o'tib, silindr qatorlari orasidagi yuqori bosimli yonilg'i nasosiga (YuBYoN) boradi; u yonilg'ini forsunkalar orqali silindrlarga purkaydi.", specs: [['Umumiy hajm', '≈300 l'], ['Tozalash', "dag'al va mayin filtr"], ['Purkash', 'YuBYoN va forsunkalar']] },
    ],
  },
  {
    id: 'yurish',
    name: 'Yurish qismi',
    desc: "8×8 g'ildirak formulasi. Bitta yoki ikkita g'ildirak ishdan chiqsa ham mashina harakatni davom ettira oladi.",
    parts: [
      { id: 'wheels', name: "G'ildiraklar (8 ta)", desc: "O'q tekkanda ham ishlay oladigan KI-80 shinalari. Markazlashtirilgan shina bosimini boshqarish tizimi bosimni yurish paytida o'zgartirish imkonini beradi.", specs: [["Shina o'lchami", '13.00-18'], ['Boshqariladigan', "1- va 2-ko'prik"]] },
      { id: 'axles', name: "Ko'priklar (4 ta)", desc: "Har bir ko'prikda spiral tishli konussimon bosh uzatma (yetaklovchi shesternya va yetaklanuvchi tishli g'ildirak) hamda kulachokli, ikki qatorli, ishqalanishi oshirilgan differensial bor (TO rasm 7.30, 7.31). Differensial burilishda chap va o'ng g'ildiraklarning har xil tezlikda aylanishiga imkon beradi, bir g'ildirak sirpanganda esa momentning ko'p qismini ikkinchisiga beradi — o'tag'onlik oshadi. Ko'prik karteri korpusga kronshteynlar va rezina yostiqlar bilan mahkamlangan; moment g'ildiraklarga uzun va qisqa yarim o'qlar va g'ildirak reduktorlari orqali beriladi." },
      { id: 'suspension', name: 'Osma', desc: "Har bir g'ildirak mustaqil osilgan: yuqori va pastki ko'ndalang richaglar, elastik element — korpus ichidagi bo'ylama torsion val, tebranishlarni so'ndiruvchi gidravlik teleskopik amortizator va rezina siqilish buferi. Richaglar g'ildirak nishasi ichida joylashgan, korpus tubidan pastga chiqmaydi. Osma notekis yo'lda dinamik yuklamalarni qabul qilib, korpus tebranishlarini so'ndiradi.", specs: [['Turi', "mustaqil, richag-torsionli"], ['Elastik element', 'torsion val'], ["So'ndiruvchi", 'gidravlik amortizator']] },
      { id: 'brakes', name: 'Tormoz mexanizmlari', desc: "Sakkizala g'ildirakda barabanli tormoz mexanizmi: g'ildirak bilan aylanadigan tormoz barabani, ichida ikkita kolodka va ularni suruvchi g'ildirak tormoz silindri. Ishchi tormoz tizimining yuritmasi pnevmogidravlik: pedal bosilganda siqilgan havo gidravlik suyuqlikni silindrlarga haydaydi. Tormoz kuchi g'ildirak bilan yo'l orasida hosil bo'ladi. Gidravlik yuritma ikki konturli: ikkita bosh silindr pnevmokuchaytirgichlar bilan, ular orasida bosimni tenglashtirgich va bir kontur ishdan chiqqanini bildiruvchi signalizator bor (TO rasm 12.1–12.6). To'xtash tormozi mexanik, dastak va tortqilar orqali taqsimlash qutisi vallaridagi ikkita barabanni tormozlaydi (rasm 12.7, 12.8). Qiyalikda (30° gacha) orqaga ketishning oldini oluvchi xrapovikli qurilma ham bor (rasm 12.9).", specs: [['Mexanizm', 'barabanli, kolodkali'], ['Yuritma', 'pnevmogidravlik'], ['Soni', "8 ta (har g'ildirakda)"]] },
      { id: 'halfshafts', name: "Yarim o'qlar va sharnirlar", desc: "Ko'prikdagi differensialdan g'ildirak reduktoriga burovchi momentni uzatadi. Osma ishlaganda va old g'ildiraklar burilganda ham uzluksiz aylanishi uchun ikki uchida sharnirlar bor; ular rezina chexol bilan himoyalangan." },
    ],
  },
  {
    id: 'suzish',
    name: "Suzish uskunalari va chig'ir",
    desc: "BTR-80 suv to'siqlarini oldindan tayyorgarliksiz suzib o'ta oladi.",
    parts: [
      { id: 'waterjet', name: "Suv-reaktiv harakatlantirgich (vodomyot)", desc: "Korpus orqasida, 4-ko'prik reduktori ortida joylashgan; uni taqsimlash qutisidan pol ostidan o'tgan kardan val aylantiradi. Suv korpus tubidagi panjarali teshikdan so'riladi, kardan val orqali aylanadigan eksial parrak uni tezlatadi, to'g'rilovchi kurakchalar oqimni tekislaydi va u orqadagi soplodan otilib chiqadi. Ikki suv ruli oqimni og'dirib mashinani suvda buradi (rul chambaragi bilan birga ishlaydi). Quruqlikda chiqish teshigi orqa qiya listdagi zirhli qopqoq bilan yopiladi. Korpusga kirgan suvni dvigatel bo'limi tubidagi elektr nasos bort orqali chiqarib tashlaydi. Rullar ikki yonida orqaga yurish zaslonkalari bor: ular yopilganda oqim oldinga buriladi va mashina suvda orqaga yuradi (TO rasm 10.7). Suv chiqarish tizimi: vodomyot ishlaganda u korpusdagi suvni ikkita klapan orqali so'rib oladi — jangovar bo'limdagi old klapan (suv nov va quvur orqali dvigatel bo'limini chetlab keladi) va vodomyot oldidagi orqa klapan; klapanlar haydovchi yonidagi gidrotaqsimlagich bilan ochiladi, teskari klapanlar suvning qaytib kirishiga yo'l qo'ymaydi. Vodomyot ishlamaganda dvigatel bo'limi tubidagi chap tomonda turgan elektr nasos suvni chiqaradi; quruqlikda suv komandir o'rindig'i oldidagi to'kish klapani orqali to'kiladi (TO rasm 19.1–19.6).", specs: [['Suvdagi tezlik', '9–10 km/soat']] },
      { id: 'winch', name: "Chig'ir", desc: "Korpusning burun qismida o'rnatilgan. Mashinaning o'zini botqoq, qor yoki tik qirg'oqdan tortib chiqarish va boshqa texnikani tortish uchun ishlatiladi. Taqsimlash qutisidan kardan vallar orqali chervyakli reduktor bilan harakatga keltiriladi. Tros barabanga o'ralgan, roliklarli yo'naltirgich orqali korpusning old pastki listidan tashqariga chiqadi. Yuritma: taqsimlash qutisidan ikki qatorli rolikli zanjir (qadami 15,875 mm), oraliq va old kardan vallar; vallar orasidagi saqlovchi barmoq trosdagi kuch ruxsat etilgandan oshsa qirqiladi va chig'irni o'ta yuklanishdan saqlaydi. Baraban reduktor vali bilan kulachokli mufta orqali ulanadi; ajratilganda tormoz kolodkasi barabanni ushlab, tros halqa hosil qilishiga yo'l qo'ymaydi. ZIP dagi blok chig'ir tortish kuchini ikki barobar oshiradi (TO rasm 20.1–20.4)." },
      { id: 'trimvane', name: "To'lqin qaytargich shit", desc: "Suvga kirishdan oldin oldinga ochiladi va to'lqin korpusning old qismini bosib ketishiga yo'l qo'ymaydi. Haydovchi o'rnidan gidravlik yuritma bilan boshqariladi: gidrotaqsimlash apparati, ikkita gidrosilindr va gidroqulf; harakat sektorli reduktorlar orqali shitning ikki yetaklovchi richagiga beriladi (TO rasm 13.5, 13.6)." },
    ],
  },
  {
    id: 'boshqaruv',
    name: "Boshqaruv bo'limi",
    desc: "Korpusning old qismida ekipaj ish o'rinlari joylashgan.",
    parts: [
      { id: 'driver', name: "Haydovchi o'rni", desc: "Chap tomonda. Gidrokuchaytirgichli rul, pedallar, nazorat-o'lchov asboblari va shina bosimini boshqarish pulti shu yerda. O'ng qo'l ostida dastaklar: uzatmalar qutisi, taqsimlash qutisi (pastki uzatma va 1–2 ko'priklarni ulash), suv-reaktiv harakatlantirgich va chig'ir yuritmalari, to'xtash tormozi. Haydovchi va komandir o'rtasida boshqaruv bo'limi isitgichi turadi." },
      { id: 'commander', name: "Komandir o'rni", desc: "O'ng old tomonda. Komandir tomdagi TKN-3 kuzatish pribori (kunduzgi va tungi) orqali atrofni kuzatadi; tunda u infraqizil yoritgich bilan ishlaydi. Old tomonda zirhli qopqoqli oyna va periskoplar bor. Komandir radiostansiya orqali tashqi aloqani, R-174 qurilmasi orqali ekipaj ichki aloqasini boshqaradi.", specs: [['Kuzatish pribori', 'TKN-3 (kunduzgi/tungi)'], ['Ichki aloqa', 'R-174']] },
      { id: 'steering', name: 'Rul boshqarmasi', desc: "Rul chambaragidan aylanish rul ustuni orqali rul mexanizmiga beriladi. Rul mexanizmi soshkani tebratadi; soshka bo'ylama tortqi orqali 1-ko'prikning burilish richagini, oraliq tortqi orqali 2-ko'prikni buradi. Har ko'prikdagi ko'ndalang tortqi chap va o'ng g'ildiraklarni birga buradi. Gidrokuchaytirgich (nasos va kuchaytirgich silindri) rulni burishni yengillashtiradi. Faqat oldingi ikki ko'prik g'ildiraklari buriladi.", specs: [['Boshqariladigan', "1- va 2-ko'prik"], ['Kuchaytirgich', 'gidravlik'], ['Tarkibi', 'rul mexanizmi va rul yuritmasi']] },
      { id: 'gunner', name: "O'q otuvchi o'rni", desc: "Minora ostidagi osma o'rindiq. O'q otuvchi minora bilan birga buriladi." },
    ],
  },
  {
    id: 'desant',
    name: "Desant bo'limi",
    desc: "Korpusning o'rta qismida 7 nafar desantchi joylashadi.",
    parts: [
      { id: 'troop_seats', name: "Desantchilar o'rindiqlari", desc: "Korpus o'rtasida orqama-orqa joylashgan ikki skameyka: metall quvur ramka, charm qoplamali o'rindiq va suyanchiqlar. Skameyka pol listlari o'rtasidagi tunnel (qopqoq) ustiga o'rnatilgan: uning ostida taqsimlash qutisi va kardan vali turadi (TO va IE, 2.6-band). Desantchilar yon devorlarga, ya'ni ambrazuralar tomonga qarab o'tiradi va ulardan o't ochadi." },
      { id: 'stowage', name: "O'q-dorilar va jihozlar joylanishi", desc: "Patron qutilari desant o'rindig'i ostida, pol listlarida; ichimlik suvi kanistrlari g'ildirak arkalari ustida. O'ng bortda aptechka, jangovar bo'lim polida ZIP (ehtiyot qismlar, asbob-uskunalar) qutisi. Shaxsiy qurol ukladkasi (TO rasm 4.28, 4.29): 1-g'ildiraklar nishasi ustida har bir bortda ikkitadan avtomat (biri qiya klipslarda, biri tik xomutda), o'ng 2-g'ildirak nishasi ustida AKM va AKS-74, 3-g'ildirak nishasi ustida РПГ-7 granatomyoti va vystrel sumkalari." },
      { id: 'fire', name: "O't o'chirgichlar", desc: "Ikkita OU-2 qo'l o't o'chirgichi (2 litrli ballonda 1,3–1,4 kg suyuq karbonat angidrid): biri chap 3-g'ildirak nishasida, ikkinchisi dvigatel bo'limi to'sig'ida o'ng tomonda mahkamlangan (TO 17.2, rasm 17.1, 17.5). Dvigatel bo'limi uchun esa ballonli avtomatik yong'inga qarshi tizim o'rnatilgan." },
      { id: 'firing_ports', name: "Ambrazuralar (o'q otish teshiklari)", desc: "Korpus yonlaridagi teshiklar: o'ng bortda 4 ta (eshikda, eshik oldida, PK pulemyoti uchun va oldinda komandir o'rni yonida), chap bortda 3 ta (eshikda, eshik oldida va PK pulemyoti uchun) — chap bortning old qismida haydovchi o'tiradi (TO va IE rasm 4.1, 4.2, 5.31). Har birida zirhli gardish ichida sharsimon tayanch bor (rasm 5.32–5.34): avtomat yoki pulemyot stvoli shu sharga kiritiladi, shunda qurolni har tomonga burib, mashina ichidan turib o't ochish mumkin. Ishlatilmaganda qopqoq bilan yopiladi." },
    ],
  },
  {
    id: 'elektr',
    name: 'Elektr jihozlari va aloqa',
    desc: "Elektr ta'minoti, yoritish, aloqa hamda ommaviy qirg'in qurolidan himoya tizimlari.",
    parts: [
      { id: 'radio', name: 'R-163-50U radiostansiyasi', desc: "UQT diapazonidagi radiostansiya (30–79,975 MGs, quvvati kamida 25 Vt, oldindan tayyorlangan 10 chastota) bo'linma va yuqori komandir bilan aloqani ta'minlaydi; qo'shimcha R-163-UP radioqabulqilgichi bilan ishlaydi, ikkalasi ham R-173-14 antenna moslash bloki orqali bitta antennaga ulanadi. Korpuslari amortizatsion ramalarga o'rnatilgan. Ekipaj ichki aloqasi R-174 qurilmasi (BV34, BV35, BV37 bloklari va MT2 garnituralari) orqali (TO rasm 15.1, 15.2)." },
      { id: 'antenna', name: 'Antenna', desc: "Radiostansiyaning egiluvchan tayoqcha antennasi korpus tomida o'rnatilgan." },
      { id: 'lights', name: 'Faralar va yoritish', desc: "Ikkita FG127 farasi niqoblash qurilmasi (SMU) bilan: tirqishli disk, soyabon va pastki qopqoq — to'liq, qisman va niqoblanmagan rejimlar; qo'shimcha qidiruv farasi FG16K, ikki rangli shishali oldingi va orqa fonarlar (burilish, gabarit, tormoz signali) hamda tunda harakatlanish uchun infraqizil yoritgichlar (TO 14.2.2, rasm 14.11–14.17)." },
      { id: 'battery', name: 'Akkumulyator batareyalari', desc: "Dvigatelni ishga tushirish va generator ishlamaganda iste'molchilarni elektr bilan ta'minlash uchun. Ikkita batareya orqa g'ildirak ustida, o'ng bortdagi nishada turadi; nishaning tashqi qopqog'i korpusning o'ng tomonida. Ular mashina tarmog'iga akkumulyatorlar uzgichi (massa) orqali ulanadi: haydovchi «MASSA» tugmasini bosganda uzgich batareyalar minusini korpusga ulaydi. Dvigatel ishlagach batareyalar generatordan zaryadlanadi.", specs: [['Kuchlanish', '24 V']] },
      { id: 'starter', name: "O't oldirish (ishga tushirish) tizimi", desc: "Avval «MASSA» tugmasi bilan akkumulyatorlar ulanadi, so'ng o't oldirish kaliti «START» holatiga buraladi. Elektr starter akkumulyatordan tok olib, shesternyasi orqali maxovik tishli gardishini aylantiradi va dvigatelni o't oldiradi. Dvigatel ishlagach starter ajraladi, tokni generator beradi. Sovuq havoda kiritish kollektorlaridagi alangali shamlar (elektrofakel) havoni qizdiradi. Dizelda uchqun yo'q: forsunka purkagan yoqilg'i siqilib qizigan havoda o'z-o'zidan alangalanadi.", specs: [['Kuchlanish', '24 V'], ['Elektrofakel', '2 ta alangali sham']] },
      { id: 'fvu', name: 'Filtr-ventilyatsiya qurilmasi', desc: "Ekipaj va desantni ommaviy qirg'in qurolidan himoya qiladi: havoni tozalaydi va ichkarida ortiqcha bosim hosil qiladi. Dvigatel bo'limining old-chap burchagida, to'siq ortida joylashgan (TO rasm 1.6); uning klapan qutisi dastagi va zaglushkalari to'siqda, desant bo'limi tomonida (rasm 1.5). Tashqi havo tomdagi qalpoq orqali nagnetatel-separatorga keladi va changdan tozalanadi. Ventilyatsiya rejimida havo filtr-yutgichni (FPT) chetlab, filtr-ventilyatsiya rejimida esa FPT orqali gofrlangan quvur bo'ylab ichkariga haydaladi. FPT ni almashtirish uchun chap bortda lyuk bor (rasm 3.1, 14). Ortiqcha bosim nazorat priborida shaffof trubkadagi sharcha 30–35 mm suv ustuni bosimida suzib turadi; nagnetatel paneldagi NAGNETATEL tugmasi bilan yoqiladi (TO rasm 16.1–16.3)." },
    ],
  },
];

// Kafedra ma'ruzalaridan olingan rasmlar: [fayl, sarlavha, belgilar, manba]
const M31 = "Ma'ruza: «Dvigatellarning umumiy tuzilishi va ishlashi»";
const M41 = "Ma'ruza: «Sovitish tizimining umumiy tuzilishi va ishlashi»";
const M61 = "Ma'ruza: «Ta'minlash tizimining umumiy tuzilishi va ishlashi»";
const M71 = "Ma'ruza: «Elektr energiyasining manbalari va iste'molchilari»";
const M82 = "Ma'ruza: «Transmissiyaning vazifasi va umumiy tuzilishi»";
const M51 = "Ma'ruza: «Moylash tizimining umumiy tuzilishi va ishlashi»";
export const FIGS = {
  _vehicle: [
    ['btr80_umumiy.jpg', "BTR-80 zirhli transportyorining umumiy ko'rinishi", '', "Ma'ruza: «Jangovar mashinalar va avtomobillarning umumiy tuzilishi»"],
  ],
  _flow: [['transmissiya_btr80.jpg', 'BTR-80 zirhli mashina transmissiyasi sxemasi', "1-chig'ir reduktori; 2-chig'ir yuritmasining old kardan vali; 3-g'ildirak reduktori yuritmasining kardan vali; 4-g'ildirak reduktori; 5-chig'ir yuritmasining orqa kardan vali; 6-uchinchi ko'prik yuritmasi kardan vali; 7-oraliq kardan vali; 8-suv-reaktiv harakatlantirgich yuritmasining old kardan vali; 9-oraliq tayanch; 10-uzatmalar qutisi; 11-suv-reaktiv harakatlantirgich yuritmasining orqa kardan vali; 12-ilashish muftasi; 13-suv-reaktiv harakatlantirgich reduktori; 14-parrak (ish g'ildiragi) vali; 15-dvigatel; 16-parrak (ish g'ildiragi); 17-to'rtinchi ko'prik; 18-to'rtinchi ko'prik yuritmasining orqa kardan vali; 19-oraliq tayanch; 20-uchinchi ko'prik; 21-to'rtinchi ko'prik yuritmasining old kardan vali; 22-taqsimlash qutisi; 23-ikkinchi ko'prik yuritmasining kardan vali; 24-ikkinchi ko'prik; 25-birinchi ko'prik yuritmasining orqa kardan vali; 26-oraliq tayanch; 27-birinchi ko'prik yuritmasining old kardan vali; 28-birinchi ko'prik.", 'Tarqatma material, transmissiya']],
  engine: [['btr80_dvigatel_joyi.jpg', "BTR-80 da dvigatelning joylashuvi", "Dvigatel yonilg'i yonishidan hosil bo'lgan issiqlik energiyasini mexanik ishga aylantiradi. Korpusning orqa qismida bo'ylama joylashgan, maxovigi oldinga qaragan.", "Internetdagi ochiq manbalardan"]],
  crank: [
    ['kshm.jpg', 'Krivoship-shatunli mexanizm sxemasi', "1-silindr; 2-maxovik; 3-shatun podshipnigi; 4-tirsakli val; 5-tirsak (krivoship); 6-o'zak podshipnik; 7-shatun.", M31],
    ['tirsakli_val.jpg', 'Tirsakli val va maxovik', "1-shatun bo'yinchasi; 2-tirsak (krivoship); 3-o'zak bo'yinchasi; 4-maxovik.", M31],
  ],
  valvetrain: [['gtm.jpg', 'KSHM va klapanlari yuqorida joylashgan GTM sxemasi', "1-taqsimlash vali shesternyasi; 2-taqsimlash vali; 3-turtkich; 4-shtanga; 5-rostlovchi vint; 6-koromislo; 7-koromislo o'qi; 8-prujina; 9-klapan; 10-yo'naltiruvchi vtulka; 11-porshen; 12-shatun; 13-maxovik; 14-tirsakli val; 15-tirsakli valdan taqsimlash valiga harakat uzatuvchi shesternyalar.", M31]],
  radiator: [['sovutish_btr80.jpg', 'BTR-80 jangovar mashinasining sovitish tizimi sxemasi', "1-ventilyator kojuxi; 2-kojux qamragichi; 3-radiatorning quyish bo'g'izi; 4-kengaytiruvchi bakchaning quyish bo'g'izi; 5-kengaytiruvchi bakcha; 6-gidromufta; 7-gidromuftaning yetaklanuvchi vali; 8-radiatorga suv uzatuvchi shlang; 9-ventilyator yuritmasining muftasi; 10-moy radiatori; 11-radiator; 12-ventilyator kojuxi yo'naltirgichi; 13-radiatorni mahkamlash xomuti; 14-ventilyator; 15 va 16-ventilyator va radiatorning tayanchlari; 17-radiatordan suv uzatuvchi shlang; 18-kengaytiruvchi bakchani mahkamlash xomuti; 19-to'kish kranini boshqarish tortqisi; 20-gidromuftani qo'shish dastagi; 21-suyuqlikni suv nasosiga uzatuvchi patrubok; 22-suv issiqlik almashtirgichi; 23-issiqlik almashtirgichga uzatuvchi patrubok; 24-to'kish shlangi; 25-issiqlik almashtirgichdan uzatuvchi patrubok; 26-moy issiqlik almashtirgichi; 27-yuqori chap moy radiatoriga uzatuvchi shlang.", M41]],
  fuel: [['taminlash_sxema.jpg', "KamAZ-7403 dvigateli ta'minlash tizimi sxemasi", "1, 17, 29, 30, 33 — past bosimli yoqilg'i quvurlari; 3, 8 — qizdirgich quvurlari; 5 — qizdirgich nasosi; 6 — mayin tozalash filtri quvuri; 7 — qizdirgich qozoni; 9 — mayin tozalash filtri; 10 — YuBYoN quvuri; 11, 22, 24–26 — yoqilg'i to'kish quvurlari; 12 — elektromagnitli klapan; 13 — YuBYoN drenaj quvuri; 14, 34, 36 — drenaj quvurlari; 15 — PBYoN; 16 — yuqori bosimli quvurlar; 18, 38 — qo'l nasoslari; 19 — YuBYoN; 20 — alangali sham; 27, 28 — yoqilg'i baklari; 32 — baklarni ulash jo'mragi; 35 — forsunka; 37 — dag'al tozalash filtri.", M61], ['yonilgi_baklari.jpg', "Yonilg'i baklari va yonilg'i quvurlari", '', M61]],
  oil: [['moylash_btr80.jpg', "BTR-80 moylash tizimining ishlash sxemasi", "1 — kompressor; 2 — YuBYoN; 3, 4 — gidromufta datchigi va kran; 5 — ventilyator gidromuftasi; 6 — manometr; 8 — moy radiatori; 9 — moy issiqlik almashtirgichi; 10 — moy poddoni; 12, 13 — moy nasosining radiator va moylash seksiyalari; 16 — to'liq oqimli moy filtri; 17 — bosh moy magistrali; 21 — karterni shamollatish; 26 — radiatorni o'chirish krani; 27 — markazdan qochma moy filtri; 28 — turbokompressorlar.", M51]],
  gearbox: [
    ['ilashish_btr80.jpg', 'BTR-80 jangovar mashinasining ilashish muftasi', "1-yetaklanuvchi disk; 2-o'rta yetakchi disk; 3-o'rnatuvchi vtulka; 4-siquvchi disk; 5-itaruvchi richag vilkasi; 6-itaruvchi richag; 7-tirak xalqa prujinasi; 8-muftani moylash shlangi; 9-prujina sirtmog'i; 10-tirak podshipnik; 11-prujina; 12-uzish muftasi; 13-uzish vilkasi; 14-tirak xalqa; 15-vilka valigi; 16 va 23-bosuvchi prujinalar; 17-kojux; 18-teploizolyatsion shayba; 19-kojuxni mahkamlash bolti; 20-karter; 21-maxovik; 22-friksion qoplama; 24-uzatmalar qutisining birlamchi vali; 25-dempfer diski; 26-dempfer prujinasi; 27-dempfer xalqasi; 28-richagli mexanizm.", M82],
    ['uzatmalar_btr80.jpg', 'BTR-80 mashinasining uzatmalar qutisi', "Barcha uzatmalarda doimiy ilashishdagi shesternyalar, 2-, 3-, 4- va 5-uzatmalarda sinxronizatorlar. Asosiy belgilar: 16-orqa harakat shesternyalar bloki; 30-ikkilamchi val; 42-oraliq val; 43-uzatmalar qutisi karteri; 46-ilashish muftasi karteri; 50-birlamchi val; 51-moy sathini ko'rsatkich; 55-magnitli tiqin.", M82],
    ['sinxronizator.jpg', 'Inersion sinxronizator', "a-tuzilmasi; b-detallari; 1-yetaklovchi val shesternyasi; 2-blokirovkalovchi konusli xalqa; 3-mufta; 4-vilka; 5-prujinali xalqa; 6-uzatma shesternyasi; 7-polzun; 8-gupchak; 9-gupchakning bo'ylama ariqchasi; 10-UQ ning ikkilamchi vali; 11-blokirovka xalqasining chetidagi ariqchalar.", M82],
  ],
  transfer: [['taqsimlash.jpg', 'Taqsimlash qutisi', "1-yetakchi val; 2-yetaklanuvchi shesternya; 3-to'g'ri va pasaytiruvchi uzatmani ulash vilkasi; 4-orqa ko'prikka keltirish vali; 6-spidometrning yetakchi shesternyasi; 7-spidometrning yetaklanuvchi shesternyasi; 19-oldingi ko'prikni ulash vilkasi; 21-oldingi ko'prikni ulash dastagi; 22-to'g'ri va pasaytiruvchi uzatmani ulash dastagi; 39-oldingi ko'prikni ulash shesternyasi; 43-oldingi ko'prikka keltirish vali; 56-oraliq val.", M82]],
  shafts: [
    ['transmissiya_btr80.jpg', 'BTR-80 zirhli mashina transmissiyasi sxemasi', "2, 5-chig'ir yuritmasining kardan vallari; 3-g'ildirak reduktori yuritmasining kardan vali; 6-uchinchi ko'prik yuritmasi kardan vali; 7-oraliq kardan vali; 8, 11-suv-reaktiv harakatlantirgich yuritmasining kardan vallari; 18, 21-to'rtinchi ko'prik yuritmasining kardan vallari; 23-ikkinchi ko'prik yuritmasining kardan vali; 25, 27-birinchi ko'prik yuritmasining kardan vallari.", 'Tarqatma material, transmissiya'],
  ],
  axles: [
    ['koprik_btr80.jpg', 'BTR-80 yetakchi ko\'prigi (qirqim)', '', M82],
    ['differensial.jpg', 'Asosiy uzatma va differensial', "1-yarim o'q; 2-yetaklovchi shesternya; 3-yetaklanuvchi shesternya; 4-yarim o'q shesternyasi; 5-satellit.", M82],
  ],
  troop_seats: [['btr80_ichki_maket.jpg', "BTR-80 ichki qismi (maket)", "Desantchilar o'rindiqlari, haydovchi va komandir o'rinlari, rul hamda patron qutilarining joylashuvi.", "Internetdagi ochiq manbalardan"]],
  driver: [['btr80_ichki_maket.jpg', "BTR-80 ichki qismi (maket)", "Haydovchi o'rni va rul, uning yonida komandir o'rni.", "Internetdagi ochiq manbalardan"]],
  battery: [
    ['akkumulyator.jpg', 'Akkumulyatorlar batareyasi', "1-musbat klemma; 2-manfiy klemma; 3-quyish bo'g'izi tiqini; 4-qopqoq; 5-quyish bo'g'izi; 6-elementlararo birikma; 7-separator; 8-korpus; 9-manfiy plastina; 10-musbat plastina.", M71],
  ],
  lights: [['fara.jpg', 'Elektr fara va lampochkalar', "1-nur tarqatgich; 2-lampochka; 3-korpus; 4-patron; 5-simlar; 6-qaytargich; 7-bir kontaktli lampochka; 8-ikki kontaktli lampochka.", M71]],
};
