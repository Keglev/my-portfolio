/**
 * @file cvAssets.config.js
 * @module data/cvAssets.config
 * @summary Language -> CV PDF asset path mapping.
 * @enterprise Single source of truth for the locale-conditional CV
 * download: Hero and SidebarMenu both resolve the file here, so a regional
 * code such as 'de-DE' gets the same file from both buttons; getCvFile()
 * uses a prefix check for that reason. Superseded file names redirect to
 * these paths (vercel.json for preview builds, scripts/prepareVercelOutput.sh
 * for production builds).
 */

const CV_ASSETS = {
  de: '/Carlos_Keglevich_Java_Entwickler.pdf',
  en: '/Carlos_Keglevich_CV_EN.pdf',
};

/**
 * @param {string} language - i18next language code (e.g. 'de', 'de-DE', 'en')
 * @returns {string} Public path to the matching CV PDF
 */
export const getCvFile = (language) =>
  (language || '').toLowerCase().startsWith('de') ? CV_ASSETS.de : CV_ASSETS.en;

export default CV_ASSETS;
