/**
 * @file SidebarMenu.jsx
 * @module components/Sidebar/SidebarMenu
 * @summary Sidebar navigation links, language switcher, and CV download button.
 * @enterprise NAV_ITEMS ids must match the section wrapper ids in App.jsx
 * exactly: each link is a native #id anchor, so the browser scrolls
 * #scroll-container to the section itself (smooth scrolling and the
 * scroll-margin offset come from App.css) and the link stays reachable by
 * keyboard. useActiveSection marks the section in view. CV file selection
 * delegates to data/cvAssets.config, the single source of truth shared
 * with Hero's own CV link. The DE|EN language labels are deliberately
 * hardcoded literals, not i18n keys -- they name the language itself, so
 * translating "DE" through i18n would be circular. All other UI text
 * (CV label, aria-labels, theme-switch labels) routes through i18n keys
 * in the sidebar namespace. Language detection uses the shared
 * i18n/language helper. Styling comes from the class names in Sidebar.css.
 */
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/useTheme';
import { getCvFile } from '../../data/cvAssets.config';
import { isGerman } from '../../i18n/language';
import useActiveSection from './useActiveSection';

const NAV_ITEMS = [
  { id: 'About',     key: 'about' },
  { id: 'Projects',  key: 'projects' },
  { id: 'Skills',    key: 'skills' },
  { id: 'Career',    key: 'career' },
  { id: 'Education', key: 'education' },
  { id: 'Contact',   key: 'contact' },
];

const SECTION_IDS = NAV_ITEMS.map(({ id }) => id);

/**
 * @returns {JSX.Element}
 */
const SidebarMenu = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const activeId = useActiveSection(SECTION_IDS, 'scroll-container');

  const cvFile = getCvFile(i18n.language);
  const cvLabel = t('sidebar.cvDownload');

  return (
    <>
      <div className="sidebar-menu">
        {NAV_ITEMS.map(({ id, key }) => (
          <a
            className="sidebar-link"
            key={id}
            href={`#${id}`}
            aria-current={id === activeId ? 'location' : undefined}
          >
            {t(key)}
          </a>
        ))}
      </div>

      <div className="sidebar-lang-group" role="group" aria-label={t('sidebar.languageSwitch')}>
        {/* Compact DE | EN text switch (flags are ambiguous for languages); active one is accented */}
        <button
          onClick={() => i18n.changeLanguage('de')}
          aria-label={t('sidebar.switchToDe')}
          aria-pressed={isGerman(i18n.language)}
        >
          DE
        </button>
        <button
          onClick={() => i18n.changeLanguage('en')}
          aria-label={t('sidebar.switchToEn')}
          aria-pressed={!isGerman(i18n.language)}
        >
          EN
        </button>
        <button
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t('sidebar.switchToLight') : t('sidebar.switchToDark')}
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
