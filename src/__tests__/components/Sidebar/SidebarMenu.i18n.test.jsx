/**
 * @file SidebarMenu.i18n.test.jsx
 * @module src/__tests__/components/Sidebar/SidebarMenu.i18n
 * @testing components/Sidebar/SidebarMenu.jsx
 * @description Real-i18n integration test for SidebarMenu's dynamic
 * NAV_ITEMS key resolution.
 *
 * Every other SidebarMenu test mocks react-i18next (see
 * SidebarMenu.test.jsx) -- this file deliberately does not. SidebarMenu.jsx
 * renders its nav labels via t(key) where `key` comes from the NAV_ITEMS
 * array, not a literal string in source (unlike most other components,
 * which call t('some.key') directly). A mocked identity translation
 * (t: (k) => k) would make a typo in NAV_ITEMS or a missing key in
 * en.json/de.json invisible: the mock renders whatever string it's given
 * regardless of whether that key actually resolves in the real locale
 * files. Only a test against the real i18n instance can catch that class
 * of bug, so this one case is kept as a real integration test rather than
 * converted to match the sibling mock pattern.
 */
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import SidebarMenu from '../../../components/Sidebar/SidebarMenu';
import i18n from '../../../i18n';

// react-i18next stays REAL here (that is this file's whole point); the
// active-section hook goes, because jsdom has no IntersectionObserver.
vi.mock('../../../components/Sidebar/useActiveSection', () => ({ default: () => null }));

describe('SidebarMenu (real i18n)', () => {
  it('should render the navigation links with their real translated labels when the language is English', () => {
    i18n.changeLanguage('en');

    render(
      <I18nextProvider i18n={i18n}>
        <SidebarMenu />
      </I18nextProvider>
    );

    // use role/name queries to avoid ambiguous matches (e.g. "Projects Documentation")
    expect(screen.getByRole('link', { name: /^projects$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /about/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^career$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^education$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^contact$/i })).toBeInTheDocument();
  });

  it('should render the career and education links with their German labels when the language is German', () => {
    i18n.changeLanguage('de');

    render(
      <I18nextProvider i18n={i18n}>
        <SidebarMenu />
      </I18nextProvider>
    );

    expect(screen.getByRole('link', { name: 'Werdegang' })).toHaveAttribute('href', '#Career');
    expect(screen.getByRole('link', { name: 'Bildung' })).toHaveAttribute('href', '#Education');
  });
});
