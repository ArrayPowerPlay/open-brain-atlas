/* global window */
/**
 * Renders a GLB with real three.js in Chromium (software WebGL) and saves PNG files for visual review.
 *
 * Usage: node scripts/model/preview/render.mjs <file.glb> <output-prefix> [shot,shot|all] [width] [height]
 */
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../..');
const [glb, prefix, wanted = 'all', width = '1100', height = '850'] = process.argv.slice(2);
if (!glb || !prefix) throw new Error('Usage: render.mjs <file.glb> <output-prefix> [shots] [width] [height]');

const CORTEX = ['frontal-lobe', 'prefrontal-cortex', 'motor-cortex', 'parietal-lobe', 'somatosensory-cortex',
  'temporal-lobe', 'occipital-lobe', 'insula', 'cingulate-cortex'];
const DEEP = ['corpus-callosum', 'thalamus', 'hypothalamus', 'hippocampus', 'amygdala', 'basal-ganglia', 'ventricles'];
const STEM = ['cerebellum', 'midbrain', 'pons', 'medulla'];
/** The brain's left is +X when the front faces +Z and Y is up. */
const V = { left: [1, 0.05, 0], right: [-1, 0.05, 0], front: [0, 0.1, 1], back: [0, 0.1, -1], quarter: [0.8, 0.45, 0.75], rear: [0.8, 0.2, -0.8] };
const TOP = { dir: [0, 1, 0], up: [0, 0, 1] };
const BOTTOM = { dir: [0, -1, 0], up: [0, 0, 1] };
const SHOTS = {
  left: { dir: V.left }, right: { dir: V.right }, front: { dir: V.front }, back: { dir: V.back }, top: TOP, bottom: BOTTOM,
  quarter: { dir: V.quarter }, rear: { dir: V.rear },
  'left-mono': { dir: V.left, mono: true }, 'quarter-mono': { dir: V.quarter, mono: true },
  'top-mono': { ...TOP, mono: true }, 'bottom-mono': { ...BOTTOM, mono: true }, 'rear-mono': { dir: V.rear, mono: true },
  'close-mono': { dir: V.quarter, mono: true, dist: 2.6 },
  medial: { dir: [-1, 0.05, 0], x: 0 },
  'no-cortex': { dir: V.quarter, hide: CORTEX }, 'no-cortex-left': { dir: V.left, hide: CORTEX },
  'no-cortex-bottom': { ...BOTTOM, hide: CORTEX },
  'no-white': { dir: V.quarter, hide: [...CORTEX, 'white-matter'], dist: 4 },
  deep: { dir: V.quarter, show: DEEP, dist: 3 }, 'deep-left': { dir: V.left, show: DEEP, dist: 3 },
  'deep-front': { dir: V.front, show: DEEP, dist: 3 }, 'deep-bottom': { ...BOTTOM, show: DEEP, dist: 3 },
  'deep-ghost': { dir: V.quarter, show: [...DEEP, ...STEM], ghost: CORTEX },
  callosum: { dir: V.quarter, show: ['corpus-callosum'], dist: 2.4 }, 'callosum-left': { dir: V.left, show: ['corpus-callosum'], dist: 2.4 },
  'callosum-top': { ...TOP, show: ['corpus-callosum'], dist: 2.4 },
  'cerebellum-mono': { dir: V.rear, show: STEM, mono: true, dist: 1.9, target: [0, -0.4, -0.35] },
  'cerebellum-top': { ...TOP, show: STEM, dist: 2.2, target: [0, -0.4, -0.35] },
  'cerebellum-bottom': { ...BOTTOM, show: STEM, dist: 2.2, target: [0, -0.4, -0.35] },
  stem: { dir: V.quarter, show: STEM, dist: 3, target: [0, -0.4, -0.3] },
  'stem-back': { dir: V.rear, show: STEM, dist: 3, target: [0, -0.4, -0.3] },
  'stem-only': { dir: V.left, show: STEM.slice(1), dist: 2.2, target: [0, -0.45, -0.1] },
  // Close-ups for checking surface quality: folia, region borders, white matter rims, specks underneath.
  'cerebellum-back': { dir: V.back, show: STEM, dist: 1.9, target: [0, -0.4, -0.45] },
  'cerebellum-side': { dir: V.left, show: STEM, dist: 1.9, target: [0, -0.42, -0.35] },
  'cerebellum-under': { ...BOTTOM, show: STEM, dist: 1.9, target: [0, -0.4, -0.4] },
  'cerebellum-close': { dir: V.rear, show: STEM, dist: 0.95, target: [0.3, -0.42, -0.55] },
  'border-central': { dir: [1, 0.5, 0.05], dist: 1.4, target: [0.45, 0.35, 0.05] },
  'border-temporal': { dir: [1, -0.1, -0.2], dist: 1.4, target: [0.6, -0.1, -0.35] },
  'border-front': { dir: [0.8, 0.5, 0.75], dist: 1.4, target: [0.35, 0.35, 0.45] },
  'white-left': { dir: V.left, show: ['white-matter'], dist: 4.4 },
  'white-close': { dir: V.quarter, show: ['white-matter'], dist: 1.8, target: [0.35, 0.2, 0.35] },
  'white-under': { ...BOTTOM, show: ['white-matter'], dist: 3.4 },
  'callosum-rear': { dir: [0.6, -0.2, -0.9], show: ['corpus-callosum'], dist: 1.8 },
  'white-top': { ...TOP, show: ['white-matter'], dist: 4.4 },
  'bottom-close': { ...BOTTOM, dist: 2.2, target: [0, -0.3, 0.25] },
  'bottom-front': { dir: [0.2, -0.8, 0.6], dist: 2.2, target: [0, -0.2, 0.4] },
  motor: { dir: V.left, show: ['motor-cortex', 'white-matter', ...STEM] },
};

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
/** Serves only the preview folder, three.js and the requested GLB, on a random local port. */
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const file = path === '/model.glb' ? resolve(glb)
    : path.startsWith('/three/') ? join(ROOT, 'node_modules', path) : join(HERE, path);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));

const libs = join(ROOT, '.work/browser-libs');
const env = existsSync(libs) ? { ...process.env, LD_LIBRARY_PATH: libs } : process.env;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], env });
try {
  const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) } });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !m.text().includes('GPU stall') && console.error(m.text()));
  await page.goto(`http://127.0.0.1:${server.address().port}/page.html`);
  await page.waitForFunction(() => window.ready);
  const info = await page.evaluate(([w, h]) => window.setup('/model.glb', w, h), [Number(width), Number(height)]);
  console.log(JSON.stringify(info));
  for (const name of wanted === 'all' ? Object.keys(SHOTS) : wanted.split(',')) {
    await page.evaluate((shot) => window.draw(shot), SHOTS[name]);
    await page.screenshot({ path: `${prefix}${name}.png`, timeout: 120_000 });
  }
} finally {
  await browser.close();
  server.close();
}
