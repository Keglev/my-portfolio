/**
 * @file Sidebar.i18n.test.jsx
 * @module src/__tests__/components/Sidebar/Sidebar.i18n
 * @testing components/Sidebar/Sidebar.jsx
 * @description Real-i18n test for the accessible names of the legal jump
 * buttons. Sidebar.test.jsx mocks t() as an identity function, which would
 * pass even if a key were missing from de.json or en.json; only the real
 * i18n instance shows that each language resolves both labels.
 *
 * Out of scope: SidebarMenu, stubbed here; see SidebarMenu.i18n.test.jsx.
 */
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import Sidebar from '../../../components/Sidebar/Sidebar';
import i18n from '../../../i18n';

vi.mock('../../../components/Sidebar/SidebarMenu', () => ({
  default: () => <div data-testid="sidebar-menu" />,
}));

const renderInLanguage = async (language) => {
  await i18n.changeLanguage(language);
  render(
    <I18nextProvider i18n={i18n}>
      <Sidebar />
    </I18nextProvider>
  );
};

describe('Sidebar (real i18n)', () => {
  afterAll(() => i18n.changeLanguage('de'));

  it('should name the legal jump buttons in German when the language is German', async () => {
    await renderInLanguage('de');

    expect(screen.getByRole('button', { name: 'Zum Impressum springen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Zur Datenschutzerklärung springen' })).toBeInTheDocument();
  });

  it('should name the legal jump buttons in English when the language is English', async () => {
    await renderInLanguage('en');

    expect(screen.getByRole('button', { name: 'Jump to the Impressum' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Jump to the privacy policy' })).toBeInTheDocument();
  });
});
