/**
 * @file index.js
 * @module i18n/index
 * @summary Initializes i18next with the bundled EN/DE translation resources.
 * @enterprise Must be imported before any translated component renders (see
 * the import order note in App.jsx). Default language is German (lng: 'de')
 * because the portfolio targets a German-speaking market; English is the
 * fallback.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslation from './locales/en.json';
import deTranslation from './locales/de.json';

// <html lang> tells screen readers which pronunciation to use and tells
// search engines the page language. Registered before init() so the initial
// language is applied as well as every later switch. The build-time
// pre-render runs in Node, where there is no document; index.html carries
// lang="de" for that page.
i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') document.documentElement.setAttribute('lang', lng);
});

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslation },
      de: { translation: deTranslation }
    },
    lng: 'de',                              // default locale is German; portfolio targets a German-speaking market
    fallbackLng: 'en',
    interpolation: { escapeValue: false },  // React already escapes values; this prevents double-escaping
  });

export default i18n;
