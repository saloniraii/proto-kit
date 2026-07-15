import { defineConfig } from 'vitest/config';

// Standalone config: the pure-JS seam modules import no `lwc` and no plugin,
// so tests run in a plain node environment with zero involvement from
// vite-plugin-lwc (which is pinned to Vite 7 and must not process .test.js).
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
});
