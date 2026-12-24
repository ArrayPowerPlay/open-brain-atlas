/**
 * Checks that every link in the reading list, the facts and the history timeline still opens. Run it by hand with
 * `npm run check:links`; it needs the network, so it is not part of the tests or of CI.
 *
 * Sites that refuse scripts are listed under "look by hand" and do not count as broken. The exit
 * code is 1 only when at least one link is really broken. A good answer does not prove that the page
 * still says the same thing: update `lastChecked` only after reading it again.
 */
import { facts, getFactSources } from '../src/data/facts/index.ts';
import { historyEvents } from '../src/data/history/index.ts';
import { resources } from '../src/data/resources/index.ts';
import { classifyStatus } from '../src/data/link-status.ts';

const TIMEOUT_MS = 30_000;
/** Pause between requests to one site, to stay a polite visitor. */
const PAUSE_MS = 500;

/** Opens one link and returns its classification with a short note for the report. */
async function checkLink(url) {
  try {
    const response = await fetch(url, {
      headers: { 'user-agent': 'open-brain-atlas link checker', accept: 'text/html,application/pdf,*/*' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    await response.body?.cancel();
    const moved = response.redirected ? ` → ${response.url}` : '';
    return { url, status: classifyStatus(response.status), note: `${response.status}${moved}` };
  } catch (error) {
    // fetch() hides the network reason (DNS, TLS, timeout) in `cause`.
    return { url, status: classifyStatus(undefined), note: String(error.cause?.code ?? error.message) };
  }
}

/** Checks the links of one site one after another. */
async function checkSite(urls) {
  const results = [];
  for (const url of urls) {
    results.push(await checkLink(url));
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
  return results;
}

const historyUrls = historyEvents.flatMap(({ links, image }) => [
  ...links.map((link) => link.url),
  ...(image.kind === 'picture' ? [image.credit.sourceUrl] : []),
]);
const urls = new Set([...[...resources, ...facts.flatMap(getFactSources)].map((link) => link.url), ...historyUrls]);
const sites = Map.groupBy(urls, (url) => new URL(url).hostname);
const results = (await Promise.all([...sites.values()].map(checkSite))).flat();

for (const [status, heading] of [['ok', 'OK'], ['manual', 'Look by hand'], ['broken', 'Broken']]) {
  const group = results.filter((result) => result.status === status);
  console.log(`\n${heading}: ${group.length}`);
  for (const { url, note } of group) console.log(`  ${url}\n    ${note}`);
}

if (results.some((result) => result.status === 'broken')) process.exitCode = 1;
