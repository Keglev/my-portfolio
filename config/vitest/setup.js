/**
 * @file setup.js
 * @module config/vitest/setup
 * @summary Vitest setup: registers jest-dom's custom DOM matchers.
 * @enterprise Matchers are the only thing the suite registers globally.
 * No React global, fetch polyfill or console patch belongs here: the
 * automatic JSX runtime and Node 24 need neither, and patching console.error
 * would hide real errors (Standards Section 10, retired with evidence).
 */
import '@testing-library/jest-dom/vitest';
