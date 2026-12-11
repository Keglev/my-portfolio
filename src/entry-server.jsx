/**
 * @file entry-server.jsx
 * @module entry-server
 * @summary Build-time entry that renders the application tree to an HTML string.
 * @enterprise Built with `vite build --ssr` and called once by
 * scripts/prerender.js, which writes the result into dist/index.html. It runs
 * in Node during the build, never in a visitor's browser, so a crawler or a
 * link preview without JavaScript sees the German content (i18n defaults to
 * German) instead of an empty #root.
 */
import { renderToString } from 'react-dom/server';
import Root from './Root';

/**
 * @returns {string} The markup that belongs inside #root.
 */
export const render = () => renderToString(<Root />);
