/**
 * @file index.js
 * @module i18n/index
 * @summary Initializes i18next with the bundled EN/DE translation resources.
 * @enterprise Must be imported before any translated component renders (see
 * the import order note in App.js). Default language is German (lng: 'de')
 * because the portfolio targets a German-speaking market; English is the
 * fallback.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslation from './locales/en.json';
import deTranslation from './locales/de.json';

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
    // i18next 25 prints an advertisement for its paid service to every
    // visitor's console unless this is false (showSupportNotice, i18next.js init).
    showSupportNotice: false,
  });

export default i18n;
