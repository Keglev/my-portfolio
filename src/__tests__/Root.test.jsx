/**
 * @file Root.test.jsx
 * @module src/__tests__/Root
 * @testing Root.jsx
 * @description Contract tests for the shared application tree: it renders
 * App, and a render error inside App reaches the ErrorBoundary instead of
 * unmounting the page.
 *
 * Out of scope: App's own sections (App.test.jsx) and the fallback's
 * content (ErrorBoundary.test.jsx).
 */
import { render, screen } from '@testing-library/react';
import Root from '../Root';

let appShouldThrow = false;

vi.mock('../App', () => ({
  default: function App() {
    if (appShouldThrow) throw new Error('boom');
    return <p>app content</p>;
  },
}));

describe('Root', () => {
  afterEach(() => {
    appShouldThrow = false;
  });

  it('should render the application when nothing fails', () => {
    render(<Root />);

    expect(screen.getByText('app content')).toBeInTheDocument();
  });

  it('should show the error fallback when the application throws while rendering', () => {
    appShouldThrow = true;
    // React reports the caught error to console.error; it is expected here.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<Root />);

    expect(screen.queryByText('app content')).not.toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
    consoleError.mockRestore();
  });
});
