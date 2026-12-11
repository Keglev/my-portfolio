/**
 * @file language.js
 * @module i18n/language
 * @summary Single source of truth for locale detection: maps any i18next
 * language code to 'de' or 'en', handling regional variants (e.g. 'de-DE')
 * and undefined/null from early-mount frames.
 * @enterprise Every module that needs "is this German?" (ProjectCard,
 * ProjectSummary, SidebarMenu, cvAssets.config) imports one of these two
 * helpers instead of deriving the check itself, so a regional code is
 * handled the same way everywhere.
 */

/**
 * Whether the active language is any German variant.
 * @param {string} [language] - i18next language code (e.g. 'de', 'de-DE', 'en')
 * @returns {boolean}
 */
export const isGerman = (language) =>
  (language || '').toLowerCase().startsWith('de');

/**
 * Normalises an i18next language code to one of the two supported locales.
 * @param {string} [language] - i18next language code
 * @returns {'de'|'en'}
 */
export const getLocale = (language) => (isGerman(language) ? 'de' : 'en');
