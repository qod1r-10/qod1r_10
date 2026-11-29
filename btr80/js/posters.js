// Kafedradagi o'quv plakatlaridagi qismlar ro'yxati (raqami va nomi plakatdagidek).
// Plakatlar ZIL-130 benzinli dvigateli bo'yicha chizilgan; BTR-80 da KamAZ-7403 dizel dvigateli.
// Har bir qatorda: raqam | nomi | modeldagi nishon | izoh
//   nishon: u_… — model.js/details.js dagi bo'lak nomi; m:nom — shu nomli detal; p:old — shu bilan boshlanadigan detallar;
//           part:id — butun qism; bo'sh — mayda detal, faqat ro'yxatda.
//   "!" bilan boshlangan nishon — bu qism benzinli dvigatelga xos, BTR-80 (dizel) da yo'q;
//           "!" dan keyingi nishon — BTR-80 dagi o'rnini bosuvchi qism (bo'lsa).

function parse(text) {
  return text.trim().split('\n').map((line) => {
    const [n, name, t = '', note = ''] = line.split('|').map((s) => s.trim());
    const b = t.startsWith('!');
    return { n: +n, text: name, t: b ? t.slice(1) : t, b, note };
  });
}

export const POSTERS = {
  dvigatel: {
    title: 'Dvigatel',
    items: parse(`
1|Moy karteri|part:engine
2|Silindrlar bloki|part:engine
3|Taqsimlash shesternyasi qopqog'i|part:engine
4|Rul boshqaruvi gidrokuchaytirgichi nasosi va sovutish tizimi nasosi yuritmasi tasmasi|u_belt2
5|Tirsakli val shkivi|u_cpulley
6|Generator va sovutish tizimi nasosi yuritmasi tasmasi|u_belt1
7|Aylanish chastotasini cheklash datchigi|!u_tnvd|Dizelda bu vazifani YuBYoN ning aylanishlar rostlagichi bajaradi
8|Gidrokuchaytirgich nasosi|u_pspump
9|Sovutish tizimi parragi|u_fan
10|Generator shkivi|u_gen
11|Gidrokuchaytirgich nasos bachogi|u_psres
12|Kompressor yuritmasi tasmasi|u_comp|KamAZ-740 da kompressor tasma bilan emas, shesternya orqali aylanadi
13|Kompressor shkivi|u_comp|KamAZ-740 da shkiv o'rnida yuritma shesternyasi
14|Radiator shlangi|u_hose_up
15|Xomut|u_hose_up
16|Kompressor|u_comp
17|Qizdirish qozonini quyish varonkasi|u_heater
18|Filtrli moy quyish bo'g'zi|u_oilfill
19|Havo filtri|u_airf
20|Karbyurator|!u_tnvd|Dizelda karbyurator yo'q: yoqilg'ini YuBYoN va forsunkalar beradi
21|Yoqilg'ini mayin tozalash filtri|u_fine
22|Markazdan qochma moy tozalash filtri|u_cf
23|O't oldirish taqsimlagichi|!|Dizelda yo'q: yoqilg'i siqilgan qaynoq havoda o'zi alangalanadi
24|Silindrlar bloki kallagi|part:engine
25|O't oldirish svechasi|!p:injector_|Dizelda svecha o'rnida forsunka
26|Ulagich karteri|part:gearbox
27|Uzatmalar qutisi richagi|part:gearbox
28|Lebyodkani ishlatish richagi|part:winch
29|Uzatmalar qutisi|part:gearbox
30|Starter|u_starter
31|Moy satxi ko'rsatgichi quvuri|u_dipstick
32|Chiqarish kollektori|u_exhaust
33|Ishga tushirishdan oldingi isitgichni quvuri|u_heater
34|Ishga tushirishdan oldingi isitgichni yoqilg'i bachogi|u_heater
`),
  },
  mexanizm: {
    title: 'Dvigatel mexanizmi',
    items: parse(`
1|Tirgak shayba
2|Xrapovik
3|Tirsakli val shkivi|u_cpulley
4|Shatun qopqog'ini shplint bilan qotirish bolti gaykasi|p:rod_
5|Shatun qopqog'i|p:rod_
6|Shatun|p:rod_
7|Shatun qopqog'i bolti|p:rod_
8|Porshen|p:piston_
9|Yig'ilgan moy sidirish xalqasining xalqali disklari|p:pring_o
10|O'q bo'yicha kengaytirgich|p:pring_o
11|Yig'ilgan moy sidirish xalqasini aylanali kengaytirgichi|p:pring_o
12|Pastki kompression xalqa|p:pring_c2
13|Yuqori kompression xalqa|p:pring_c1
14|Shatun yuqori kallagi vtulkasi|p:rod_
15|Porshen barmog'i|p:piston_
16|Tayanch xalqa|p:piston_
17|Shatun podshipnikining yupqa devorli vkladishi|m:crank
18|Yuritma valiki tirgak shaybasi
19|Prujina bilan aylanish chastotasini cheklovchi markazdan qochma datchik yuritmasi valiki|!|Benzinli dvigatelda; dizelda YuBYoN rostlagichi
20|Shesternyani qotirish gaykasi
21|Qulflovchi shayba
22|Taqsimlash vali shesternyasi|m:cam
23|Tirgak flanes
24|Kengayuvchi xalqa
25|Taqsimlash vali tayanch bo'yinchasi|m:cam
26|Yoqilg'i nasosi yuritmasi shtanga eksentrigi|m:cam
27|Chiqarish klapanlari mushtumchalari|m:cam
28|Kiritish klapanlari mushtumchalari|m:cam
29|O'rta tayanch bo'yincha|m:cam
30|Klapan turtgichi|p:push_
31|Turtgich shtangasi|p:push_
32|Kiritish klapani|p:valve_
33|Klapan yo'naltiruvchi vtulkasi|m:vtstatic
34|Kiritish klapani tirgak tarelkasi|p:valve_
35|Klapanlar prujinalari|m:vtstatic
36|Klapan koromislosi o'qi|m:vtstatic
37|Klapan koromislosi|m:vtstatic
38|Koromisloni rostlash vinti|m:vtstatic
39|Rostlash vintlari kontrgaykalari
40|Klapan aylanish mexanizmi korpusi
41|Chiqarish klapani|p:valve_
42|Chiqarish klapani to'sgichi
43|Klapanning joylashish faskasi qoplamasi
44|Aylanish mexanizmi diskli prujinasi
45|Klapanni aylanish mexanizmi shariki
46|Aylanish mexanizmi tayanch shaybasi
47|Vtulka-qotirgich
48|Klapanlar prujinasi tarelkasi|m:vtstatic
49|Tarelkalarni qotirish suxarlari
50|Tayanch xalqalar
51|Silindrlar kallagi|part:engine
52|Klapan egari
53|Sterjenni sovutish uchun to'ldirgich
54|Sharik qaytaruvchi prujinasi
55|Koromislolar kengayuvchi prujinasi|m:vtstatic
56|Moy nasosi yuritmasi shesternyasi|m:cam
57|Maxovikni tishli gardishi|m:crank
58|Gardish|m:crank
59|Gardishni qotirish bolti
60|O'zakli podshipniki orqa vkladishi|m:crank
61|Tirsakli val|m:crank
62|O'zakli podshipniki vkladishi|m:crank
63|Moy tozalash uchun markazdan qochma tuzoq qopqog'i|m:crank
64|Tirsakli val tirgak shaybasi
65|Old o'zakli podshipnik tirgak metalli xalqalari
66|Taqsimlash vali yuritmasi shesternyasi|m:crank
67|Moy qaytargich
`),
  },
  moylash: {
    title: 'Moylash tizimi',
    items: parse(`
1|Orqa o'zakli podshipnikdan ortiqcha moyni oqizish kanali|part:engine
2|Moy nasosidan sentrifugada tozalash uchun yuborish kanali|u_cf
3|Moy nasosi yuritmasi va o't oldirish datchik-taqsimlagichining valigi|m:cam
4|Tirsakli val o'zakli podshipnikidan taqsimlash vali tayanchiga moy yuborish kanali|part:engine
5|Orqa o'zakli podshipnikka moy yuborish kanali|part:engine
6|Moy nasosi yuritmasi va o't oldirish datchik-taqsimlagichining shesternyasi|m:cam
7|O'ng qator turtgichlari va kompressorga birinchi magistral yuborish kanali|part:engine
8|Chap magistral kanal|part:engine
9|Blok moy taqsimlash kamerasi|part:engine
10|Kartega moy oqishi uchun orqa kanal|part:engine
11|Silindrlar bloki kallagi|part:engine
12|Filtrni sharikli o'tkazish klapani|u_ff
13|Moy bosimi manometri||Haydovchi asboblar panelida
14|Moy bosimini avariyaviy tushib ketishi signalizatsiyasi lampasi||Haydovchi asboblar panelida
15|Yurgizgichga tozalangan moy yuborish kanali|part:engine
16|Moy tozalash filtr korpusi (sentrifugasi)|u_cf
17|Sentrifuga korpusi g'ilofi|u_cf
18|Sentrifuga rotori qopqog'i|u_cf
19|Koromislolar o'qlariga o'zgaruvchan moy yuborish kanali|part:engine
20|Shamollatish krani
21|Taqsimlovchi val bo'yinchasi o'rta tayanchi|m:cam
22|Koromislolar o'qlariga moy yuborish kanali|m:vtstatic
23|Koromislolarga moy yuborish uchun koromislo o'qlaridagi kanal|m:vtstatic
24|Turtgich shtangasi tayanchiga moy yuborish uchun koromislodagi kanal|m:vtstatic
25|Moy quyish patrubkasi qopqog'i|u_oilfill
26|Filtr qopqog'i|u_oilfill
27|Karterni shamollatish havo filtri|u_oilfill
28|Yurgizgich moy quyish potrubkasi|u_oilfill
29|Patrubka kiritish quvuri|u_oilfill
30|Koromislo|m:vtstatic
31|Kompressorga moy uzatish quvuri|u_comp
32|Kompressorning kompression validagi kanal|u_comp
33|Moy to'kish quvuri|u_comp
34|Kompressor karteri pastki qopqog'i|u_comp
35|Moy radiatori|u_oilrad
36|Blok kallagi yuzasidan moy oqishi uchun kanal|part:engine
37|Nasosning pastki seksiyasidan moy radiatoriga moy yuborish quvuri|u_oilhose1
38|Nasosga moy yig'ish kanali qopqog'i|u_oilpump
39|Nasos moy qabul qilgichi|u_oilpump
40|Moy chiqarish uchun teshikning magnitli qopqog'i|part:engine
41|Yurgizgich karterini moy qabul qilgichi|part:engine
42|Moy satxi ko'rsatgichi|u_dipstick
43|Porshen|p:piston_
44|Shatun bo'yinchasidagi moy tozalash uchun tuzoq|m:crank
45|Nasosga moy yig'ish kanali|u_oilpump
46|Nasos reduksion klapani|u_oilpump
47|Nasos pastki seksiyasi o'tkazish kanali|u_oilpump
48|Moy radiatorini tiqilish klapani|u_oilpump
49|Moy nasosi pastki seksiyasi yetakchi shesternyasi|u_oilpump
50|Nasos seksiyasi korpusi|u_oilpump
51|Nasos yuqori shesternyasini yetakchi shesternya|u_oilpump
52|Nasosni yuqori seksiyasi korpusi|u_oilpump
56|Jiklyorlar|u_cf
57|Qopqoq|u_cf
58|O'q gaykasi|u_cf
59|Quloqchali gayka|u_cf
60|Qopqoq gaykasi|u_cf
61|Qo'ygich|u_cf
62|O'q|u_cf
63|O'q quvuri|u_cf
64|To'rli filtr|u_cf
65|Sentrifuga korpusi|u_cf
66|Sharikli podshipnik tirgak xalqasi|u_cf
67|Filtr korpusi|u_cf
68|Manometr shtutseri uchun teshigi bor qopqoq va o'tkazish klapani|u_cf
69|Moy yuborish kanali|u_cf
70|Moy qaytarish kanali|u_cf
`),
  },
  sovutish: {
    title: 'Sovutish tizimi',
    items: parse(`
1|Parrakni o'chiruvchi suyuqlik muftasi|u_coupling
2|Radiator yuqori bachogi|u_radiator
3|Radiator qopqog'i|u_radiator
4|Keltirish potrubkasi|u_hose_up
5|Parrak|u_fan
6|Kompressor kallagi sovutish ko'ylagi|u_comp
7|Radiatorga keltirish shlangi|u_hose_up
8|Kompressor kallagidan suyuqlik to'kish shlangi|u_comp
9|Kompressor kallagiga suyuqlik keltirish shlangi|u_comp
10|Qattiq to'ldirgichli termostat|u_thermo
11|Sovutish ko'ylagi yuqori potrubkasi|u_coll_r
12|Sovutish tizimi nasosi o'tkazish shlangi|u_bypass
13|Sovutish ko'ylagi pastki potrubkasi|u_pump
14|Sovutish suyuqligini avariyaviy qizishi signalizatori datchigi|u_thermo
15|Sovutish tizimi nasosi korpusi|u_pump
16|Krilchatka|u_pump
17|Isitgichdan suyuqlikni to'kish shlangi||Kabina isitgichi (yuk avtomobilida)
18|Kabinani isitish tizimi krani||Kabina isitgichi (yuk avtomobilida)
19|Isitgichga suyuqlik yuborish shlangi||Kabina isitgichi (yuk avtomobilida)
20|Old oynani shamollatish parragi potrubkasi||Kabina isitgichi (yuk avtomobilida)
21|Isitgich radiatori||Kabina isitgichi (yuk avtomobilida)
22|Isitgich g'ilofi||Kabina isitgichi (yuk avtomobilida)
23|Suyuqlik harorati datchigi|u_thermo
24|To'kish krani|u_hose_low
25|Chiqarish shlangi|u_hose_low
26|Sovutish tizimi nasosidan sovutish suyuqligini uzatish potrubkasi|u_pump
27|Sovutish tizimi nasosi podshipniki korpusi|u_pump
28|Chiqarish potrubkasi|u_hose_low
29|Quvurlarni sovutish plastinalari|u_radiator
30|Radiator osmasini qotirish bolti|u_radiator
31|Radiator ramkasi|u_radiator
32|Radiator ramkasini kuchaytirgichi|u_radiator
33|Shkivni qotirish flanesi|u_pump
34|Sharikli podshipnik|u_pump
35|Podshipniklar korpusi|u_pump
36|Qopqoq|u_pump
37|Press-maslenka|u_pump
38|Nasos korpusi|u_pump
39|Krilchatka|u_pump
40|To'ldiruvchi shayba|u_pump
41|To'ldiruvchi manjeta|u_pump
42|Qaytargich|u_pump
43|Kengaytirish vtulkasi|u_pump
44|Sovutish tizimi nasosi vali|u_pump
45|Kabina isitgichi||Yuk avtomobilida
46|Kompressor|u_comp
47|Kompressor kallagidan suyuqlikni to'kish shlangi|u_comp
48|Kiritish gaz quvurini yoqilg'i aralashmasini qizdirish bo'shlig'i|!|Benzinli dvigatelga xos
49|Sovutish suyuqligini me'yorda keltirish kanali|part:engine
50|Silindrlar blokini sovutish bo'shlig'i|part:engine
51|Yurgizgichni ishga tushirishdan oldingi isitgichi|u_heater
52|Ishga tushirishdan oldingi isitgich qozoni va blok ko'ylagi to'kish kranlari|u_heater
53|Qotiruvchi plastinalar|u_radiator|Radiator qopqog'i ichida
54|Qopqoq usti|u_radiator|Radiator qopqog'i
55|Qopqoq shaybasini tirgak prujinasi|u_radiator|Radiator qopqog'i ichida
56|Chiqarish klapani sterjeni|u_radiator|Radiator qopqog'ining bug' klapani
57|Chiqarish klapani prujinasi|u_radiator|Radiator qopqog'ining bug' klapani
58|Chiqarish klapani tarelkasi|u_radiator|Radiator qopqog'ining bug' klapani
59|Kiritish va chiqarish klapanlari to'ldiruvchi shaybalari|u_radiator|Radiator qopqog'i ichida
60|Kiritish klapani chashkasi|u_radiator|Radiator qopqog'ining havo klapani
61|Kiritish klapani prujinasi|u_radiator|Radiator qopqog'ining havo klapani
62|Kiritish klapani sterjeni|u_radiator|Radiator qopqog'ining havo klapani
63|Kiritish va chiqarish klapanlari to'ldiruvchi shaybalari|u_radiator|Radiator qopqog'i ichida
64|Bug' chiqarish teshigi|u_radiator|Radiator qopqog'i
`),
  },
  taminlash: {
    title: "Yoqilg'i bilan ta'minlash tizimi",
    items: parse(`
1|Kiritish kollektori|u_airf
2|Drosselli to'sgichlari bo'limi|!|Karbyuratorga xos, dizelda yo'q
3|Karbyurator korpusi|!u_tnvd|Dizelda karbyurator o'rnida YuBYoN
4|Karbyuratorning yuqori qopqog'i|!u_tnvd|Dizelda karbyurator o'rnida YuBYoN
5|Havo to'sgichi|!|Karbyuratorga xos, dizelda yo'q
6|Filtr moy vannasi|u_airf
7|Kapron tolali tiqinli tebranuvchi kasseta|u_airf
8|Filtrni ko'pik moy ushlovchi tiqini|u_airf
9|Filtr korpusi qopqog'i|u_airf
10|Havo yuborish markaziy quvuri|u_airf
11|Yurgizgich karbyuratoriga tozalangan havo yuborish potrubkasi|u_airf
12|Qalqovichli kamerasi tiqilish klapani|!|Karbyuratorga xos, dizelda yo'q
13|Qalqovichli kamera|!|Karbyuratorga xos, dizelda yo'q
14|Yoqilg'ini mayin tozalash filtri stakani-tindirgichi|u_fine
15|Yoqilg'i nasosini ishlatish uchun yurgizgichning taqsimlash vali eksentriki|m:cam
16|Yoqilg'i nasosi|u_tnvd|BTR-80 da: past bosimli nasos (PBYoN) YuBYoN ga o'rnatilgan
17|Yoqilg'ini dag'al tozalash filtri|u_coarse
18|Yoqilg'i satxini elektr ko'rsatgichi||Haydovchi asboblar panelida
19|Baklardan yoqilg'ini uzatish quvuri|u_kran
20|Bakni atmosfera bilan bog'lovchi quvur|u_tank_l
21|Yoqilg'i bakini quyish quvuri qopqog'i bilan|u_tank_l
22|Klapanli quti korpusi|u_kran
23|Baklar ilashishi uchun quvur|u_kran
24|Bakdagi yoqilg'i ko'rsatgichi elektr datchigi|u_tank_r
25|Baklardagi yoqilg'i satxi ko'rsatgichi yoqgichi||Haydovchi asboblar panelida
26|Qo'zg'aluvchan yoqilg'i quvuri to'rli filtri bilan|u_tank_r
27|Asosiy yoqilg'i baki (170 l)|u_tank_r|BTR-80 da 2 ta bak, har biri 150 l
28|To'rli filtr yoqilg'i yig'uvchi quvuri bilan|u_tank_r
29|Yoqilg'ini to'kish uchun teshik qopqog'i|u_tank_l
30|Qo'shimcha yoqilg'i baki (170 l)|u_tank_l|BTR-80 da 2 ta bak, har biri 150 l
`),
  },
  otoldirish: {
    title: "O't oldirish tizimi",
    items: parse(`
1|Taqsimlagich valigi avtomat va rotori bilan|!
2|Oktan korrektor gaykasi|!
3|Oktan korrektor shkalasi|!
4|O't oldirishni o'rnatish richagi|!
5|Markazdan qochma o'zlagich yukchasi|!
6|Taqsimlagich korpusi|!
7|Markazdan qochma o'zlagich prujinasi|!
8|Stator|!
9|Rotor|!
10|To'ldiruvchi qistirma|!
11|Taqsimlagich qopqog'i|!
12|Kontakt plastinasi|!
13|Kontakt ko'miri|!
14|Kontakt ko'miri prujinasi|!
15|Ekran qopqog'i|!
16|Yuqori voltli simlarni o't oldirish svechalariga chiqarish|!
17|Yuqori voltli simlarni g'altakka chiqarish|!
18|Ekran|!
19|Yugurgich|!
20|Chulg'am|!
21|Past kuchlanishni chiqarish|!
22|Maslenka|!
23|Birlamchi va ikkilamchi chulg'amlar izolyatsiyasi|!
24|Xalqali magnit simlar|!
25|Izolyatsiyalangan o'zak quvuri|!
26|Kontakt prujinasi|!
27|Radio shovqinni so'ndiruvchi ekran|!
28|Zahira klemma|!
29|Birlamchi chulg'am BK klemmasi|!
30|Kontakt plastina|!
31|Birlamchi chulg'am BK shtutseri|!
32|O't oldirish g'altagi ekrani qopqog'i|!
33|Yuqori kuchlanishni chiqarish kontakt gaykasi|!
34|O't oldirish g'altagi qopqog'i|!
35|Yuqori kuchlanish chulg'am klemmasi|!
36|Birlamchi chulg'am P chiqishi|!
37|Past kuchlanish P chiqish shtutseri|!
38|Past kuchlanish chulg'am boshlanish simi|!
39|Birlamchi chulg'am|!
40|Ikkilamchi chulg'am|!
41|O't oldirish g'altagi g'ilofi|!
42|Birlamchi chulg'am|!
43|Yig'ilgan o'zak|!
44|Ikkilamchi chulg'amni g'ilof bilan ulovchi sim|!
45|Chinni izolyator|!
46|Yuqori voltli sim ekrani|!
47|Gayka|!
48|To'ldiruvchi vtulka|!
49|Yuqori voltli sim|!
50|Kontakt qurilmasi|!
51|Keramik vtulka|!
52|Svecha ekrani|!p:injector_|Dizelda svecha o'rnida forsunka
53|Shovqinni pasaytirish qarshiligi|!
54|Svechani borkorundli izolyatori|!p:injector_|Dizelda svecha o'rnida forsunka
55|Kontakt kallagi|!
56|To'ldiruvchi mis xalqa|!
57|Issiqlik o'tkazuvchi shisha germetik|!
58|Issiqlik o'tkazish shaybasi|!
59|Svecha markaziy elektrodi|!p:injector_|Dizelda svecha o'rnida forsunka
60|Svecha yon elektrodi|!p:injector_|Dizelda svecha o'rnida forsunka
61|Svecha korpusi|!p:injector_|Dizelda svecha o'rnida forsunka
62|Filtr|!
63|Qo'shimcha rezistor|!
64|Starter|u_starter
65|Avariyaviy vibrator|!
66|Kondensator filtri|!
67|O't oldirishni o'chirgich||BTR-80 da: haydovchi panelidagi ishga tushirish kaliti
68|O't oldirish g'altagi|!u_efakel|Dizelda yo'q; sovuqda elektrofakel havoni qizdiradi
69|Tranzistorli kommutator|!
70|Datchik-taqsimlagich|!
71|O't oldirish svechasi|!p:injector_|Dizelda svecha o'rnida forsunka; sovuqda alangali shamlar
`),
  },
};
