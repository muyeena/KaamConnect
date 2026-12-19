import en from './en';
import kn from './kn';

export const LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English', status: 'active' },
  { code: 'kn', label: 'Kannada (Preview)', nativeLabel: 'ಕನ್ನಡ', status: 'preview' },
];

export const TRANSLATIONS = {
  en,
  kn,
};

export function getTranslation(langCode, keyPath, fallback = '') {
  const dict = TRANSLATIONS[langCode] || en;
  const parts = String(keyPath).split('.');
  let current = dict;
  for (const part of parts) {
    if (current && Object.prototype.hasOwnProperty.call(current, part)) {
      current = current[part];
    } else {
      // Fallback to English dictionary
      let enCurr = en;
      for (const p of parts) {
        if (enCurr && Object.prototype.hasOwnProperty.call(enCurr, p)) {
          enCurr = enCurr[p];
        } else {
          return fallback || keyPath;
        }
      }
      return enCurr;
    }
  }
  return current ?? fallback ?? keyPath;
}
