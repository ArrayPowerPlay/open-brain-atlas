/**
 * Deals the browser tests out to the machines of CI. Used by scripts/e2e-share.mjs.
 *
 * Playwright's own `--shard` cuts the list of tests into blocks of neighbours. Neighbours here are the same check on many
 * scenes, so a few machines got most of the slow ones: without a graphics card, a scene on the 3D brain takes many times as
 * long as other tests. Tests that are skipped in a project take no time, but count as well.
 */

/** Returns the tests in the output of `playwright test --list`, one line each: "[project] › file:line:column › title". */
export function readTests(output: string): string[] {
  return output
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('['));
}

/** Returns the title of a test without the groups that it is in. */
const titleOf = (test: string) => test.slice(test.lastIndexOf(' › ') + 3);

/**
 * Returns the tests of one share, counted from 1. Tests with the same title are the same check at another screen size or in
 * another language, so they take about the same time: they are put next to each other and then dealt out one by one, like
 * cards. Every machine gets some of each kind, also when scenes are added.
 */
export function pickShare(tests: readonly string[], share: number, shares: number): string[] {
  const alike = tests.map((test) => ({ test, title: titleOf(test) })).sort((a, b) => Number(a.title > b.title) - Number(a.title < b.title));
  return alike.map(({ test }) => test).filter((_, index) => index % shares === share - 1);
}
