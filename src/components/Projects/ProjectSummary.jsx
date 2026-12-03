/**
 * @file ProjectSummary.js
 * @module components/Projects/ProjectSummary
 * @summary Renders the descriptive summary for a curated project card.
 * @enterprise Both summaryEn and summaryDe are always present in the
 * config, so language selection is a straightforward switch with no
 * missing-translation fallback. Receives the normalised locale ('de'
 * or 'en') from ProjectCard via the shared i18n/language helper.
 */
import React from 'react';

/**
 * @param {Object} project - Curated project data (ProjectConfig shape from src/data/projects.config)
 * @param {string} lang - Normalised locale ('de' or 'en')
 * @returns {JSX.Element}
 */
const ProjectSummary = ({ project, lang }) => {
  const text = lang === 'de' ? project.summaryDe : project.summaryEn;
  return <p>{text}</p>;
};

export default ProjectSummary;
