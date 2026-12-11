/**
 * @file ProjectCard.jsx
 * @module components/Projects/ProjectCard
 * @summary Renders a single curated project card: preview image, title,
 * summary, technology tags and the link rows.
 * @enterprise Composes the card from small parts: projectsUtils chooses the
 * title and the preview image (theme, then language, then fallbacks),
 * ProjectSummary renders the text and ProjectLinks the links. The card owns
 * the image element and its load and error handling, because the grid fades
 * a card in only once its image slot is marked loaded. Rendered as an
 * <article>: each card is a self-contained item in the grid.
 */
import { useTranslation } from 'react-i18next';
import { generatePlaceholderSVGDataUrl, projectTitle, resolveImageSrc } from './projectsUtils';
import ProjectSummary from './ProjectSummary';
import ProjectLinks from './ProjectLinks';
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

  const { theme } = useTheme();
  const lang = getLocale(i18n.language);
  const title = projectTitle(project, lang);
  const imageSrc = resolveImageSrc(project, theme, lang);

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
    <article className={'project-card ' + (loadedImages[index] ? 'visible' : '')}>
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
          {project.tech.map((word) => (
            <span className="tech-box" key={word}>{word}</span>
          ))}
        </div>
        <ProjectLinks project={project} lang={lang} />
      </div>
    </article>
  );
};

export default ProjectCard;
