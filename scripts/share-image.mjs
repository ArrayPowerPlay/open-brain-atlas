/**
 * Makes public/share.jpg, the picture that chat apps and social networks show beside a link to the site: the glowing
 * brain of the site itself, with the name below. Run it again when the look of the brain changes:
 *
 *   npm run build && node scripts/share-image.mjs [output file]
 *
 * Some apps cut the picture to its middle square, so brain and name must stay between 285 and 915 pixels from the left.
 * The size is repeated in index.html; tests/unit/share-tags.test.ts compares them.
 */
/* global document, window */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const SIZE = { width: 1200, height: 630 };
const OUTPUT = process.argv[2] ?? fileURLToPath(new URL('../public/share.jpg', import.meta.url));
/** How many times larger the brain is drawn than it is shown, for fine lines without steps. */
const SHARPNESS = 2;
/** Signals start one after the other; after this many milliseconds many of them are on their way. */
const SIGNALS_TIME = 6000;

/**
 * Leaves nothing on the page but the brain and its background, and fills the picture with them. The camera leaves a margin
 * around the brain, so the part said to be free is a little higher than the picture; the name still fits below. The brain is
 * a little brighter than on the site, because most people see this picture as small as a stamp.
 * The brain itself leans a little to the left of its middle, hence the 14 pixels to the right.
 */
const PICTURE_STYLES = `
  body * { visibility: hidden; }
  [data-scene], [data-scene] canvas { visibility: visible; }
  [data-region-open] { visibility: visible; position: fixed !important; inset: 0; z-index: 10; height: auto !important; }
  [data-region-open] > h1 + div { inset: -52px -14px 10px 14px !important; }
  [data-scene] canvas { filter: brightness(1.25) saturate(1.08); }
  .share-name {
    position: fixed; z-index: 11; inset: auto 0 26px; margin: 0; visibility: visible; text-align: center;
    color: var(--color-text); font: 700 78px/1.1 var(--font-display); letter-spacing: -0.02em; white-space: nowrap;
    text-shadow: 0 0 28px var(--color-bg), 0 0 12px var(--color-bg);
  }
`;

/** The libraries that scripts/setup-browser-libs.sh fetches for machines without them. */
const localLibs = fileURLToPath(new URL('../.work/browser-libs', import.meta.url));
const env = existsSync(localLibs) ? { ...process.env, LD_LIBRARY_PATH: [localLibs, process.env.LD_LIBRARY_PATH].filter(Boolean).join(':') } : process.env;

const server = await preview({ preview: { host: '127.0.0.1', port: 4390 } });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-rasterization'], env });
try {
  const page = await browser.newPage({ viewport: SIZE, deviceScaleFactor: SHARPNESS, locale: 'en-US' });
  // Without a graphics card the site would choose its lightest brain.
  await page.addInitScript(() => window.localStorage.setItem('oba-brain-quality', 'full'));
  await page.goto(server.resolvedUrls.local[0]);
  await page.addStyleTag({ content: PICTURE_STYLES });
  await page.evaluate(() => {
    const name = document.createElement('p');
    name.className = 'share-name';
    name.textContent = 'Open Brain Atlas';
    document.body.append(name);
    // The page looks for its free part again only when the window changes.
    window.dispatchEvent(new window.Event('resize'));
  });
  await page.locator('[data-scene="still"]').waitFor({ timeout: 120_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(SIGNALS_TIME);
  await page.locator('[data-scene="still"]').waitFor({ timeout: 120_000 });
  await page.screenshot({ path: OUTPUT, type: 'jpeg', quality: 88, scale: 'css', timeout: 120_000 });
  console.log(`Wrote ${OUTPUT}`);
} finally {
  await browser.close();
  await server.close();
}
