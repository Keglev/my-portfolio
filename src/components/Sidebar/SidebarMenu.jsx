/**
 * @file SidebarMenu.js
 * @module components/Sidebar/SidebarMenu
 * @summary Sidebar navigation links, language switcher, and CV download button.
 * @enterprise NAV_ITEMS ids must match the section wrapper ids in App.js
 * exactly (react-scroll's `to` prop targets them by id). CV file selection
 * delegates to data/cvAssets.config, the single source of truth shared
 * with Hero's own CV link. The DE|EN language labels are deliberately
 * hardcoded literals, not i18n keys -- they name the language itself, so
 * translating "DE" through i18n would be circular. cvLabel, by contrast,
 * is real UI copy hardcoded per-language rather than routed through i18n;
 * unlike the language labels this is inconsistent with the rest of the
 * codebase, but left as-is here since fixing it is outside the CV-asset
 * dedup this file just received.
 */
import React from 'react';
import { Link } from 'react-scroll';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/useTheme';
import { getCvFile } from '../../data/cvAssets.config';

const NAV_ITEMS = [
  { id: 'About',    key: 'about' },
  { id: 'Projects', key: 'projects' },
  { id: 'Skills',   key: 'skills' },
  { id: 'Contact',  key: 'contact' },
];

/**
 * @returns {JSX.Element}
 */
const SidebarMenu = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();

  const cvFile = getCvFile(i18n.language);
  const cvLabel = i18n.language === 'de' ? 'Lebenslauf herunterladen' : 'Download Resume';

  return (
    <>
      <div className="sidebar-menu">
        {NAV_ITEMS.map(({ id, key }) => (
          <Link
            className="sidebar-link"
            key={id}
            to={id}
            smooth={true}
            duration={500}
            spy={true}
            // spy marks the link of the section in view inside #scroll-container;
            // 'active' is the class Sidebar.css styles for the current section.
            activeClass="active"
            containerId="scroll-container"
            // The sidebar is static on mobile (no fixed top bar), so we stop
            // slightly BEFORE the heading instead of scrolling past it
            offset={-10}
          >
            {t(key)}
          </Link>
        ))}
      </div>

      <div className="sidebar-lang-group" role="group" aria-label="Language switch">
        {/* Compact DE | EN text switch (flags are ambiguous for languages); active one is accented */}
        <button
          onClick={() => i18n.changeLanguage('de')}
          aria-label="Auf Deutsch umschalten"
          aria-pressed={i18n.language.startsWith('de')}
        >
          DE
        </button>
        <button
          onClick={() => i18n.changeLanguage('en')}
          aria-label="Switch to English"
          aria-pressed={!i18n.language.startsWith('de')}
        >
          EN
        </button>
        <button
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? t('theme.light') : t('theme.dark')}
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </div>

      <div className="sidebar-cv-wrapper">
        <a
          className="sidebar-cv-link"
          href={cvFile}
          download
          target="_blank"
          rel="noopener noreferrer"
          aria-label={cvLabel}
        >
          {cvLabel}
        </a>
      </div>
    </>
  );
};

export default SidebarMenu;
