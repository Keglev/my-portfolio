/**
 * @file ProjectLinks.jsx
 * @module components/Projects/ProjectLinks
 * @summary The link rows of a project card: up to five primary links in a
 * locked order, then an optional row of deep documentation links.
 * @enterprise The order (live app, docs hub, repository, second repository,
 * API reference) is fixed so every card reads the same way; only the
 * repository link is mandatory. The documentation row is styled quieter than
 * the primary links. All links open in a new tab with noopener noreferrer.
 */
import { useTranslation } from 'react-i18next';

/**
 * Primary links in render order: the project field holding the URL and the
 * locale key of its label.
 */
const PRIMARY_LINKS = [
  { field: 'liveUrl', label: 'urlLabel' },
  { field: 'docsUrl', label: 'viewDocs' },
  { field: 'repoUrl', label: 'viewOnGithub' },
  { field: 'repoUrlSecondary', label: 'viewOnGithubFrontend' },
  { field: 'apiUrl', label: 'apiRefLabel' },
];

/**
 * @param {Object} props
 * @param {Object} props.project - ProjectConfig entry (src/data/projects.config)
 * @param {'de'|'en'} props.lang - Normalised locale, picks the doc-link titles
 * @returns {JSX.Element}
 */
const ProjectLinks = ({ project, lang }) => {
  const { t } = useTranslation();
  const docLinks = project.docLinks || [];

  return (
    <>
      <div className="project-links">
        {PRIMARY_LINKS.filter(({ field }) => project[field]).map(({ field, label }) => (
          <a key={field} href={project[field]} target="_blank" rel="noopener noreferrer" className="project-link">
            {t(label)}
          </a>
        ))}
      </div>
      {docLinks.length > 0 && (
        <ul className="doc-links-row">
          {docLinks.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {lang === 'de' ? link.titleDe : link.titleEn}
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

export default ProjectLinks;
