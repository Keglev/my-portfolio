/**
 * @file Legal.test.jsx
 * @module src/__tests__/components/Legal
 * @testing components/Legal/Legal.jsx
 * @description Contract tests for the Legal section with the real locale
 * content: the Impressum and Datenschutz headings render, the markup the
 * legal copy uses (<p>, <h4>, <strong>, <br/>) becomes real elements, and
 * any other tag in the copy is shown as text instead of being turned into
 * markup.
 */
import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../i18n';
import Legal from '../../components/Legal/Legal';

const renderLegal = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <Legal />
    </I18nextProvider>
  );

const IMPRESSUM_KEY = 'legal.impressumContent';
const originalImpressum = i18n.getResource('de', 'translation', IMPRESSUM_KEY);

describe('Legal', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('de');
  });

  afterEach(() => {
    // The second test overrides the copy; restore it for every other test
    i18n.addResource('de', 'translation', IMPRESSUM_KEY, originalImpressum);
  });

  it('should render both legal headings and the structured copy when Legal mounts', () => {
    renderLegal();

    expect(screen.getByRole('heading', { level: 2, name: i18n.t('legal.impressumHeading') })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: i18n.t('legal.datenschutzHeading') })).toBeInTheDocument();
    // Sub-headings and emphasis from the locale copy are elements, not raw tags
    expect(screen.getByRole('heading', { level: 4, name: 'Haftung für Inhalte' })).toBeInTheDocument();
    expect(screen.getAllByRole('strong').length).toBeGreaterThan(0);
    expect(screen.queryByText(/<\/?(p|h4|strong)>/)).not.toBeInTheDocument();
  });

  it('should show a tag as text, not markup, when the legal copy uses one outside the tag map', () => {
    // Legal maps only <p>, <h4>, <strong> and <br/>; anything else must not
    // reach the DOM as an element, even if it slips into a locale file.
    i18n.addResource('de', 'translation', IMPRESSUM_KEY, '<p>Hinweis <script>alert(1)</script></p>');

    renderLegal();

    expect(screen.getByText('Hinweis <script>alert(1)</script>')).toBeInTheDocument();
  });
});
