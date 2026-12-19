import React, { createContext, useContext, useEffect, useState } from 'react';
import { getTranslation, LANGUAGES } from '../i18n';

const LanguageContext = createContext(null);
const STORAGE_KEY = 'kaamconnect_lang';

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'kn' ? 'kn' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
      document.documentElement.lang = language;
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  const setLanguage = (code) => {
    if (code === 'en' || code === 'kn') {
      setLanguageState(code);
    }
  };

  const t = (keyPath, fallback = '') => getTranslation(language, keyPath, fallback);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, languages: LANGUAGES, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
