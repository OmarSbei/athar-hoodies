import { createContext, useContext, useEffect, useState } from 'react';
import { translations } from './i18n';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('athar-lang') || 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    const isArabic = lang === 'ar';
    document.documentElement.lang = isArabic ? 'ar' : 'en';
    document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('athar-lang', lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const t = (path) => {
    const parts = path.split('.');
    let value = translations[lang];
    for (const part of parts) {
      if (value && Object.prototype.hasOwnProperty.call(value, part)) {
        value = value[part];
      } else {
        value = undefined;
        break;
      }
    }
    if (value === undefined) {
      let fallback = translations.en;
      for (const part of parts) {
        if (fallback && Object.prototype.hasOwnProperty.call(fallback, part)) {
          fallback = fallback[part];
        } else {
          fallback = path;
          break;
        }
      }
      return fallback;
    }
    return value;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, isArabic: lang === 'ar' }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}
