/**
 * Helpers that inspect screenshots, used to prove that WebGL content was really drawn.
 */
import type { Page } from '@playwright/test';

/** Summary of the colours found in an image. */
export interface PixelStats {
  /** Number of distinct colours after rounding each channel to 16 levels, which hides noise. */
  distinctColours: number;
  /** Share (0–1) of pixels that are almost pure black. */
  blackShare: number;
  /** Share (0–1) of pixels that have the single most common colour. */
  dominantShare: number;
  /** Largest difference (0–255) between the colour channels of one pixel: near 0 for greys, high for vivid colours. */
  vividness: number;
}

/**
 * Returns the largest difference (0–255) of any colour channel between two screenshots of the same size. Chromium
 * dithers CSS gradients a little differently each time it paints them, so two shots of one picture can differ by 1
 * or 2. Anything that moved differs far more, because of the edges in the picture.
 */
export async function largestDifference(page: Page, first: Buffer, second: Buffer): Promise<number> {
  return page.evaluate(
    async (images) => {
      /** Decodes one PNG into its colour values. */
      const decode = async (base64: string) => {
        const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
        const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
        if (!context) throw new Error('2D canvas is not available');
        context.drawImage(bitmap, 0, 0);
        return context.getImageData(0, 0, bitmap.width, bitmap.height);
      };
      const [a, b] = await Promise.all(images.map(decode));
      if (!a || !b || a.width !== b.width || a.height !== b.height) throw new Error('The screenshots differ in size');
      return a.data.reduce((largest, value, index) => Math.max(largest, Math.abs(value - b.data[index]!)), 0);
    },
    [first.toString('base64'), second.toString('base64')],
  );
}

/**
 * Decodes a PNG inside the browser (so no image library is needed) and summarises its colours.
 * It reads the screenshot, not the WebGL buffer, so it measures what a user would actually see.
 */
export async function readPixelStats(page: Page, png: Buffer): Promise<PixelStats> {
  return page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    context.drawImage(bitmap, 0, 0);
    const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);

    const counts = new Map<number, number>();
    let black = 0;
    let vividness = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [r = 0, g = 0, b = 0] = data.subarray(i, i + 3);
      if (r < 8 && g < 8 && b < 8) black += 1;
      vividness = Math.max(vividness, Math.max(r, g, b) - Math.min(r, g, b));
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const total = data.length / 4;
    return {
      distinctColours: counts.size,
      blackShare: black / total,
      dominantShare: Math.max(...counts.values()) / total,
      vividness,
    };
  }, png.toString('base64'));
}

/**
 * Returns the box around the drawn brain in CSS pixels of the page, with everything in front of it hidden for the
 * moment. The brain is found by its colours, vivid or warm; the backgrounds and the shadow are cool greys. Use the
 * light theme.
 */
export async function measureBrain(page: Page): Promise<{ x: number; y: number; width: number; height: number }> {
  const style = await page.addStyleTag({
    content: 'body * { visibility: hidden !important; } body canvas { visibility: visible !important; }',
  });
  const png = await page.screenshot({ scale: 'css' });
  await style.evaluate((element) => (element as Element).remove());
  const box = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    context.drawImage(bitmap, 0, 0);
    const { data, width } = context.getImageData(0, 0, bitmap.width, bitmap.height);
    let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < data.length; i += 4) {
      const [r = 0, g = 0, b = 0] = data.subarray(i, i + 3);
      if (Math.max(r, g, b) - Math.min(r, g, b) < 40 && r - b < 6) continue;
      const x = (i / 4) % width;
      const y = Math.floor(i / 4 / width);
      [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
    }
    return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
  }, png.toString('base64'));
  if (!Number.isFinite(box.width)) throw new Error('Nothing is drawn');
  return box;
}
