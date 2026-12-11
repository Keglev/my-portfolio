/**
 * @file ThemeContext.test.jsx
 * @module src/__tests__/context/ThemeContext
 * @testing context/ThemeContext.jsx, context/useTheme.js
 * @description Contract tests for the theme provider: it defaults to
 * dark, toggles to light and updates the <html data-theme> attribute and
 * localStorage, restores a persisted theme in the browser, renders the dark
 * default on the server (the build-time pre-render) whatever is stored,
 * and falls back to dark (with a no-op toggle) when rendered without a
 * provider.
 *
 * Out of scope: the attribute on page load, which public/theme-init.js sets
 * before React runs.
 */
import { render, screen, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ThemeProvider } from '../../context/ThemeContext';
import { useTheme } from '../../context/useTheme';

const Probe = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <button onClick={toggleTheme}>toggle</button>
    </div>
  );
};

describe('ThemeContext', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('should default to dark when no theme is persisted', () => {
    render(<ThemeProvider><Probe /></ThemeProvider>);

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('should render the dark default on the server when a light theme is persisted', () => {
    // The pre-rendered HTML must not depend on the build machine's storage,
    // and the browser's first render must match it.
    window.localStorage.setItem('portfolio-theme', 'light');

    const view = renderToString(<ThemeProvider><Probe /></ThemeProvider>);

    expect(view).toContain('>dark<');
    expect(view).not.toContain('>light<');
  });

  it('should toggle to light, update the attribute, and persist the choice when toggleTheme is called', () => {
    render(<ThemeProvider><Probe /></ThemeProvider>);

    fireEvent.click(screen.getByText('toggle'));

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(window.localStorage.getItem('portfolio-theme')).toBe('light');
  });

  it('should restore a persisted light theme when the provider mounts', () => {
    window.localStorage.setItem('portfolio-theme', 'light');

    render(<ThemeProvider><Probe /></ThemeProvider>);

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
  });

  it('should fall back to dark when there is no provider', () => {
    render(<Probe />);

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('should stay dark and not throw when the toggle is used without a provider', () => {
    // Components rendered in isolation get the context's default value; its
    // toggle must be a safe no-op rather than a crash.
    render(<Probe />);

    fireEvent.click(screen.getByText('toggle'));

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('should return to dark when the visitor toggles the theme a second time', () => {
    // The toggle has to work in both directions, not just away from the
    // default -- a visitor who switches to light and back must land on the
    // same theme they started with.
    render(<ThemeProvider><Probe /></ThemeProvider>);

    fireEvent.click(screen.getByText('toggle'));
    fireEvent.click(screen.getByText('toggle'));

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(window.localStorage.getItem('portfolio-theme')).toBe('dark');
  });

  it('should ignore the persisted value when it is not a known theme name', () => {
    // Guards against a stale or hand-edited storage entry rendering the site
    // with an undefined theme attribute.
    window.localStorage.setItem('portfolio-theme', 'solarized');

    render(<ThemeProvider><Probe /></ThemeProvider>);

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('should still render with the default theme when localStorage is unavailable', () => {
    // Private-browsing mode makes localStorage throw on access. The site must
    // still render rather than crash on mount.
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });

    render(<ThemeProvider><Probe /></ThemeProvider>);

    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    getItem.mockRestore();
  });

  it('should keep working when the theme choice cannot be persisted', () => {
    // Toggling must not be blocked by a storage write failure; the choice
    // simply does not survive a reload.
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    render(<ThemeProvider><Probe /></ThemeProvider>);
    fireEvent.click(screen.getByText('toggle'));

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    setItem.mockRestore();
  });
});
