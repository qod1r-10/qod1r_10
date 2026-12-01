// Til tanlash: o'zbek (asosiy matn), rus, ingliz va xitoy tillari.
// Lug'atlar o'zbekcha asl matn bo'yicha kalitlanadi: tr("...") tanlangan tildagi tarjimani qaytaradi,
// tarjima bo'lmasa — asl o'zbekcha matnni. Atamalar TO va IE (rus tilidagi texnik tavsif) bo'yicha.
import { RU } from './i18n_ru.js';
import { EN } from './i18n_en.js';
import { ZH } from './i18n_zh.js';

export const LANGS = [['uz', "O'zb"], ['ru', 'Рус'], ['en', 'Eng'], ['zh', '中文']];
const DICT = { ru: RU, en: EN, zh: ZH };
let lang = 'uz';
try { const s = localStorage.getItem('btr80-lang'); if (DICT[s] || s === 'uz') lang = s; } catch (e) { /* saqlash imkonsiz */ }

export const getLang = () => lang;
export function setLang(l) {
  lang = DICT[l] || l === 'uz' ? l : 'uz';
  try { localStorage.setItem('btr80-lang', lang); } catch (e) { /* saqlash imkonsiz */ }
  document.documentElement.lang = lang;
}
export function tr(s) {
  if (lang === 'uz' || s === null || s === undefined || s === '') return s;
  const v = DICT[lang][s];
  return v === undefined ? s : v;
}
// Ma'lumot obyektlaridagi (qismlar, namoyishlar, rasmlar, yorliqlar) matnlarni joyida tarjima qilish.
// Asl o'zbekcha matn birinchi chaqiruvda saqlanadi, shuning uchun tilni istalgancha almashtirish mumkin.
const ORIG = new WeakMap();
const SKIP = new Set(['id', 'mesh', 'unit', 'fig', 'from', 'focus', 'view', 'at', 'show', 'xray', 'context', 'faint',
  't', 'b', 'gas', 'live', 'dur', 'thermostat', 'kind', 'n', 'pos', 'part', 'local', 'obj', 'el', 'line', 'dot', 'meshSet']);
const isText = (v) => typeof v === 'string' && /\p{L}/u.test(v) && !/^#[0-9a-f]{3,8}$/i.test(v) && !/\.(jpe?g|png|webp|glb)$/i.test(v);
export function localize(obj) {
  if (!obj || typeof obj !== 'object' || obj.isObject3D || obj.isVector3 || obj.isColor) return;
  let o = ORIG.get(obj);
  if (!o) { o = {}; ORIG.set(obj, o); }
  for (const k of Object.keys(obj)) {
    if (SKIP.has(k)) continue;
    const v = obj[k];
    if (k in o) obj[k] = tr(o[k]);
    else if (typeof v === 'string') { if (isText(v)) { o[k] = v; obj[k] = tr(v); } }
    else if (v && typeof v === 'object') localize(v);
  }
}
// HTML dagi statik matnlar: data-i18n (matn), data-i18n-title, data-i18n-aria
const orig = new WeakMap();
export function translateDom(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    if (!orig.has(el)) orig.set(el, el.innerHTML);
    el.innerHTML = lang === 'uz' ? orig.get(el) : (DICT[lang][orig.get(el)] ?? orig.get(el));
  });
  for (const [attr, key] of [['title', 'i18nTitle'], ['aria-label', 'i18nAria']]) {
    root.querySelectorAll(`[data-${key === 'i18nTitle' ? 'i18n-title' : 'i18n-aria'}]`).forEach((el) => {
      if (!el.dataset[key]) return;
      el.setAttribute(attr, tr(el.dataset[key]));
    });
  }
}
