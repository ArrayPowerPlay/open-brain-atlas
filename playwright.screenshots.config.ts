/**
 * Captures pictures of the built site for review by eye: `npm run build && npm run screenshots`.
 * Not part of CI. Pictures go to screenshots/, which git ignores. Use `-- -g "neuron"` to capture fewer.
 */
import { defineConfig } from '@playwright/test';
import base from './playwright.config.ts';

export default defineConfig({
  ...base,
  testDir: 'tests/visual',
  outputDir: 'test-results/screenshots',
  reporter: 'list',
});
