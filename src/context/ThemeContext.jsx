/**
 * @file ThemeContext.jsx
 * @module context/ThemeContext
 * @summary Provides light/dark theme state and a toggle to the component tree.
 * @enterprise Single source of truth for theme state, consumed by Sidebar
 * (toggle UI) and ProjectCard (theme-specific screenshot selection). The
 * visitor's choice lives in localStorage and in the <html data-theme>
 * attribute, which index.css's CSS variable overrides key on.
 *
 * The page is pre-rendered at build time, with no visitor, in the dark
 * default; the client's first render has to match that HTML. The stored
 * choice is therefore read through useSyncExternalStore: React renders the
 * server snapshot (dark) while hydrating and the stored value right after.
 * public/theme-init.js sets the attribute before the first paint, so the
 * colours never flash; this provider changes it only when the visitor
 * toggles. When storage throws (private mode), the choice is kept in state
 * for the visit and is not persisted.
 * The context object and useTheme() live in useTheme.js, so this module
 * exports the provider component only (a Fast Refresh requirement).
 */
import { useState, useSyncExternalStore } from 'react';
import { ThemeContext } from './useTheme';

// Same key and values as public/theme-init.js, which runs before React.
const STORAGE_KEY = 'portfolio-theme';
const DEFAULT_THEME = 'dark';

// Providers mounted on the page; each re-reads storage after a toggle.
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const readStoredTheme = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch { /* storage unavailable (private mode) -- fall through */ }
  return DEFAULT_THEME;
};

const readServerTheme = () => DEFAULT_THEME;

/**
 * Provides the current theme and a toggle to the component tree, and keeps
 * the <html data-theme> attribute and localStorage in sync.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children
 * @returns {JSX.Element}
 */
export const ThemeProvider = ({ children }) => {
  const storedTheme = useSyncExternalStore(subscribe, readStoredTheme, readServerTheme);
  const [unsavedTheme, setUnsavedTheme] = useState(null);
  const theme = unsavedTheme ?? storedTheme;

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      setUnsavedTheme(null);
      listeners.forEach((listener) => listener());
    } catch {
      // Not persisted; the theme still applies for this visit.
      setUnsavedTheme(next);
    }
  };

  return (
    <ThemeContext value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext>
  );
};
