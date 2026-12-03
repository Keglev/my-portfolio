/**
 * @file ErrorBoundary.test.js
 * @module src/__tests__/components/ErrorBoundary
 * @testing components/ErrorBoundary/ErrorBoundary.js
 * @description Contract tests for the error boundary: normal child
 * rendering passes through unchanged, and a render error is caught and
 * replaced with the bilingual fallback UI (reload button + logged
 * console.error, no error detail exposed to the visitor).
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorBoundary from '../../components/ErrorBoundary/ErrorBoundary';

function Bomb() {
  throw new Error('boom');
}

// React 18 in development re-dispatches a render error as a window "error"
// event; jsdom prints unhandled ones to stderr with a full stack trace. Marking
// the event handled keeps the intended error out of the test output.
const swallowWindowError = (event) => event.preventDefault();

describe('ErrorBoundary', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    // Suppress React's uncaught error output; this test intentionally triggers render errors
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    window.addEventListener('error', swallowWindowError);
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    window.removeEventListener('error', swallowWindowError);
  });

  it('should render children when nothing throws', () => {
    render(
      <ErrorBoundary>
        <div>safe child</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('safe child')).toBeInTheDocument();
  });

  it('should render the bilingual fallback with a reload button when a child throws', () => {
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    );

    // Bilingual heading and body text
    expect(screen.getByText(/Something went wrong/)).toBeInTheDocument();
    expect(screen.getByText(/Etwas ist schiefgelaufen/)).toBeInTheDocument();
    expect(screen.getByText(/Bitte laden Sie die Seite neu/)).toBeInTheDocument();

    // Reload button present
    expect(screen.getByRole('button', { name: /reload/i })).toBeInTheDocument();

    // Error detail must NOT be exposed to the visitor
    expect(screen.queryByText(/boom/)).toBeNull();

    // Error is still logged for debugging
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('should call window.location.reload when the reload button is clicked', () => {
    const reloadMock = vi.fn();
    Object.defineProperty(window, 'location', {
      value: { reload: reloadMock },
      writable: true,
    });

    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    );

    fireEvent.click(screen.getByRole('button', { name: /reload/i }));
    expect(reloadMock).toHaveBeenCalledOnce();
  });
});
