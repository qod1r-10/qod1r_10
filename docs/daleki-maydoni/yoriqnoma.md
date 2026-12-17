# Daleki maydoni: loyiha yo'riqnomasi (qoralama, v0.1)

> Ishchi nom: **Daleki maydoni**. Muqobil nomlar: «Aqlli zara». Nom keyin o'zgartiriladi.

## 1. Loyihaning mazmuni

Oziq-ovqat xavfsizligini ta'minlash, xususan iqtisodiy xavfsizlik yo'nalishidagi platforma. Dehqonlar qaysi ekinni ekishni o'zi ko'radi, hokimlik, vazirlik va tahlilchilar esa ekinlar tarkibini shaffof kuzatadi.

**Muammo:** dehqonlar qaysi ekinni ekishni bilmaydi va odatda o'tgan yilgi ekinni (masalan, kartoshka) qayta ekadi. Ko'p dehqon bir xil ekinni ekgach, yil oxirida o'sha mahsulot ortiqcha bo'lib ketadi, boshqa mahsulotlar esa yetishmaydi.

**Yechim:** platforma respublika miqyosida har bir ekin qancha maydonga ekilayotganini ko'rsatadi va dehqonga qaysi ekinni ekish foydaliligini tavsiya qiladi.

## 2. Maqsadlar

- Ekinlar tarkibini respublika, viloyat va tuman kesimida shaffof qilish.
- Ortiqcha va yetishmovchi mahsulotlarni oldindan ko'rsatish.
- Dehqonga ekin bo'yicha asosli tavsiya berish.
- Hokimlik, vazirlik va tahlilchilarga qaror qabul qilish uchun ma'lumot berish.

## 3. Foydalanuvchilar va rollar

| Rol | Nima qiladi |
|---|---|
| Dehqon | O'z xo'jaligi bo'yicha ekin maydonlari va rejasini kiritadi, tavsiyalarni ko'radi |
| Tuman (hokimlik) | O'z tumani bo'yicha ekinlar holatini ko'radi, kiritilgan ma'lumotlarni tekshiradi |
| Viloyat va respublika (vazirlik) | Hudud kesimida tahlil, ortiqcha va yetishmovchi mahsulotlar monitoringi |
| Tahlilchi | Ma'lumotlarni ko'radi, tahlil va hisobot tayyorlaydi |

Rollar soni va huquqlari keyinroq aniqlanadi.

## 4. Ma'lumot oqimi

1. Dehqon platformaga kiradi va ekin ma'lumotlarini kiritadi (ekin turi, maydon, hudud).
2. Tizim ma'lumotlarni tekshiradi (majburiy maydonlar, mantiqiy xatolar).
3. Ma'lumotlar tuman, viloyat va respublika bo'yicha yig'iladi.
4. Tizim har bir ekinning ulushini (foizini) hisoblaydi.
5. Tizim ortiqcha va yetishmovchi ekinlarni aniqlaydi.
6. Dehqonga tavsiya ko'rsatiladi.
7. Hokimlik, vazirlik va tahlilchilar hisobot va grafiklarni ko'radi.

## 5. Tavsiya logikasi (qoralama)

Tavsiya ekin bo'yicha beriladi. Qoralama qoida:

- Har bir ekinning respublika bo'yicha ulushi hisoblanadi.
- Ulush **me'yordan yuqori** bo'lsa, ekin «ortiqcha xavfi» deb belgilanadi.
- Ulush **me'yordan past** bo'lsa, ekin «yetishmovchilik xavfi» deb belgilanadi.
- Dehqonga yetishmovchi ekinlar tavsiya etiladi.

**Ochiq savol:** «me'yor» qanday aniqlanadi (iste'mol hajmi, oldingi yil ma'lumoti, hosildorlik, narx, yoki boshqa mezon)? Buni hal qilish kerak.

## 6. Hozirgi bosqich va hakaton

- **Platforma:** hozircha veb-ilova. Hakatonda yutilsa, keyin veb-sayt, mobil ilova va botlar yaratiladi.
- **Hudud:** interfeys butun respublika uchun quriladi.
- **Ma'lumot:** haqiqiy ma'lumotlar hali yo'q. Demo uchun Toshkent shahrining bitta tumani bo'yicha taxminiy statistika kiritiladi.

## 7. Ochiq savollar

1. Tavsiya mezoni (me'yor) qanday aniqlanadi?
2. Dehqonning yer maydoni, tuprog'i yoki sug'orish turi tavsiyaga ta'sir qiladimi?
3. Ma'lumotni dehqon kiritgandan keyin kim tasdiqlaydi, yoki tasdiqlash shart emasmi?
4. Dehqonlar identifikatsiyasi qanday bo'ladi (login, telefon, STIR)?
5. Demo uchun qaysi tuman tanlanadi?
6. Hakaton taqdimotida eng muhim ko'rsatkich qaysi bo'lishi kerak?

## 8. Keyingi qadamlar

- Ochiq savollarga javob olish.
- Ma'lumot modelini (dehqon, xo'jalik, ekin, maydon, hudud) yozish.
- Demo ma'lumotlarni tayyorlash.
- Birinchi ekran prototipini qurish: dehqon kiritish va tavsiya sahifasi.
