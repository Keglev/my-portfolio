/*
 * File: theme-init.js
 * Summary: Applies the visitor's stored theme to <html data-theme> before the
 *   page paints.
 * Enterprise: Loaded as a classic, render-blocking script from index.html,
 *   because a module script runs after the first paint and the pre-rendered
 *   page would flash dark before switching to light. It is a file, not an
 *   inline script, because the Content-Security-Policy allows scripts from
 *   'self' only. ThemeContext.jsx reads the same key and values.
 */
try {
  if (window.localStorage.getItem('portfolio-theme') === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  }
} catch {
  // Storage unavailable (private mode): the dark default stays.
}
