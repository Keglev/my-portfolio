/**
 * @file projects.config.test.js
 * @module src/__tests__/data/projects.config
 * @testing data/projects.config.js
 * @description Contract for the project config: every image path points to
 * a WebP file that exists in public/, and every value used as a React key
 * (slug, tech label, doc link url) is unique where the components need it.
 *
 * ProjectCard swaps a failed image for an SVG placeholder, so a renamed or
 * deleted screenshot never shows an error in the browser -- the live card
 * just quietly loses its preview. This test turns that silent failure into
 * a CI failure. Duplicate React keys fail just as quietly: React only logs a
 * console warning and may re-use the wrong element on re-render.
 */
import fs from 'node:fs';
import path from 'node:path';
import projects from '../../data/projects.config';

const PUBLIC_DIR = path.resolve(__dirname, '../../../public');

// Flattens { dark: { en, de }, light: { en, de } } into a list of paths
const imagePathsOf = (project) =>
  Object.values(project.images || {}).flatMap((byLang) => Object.values(byLang));

describe('projects.config', () => {
  const allPaths = projects.flatMap(imagePathsOf);

  it('should define at least one screenshot when a project is listed', () => {
    projects.forEach((project) => {
      expect(imagePathsOf(project).length).toBeGreaterThan(0);
    });
  });

  it('should reference only WebP files when a project lists screenshots', () => {
    allPaths.forEach((imagePath) => {
      expect(imagePath).toMatch(/^\/projects\/[a-z0-9-]+\.webp$/);
    });
  });

  it('should reference files that exist in public/ when a project lists screenshots', () => {
    allPaths.forEach((imagePath) => {
      expect(fs.existsSync(path.join(PUBLIC_DIR, imagePath))).toBe(true);
    });
  });

  it('should give every project a unique slug when the list is loaded', () => {
    // Projects.jsx keys each card by slug
    const slugs = projects.map((project) => project.slug);

    slugs.forEach((slug) => expect(slug).toMatch(/^[a-z0-9-]+$/));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(projects.map((project) => [project.slug, project]))(
    'should list each tech label and doc link url only once in %s',
    (_slug, project) => {
      // ProjectCard keys tech tags by label and doc links by url
      const urls = project.docLinks.map((link) => link.url);

      expect(new Set(project.tech).size).toBe(project.tech.length);
      expect(new Set(urls).size).toBe(urls.length);
    },
  );
});
