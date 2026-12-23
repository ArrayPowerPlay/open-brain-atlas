/**
 * A browser without 3D graphics, for tests of what the lessons show there.
 */
import type { Page } from '@playwright/test';

/** Makes every page opened from now on find no WebGL, as on a device without 3D graphics. */
export async function withoutWebGL(page: Page) {
  await page.addInitScript(() => {
    const getContext = Reflect.get(HTMLCanvasElement.prototype, 'getContext') as (...all: unknown[]) => unknown;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        return type.startsWith('webgl') ? null : getContext.call(this, type, ...rest);
      },
    });
  });
}
