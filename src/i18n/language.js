/**
 * @file language.js
 * @module i18n/language
 * @summary Single source of truth for locale detection: maps any i18next
 * language code to 'de' or 'en', handling regional variants (e.g. 'de-DE')
 * and undefined/null from early-mount frames.
 * @enterprise Replaces the four independent detection patterns that were
 * scattered across ProjectCard, ProjectSummary, SidebarMenu, and
 * cvAssets.config. Every component that needs "is this German?" imports
 * one of these two helpers instead of re-deriving the check.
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
