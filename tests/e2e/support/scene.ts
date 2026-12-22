/**
 * Helpers for tests that need the 3D brain.
 */
import { expect, type Page } from '@playwright/test';

/**
 * Waits until the brain is loaded, drawn, faded in and at rest. Software rendering takes a few hundred milliseconds
 * per frame, so a camera flight can last several seconds here.
 */
export async function waitForStillScene(page: Page) {
  await expect(page.locator('[data-scene]')).toHaveAttribute('data-scene', 'still', { timeout: 60_000 });
  // The first frame is drawn before the picture fades in; a screenshot in between would show a paler brain.
  await expect(page.locator('[data-ready]')).toHaveCSS('opacity', '1');
}
