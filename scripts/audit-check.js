#!/usr/bin/env node
/**
 * @file audit-check.js
 * @module scripts/audit-check
 * @summary Runs `npm audit --json` and fails the process if high or
 * critical vulnerabilities are found outside the documented allowlist.
 * @enterprise Exits 1 on findings, 2 on execution or parse failure, 0 when
 * clean -- a distinct exit code for parse/exec failure vs. a real finding
 * lets a caller tell "audit itself broke" apart from "audit ran and found
 * problems." Invoked via the audit:ci npm script, which frontend-ci.yml runs
 * before the tests on every pull request, so a dependency change cannot reach
 * main without passing through here.
 *
 * Usage (from repo root): node scripts/audit-check.js
 */
const { exec } = require('child_process');

/**
 * Waived high/critical findings, keyed by the vulnerable package name.
 *
 * A waiver is not "we looked and it seemed fine": each entry names the path
 * the package arrives by, why it cannot reach a user, and what would end the
 * waiver.
 *
 * Waived by package name, not advisory id: npm renumbers advisories when it
 * merges or re-issues them, and a waiver that silently stops matching is
 * worse than no waiver. evaluate() reports entries that match nothing, so a
 * stale waiver survives at most one run past its finding.
 */
const ALLOWLIST = {
  // Empty is the state to keep: a waiver is a debt, not a fixture.
  // Entry shape: 'package-name': { reason: '<path, why harmless, end condition>' }
};

/**
 * Splits a parsed `npm audit --json` report into what fails the check and
 * what is waived.
 *
 * @param {object} report - Parsed `npm audit --json` output
 * @param {Record<string, {reason: string}>} [allowlist]
 * @returns {{blocking: string[], waived: string[], stale: string[]}}
 */
function evaluate(report, allowlist = ALLOWLIST) {
  const found = Object.entries(report.vulnerabilities || {})
    .filter(([, vuln]) => vuln.severity === 'high' || vuln.severity === 'critical')
    .map(([name]) => name);

  return {
    blocking: found.filter((name) => !allowlist[name]),
    waived: found.filter((name) => allowlist[name]),
    stale: Object.keys(allowlist).filter((name) => !found.includes(name)),
  };
}

/**
 * Builds the log lines and the exit code for a parsed audit report.
 *
 * @param {object} report - Parsed `npm audit --json` output
 * @param {Record<string, {reason: string}>} [allowlist]
 * @returns {{out: string[], err: string[], code: number}} code 1 when a
 *   high or critical finding is outside the allowlist, otherwise 0
 */
function summarize(report, allowlist = ALLOWLIST) {
  const v = (report.metadata || {}).vulnerabilities || {};
  const { blocking, waived, stale } = evaluate(report, allowlist);
  const out = [
    `Vulnerabilities summary: low=${v.low || 0} moderate=${v.moderate || 0} high=${v.high || 0} critical=${v.critical || 0}`,
    ...waived.map((name) => `Waived (allowlist): ${name} -- ${allowlist[name].reason}`),
    // Not a failure, but not silent either: an entry matching nothing has
    // outlived its finding and should be deleted.
    ...stale.map((name) => `Stale allowlist entry, no longer reported: ${name}`),
  ];
  if (blocking.length > 0) {
    return {
      out,
      err: [`High or critical vulnerabilities found outside the allowlist: ${blocking.join(', ')}`],
      code: 1,
    };
  }
  out.push('No high/critical vulnerabilities outside the allowlist.');
  return { out, err: [], code: 0 };
}

/**
 * Turns the raw result of `npm audit --json` into log lines and an exit code.
 * npm audit exits non-zero whenever it finds anything, so an error with
 * output is a normal result; only an error without output means it broke.
 *
 * @param {Error|null} execError - Error passed by child_process.exec
 * @param {string} stdout - Captured standard output
 * @returns {{out: string[], err: string[], code: number}} code 2 when the
 *   audit could not run or its output is not JSON
 */
function interpret(execError, stdout) {
  if (execError && !stdout) {
    return { out: [], err: [`Failed to run npm audit: ${execError.message}`], code: 2 };
  }
  let report;
  try {
    report = JSON.parse(stdout);
  } catch (parseError) {
    return { out: [], err: [`Failed to parse npm audit output: ${parseError.message}`, stdout], code: 2 };
  }
  return summarize(report);
}

/**
 * Runs the audit, prints the result and exits with its code. The process
 * hooks are passed in, so tests drive it without spawning npm.
 *
 * @param {object} io
 * @param {Function} io.execFn - child_process.exec compatible runner
 * @param {Function} io.log - Writer for standard output lines
 * @param {Function} io.error - Writer for error lines
 * @param {Function} io.exit - Process exit
 */
function run({ execFn, log, error, exit }) {
  // 5 MB buffer: the JSON report of a large tree exceeds exec's 1 MB default,
  // which fails the call instead of returning partial output.
  execFn('npm audit --json', { maxBuffer: 1024 * 1024 * 5 }, (execError, stdout) => {
    const { out, err, code } = interpret(execError, stdout);
    out.forEach((line) => log(line));
    err.forEach((line) => error(line));
    exit(code);
  });
}

if (require.main === module) {
  run({ execFn: exec, log: console.log, error: console.error, exit: process.exit });
}

module.exports = { evaluate, summarize, interpret, run, ALLOWLIST };
