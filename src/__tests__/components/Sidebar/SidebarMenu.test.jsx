/**
 * @file SidebarMenu.test.jsx
 * @module src/__tests__/components/Sidebar/SidebarMenu
 * @testing components/Sidebar/SidebarMenu.jsx
 * @description Contract tests for the sidebar menu: language-button click
 * behavior, the German CV link/label swap, one nav link per page
 * section pointing at the section wrapper ids in App, and the link of the
 * section in view marked with aria-current.
 *
 * Out of scope: real translation resolution of the dynamic NAV_ITEMS keys
 * (t(key) where key is a variable, not a literal in source) -- covered
 * separately in SidebarMenu.i18n.test.js, which uses the real i18n
 * instance instead of this file's mock. See that file's header for why.
 * Which section is in view is decided by useActiveSection, mocked here and
 * tested in useActiveSection.test.js.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import SidebarMenu from '../../../components/Sidebar/SidebarMenu';
import { ThemeProvider } from '../../../context/ThemeContext';

vi.mock('react-i18next', () => ({ useTranslation: vi.fn() }));
import { useTranslation } from 'react-i18next';
vi.mock('../../../components/Sidebar/useActiveSection', () => ({ default: vi.fn(() => null) }));
import useActiveSection from '../../../components/Sidebar/useActiveSection';

describe('SidebarMenu', () => {
  beforeEach(() => {
    useActiveSection.mockReturnValue(null);
  });

  it('should call i18n.changeLanguage with the correct locale when a language button is clicked', () => {
    const changeLanguage = vi.fn();
    useTranslation.mockReturnValue({ t: (k) => k, i18n: { language: 'en', changeLanguage } });

    render(<SidebarMenu />);

    fireEvent.click(screen.getByRole('button', { name: 'sidebar.switchToEn' }));
    fireEvent.click(screen.getByRole('button', { name: 'sidebar.switchToDe' }));

    expect(changeLanguage).toHaveBeenCalledWith('en');
    expect(changeLanguage).toHaveBeenCalledWith('de');
  });

  it('should render the German CV label and file when the active language is de', () => {
    useTranslation.mockReturnValue({ t: (k) => k, i18n: { language: 'de', changeLanguage: vi.fn() } });

    render(<SidebarMenu />);

    expect(screen.getByRole('link', { name: 'sidebar.cvDownload' })).toHaveAttribute(
      'href',
      '/Carlos_Keglevich_Java_Entwickler.pdf'
    );
  });

  it('should render one nav link per page section, pointing at its section id, when the menu renders', () => {
    useTranslation.mockReturnValue({ t: (k) => k, i18n: { language: 'en', changeLanguage: vi.fn() } });

    render(<SidebarMenu />);

    expect(screen.getByRole('link', { name: /^about$/i })).toHaveAttribute('href', '#About');
    expect(screen.getByRole('link', { name: /^skills$/i })).toHaveAttribute('href', '#Skills');
    expect(screen.getByRole('link', { name: /^projects$/i })).toHaveAttribute('href', '#Projects');
    expect(screen.getByRole('link', { name: /^career$/i })).toHaveAttribute('href', '#Career');
    expect(screen.getByRole('link', { name: /^education$/i })).toHaveAttribute('href', '#Education');
    expect(screen.getByRole('link', { name: /^contact$/i })).toHaveAttribute('href', '#Contact');
  });

  it('should mark only the link of the section in view as the current location when a section is active', () => {
    useTranslation.mockReturnValue({ t: (k) => k, i18n: { language: 'en', changeLanguage: vi.fn() } });
    useActiveSection.mockReturnValue('Projects');

    render(<SidebarMenu />);

    expect(screen.getByRole('link', { name: /^projects$/i })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('link', { name: /^about$/i })).not.toHaveAttribute('aria-current');
  });

  it('should mark no link as the current location when no section is in view', () => {
    useTranslation.mockReturnValue({ t: (k) => k, i18n: { language: 'en', changeLanguage: vi.fn() } });

    render(<SidebarMenu />);

    // The Projects link exists, so the absence below is not vacuous.
    expect(screen.getByRole('link', { name: /^projects$/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { current: 'location' })).not.toBeInTheDocument();
  });

  describe('theme switch', () => {
    // Label, tooltip and glyph describe the theme the button switches TO; the
    // reverse looks fine in a screenshot but misleads a screen-reader user.
    beforeEach(() => {
      useTranslation.mockReturnValue({
        t: (k) => k,
        i18n: { language: 'en', changeLanguage: vi.fn() },
      });
      window.localStorage.clear();
      document.documentElement.removeAttribute('data-theme');
    });

    it('should offer to switch to the light theme when the dark theme is active', () => {
      render(
        <ThemeProvider>
          <SidebarMenu />
        </ThemeProvider>
      );

      const button = screen.getByRole('button', { name: 'sidebar.switchToLight' });

      expect(button).toHaveAttribute('title', 'theme.light');
      expect(button).toHaveTextContent('☀');
    });

    it('should offer to switch back to the dark theme when the light theme is active', () => {
      window.localStorage.setItem('portfolio-theme', 'light');

      render(
        <ThemeProvider>
          <SidebarMenu />
        </ThemeProvider>
      );

      const button = screen.getByRole('button', { name: 'sidebar.switchToDark' });

      expect(button).toHaveAttribute('title', 'theme.dark');
      expect(button).toHaveTextContent('☾');
    });

    it('should switch the theme when the visitor clicks the toggle', () => {
      render(
        <ThemeProvider>
          <SidebarMenu />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByRole('button', { name: 'sidebar.switchToLight' }));

      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
      expect(screen.getByRole('button', { name: 'sidebar.switchToDark' })).toBeInTheDocument();
    });
  });
});
