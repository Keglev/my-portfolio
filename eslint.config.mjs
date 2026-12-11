/**
 * @file eslint.config.mjs
 * @module eslint.config
 * @summary ESLint 10 flat configuration for the whole repository.
 * @enterprise One block per file family (app, tests, Node scripts, root
 * configs, docs theme script), because each runs in a different environment
 * and needs its own globals. React rules come from @eslint-react and
 * accessibility rules from eslint-plugin-jsx-a11y-x, because
 * eslint-plugin-react and eslint-plugin-jsx-a11y do not support ESLint 10
 * (ADR-012). `npm run lint` is expected at 0 errors and 0 warnings.
 */
import js from '@eslint/js';
import globals from 'globals';
import eslintReact from '@eslint-react/eslint-plugin';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import testingLibrary from 'eslint-plugin-testing-library';

export default [
  {
    // Generated and vendored output: build and coverage artifacts, the
    // published coverage copy, and the Mermaid bundle build_docs.js vendors.
    ignores: ['dist/**', 'dist-ssr/**', 'coverage/**', 'docs/coverage/**', 'docs/_theme/vendor/**', 'node_modules/**'],
  },

  js.configs.recommended,

  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
      },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'jsx-a11y-x': jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-hooks/exhaustive-deps': 'warn',

      // The -x fork keeps jsx-a11y's recommended set under its own prefix.
      ...jsxA11y.configs.recommended.rules,

      // No import plugin: Vite fails the build on a bad import.

      // Fast Refresh hot-swaps only modules that export components alone;
      // allowConstantExport permits the constants exported beside them.
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },

  {
    // React-specific correctness rules (missing keys, nested component
    // definitions, leaked event listeners and timers, removed React APIs).
    // Same file set as the block above.
    files: ['src/**/*.{js,jsx}'],
    ...eslintReact.configs.recommended,
    rules: {
      ...eslintReact.configs.recommended.rules,
      // These duplicate rules of eslint-plugin-react-hooks, which stays the
      // source for hook rules because the React team maintains it. Running
      // both would report every hook violation twice.
      '@eslint-react/error-boundaries': 'off',
      '@eslint-react/exhaustive-deps': 'off',
      '@eslint-react/purity': 'off',
      '@eslint-react/rules-of-hooks': 'off',
      '@eslint-react/set-state-in-effect': 'off',
      '@eslint-react/set-state-in-render': 'off',
      '@eslint-react/static-components': 'off',
      '@eslint-react/unsupported-syntax': 'off',
      '@eslint-react/use-memo': 'off',
    },
  },

  {
    // Test files: Vitest runs with `globals: true`.
    files: ['src/__tests__/**/*.{js,jsx}'],
    languageOptions: {
      globals: {
        // The `globals` package has no vitest set; Vitest uses the Jest names.
        ...globals.jest,
        // The one name Vitest does NOT share with Jest.
        vi: 'readonly',
        ...globals.node,
      },
    },
    plugins: {
      'testing-library': testingLibrary,
    },
    rules: {
      // The component suite is written with React Testing Library.
      ...testingLibrary.configs['flat/react'].rules,

      // Fast Refresh has no meaning in a test file.
      'react-refresh/only-export-components': 'off',
    },
  },

  {
    // Node tooling: the docs build, the CI helpers and the audit gate are
    // CommonJS run by Node, never bundled by Vite.
    files: ['scripts/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
  },

  {
    // ES modules loaded by Node: the root tool configs and the Vitest setup files.
    files: ['*.{js,mjs}', 'config/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.node },
    },
  },

  {
    // Classic script index.html loads before the first paint; served from
    // public/ as is, never bundled.
    files: ['public/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser },
    },
  },

  {
    // Plain browser script published with every docs page (footer.html loads
    // it without type="module"), so it is linted as a classic script.
    files: ['docs/_theme/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...globals.browser },
    },
  },

  {
    // The plugin keys on call-site names: a script helper such as renderPages
    // is mistaken for RTL's render() and its HTML string would have to be
    // named `view`. Tests for scripts/ never use React Testing Library.
    files: ['src/__tests__/scripts/**/*.{js,jsx}'],
    rules: {
      'testing-library/render-result-naming-convention': 'off',
    },
  },
];
