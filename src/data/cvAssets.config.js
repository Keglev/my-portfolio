/**
 * @file cvAssets.config.js
 * @module data/cvAssets.config
 * @summary Language -> CV PDF asset path mapping.
 * @enterprise Single source of truth for the locale-conditional CV
 * download: Hero and SidebarMenu both resolve the file here, so a regional
 * code such as 'de-DE' gets the same file from both buttons; getCvFile()
 * delegates to the shared i18n/language helper for that reason. Superseded
 * file names redirect to these paths through the redirects in vercel.json.
 */

import { isGerman } from '../i18n/language';

const CV_ASSETS = {
  de: '/Carlos_Keglevich_Java_Entwickler.pdf',
  en: '/Carlos_Keglevich_Java_Developer.pdf',
};

/**
 * @param {string} language - i18next language code (e.g. 'de', 'de-DE', 'en')
 * @returns {string} Public path to the matching CV PDF
 */
export const getCvFile = (language) =>
  isGerman(language) ? CV_ASSETS.de : CV_ASSETS.en;

export default CV_ASSETS;
