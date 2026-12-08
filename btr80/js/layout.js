// Kuch agregati (dvigatel, ilashish muftasi, uzatmalar qutisi va ularga o'rnatilgan jihozlar) joylashuvi.
// Agregat qismlari model.js da o'z koordinatalarida quriladi, so'ng bitta guruh bilan shu siljishga suriladi:
// TO va IE (rasm 2.6, 7.1) bo'yicha dvigatel 4-ko'prik reduktori ustida, karteri korpus tubidan yuqorida turadi.
export const PP_OFF = [0.22, 0.3, 0];
// korpusga mahkamlangan nuqtani (bak, akkumulyator, kran) agregat koordinatalariga o'tkazish
export const toPP = (p) => [p[0] - PP_OFF[0], p[1] - PP_OFF[1], p[2]];
// Ishga tushirish zanjiri (korpus koordinatalarida): akkumulyatorlar uzgichi (massa) akkumulyatorlar oldida,
// o't oldirish kaliti haydovchi asboblar panelida ("СТАРТЕР" belgisi o'rnida)
export const MASSA_SW = [-1.48, 1.53, 0.92];
export const IGN_KEY = [3.012, 1.244, -0.136];
// KamAZ-740 korpusiga moslash: porshenlar silindrlar bloki ichida, maxovik maxovik karteri ichida turishi uchun
// ichki mexanizm (tirsakli val, porshenlar, gaz taqsimlash, forsunkalar) maxovik tomonga shuncha suriladi (engine3d.js).
// Maxovik gardishiga ilashadigan starter va tirsakli val shkivining vtulkasi ham shu qiymatga moslangan.
export const V8_DX = 0.185;
