/**
 * @file auditCheck.test.js
 * @module src/__tests__/scripts/auditCheck
 * @testing scripts/audit-check.js
 * @description Contract tests for the CI dependency audit gate:
 * - high and critical findings outside the allowlist exit 1, everything else 0;
 * - a waived finding is logged with its reason, a stale waiver is reported;
 * - a failed or unparsable `npm audit` run exits 2, not 0 or 1;
 * - run() hands the exec result to the writers and exits with its code.
 *
 * Out of scope: npm audit itself. exec is injected, so no test spawns npm.
 */
import { evaluate, summarize, interpret, run } from '../../../scripts/audit-check.js';

// Minimal shape of `npm audit --json`: per-package severity plus the counts.
const report = (vulnerabilities, counts = {}) => ({
  vulnerabilities,
  metadata: { vulnerabilities: counts },
});

describe('audit-check', () => {
  describe('evaluate', () => {
    it('should block a high or critical finding when it is not allowlisted', () => {
      const result = evaluate(report({ a: { severity: 'high' }, b: { severity: 'critical' } }), {});

      expect(result.blocking).toEqual(['a', 'b']);
    });

    it('should ignore a low or moderate finding when it is not allowlisted', () => {
      const result = evaluate(report({ a: { severity: 'low' }, b: { severity: 'moderate' } }), {});

      expect(result).toEqual({ blocking: [], waived: [], stale: [] });
    });

    it('should waive a high finding when its package is allowlisted', () => {
      const result = evaluate(report({ a: { severity: 'high' } }), { a: { reason: 'dev only' } });

      expect(result.blocking).toEqual([]);
      expect(result.waived).toEqual(['a']);
    });

    it('should report an allowlist entry as stale when no finding matches it', () => {
      const result = evaluate(report({}), { gone: { reason: 'old' } });

      expect(result.stale).toEqual(['gone']);
    });

    it('should treat a report without a vulnerabilities key as clean when npm omits it', () => {
      expect(evaluate({}, {}).blocking).toEqual([]);
    });

    it('should use the repository allowlist when none is passed', () => {
      expect(evaluate(report({}))).toEqual({ blocking: [], waived: [], stale: [] });
    });
  });

  describe('summarize', () => {
    it('should exit 1 and name the package when a finding is blocking', () => {
      const result = summarize(report({ a: { severity: 'high' } }, { high: 1 }), {});

      expect(result.code).toBe(1);
      expect(result.err[0]).toContain('a');
      expect(result.out[0]).toBe('Vulnerabilities summary: low=0 moderate=0 high=1 critical=0');
    });

    it('should exit 0 with a clean message when nothing is blocking', () => {
      const result = summarize(report({}), {});

      expect(result.code).toBe(0);
      expect(result.err).toEqual([]);
      expect(result.out).toContain('No high/critical vulnerabilities outside the allowlist.');
    });

    it('should log the waiver reason and the stale entry when the allowlist is used', () => {
      const allowlist = { a: { reason: 'dev only' }, gone: { reason: 'old' } };

      const result = summarize(report({ a: { severity: 'critical' } }, { critical: 2 }), allowlist);

      expect(result.code).toBe(0);
      expect(result.out).toContain('Waived (allowlist): a -- dev only');
      expect(result.out).toContain('Stale allowlist entry, no longer reported: gone');
    });

    it('should print every severity count when the report carries them', () => {
      const counts = { low: 4, moderate: 3, high: 0, critical: 0 };

      expect(summarize(report({}, counts), {}).out[0]).toBe('Vulnerabilities summary: low=4 moderate=3 high=0 critical=0');
    });

    it('should count zero for every severity when the report has no metadata', () => {
      expect(summarize({}, {}).out[0]).toBe('Vulnerabilities summary: low=0 moderate=0 high=0 critical=0');
    });
  });

  describe('interpret', () => {
    it('should exit 2 when npm audit fails without output', () => {
      const result = interpret(new Error('spawn npm ENOENT'), '');

      expect(result.code).toBe(2);
      expect(result.err[0]).toContain('spawn npm ENOENT');
    });

    it('should exit 2 and echo the output when it is not JSON', () => {
      const result = interpret(null, 'not json');

      expect(result.code).toBe(2);
      expect(result.err).toContain('not json');
    });

    // npm audit exits non-zero whenever it finds anything, so exec reports an
    // error together with valid JSON; that must be judged, not treated as broken.
    it('should judge the report when npm audit exits non-zero with valid output', () => {
      const stdout = JSON.stringify(report({ a: { severity: 'low' } }));

      expect(interpret(new Error('exit 1'), stdout).code).toBe(0);
    });
  });

  describe('run', () => {
    it('should write the lines and exit with the code when the audit finishes', () => {
      const stdout = JSON.stringify(report({}));
      const execFn = vi.fn((cmd, options, callback) => callback(null, stdout));
      const log = vi.fn();
      const error = vi.fn();
      const exit = vi.fn();

      run({ execFn, log, error, exit });

      expect(execFn).toHaveBeenCalledWith('npm audit --json', expect.objectContaining({ maxBuffer: 5242880 }), expect.any(Function));
      expect(log).toHaveBeenLastCalledWith('No high/critical vulnerabilities outside the allowlist.');
      expect(error).not.toHaveBeenCalled();
      expect(exit).toHaveBeenCalledWith(0);
    });

    it('should write to the error stream and exit 2 when the audit cannot run', () => {
      const execFn = (cmd, options, callback) => callback(new Error('boom'), '');
      const error = vi.fn();
      const exit = vi.fn();

      run({ execFn, log: vi.fn(), error, exit });

      expect(error).toHaveBeenCalledWith('Failed to run npm audit: boom');
      expect(exit).toHaveBeenCalledWith(2);
    });
  });
});
