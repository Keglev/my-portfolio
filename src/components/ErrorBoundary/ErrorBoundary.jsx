/**
 * @file ErrorBoundary.jsx
 * @module components/ErrorBoundary/ErrorBoundary
 * @summary Catches unhandled React rendering errors and displays a
 * bilingual (DE + EN) fallback UI instead of a blank page.
 * @enterprise Wraps App (see src/index.jsx) as the outermost boundary, so
 * it must render even if App itself -- including i18n init -- fails to
 * load. All fallback text is hardcoded in both German and English rather
 * than routed through t(): if the crash is i18n-related, a translation
 * call inside the fallback could itself throw, defeating the boundary.
 * Inline styles use the dark-theme token values so the fallback matches
 * the site's visual language even when the stylesheet fails to load.
 */
import React from 'react';

/** Dark-theme token colours, hardcoded so the fallback works without CSS. */
const FALLBACK_STYLES = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    padding: '2rem',
    background: '#0a192f',
    color: '#ccd6f6',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    textAlign: 'center',
  },
  heading: {
    fontSize: '1.5rem',
    marginBottom: '0.5rem',
    color: '#6cb6ff',
  },
  paragraph: {
    fontSize: '1rem',
    color: '#8892b0',
    marginBottom: '1.5rem',
  },
  button: {
    padding: '0.75rem 1.5rem',
    fontSize: '1rem',
    color: '#0a192f',
    background: '#6cb6ff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
};

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={FALLBACK_STYLES.wrapper}>
          <h2 style={FALLBACK_STYLES.heading}>
            Etwas ist schiefgelaufen / Something went wrong
          </h2>
          <p style={FALLBACK_STYLES.paragraph}>
            Bitte laden Sie die Seite neu.
            <br />
            Please reload the page.
          </p>
          <button
            type="button"
            style={FALLBACK_STYLES.button}
            onClick={() => window.location.reload()}
          >
            Neu laden / Reload
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
