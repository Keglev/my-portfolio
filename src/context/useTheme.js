/**
 * @file useTheme.js
 * @module context/useTheme
 * @summary The theme context object and the hook that reads it.
 * @enterprise Kept apart from ThemeContext.jsx (the provider) because Vite's Fast Refresh
 * can only hot-swap a module that exports components and nothing else; a
 * hook exported beside the provider forces a full page reload on every
 * edit. Import direction: ThemeContext.jsx and the consumers depend on this
 * module, never the other way round.
 */
import { createContext, useContext } from 'react';

/**
 * Default value doubles as the no-provider fallback: dark theme and a no-op
 * toggle, so isolated component tests need no ThemeProvider wrapper.
 */
export const ThemeContext = createContext({ theme: 'dark', toggleTheme: () => {} });

/**
 * Access the active theme. Safe without a provider (defaults to dark).
 *
 * @returns {{theme: string, toggleTheme: Function}}
 */
export const useTheme = () => useContext(ThemeContext);
