/**
 * @file Sidebar.test.js
 * @module src/__tests__/components/Sidebar/Sidebar
 * @testing components/Sidebar/Sidebar.js
 * @description Contract tests for the sidebar: the Impressum/Datenschutz
 * jump buttons' scrollIntoView calls, including the absent-target no-op
 * case.
 *
 * Out of scope: SidebarMenu's own rendering (navigation, active-section
 * highlight, language, theme, CV), stubbed here; see SidebarMenu.test.jsx.
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Sidebar from '../../../components/Sidebar/Sidebar';

vi.mock('react-i18next', () => ({ useTranslation: vi.fn() }));
import { useTranslation } from 'react-i18next';

vi.mock('../../../components/Sidebar/SidebarMenu', () => ({
  default: () => <div data-testid="sidebar-menu" />,
}));

describe('Sidebar', () => {
  let originalScrollIntoView;

  beforeEach(() => {
    vi.clearAllMocks();
    useTranslation.mockReturnValue({ t: (k) => k });
    originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    HTMLElement.prototype.scrollIntoView = originalScrollIntoView;
  });

  it('should scroll to the correct legal section when the corresponding button is clicked', () => {
    render(
      <>
        <Sidebar />
        <div id="Impressum" />
        <div id="Datenschutz" />
      </>
    );

    fireEvent.click(screen.getByRole('button', { name: /jump to impressum section/i }));
    fireEvent.click(screen.getByRole('button', { name: /jump to privacy policy section/i }));

    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalledTimes(2);
  });

  it('should not call scrollIntoView when the target legal section is absent from the DOM', () => {
    render(<Sidebar />);

    fireEvent.click(screen.getByRole('button', { name: /jump to impressum section/i }));
    fireEvent.click(screen.getByRole('button', { name: /jump to privacy policy section/i }));

    expect(HTMLElement.prototype.scrollIntoView).not.toHaveBeenCalled();
  });
});
