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

/** Phones held sideways, from small to large: width and height. They get the low layout, see tokens.css. */
export const LOW_SCREENS = [[740, 360], [844, 390], [932, 430]] as const;

/** Returns how much two boxes overlap, as the width and height of the shared part. */
export function overlap(a: Box, b: Box): { width: number; height: number } {
  return {
    width: Math.max(Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), 0),
    height: Math.max(Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y), 0),
  };
}

/** A rectangle on the page, as Playwright's boundingBox returns it. */
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
