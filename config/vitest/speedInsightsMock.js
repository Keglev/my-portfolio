/**
 * @file speedInsightsMock.js
 * @module config/vitest/speedInsightsMock
 * @summary Stub for @vercel/speed-insights/react; renders nothing in tests.
 * @enterprise Aliased in vite.config.mjs's test.alias. The real SDK would
 * attempt to initialise Vercel telemetry during component tests.
 */
export const SpeedInsights = () => null;
