/**
 * @file projectsUtils.js
 * @module components/Projects/projectsUtils
 * @summary Pure helpers for the project card: the localized title, the
 * preview image to show, and the inline SVG placeholder.
 * @enterprise Kept free of React so the image fallback order can be tested
 * directly. The placeholder is the last step of that order and ProjectCard's
 * onError fallback, so a card never shows a broken-image icon.
 */

// The five XML special characters. Escaping only < and > leaves a title such
// as "R&D" as malformed XML, and the browser then renders no image at all.
const XML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };

const escapeXml = (text) => text.replace(/[&<>"']/g, (ch) => XML_ESCAPES[ch]);

/**
 * Builds the placeholder as a data URI. The title is XML-escaped, so any
 * project name renders as text and never as markup.
 *
 * @param {string} title - Project name displayed inside the placeholder
 * @returns {string} data:image/svg+xml URI
 */
export const generatePlaceholderSVGDataUrl = (title) => {
  const safe = escapeXml(title || 'Project');
  // Colours are written with a plain '#': encodeURIComponent below encodes
  // the whole document once. A pre-encoded '%23' would be encoded again to
  // '%2523' and reach the SVG as an invalid fill.
  const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns='http://www.w3.org/2000/svg' width='1200' height='675' viewBox='0 0 1200 675'><rect width='100%' height='100%' fill='#0f2238' rx='8'/><text x='50%' y='45%' fill='#9ec7ef' font-family='Arial, Helvetica, sans-serif' font-size='36' font-weight='600' text-anchor='middle'>Image not available</text><text x='50%' y='58%' fill='#7aa7d9' font-family='Arial, Helvetica, sans-serif' font-size='20' text-anchor='middle'>${safe}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

/**
 * The card title in the active language.
 *
 * @param {Object} project - ProjectConfig entry (src/data/projects.config)
 * @param {'de'|'en'} lang - Normalised locale
 * @returns {string}
 */
export const projectTitle = (project, lang) =>
  (lang === 'de' ? project.displayNameDe : project.displayNameEn);

/**
 * Chooses the preview image: the active theme's image in the active
 * language, then that theme's English image, then the dark English image,
 * so a missing light or German screenshot never breaks a card. A project
 * without any screenshot gets the placeholder directly, because React 19
 * omits an empty src and an empty string would never fire onError.
 *
 * @param {Object} project - ProjectConfig entry (src/data/projects.config)
 * @param {'dark'|'light'} theme - Active theme
 * @param {'de'|'en'} lang - Normalised locale
 * @returns {string} Image path or data URI
 */
export const resolveImageSrc = (project, theme, lang) => {
  const images = project.images || {};
  const themeSet = images[theme] || {};
  const darkSet = images.dark || {};
  return themeSet[lang] || themeSet.en || darkSet.en
    || generatePlaceholderSVGDataUrl(projectTitle(project, lang));
};
