/**
 * Runs one share of the browser tests of a project, for the machines of CI. Usage: e2e-share.mjs PROJECT SHARE/SHARES
 * How the tests are dealt out, and why not with Playwright's `--shard`, is in tests/e2e/support/share.ts.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pickShare, readTests } from '../tests/e2e/support/share.ts';

/** Where the list of this share is written. */
const LIST_FILE = 'node_modules/.tmp/e2e-share.txt';

/** Runs Playwright and returns its result. */
function playwright(args, options) {
  const result = spawnSync('npx', ['playwright', 'test', ...args], { encoding: 'utf8', ...options });
  if (result.error) throw result.error;
  return result;
}

/** Returns the tests that Playwright finds with these arguments. */
function listTests(args) {
  const { status, stdout, stderr } = playwright(['--list', '--reporter=list', ...args], { maxBuffer: 2 ** 26 });
  if (status !== 0) throw new Error(`Playwright could not list the tests:\n${stdout}${stderr}`);
  return readTests(stdout);
}

const [project, part = ''] = process.argv.slice(2);
const [share, shares] = part.split('/').map(Number);
if (!project || !(share >= 1 && share <= shares)) throw new Error('Usage: e2e-share.mjs PROJECT SHARE/SHARES, such as "desktop 1/8"');

const wanted = pickShare(listTests([`--project=${project}`]), share, shares);
mkdirSync(dirname(LIST_FILE), { recursive: true });
writeFileSync(LIST_FILE, wanted.join('\n'));

const args = [`--project=${project}`, `--test-list=${LIST_FILE}`];
// A test that Playwright does not recognise in the list would silently never run.
const found = listTests(args).length;
if (wanted.length === 0 || found !== wanted.length) throw new Error(`Dealt out ${wanted.length} tests, but Playwright finds ${found}`);
console.log(`Share ${share} of ${shares}: ${found} tests`);
process.exitCode = playwright(args, { stdio: 'inherit' }).status ?? 1;
