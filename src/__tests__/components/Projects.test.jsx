/**
 * @file Projects.test.js
 * @module src/__tests__/components/Projects
 * @testing components/Projects/Projects.js
 * @description Contract tests for the Projects section: it renders one
 * ProjectCard per curated config entry with the correct project + index
 * props, and renders the portfolio-meta strip's source/docs/coverage
 * links. ProjectCard is stubbed to assert wiring, not card internals.
 *
 * Out of scope: ProjectCard's own rendering (see ProjectCard.test.js).
 * Data comes from the static config module, so there is no fetch to mock.
 */
import React from 'react';
import Projects from '../../components/Projects/Projects';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k, def) => def || k }) }));

// Deterministic, minimal config so the test does not depend on real copy.
// The third entry deliberately has no slug: slug is optional in the config
// shape, and the grid falls back to the array index for React's key so a
// project added without one still renders instead of collapsing the list.
vi.mock('../../data/projects.config', () => ({
  default: [
    { slug: 'proj-a', displayNameEn: 'Proj A' },
    { slug: 'proj-b', displayNameEn: 'Proj B' },
    { displayNameEn: 'Proj C (no slug yet)' },
  ],
}));

// Stub ProjectCard so we assert wiring, not the real card internals.
vi.mock('../../components/Projects/ProjectCard', () => ({
  default: ({ project, index }) => (
    <div data-testid="project-card" data-slug={project && project.slug} data-index={index} />
  ),
}));

describe('Projects', () => {
  it('should render one ProjectCard per curated config entry when Projects mounts', () => {
    render(<Projects />);
    const cards = screen.getAllByTestId('project-card');

    expect(cards).toHaveLength(3);
    expect(cards[0].getAttribute('data-slug')).toBe('proj-a');
    expect(cards[0].getAttribute('data-index')).toBe('0');
    expect(cards[1].getAttribute('data-slug')).toBe('proj-b');
  });

  it('should leave the Projects id to the section wrapper in App', () => {
    // App wraps this component in <div id="Projects">; a second element with
    // the same id would make the document invalid and the scroll target ambiguous.
    const { container } = render(<Projects />);

    expect(screen.getByRole('heading', { name: 'projects' })).toBeInTheDocument();
    expect(container.innerHTML).not.toContain('id="Projects"');
  });

  it('should still render a project that has no slug yet', () => {
    // slug is optional in the config shape and doubles as React's key. A
    // missing one must fall back to the array index, not drop the card.
    render(<Projects />);
    const cards = screen.getAllByTestId('project-card');

    expect(cards[2].getAttribute('data-index')).toBe('2');
    expect(cards[2].getAttribute('data-slug')).toBeNull();
  });

  it('should render the portfolio-meta strip with links to source, docs, and coverage when Projects mounts', () => {


    render(<Projects />);

    expect(screen.getByText('portfolioMeta.text', { exact: false })).toBeInTheDocument();
    const source = screen.getByRole('link', { name: 'portfolioMeta.source' });
    expect(source).toHaveAttribute('href', 'https://github.com/Keglev/my-portfolio');
    expect(source).toHaveAttribute('target', '_blank');
    expect(source).toHaveAttribute('rel', 'noopener noreferrer');
    const docs = screen.getByRole('link', { name: 'portfolioMeta.docs' });
    expect(docs).toHaveAttribute('href', 'https://keglev.github.io/my-portfolio/');
    const coverage = screen.getByRole('link', { name: 'portfolioMeta.coverage' });
    expect(coverage).toHaveAttribute('href', 'https://keglev.github.io/my-portfolio/coverage/index.html');
  });
});
