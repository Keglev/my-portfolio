/**
 * @file Sidebar.js
 * @module components/Sidebar/Sidebar
 * @summary Fixed left-hand navigation sidebar.
 * @enterprise Holds the name, the footer and the jump buttons to the German
 * legal pages; navigation, language and theme switching and the CV download
 * live in SidebarMenu. The active-section highlight is react-scroll's spy
 * on #scroll-container (see SidebarMenu), because the window itself never
 * scrolls in this layout.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  SidebarContainer,
  NameTitle,
  FooterMessage,
  LegalButton,
} from './SidebarStyles';
import SidebarMenu from './SidebarMenu';

/**
 * @returns {JSX.Element}
 */
const Sidebar = () => {
  const { t } = useTranslation();

  return (
    <SidebarContainer>
      <NameTitle>
        <h1>{t('name')}</h1>
        <h2>{t('title')}</h2>
      </NameTitle>
      <SidebarMenu />
      <FooterMessage>
        <p>{t('footerMessage')}</p>
        <p className="footer-name">Carlos Keglevich</p>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <LegalButton
            type="button"
            aria-label="Jump to Impressum section"
            onClick={() => document.getElementById('Impressum')?.scrollIntoView({ behavior: 'smooth' })}
          >
            {t('impressumLink')}
          </LegalButton>
          <span style={{ color: 'var(--color-text-muted)' }}>|</span>
          <LegalButton
            type="button"
            aria-label="Jump to privacy policy section"
            onClick={() => document.getElementById('Datenschutz')?.scrollIntoView({ behavior: 'smooth' })}
          >
            {t('datenschutzLink')}
          </LegalButton>
        </div>
      </FooterMessage>
    </SidebarContainer>
  );
};

export default Sidebar;
