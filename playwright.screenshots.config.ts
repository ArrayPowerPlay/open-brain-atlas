/**
 * Captures pictures of the built site for review by eye: `npm run build && npm run screenshots`.
 * Not part of CI. Pictures go to screenshots/, which git ignores. Use `-- -g "synapse"` to capture fewer.
 */
import { defineConfig } from '@playwright/test';
import base from './playwright.config.ts';

/**
 * Without a graphics card the site picks its lightest brain. The pictures should show what most visitors see instead.
 */
const FULL_QUALITY = {
  cookies: [],
  origins: [{ origin: new URL(base.use?.baseURL ?? '').origin, localStorage: [{ name: 'oba-brain-quality', value: 'full' }] }],
};

export default defineConfig({
  ...base,
  testDir: 'tests/visual',
  outputDir: 'test-results/screenshots',
  reporter: 'list',
  use: { ...base.use, storageState: FULL_QUALITY },
  // Phones have sharp screens; the tests use a ratio of 1 only to save time.
  projects: base.projects?.map((project) =>
    project.name === 'mobile' ? { ...project, use: { ...project.use, deviceScaleFactor: 2 } } : project,
  ),
});
