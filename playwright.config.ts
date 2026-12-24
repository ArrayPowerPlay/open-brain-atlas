/**
 * End-to-end test configuration.
 * Tests run against the production build (`npm run build` first), served by `vite preview`.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

/** Dedicated port, so a running `npm run dev` or `npm run preview` is never tested by mistake. */
const PORT = 4319;
const BASE_URL = `http://127.0.0.1:${PORT}/open-brain-atlas/`;
const isCI = Boolean(process.env.CI);

/**
 * Forces software WebGL (SwiftShader), so rendering is the same with or without a GPU,
 * on a developer machine and on GitHub Actions. The last flag keeps that emulated GPU for the 3D brain alone.
 * Without it Chromium also paints text and SVG on it, which stopped the neuron scenes for up to 5 seconds and
 * held up closing pages and opening new ones. Real devices without a GPU paint on the CPU too.
 */
const WEBGL_ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-rasterization'];

/** Optional folder filled by scripts/setup-browser-libs.sh on machines that lack a system library. */
const LOCAL_LIBS = fileURLToPath(new URL('.work/browser-libs', import.meta.url));

/**
 * Returns the browser's environment, adding the local library folder when it exists.
 * Elsewhere (such as CI) the environment is passed through unchanged.
 */
function browserEnv(): Record<string, string | undefined> {
  if (!existsSync(LOCAL_LIBS)) return process.env;
  const paths = [LOCAL_LIBS, process.env.LD_LIBRARY_PATH].filter(Boolean);
  return { ...process.env, LD_LIBRARY_PATH: paths.join(':') };
}

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // Drawing one brain in software already keeps all four cores of a CI machine busy, so a second page would only slow
  // down both. CI spreads the tests over several machines instead.
  workers: isCI ? 1 : 2,
  // Leaving a page while brain frames are still being drawn holds up the next page until they are done: 3 seconds on
  // four free cores, 7 on two. A real graphics card needs milliseconds. Passing checks do not wait any longer.
  expect: { timeout: 15_000 },
  // The list has the time of every test, which tells what to do when CI gets slow.
  reporter: isCI ? [['list'], ['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: { args: WEBGL_ARGS, env: browserEnv() },
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 390, height: 844 },
        screen: { width: 390, height: 844 },
        // Pixel 7 uses 2.625. The tests check behaviour and layout in CSS pixels, so 1 is enough and draws a quarter
        // of the pixels. Pictures for review by eye use 2, see playwright.screenshots.config.ts.
        deviceScaleFactor: 1,
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
