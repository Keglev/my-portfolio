/**
 * @file Root.jsx
 * @module Root
 * @summary The complete application tree, shared by the browser entry and the build-time pre-render.
 * @enterprise index.jsx hydrates exactly the tree that entry-server.jsx
 * rendered to HTML; keeping it in one component means the two cannot drift
 * apart, which React would report as a hydration mismatch. StrictMode is the
 * outermost wrapper so its development checks cover ErrorBoundary as well as
 * App; ErrorBoundary sits directly around App and catches any render error
 * in the application tree.
 */
import { StrictMode } from 'react';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';

/**
 * @returns {JSX.Element}
 */
const Root = () => (
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);

export default Root;
