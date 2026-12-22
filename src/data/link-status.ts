/**
 * Decides what an HTTP answer says about a link. Only scripts/check-links.mjs uses it, not the site.
 * It lives here, apart from that script, so it is type-checked, linted and tested
 * without the network.
 */

/** `manual` means a person should open the page: a script cannot tell whether it works. */
export type LinkStatus = 'ok' | 'manual' | 'broken';

/** Answers that sites give to scripts even when the page works fine in a browser. */
const REFUSED_TO_SCRIPTS = new Set([401, 403, 405, 429]);

/** Classifies a status code. Pass `undefined` when no answer came, for example after a timeout. */
export function classifyStatus(status: number | undefined): LinkStatus {
  if (status === undefined || status >= 500 || REFUSED_TO_SCRIPTS.has(status)) return 'manual';
  return status >= 200 && status < 400 ? 'ok' : 'broken';
}
