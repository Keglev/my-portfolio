/**
 * @file index.jsx
 * @module index
 * @summary Browser entry point: loads the fonts and global styles, then hydrates the pre-rendered page.
 * @enterprise The production build pre-renders the German page into
 * index.html (scripts/prerender.js), so #root already holds the markup and
 * React only attaches to it (hydrateRoot). The dev server serves the bare
 * template, where #root is empty and the tree is rendered from scratch.
 */
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/jetbrains-mono/400.css';
import './index.css';
import Root from './Root';

const container = document.getElementById('root');

if (container.hasChildNodes()) {
  hydrateRoot(container, <Root />);
} else {
  createRoot(container).render(<Root />);
}
