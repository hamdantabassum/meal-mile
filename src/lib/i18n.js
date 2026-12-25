// English is the key; anything without a translation is shown in English.
// Switching language reloads the page, so no React state is needed.
import { UR } from './ur.js';

const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('mm-lang') : null;
export const lang = saved === 'ur' ? 'ur' : 'en';

if (typeof document !== 'undefined') {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
}

export function t(text, values = {}) {
  const out = lang === 'ur' ? UR[text] ?? text : text;
  return out.replace(/\{(\w+)\}/g, (all, key) => values[key] ?? all);
}

export function switchLanguage() {
  localStorage.setItem('mm-lang', lang === 'ur' ? 'en' : 'ur');
  window.location.reload();
}
