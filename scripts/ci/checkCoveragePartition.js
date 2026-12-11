/**
 * @file checkCoveragePartition.js
 * @module scripts/ci/checkCoveragePartition
 * @summary Fails CI when the coverage threshold groups in vite.config.mjs
 * stop assigning every measured file to exactly one group.
 * @enterprise Thresholds are set per group of files, so the groups have to
 * partition the measured tree. Vitest reports neither failure mode: a file
 * in no group is simply never gated, and a group that matches no file
 * passes while gating nothing. Both stay invisible in a green run.
 *
 * A CI step after the coverage run, not a unit test: the list of measured
 * files exists only once Vitest has written coverage-summary.json, and a
 * unit test cannot depend on a run that has not happened yet.
 *
 * Matching copies Vitest's own rule (resolveThresholds in Vitest 5): every
 * threshold key except the option and metric names is a glob, matched with
 * picomatch's defaults against the file path relative to the project root.
 *
 * Usage (from repo root, after `npm run test:coverage`):
 *   node scripts/ci/checkCoveragePartition.js
 *   node scripts/ci/checkCoveragePartition.js path/to/coverage-summary.json
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const picomatch = require('picomatch');

/** Threshold keys Vitest reads as options or metrics, never as globs. */
const NON_GLOB_KEYS = new Set([
  'perFile', 'autoUpdate', '100', 'lines', 'functions', 'statements', 'branches',
]);

/** Written by the json-summary reporter configured in vite.config.mjs. */
const DEFAULT_SUMMARY = 'coverage/coverage-summary.json';

const CONFIG_FILE = 'vite.config.mjs';

/**
 * Returns the glob keys of a coverage.thresholds object.
 *
 * @param {Object} thresholds - test.coverage.thresholds from the config
 * @returns {string[]}
 */
function thresholdGlobs(thresholds) {
  return Object.keys(thresholds).filter((key) => !NON_GLOB_KEYS.has(key));
}

/**
 * Returns the measured files of a coverage summary, relative to `root`.
 *
 * @param {Object} summary - parsed coverage-summary.json
 * @param {string} root - project root the globs are relative to
 * @returns {string[]}
 */
function measuredFiles(summary, root) {
  return Object.keys(summary)
    .filter((key) => key !== 'total')
    .map((file) => path.relative(root, file))
    .sort();
}

/**
 * Compares files and groups; an empty result in all three lists means the
 * groups partition the files.
 *
 * @param {string[]} files - root-relative paths
 * @param {string[]} globs - threshold group patterns
 * @returns {{unassigned: string[], overlapping: {file: string, globs: string[]}[], emptyGroups: string[]}}
 */
function findPartitionGaps(files, globs) {
  const matchers = globs.map((glob) => ({ glob, isMatch: picomatch(glob) }));
  const used = new Set();
  const unassigned = [];
  const overlapping = [];

  for (const file of files) {
    const hits = matchers.filter(({ isMatch }) => isMatch(file)).map(({ glob }) => glob);
    hits.forEach((glob) => used.add(glob));
    if (hits.length === 0) unassigned.push(file);
    if (hits.length > 1) overlapping.push({ file, globs: hits });
  }

  return { unassigned, overlapping, emptyGroups: globs.filter((glob) => !used.has(glob)) };
}

/**
 * Turns the gaps into one log line each; an empty array means no gap.
 *
 * @param {{unassigned: string[], overlapping: {file: string, globs: string[]}[], emptyGroups: string[]}} gaps
 * @returns {string[]}
 */
function describeGaps({ unassigned, overlapping, emptyGroups }) {
  return [
    ...unassigned.map((file) => `in no threshold group (never gated): ${file}`),
    ...overlapping.map(({ file, globs }) => `in ${globs.length} groups (${globs.join(', ')}): ${file}`),
    ...emptyGroups.map((glob) => `group matches no measured file (gates nothing): ${glob}`),
  ];
}

// The environment Vitest passes to a function-form config when it runs tests.
const VITEST_CONFIG_ENV = { command: 'serve', mode: 'test', isSsrBuild: false, isPreview: false };

/**
 * Loads the Vite config the way Vitest does: as an ES module, calling it
 * with Vitest's environment when it exports a function.
 *
 * @param {string} configPath - absolute path
 * @returns {Promise<Object>}
 */
async function loadConfig(configPath) {
  const module = await import(pathToFileURL(configPath).href);
  const config = module.default;
  return typeof config === 'function' ? config(VITEST_CONFIG_ENV) : config;
}

/**
 * CLI entry: checks the summary against the config's threshold groups.
 *
 * Takes every dependency explicitly, without defaults: the command-line
 * call at the bottom of this file passes the real ones, tests pass doubles.
 *
 * @param {string[]} argv - process.argv-shaped array
 * @param {{root: string, log: Function, fileSystem: Object, load: Function}} deps
 * @returns {Promise<number>} intended exit code: 0 partitioned, 1 otherwise
 */
async function runCli(argv, { root, log, fileSystem, load }) {
  const summaryPath = path.resolve(root, argv[2] || DEFAULT_SUMMARY);

  if (!fileSystem.existsSync(summaryPath)) {
    log(`[checkCoveragePartition] No coverage summary at ${summaryPath}; run the coverage first.`);
    return 1;
  }

  const summary = JSON.parse(fileSystem.readFileSync(summaryPath, 'utf8'));
  const config = await load(path.join(root, CONFIG_FILE));
  const globs = thresholdGlobs(config.test.coverage.thresholds);
  const files = measuredFiles(summary, root);
  const problems = describeGaps(findPartitionGaps(files, globs));

  if (problems.length === 0) {
    log(`[checkCoveragePartition] ${files.length} files, ${globs.length} groups: every file is in exactly one group.`);
    return 0;
  }
  problems.forEach((problem) => log(`[checkCoveragePartition] ${problem}`));
  return 1;
}

if (require.main === module) {
  runCli(process.argv, { root: process.cwd(), log: console.log, fileSystem: fs, load: loadConfig })
    .then((code) => process.exit(code));
}

module.exports = {
  thresholdGlobs, measuredFiles, findPartitionGaps, describeGaps, loadConfig, runCli,
  NON_GLOB_KEYS, DEFAULT_SUMMARY,
};
