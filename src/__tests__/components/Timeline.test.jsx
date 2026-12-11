/**
 * @file Timeline.test.jsx
 * @module src/__tests__/components/Timeline
 * @testing components/Timeline/Timeline.jsx
 * @description Contract tests for the timeline section: the heading names
 * the section, entries without details render as plain lines, entries with
 * details render as a collapsed disclosure that opens on click, and a
 * missing list resource renders an empty list instead of crashing.
 *
 * Out of scope: the real locale lists (their uniqueness is covered by
 * locales.test.js) and the section ids App puts around each instance.
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import Timeline from '../../components/Timeline/Timeline';

vi.mock('react-i18next', () => ({ useTranslation: vi.fn() }));
import { useTranslation } from 'react-i18next';

const ENTRIES = [
  { line: '2024 - today - Projects' },
  { line: '2023 - 2025 - Operator', details: ['Set up the machines', 'Posted orders in SAP'] },
];

function setup(entries = ENTRIES) {
  useTranslation.mockReturnValue({
    t: (key, opts) => (opts?.returnObjects ? entries : `text:${key}`),
  });
  render(<Timeline headingKey="careerSection.heading" itemsKey="careerSection.items" />);
}

describe('Timeline', () => {
  it('should name the section after its heading when it renders', () => {
    setup();

    expect(screen.getByRole('region', { name: 'text:careerSection.heading' })).toBeInTheDocument();
  });

  it('should render an entry without details as a plain line when the entry has no details', () => {
    setup();
    // The one disclosure on the page is the entry with details.
    const disclosure = screen.getByRole('group');

    expect(screen.getByText('2024 - today - Projects')).toBeVisible();
    expect(within(disclosure).queryByText('2024 - today - Projects')).not.toBeInTheDocument();
  });

  it('should keep the details collapsed when an entry with details first renders', () => {
    setup();

    expect(screen.getByText('2023 - 2025 - Operator')).toBeVisible();
    expect(screen.getByText('Set up the machines')).not.toBeVisible();
  });

  it('should show the details when the visitor opens the entry', () => {
    setup();

    fireEvent.click(screen.getByText('2023 - 2025 - Operator'));

    expect(screen.getByText('Set up the machines')).toBeVisible();
    expect(screen.getByText('Posted orders in SAP')).toBeVisible();
  });

  it('should render an empty list when the list resource is missing', () => {
    // i18next returns the key itself, a string, for a missing list resource.
    setup('careerSection.items');

    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});
