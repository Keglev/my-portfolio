/**
 * @file vite.config.mjs
 * @module vite.config
 * @summary Vite build AND Vitest test configuration for the portfolio SPA.
 * @enterprise Build and tests share one config, so the transform that runs
 * the tests is the transform that builds the app (arc42 08c). Every option
 * below is a decision; Vite's other defaults are left alone on purpose.
 */
// 'vitest/config', not 'vite': same defineConfig plus the `test` key below.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  // JSX transform + Fast Refresh; the automatic runtime needs no `import React`.
  plugins: [react()],

  // index.html at the repository root is the build entry; it loads
  // /src/index.jsx. public/ is static passthrough only (see publicDir).
  root: '.',

  // Vite's default, stated because src/ links the CV PDFs and screenshots by
  // root-absolute path ('/projects/*.webp'); publicDir is copied unhashed,
  // and those links would 404 without a warning if it changed.
  publicDir: 'public',

  build: {
    // 'dist' is Vite's default and the outputDirectory vercel.json names;
    // `vercel build` in frontend-deploy.yml reads it from there.
    outDir: 'dist',

    // Sourcemaps are published with the deployed bundle. This is a public
    // portfolio whose source is already on GitHub -- there is nothing to
    // conceal, and readable stack traces are worth more than the bytes.
    sourcemap: true,

    // The second build (`vite build --ssr src/entry-server.jsx`) produces the
    // renderer scripts/prerender.js runs at build time. It goes to its own
    // folder, so it is never deployed, and as .mjs, because package.json has
    // no "type": "module" and Node would otherwise load it as CommonJS.
    ...(isSsrBuild && {
      outDir: 'dist-ssr',
      sourcemap: false,
      copyPublicDir: false,
      rolldownOptions: { output: { entryFileNames: '[name].mjs' } },
    }),
  },

  server: {
    port: 3000,

    // Fail loudly instead of silently hopping to 3001 when the port is
    // taken -- a second dev server on an unexpected port is a confusing
    // way to lose half an hour.
    strictPort: true,
  },

  preview: {
    // `vite preview` serves the production build for a local smoke test, on
    // its own port so it can run beside the dev server.
    port: 4173,
    strictPort: true,
  },

  test: {
    // describe/it/expect/vi without a per-file import. React Testing Library's
    // automatic cleanup between tests also relies on a global afterEach.
    globals: true,

    // React component tests need DOM APIs; the Node default has none.
    environment: 'jsdom',

    // clearMocks is not set: Vitest 5 defaults it to true (call history cleared
    // before each test, implementations kept); restoreMocks and mockReset stay
    // false.

    // Registers the jest-dom matchers (toBeInTheDocument...) on Vitest's expect.
    setupFiles: ['./config/vitest/setup.js'],

    alias: {
      // The Vercel SDKs would try to start real telemetry in component tests.
      '@vercel/speed-insights/react': new URL(
        './config/vitest/speedInsightsMock.js',
        import.meta.url,
      ).pathname,
      '@vercel/analytics/react': new URL(
        './config/vitest/analyticsMock.js',
        import.meta.url,
      ).pathname,
    },

    coverage: {
      // istanbul, not the v8 default: the two report different branch numbers
      // for the same code, and the thresholds below were measured with
      // istanbul. Switching provider means re-measuring every threshold.
      provider: 'istanbul',

      include: ['src/**/*.{js,jsx}', 'scripts/**/*.js', 'config/**/*.js'],

      exclude: [
        // Tests and fixtures never count toward their own coverage.
        'src/__tests__/**',
        'config/vitest/**',
        // Data, not code: the locale catalogues and the two config arrays of
        // hand-written copy. Only filler assertions on their contents would
        // cover them. cvAssets.config.js stays measured: getCvFile() is code.
        '**/*.json',
        'src/data/projects.config.js',
        'src/data/skills.config.js',
      ],

      // CI uploads the whole folder and docs-deploy.yml publishes it: html is
      // the report, lcov and json-summary are machine-readable copies beside
      // it, text is the table in the CI log.
      reporter: ['html', 'text', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',

      thresholds: {
        // perFile on every group, not aggregate: a well-covered module must not
        // mask an untested one. Vitest 5 groups do not inherit a top-level
        // perFile (its coverage.thresholds.perFile type docs), so each sets it.

        // No top-level thresholds: Vitest applies them to every file even when
        // a glob also matches, which would make the exceptions below
        // unreachable (Standards Section 5, coverage model).

        // The groups partition the measured tree; a file in no group is
        // ungated, a file in two is checked against both, hence the `!(name)`
        // carve-outs. CI enforces the partition after the coverage run
        // (scripts/ci/checkCoveragePartition.js).

        // Project standard: 85% on every metric, every file.
        '**/src/**/*.jsx': {
          statements: 85, branches: 85, functions: 85, lines: 85,
          perFile: true,
        },
        '**/src/components/**/*.js': {
          statements: 85, branches: 85, functions: 85, lines: 85,
          perFile: true,
        },
        '**/src/{context,i18n}/**/*.js': {
          statements: 85, branches: 85, functions: 85, lines: 85,
          perFile: true,
        },
        // Matches cvAssets.config.js only; the other two are excluded above.
        '**/src/data/*.js': {
          statements: 85, branches: 85, functions: 85, lines: 85,
          perFile: true,
        },
        '**/scripts/ci/*.js': {
          statements: 85, branches: 85, functions: 85, lines: 85,
          perFile: true,
        },
        // Carve-out: prerender.js has its own entry further down.
        '**/scripts/!(prerender).js': {
          statements: 85, branches: 85, functions: 85, lines: 85,
          perFile: true,
        },
        // Carve-out: markedConfig.js has its own entry further down.
        '**/scripts/docs/lib/!(markedConfig).js': {
          statements: 85, branches: 85, functions: 85, lines: 85,
          perFile: true,
        },

        // Exceptions: set at the measured value, so a drop still fails. Each
        // names the uncovered mechanism and what covering it would cost.

        // Uncovered: the load-time process.exit when marked is not installed.
        // It runs at import, through a CommonJS require vi.mock cannot reach.
        '**/scripts/docs/lib/markedConfig.js': {
          statements: 84, branches: 100, functions: 100, lines: 84,
          perFile: true,
        },

        // Uncovered branch: the require.main guard that runs the script from
        // the command line; covering it means running it as a child process,
        // which istanbul does not measure.
        '**/scripts/prerender.js': {
          statements: 95, branches: 83, functions: 100, lines: 95,
          perFile: true,
        },

        // Uncovered branches: CLI default parameters that point at the real,
        // tracked docs/ tree; a test would have to write into it.
        '**/scripts/docs/build_docs.js': {
          statements: 95, branches: 50, functions: 90, lines: 95,
          perFile: true,
        },

      },
    },
  },
}));
