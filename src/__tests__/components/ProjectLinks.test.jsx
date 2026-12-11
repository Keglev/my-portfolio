/**
 * @file ProjectLinks.test.jsx
 * @module src/__tests__/components/ProjectLinks
 * @testing components/Projects/ProjectLinks.jsx
 * @description Contract tests for the link rows of a project card: only the
 * repository link is mandatory, the primary links keep the locked order
 * (live, docs, repo, secondary repo, API), and the documentation row shows
 * its titles in the active language.
 *
 * Out of scope: where the rows sit inside the card (ProjectCard.test.jsx).
 */
import { render, screen } from '@testing-library/react';
import ProjectLinks from '../../components/Projects/ProjectLinks';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k) => k }) }));

const baseProject = {
  repoUrl: 'https://github.com/Keglev/demo',
  repoUrlSecondary: null,
  liveUrl: null,
  docsUrl: null,
};

describe('ProjectLinks', () => {
  it('should render only the repo link when no optional links are present', () => {
    render(<ProjectLinks project={baseProject} lang="en" />);
    const links = screen.getAllByRole('link');

    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', 'https://github.com/Keglev/demo');
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('should render live, docs, repo, secondary-repo and API links in the locked order when all optional links are present', () => {
    const project = {
      ...baseProject,
      repoUrlSecondary: 'https://github.com/Keglev/demo-frontend',
      liveUrl: 'https://demo.example.com',
      docsUrl: 'https://keglev.github.io/demo/',
      apiUrl: 'https://keglev.github.io/demo/api/index.html',
    };

    render(<ProjectLinks project={project} lang="en" />);
    const links = screen.getAllByRole('link');
    const hrefs = links.map((a) => a.getAttribute('href'));

    expect(hrefs).toEqual([
      'https://demo.example.com',
      'https://keglev.github.io/demo/',
      'https://github.com/Keglev/demo',
      'https://github.com/Keglev/demo-frontend',
      'https://keglev.github.io/demo/api/index.html',
    ]);
    expect(links.map((a) => a.textContent)).toEqual([
      'urlLabel', 'viewDocs', 'viewOnGithub', 'viewOnGithubFrontend', 'apiRefLabel',
    ]);
    links.forEach((a) => expect(a).toHaveAttribute('rel', 'noopener noreferrer'));
  });

  it('should render doc-link titles in the active language when doc links are configured', () => {
    const project = {
      ...baseProject,
      docLinks: [
        { titleEn: 'Architecture overview', titleDe: 'Architektur-Überblick', url: 'https://keglev.github.io/demo/architecture.html' },
        { titleEn: 'Test coverage', titleDe: 'Testabdeckung', url: 'https://keglev.github.io/demo/coverage.html' },
      ],
    };

    const { rerender } = render(<ProjectLinks project={project} lang="en" />);

    expect(screen.getByRole('list')).toHaveClass('doc-links-row');
    expect(screen.getByText('Architecture overview')).toBeInTheDocument();
    expect(screen.getByText('Test coverage')).toBeInTheDocument();

    rerender(<ProjectLinks project={project} lang="de" />);

    expect(screen.getByText('Architektur-Überblick')).toBeInTheDocument();
    expect(screen.getByText('Testabdeckung')).toBeInTheDocument();
  });
});
