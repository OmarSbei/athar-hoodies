import { createContext, useContext, useEffect, useState } from 'react';
import { translations } from './i18n';

const LanguageContext = createContext(null);

const SITE_URL = 'https://athar-hoodies.vercel.app/';
const ARABIC_URL = `${SITE_URL}?lang=ar`;

function getInitialLang() {
  try {
    const param = new URLSearchParams(window.location.search).get('lang');
    if (param === 'ar' || param === 'en') return param;
  } catch {
    /* ignore */
  }
  try {
    const saved = localStorage.getItem('athar-lang');
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    /* ignore */
  }
  return 'en';
}

function setMeta(selector, value) {
  const element = document.head.querySelector(selector);
  if (element && value) element.setAttribute('content', value);
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getInitialLang);

  useEffect(() => {
    const isArabic = lang === 'ar';
    const html = document.documentElement;
    html.lang = isArabic ? 'ar' : 'en';
    html.dir = isArabic ? 'rtl' : 'ltr';

    const seo = translations[lang].seo;
    const pageUrl = isArabic ? ARABIC_URL : SITE_URL;

    document.title = seo.title;
    setMeta('meta[name="description"]', seo.description);
    setMeta('meta[property="og:title"]', seo.ogTitle);
    setMeta('meta[property="og:description"]', seo.ogDescription);
    setMeta('meta[property="og:url"]', pageUrl);
    setMeta('meta[property="og:locale"]', isArabic ? 'ar_AR' : 'en_US');
    setMeta('meta[property="og:locale:alternate"]', isArabic ? 'en_US' : 'ar_AR');
    setMeta('meta[name="twitter:title"]', seo.ogTitle);
    setMeta('meta[name="twitter:description"]', seo.ogDescription);

    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', pageUrl);

    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => {
      const code = link.getAttribute('hreflang');
      if (code === 'ar') link.setAttribute('href', ARABIC_URL);
      else link.setAttribute('href', SITE_URL);
    });

    if (window.history.replaceState) {
      const url = new URL(window.location.href);
      if (isArabic) url.searchParams.set('lang', 'ar');
      else url.searchParams.delete('lang');
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (nextUrl !== currentUrl) window.history.replaceState(null, '', nextUrl);
    }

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
