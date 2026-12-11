/**
 * @file checkCoveragePartition.test.js
 * @module src/__tests__/scripts/ci/checkCoveragePartition
 * @testing scripts/ci/checkCoveragePartition.js
 * @description Contract tests for the CI check that the coverage threshold
 * groups partition the measured files.
 *
 * Contract:
 * - Treats every threshold key as a group pattern except the keys Vitest
 *   reads as options or metric names.
 * - Matches like Vitest: root-relative paths, picomatch defaults, so
 *   `**\/src/...` also matches a path that starts with `src/`.
 * - Reports a file in no group, a file in several groups and a group with
 *   no file, and exits 1 for any of them; exits 0 only for a partition.
 * - Exits 1 with a message when the coverage summary is missing.
 *
 * The filesystem and the config loader are injected: the assertions are
 * about decisions and exit codes, not about reading real files. One test
 * loads the real vite.config.mjs, because the loader is the one part a
 * double cannot prove.
 */
import path from 'node:path';
import {
  thresholdGlobs,
  measuredFiles,
  findPartitionGaps,
  describeGaps,
  loadConfig,
  runCli,
  DEFAULT_SUMMARY,
} from '../../../../scripts/ci/checkCoveragePartition.js';

const ROOT = '/repo';

/** Minimal fs double holding one summary file. */
function fakeFs(files) {
  return {
    existsSync: vi.fn((filePath) => Object.hasOwn(files, filePath)),
    readFileSync: vi.fn((filePath) => files[filePath]),
  };
}

/** A coverage-summary.json body for the given root-relative files. */
function summaryFor(relativeFiles) {
  const summary = { total: {} };
  relativeFiles.forEach((file) => { summary[path.join(ROOT, file)] = {}; });
  return JSON.stringify(summary);
}

/** Runs the CLI against an in-memory summary and a config double. */
async function run(relativeFiles, thresholds) {
  const log = vi.fn();
  const code = await runCli(['node', 'script'], {
    root: ROOT,
    log,
    fileSystem: fakeFs({ [path.join(ROOT, DEFAULT_SUMMARY)]: summaryFor(relativeFiles) }),
    load: async () => ({ test: { coverage: { thresholds } } }),
  });
  return { code, lines: log.mock.calls.map(([line]) => line) };
}

describe('checkCoveragePartition', () => {
  describe('thresholdGlobs', () => {
    it('should keep only the group patterns when the thresholds also hold options and metrics', () => {
      const globs = thresholdGlobs({
        perFile: true, autoUpdate: false, 100: false, lines: 80, functions: 80,
        statements: 80, branches: 80, '**/src/**/*.jsx': {},
      });

      expect(globs).toEqual(['**/src/**/*.jsx']);
    });
  });

  describe('measuredFiles', () => {
    it('should return sorted root-relative paths without the total entry when given a summary', () => {
      const files = measuredFiles(JSON.parse(summaryFor(['src/b.js', 'src/a.js'])), ROOT);

      expect(files).toEqual(['src/a.js', 'src/b.js']);
    });
  });

  describe('findPartitionGaps', () => {
    it('should report no gap when every file matches exactly one group', () => {
      const gaps = findPartitionGaps(['src/App.jsx', 'scripts/x.js'], ['**/src/**/*.jsx', '**/scripts/*.js']);

      expect(gaps).toEqual({ unassigned: [], overlapping: [], emptyGroups: [] });
    });

    it('should report the file when it matches no group', () => {
      const gaps = findPartitionGaps(['src/App.jsx', 'config/x.js'], ['**/src/**/*.jsx']);

      expect(gaps.unassigned).toEqual(['config/x.js']);
    });

    it('should report the file and both groups when a file matches two groups', () => {
      const gaps = findPartitionGaps(['scripts/x.js'], ['**/scripts/*.js', '**/scripts/**/*.js']);

      expect(gaps.overlapping).toEqual([{ file: 'scripts/x.js', globs: ['**/scripts/*.js', '**/scripts/**/*.js'] }]);
    });

    it('should report the group when it matches no measured file', () => {
      const gaps = findPartitionGaps(['src/App.jsx'], ['**/src/**/*.jsx', '**/src/styles/**/*.js']);

      expect(gaps.emptyGroups).toEqual(['**/src/styles/**/*.js']);
    });

    it('should honour an extglob carve-out when an exception has its own group', () => {
      const gaps = findPartitionGaps(
        ['scripts/docs/lib/a.js', 'scripts/docs/lib/markedConfig.js'],
        ['**/scripts/docs/lib/!(markedConfig).js', '**/scripts/docs/lib/markedConfig.js'],
      );

      expect(gaps).toEqual({ unassigned: [], overlapping: [], emptyGroups: [] });
    });
  });

  describe('describeGaps', () => {
    it('should name the kind of gap and the path when describing each gap', () => {
      const lines = describeGaps({
        unassigned: ['config/x.js'],
        overlapping: [{ file: 'scripts/x.js', globs: ['a', 'b'] }],
        emptyGroups: ['**/none/*.js'],
      });

      expect(lines).toEqual([
        'in no threshold group (never gated): config/x.js',
        'in 2 groups (a, b): scripts/x.js',
        'group matches no measured file (gates nothing): **/none/*.js',
      ]);
    });
  });

  describe('runCli', () => {
    it('should exit 0 and report the counts when the groups partition the files', async () => {
      const { code, lines } = await run(['src/App.jsx'], { '**/src/**/*.jsx': {} });

      expect(code).toBe(0);
      expect(lines).toEqual(['[checkCoveragePartition] 1 files, 1 groups: every file is in exactly one group.']);
    });

    it('should exit 1 and log each gap when the groups do not partition the files', async () => {
      const { code, lines } = await run(['src/App.jsx', 'config/x.js'], { '**/src/**/*.jsx': {}, '**/none/*.js': {} });

      expect(code).toBe(1);
      expect(lines).toEqual([
        '[checkCoveragePartition] in no threshold group (never gated): config/x.js',
        '[checkCoveragePartition] group matches no measured file (gates nothing): **/none/*.js',
      ]);
    });

    it('should exit 1 without loading the config when the coverage summary is missing', async () => {
      const log = vi.fn();
      const load = vi.fn();

      const code = await runCli(['node', 'script', 'missing.json'], { root: ROOT, log, fileSystem: fakeFs({}), load });

      expect(code).toBe(1);
      expect(load).not.toHaveBeenCalled();
      expect(log.mock.calls[0][0]).toContain('No coverage summary at /repo/missing.json');
    });
  });

  describe('loadConfig', () => {
    it('should return the threshold groups of the real config when loading vite.config.mjs', async () => {
      const config = await loadConfig(path.resolve('vite.config.mjs'));

      expect(thresholdGlobs(config.test.coverage.thresholds)).toContain('**/src/**/*.jsx');
    });
  });
});
