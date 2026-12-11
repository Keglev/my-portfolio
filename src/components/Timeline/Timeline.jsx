/**
 * @file Timeline.jsx
 * @module components/Timeline/Timeline
 * @summary A page section with a heading and a list of dated entries, each optionally expandable.
 * @enterprise Renders both the career and the education section; App wraps
 * each instance in the section div whose id the sidebar links to. Entries
 * come from a locale list of { line, details? } objects. An entry with
 * details is a native <details> element, collapsed by default, so a
 * recruiter scans one line per station and opens only what interests them;
 * the browser provides keyboard and screen-reader support for the toggle.
 */
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import './Timeline.css';

/**
 * @param {Object} props
 * @param {string} props.headingKey i18n key of the section heading.
 * @param {string} props.itemsKey i18n key of the entry list.
 * @returns {JSX.Element}
 */
const Timeline = ({ headingKey, itemsKey }) => {
  const { t } = useTranslation();
  const headingId = useId();

  // i18next returns the key string when a list resource is missing; the guard
  // keeps the render safe in tests and in partially loaded locales
  const value = t(itemsKey, { returnObjects: true });
  const entries = Array.isArray(value) ? value : [];

  // Lines and detail texts are unique within their lists (locales.test.js),
  // so the text itself is a stable key.
  return (
    <section className="timeline" aria-labelledby={headingId}>
      <h2 id={headingId}>{t(headingKey)}</h2>
      <ul className="timeline-list">
        {entries.map(({ line, details }) => (
          <li className="timeline-entry" key={line}>
            {details ? (
              <details>
                <summary>{line}</summary>
                <ul className="timeline-details">
                  {details.map((detail) => <li key={detail}>{detail}</li>)}
                </ul>
              </details>
            ) : (
              <p className="timeline-line">{line}</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Timeline;
