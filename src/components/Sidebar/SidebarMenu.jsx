/**
 * @file SidebarMenu.js
 * @module components/Sidebar/SidebarMenu
 * @summary Sidebar navigation links, language switcher, and CV download button.
 * @enterprise NAV_ITEMS ids must match the section wrapper ids in App.js
 * exactly (react-scroll's `to` prop targets them by id). CV file selection
 * delegates to data/cvAssets.config, the single source of truth shared
 * with Hero's own CV link. The DE|EN language labels are deliberately
 * hardcoded literals, not i18n keys -- they name the language itself, so
 * translating "DE" through i18n would be circular. All other UI text
 * (CV label, aria-labels, theme-switch labels) routes through i18n keys
 * in the sidebar namespace. Language detection uses the shared
 * i18n/language helper.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, StyledLink, LanguageWrapper, CVDownloadWrapper, CVDownloadLink } from './SidebarStyles';
import { useTheme } from '../../context/useTheme';
import { getCvFile } from '../../data/cvAssets.config';
import { isGerman } from '../../i18n/language';

const NAV_ITEMS = [
  { id: 'About',    key: 'about' },
  { id: 'Skills',   key: 'skills' },
  { id: 'Projects', key: 'projects' },
  { id: 'Contact',  key: 'contact' },
];

/**
 * @returns {JSX.Element}
 */
const SidebarMenu = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();

  const cvFile = getCvFile(i18n.language);
  const cvLabel = t('sidebar.cvDownload');

  return (
    <>
      <Menu>
        {NAV_ITEMS.map(({ id, key }) => (
          <StyledLink
            key={id}
            to={id}
            smooth={true}
            duration={500}
            spy={true}
            // spy marks the link of the section in view inside #scroll-container;
            // 'active' is the class SidebarStyles' StyledLink styles.
            activeClass="active"
            containerId="scroll-container"
            // The sidebar is static on mobile (no fixed top bar), so we stop
            // slightly BEFORE the heading instead of scrolling past it
            offset={-10}
          >
            {t(key)}
          </StyledLink>
        ))}
      </Menu>

      <LanguageWrapper role="group" aria-label={t('sidebar.languageSwitch')}>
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
      </LanguageWrapper>

      <CVDownloadWrapper>
        <CVDownloadLink
          href={cvFile}
          download
          target="_blank"
          rel="noopener noreferrer"
          aria-label={cvLabel}
        >
          {cvLabel}
        </CVDownloadLink>
      </CVDownloadWrapper>
    </>
  );
};

export default SidebarMenu;
