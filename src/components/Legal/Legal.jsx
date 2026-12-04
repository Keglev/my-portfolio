/**
 * @file Legal.js
 * @module components/Legal/Legal
 * @summary Renders the German legal pages: Impressum and Datenschutzerklarung.
 * @enterprise Both sections reuse the project-card layout for visual
 * consistency with the rest of the site. The legal texts in the locale files
 * carry <p>, <h4>, <strong> and <br/> markup. Trans maps exactly those tags
 * to React elements, so no HTML string is ever injected into the DOM; any
 * other tag in the copy is rendered as plain text instead of markup.
 */
import React from 'react';
import { Trans, useTranslation } from 'react-i18next';
import './Legal.css';

/**
 * Sub-heading inside the legal copy. Trans passes the heading text as
 * children; a bare <h4 /> in the tag map would read as an empty heading.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
const LegalSubHeading = ({ children }) => <h4>{children}</h4>;

// The only tags the legal copy may use; see the file header.
const LEGAL_MARKUP = { p: <p />, h4: <LegalSubHeading />, strong: <strong />, br: <br /> };

/**
 * @returns {JSX.Element} Fragment containing Impressum and Datenschutz sections.
 */
const Legal = () => {
  const { t } = useTranslation();
  return (
    <>
      <div className="project-container" id="Impressum">
        <h2 className="legal-heading">{t('legal.impressumHeading')}</h2>
        <div className="project-grid">
          <div className="project-card visible">
            <div className="project-content legal-content">
              <div>
                <Trans i18nKey="legal.impressumContent" components={LEGAL_MARKUP} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="project-container" id="Datenschutz">
        <h2 className="legal-heading">{t('legal.datenschutzHeading')}</h2>
        <div className="project-grid">
          <div className="project-card visible">
            <div className="project-content legal-content">
              <div>
                <Trans i18nKey="legal.datenschutzContent" components={LEGAL_MARKUP} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Legal;
