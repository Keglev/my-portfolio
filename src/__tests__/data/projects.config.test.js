/**
 * @file projects.config.test.js
 * @module src/__tests__/data/projects.config
 * @testing data/projects.config.js
 * @description Asset contract for the project screenshots: every image path
 * in the config points to a WebP file that exists in public/.
 *
 * ProjectCard swaps a failed image for an SVG placeholder, so a renamed or
 * deleted screenshot never shows an error in the browser -- the live card
 * just quietly loses its preview. This test turns that silent failure into
 * a CI failure.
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

  it('should define at least one screenshot per project', () => {
    projects.forEach((project) => {
      expect(imagePathsOf(project).length).toBeGreaterThan(0);
    });
  });

  it('should reference only WebP screenshots', () => {
    allPaths.forEach((imagePath) => {
      expect(imagePath).toMatch(/^\/projects\/[a-z0-9-]+\.webp$/);
    });
  });

  it('should reference screenshots that exist in public/', () => {
    allPaths.forEach((imagePath) => {
      expect(fs.existsSync(path.join(PUBLIC_DIR, imagePath))).toBe(true);
    });
  });
});
