/**
 * Helpers that inspect screenshots, used to prove that WebGL content was really drawn.
 */
import type { Page } from '@playwright/test';

/** A part of the page in CSS pixels. */
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Summary of the colours found in an image. */
export interface PixelStats {
  /** Number of distinct colours after rounding each channel to 16 levels, which hides noise. */
  distinctColours: number;
  /** Share (0–1) of pixels that are almost pure black. */
  blackShare: number;
  /** Share (0–1) of pixels that have the single most common colour. */
  dominantShare: number;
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
 * Returns how strongly a fine grid of 2 by 2 pixels shows in a picture: 1 when there is none. Graphics cards shade
 * pixels in such blocks. Without a grid, neighbours inside a block differ as much as neighbours of two blocks.
 */
export async function measureGrid(page: Page, png: Buffer): Promise<number> {
  return page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    context.drawImage(bitmap, 0, 0);
    const { data, width, height } = context.getImageData(0, 0, bitmap.width, bitmap.height);
    /** Compares the steps from even to odd pixels with those from odd to even ones. Outlines and even areas do not count. */
    const compare = (next: number, positionOf: (pixel: number) => number) => {
      const steps = [0, 0];
      const counts = [0, 0];
      for (let pixel = 0; pixel < width * (height - 1) - 1; pixel += 1) {
        const step = Math.abs((data[pixel * 4 + 1] ?? 0) - (data[(pixel + next) * 4 + 1] ?? 0));
        if (step < 2 || step > 25) continue;
        const side = positionOf(pixel) % 2;
        steps[side] = (steps[side] ?? 0) + step;
        counts[side] = (counts[side] ?? 0) + 1;
      }
      const [even = 0, odd = 0] = steps.map((sum, side) => sum / Math.max(counts[side] ?? 0, 1));
      return Math.max(even, odd) / Math.min(even, odd);
    };
    return Math.max(compare(1, (pixel) => pixel % width), compare(width, (pixel) => Math.floor(pixel / width)));
  }, png.toString('base64'));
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
    for (let i = 0; i < data.length; i += 4) {
      const [r = 0, g = 0, b = 0] = data.subarray(i, i + 3);
      if (r < 8 && g < 8 && b < 8) black += 1;
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const total = data.length / 4;
    return {
      distinctColours: counts.size,
      blackShare: black / total,
      dominantShare: Math.max(...counts.values()) / total,
    };
  }, png.toString('base64'));
}

/**
 * Takes a picture of the 3D canvas alone, on nothing: everything else on the page is hidden for the moment, and so is
 * the soft lower edge of the picture. Where nothing is drawn, the picture is transparent.
 */
async function shootCanvas(page: Page, clip?: Box): Promise<Buffer> {
  const style = await page.addStyleTag({
    content: `* { background: transparent !important; mask-image: none !important; }
      body * { visibility: hidden !important; } body canvas { visibility: visible !important; }`,
  });
  const png = await page.screenshot({ scale: 'css', omitBackground: true, clip });
  await style.evaluate((element) => (element as Element).remove());
  return png;
}

/**
 * Returns the box around the drawn brain in CSS pixels of the page. The brain is found by its opacity: it is solid, or
 * glass that covers most of what lies behind it. The shadow below it covers less than a third.
 */
export async function measureBrain(page: Page): Promise<Box> {
  const png = await shootCanvas(page);
  const box = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    context.drawImage(bitmap, 0, 0);
    const { data, width } = context.getImageData(0, 0, bitmap.width, bitmap.height);
    let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < data.length; i += 4) {
      if ((data[i + 3] ?? 0) < 128) continue;
      const x = (i / 4) % width;
      const y = Math.floor(i / 4 / width);
      [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
    }
    return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
  }, png.toString('base64'));
  if (!Number.isFinite(box.width)) throw new Error('Nothing is drawn');
  return box;
}

/** Returns how much the 3D picture covers at most within a part of the page: 0 where nothing is drawn, 1 for the solid brain. */
export async function measureSolidity(page: Page, clip: Box): Promise<number> {
  const png = await shootCanvas(page, clip);
  return page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    context.drawImage(bitmap, 0, 0);
    const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
    return data.reduce((most, value, index) => (index % 4 === 3 ? Math.max(most, value) : most), 0) / 255;
  }, png.toString('base64'));
}

/**
 * Returns the box around everything with an outline that is drawn on the canvas, clear glass included, in CSS pixels
 * of the page. The shadow under the brain has no outline, so it does not count.
 */
export async function measureDrawing(page: Page): Promise<Box> {
  const canvas = await page.locator('canvas').boundingBox();
  if (!canvas) throw new Error('There is no canvas');
  // One pixel less on each side: the shadow may end at the edge of the canvas, which is no outline.
  const clip = { x: Math.ceil(canvas.x) + 1, y: Math.ceil(canvas.y) + 1, width: Math.floor(canvas.width) - 3, height: Math.floor(canvas.height) - 3 };
  const png = await shootCanvas(page, clip);
  const box = await page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    context.drawImage(bitmap, 0, 0);
    const { data, width, height } = context.getImageData(0, 0, bitmap.width, bitmap.height);
    /** Returns how opaque a pixel is, from 0 to 255. */
    const opacity = (x: number, y: number) => data[(y * width + x) * 4 + 3] ?? 0;
    let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let y = 1; y < height; y += 1) {
      for (let x = 1; x < width; x += 1) {
        const step = Math.max(Math.abs(opacity(x, y) - opacity(x - 1, y)), Math.abs(opacity(x, y) - opacity(x, y - 1)));
        if (step < 12) continue;
        [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
      }
    }
    return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
  }, png.toString('base64'));
  if (!Number.isFinite(box.width)) throw new Error('Nothing is drawn');
  return { ...box, x: box.x + clip.x, y: box.y + clip.y };
}

/** Returns the average brightness (0–255) of a small square around a point of the page. */
export async function brightnessAt(page: Page, x: number, y: number): Promise<number> {
  const png = await page.screenshot({ clip: { x: x - 4, y: y - 4, width: 9, height: 9 } });
  return page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    context.drawImage(bitmap, 0, 0);
    const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
    return data.reduce((sum, value, index) => (index % 4 === 3 ? sum : sum + value), 0) / ((data.length / 4) * 3);
  }, png.toString('base64'));
}
