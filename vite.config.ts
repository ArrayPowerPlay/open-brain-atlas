/**
 * Build, dev-server and unit-test configuration.
 * The site is served from a GitHub Pages project path, so every asset URL must start with BASE_PATH.
 */
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** Public path of the site on GitHub Pages. */
const BASE_PATH = '/open-brain-atlas/';

export default defineConfig({
  base: BASE_PATH,
  plugins: [react()],
  // Three.js alone is about 900 kB before gzip. It is loaded lazily, so only warn well above that.
  build: { chunkSizeWarningLimit: 1200 },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/unit/setup.ts'],
    restoreMocks: true,
    // Vitest empties CSS files by default; tokens.test.ts needs to read this one.
    css: { include: [/tokens\.css/] },
  },
});
