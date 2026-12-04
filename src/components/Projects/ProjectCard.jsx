/**
 * @file ProjectCard.js
 * @module components/Projects/ProjectCard
 * @summary Renders a single curated project card: preview image, title,
 * summary, technology tags, and up to five links in a locked order (live
 * app, docs hub, repo, optional second repo, API reference), plus an
 * optional secondary row of deep documentation links.
 * @enterprise Image load failures fall back to an inline SVG placeholder
 * (projectsUtils.generatePlaceholderSVGDataUrl) -- the card never shows a
 * broken-image icon. Language detection is handled by the shared
 * i18n/language helper (getLocale), so every locale-conditional path in
 * the project-card tree uses the same logic.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { generatePlaceholderSVGDataUrl } from './projectsUtils';
import ProjectSummary from './ProjectSummary';
import { useTheme } from '../../context/useTheme';
import { getLocale } from '../../i18n/language';

// Intrinsic size shared by every screenshot in public/projects; lets the
// browser reserve the image box before the file loads (no layout shift)
const SCREENSHOT_WIDTH = 1929;
const SCREENSHOT_HEIGHT = 860;

/**
 * @param {Object} project - Curated project data (ProjectConfig shape from src/data/projects.config)
 * @param {number} index - Position in the projects array; key into loadedImages
 * @param {object} loadedImages - Map of index -> boolean tracking loaded images
 * @param {Function} setLoadedImages - Setter for loadedImages state
 * @returns {JSX.Element}
 */
const ProjectCard = ({ project, index, loadedImages = {}, setLoadedImages = () => {} }) => {
  const { t, i18n } = useTranslation();

  // Active theme (from ThemeContext; defaults to dark without a provider) picks
  // the screenshot set; language picks the variant, falling back to English,
  // then to the dark English image so a missing light asset never breaks a card.
  // A project with no screenshots at all gets the placeholder directly: React 19
  // omits an empty src attribute, so an empty string would never fire onError.
  const { theme } = useTheme();
  const lang = getLocale(i18n.language);
  const title = lang === 'de' ? project.displayNameDe : project.displayNameEn;
  const themeSet = (project.images && project.images[theme]) || {};
  const imageSrc =
    themeSet[lang] ||
    themeSet.en ||
    (project.images && project.images.dark && project.images.dark.en) ||
    generatePlaceholderSVGDataUrl(title);

  // Single, deterministic fallback: config image -> inline SVG placeholder.
  const handleError = (e) => {
    const img = e.currentTarget;
    if (img.getAttribute('data-fallback') !== '1') {
      img.setAttribute('data-fallback', '1');
      img.src = generatePlaceholderSVGDataUrl(title);
    }
    setLoadedImages(prev => ({ ...prev, [index]: true }));
  };

  return (
    <div className={'project-card ' + (loadedImages[index] ? 'visible' : '')}>
      <div className="image-wrap">
        <img
          src={imageSrc}
          alt={t('projectCard.preview', { title })}
          className={'project-image ' + (loadedImages[index] ? 'loaded' : '')}
          width={SCREENSHOT_WIDTH}
          height={SCREENSHOT_HEIGHT}
          loading="lazy"
          onLoad={() => setLoadedImages(prev => ({ ...prev, [index]: true }))}
          onError={handleError}
        />
      </div>
      <div className="project-content">
        <h3>{title}</h3>
        <ProjectSummary project={project} lang={lang} />
        <div className="technologies">
          {project.tech.map((word, idx) => (
            <span className="tech-box" key={idx}>{word}</span>
          ))}
        </div>
        <div className="project-links">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="project-link">
              {t('urlLabel')}
            </a>
          )}
          {project.docsUrl && (
            <a href={project.docsUrl} target="_blank" rel="noopener noreferrer" className="project-link">
              {t('viewDocs')}
            </a>
          )}
          <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="project-link">
            {t('viewOnGithub')}
          </a>
          {project.repoUrlSecondary && (
            <a href={project.repoUrlSecondary} target="_blank" rel="noopener noreferrer" className="project-link">
              {t('viewOnGithubFrontend')}
            </a>
          )}
          {project.apiUrl && (
            <a href={project.apiUrl} target="_blank" rel="noopener noreferrer" className="project-link">
              {t('apiRefLabel')}
            </a>
          )}
        </div>
        {/* Secondary doc-links row (on trial): deep documentation links, kept
            visually quieter than the primary links above */}
        {Array.isArray(project.docLinks) && project.docLinks.length > 0 && (
          <ul className="doc-links-row">
            {project.docLinks.map((link, idx) => (
              <li key={idx}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {lang === 'de' ? link.titleDe : link.titleEn}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;
