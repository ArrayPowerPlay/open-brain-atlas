/**
 * Leads away from addresses that do not exist, and remembers for a moment that the visitor should be told.
 */
import { useSyncExternalStore } from 'react';
import { formatRoute, type Route } from './routes.ts';
import { replaceAddress } from './visits.ts';

/** How long the notice stays, in milliseconds. */
const NOTICE_TIME = 7000;

/** The sentences that explain it. */
type NoticeText = 'site.unknownAddress' | 'brain.unknownRegion';

interface Notice {
  /** The address that opened instead, which is the only one where the notice belongs. */
  address: string;
  text: NoticeText;
}

let notice: Notice | undefined;
let timer = 0;
const listeners = new Set<() => void>();

/** Changes the notice and redraws it. */
function setNotice(next: Notice | undefined) {
  if (next === notice) return;
  notice = next;
  listeners.forEach((listener) => listener());
}

/** Takes the notice away when the visitor goes on to another page. */
const onAddressChange = () => {
  if (notice && window.location.hash !== notice.address) setNotice(undefined);
};

/** Replaces an address that does not exist by the closest one that does. "Back" skips the wrong one. A page may say it in its own words. */
export function leaveUnknownAddress(closest: Route, text: NoticeText = 'site.unknownAddress') {
  const address = formatRoute(closest);
  window.clearTimeout(timer);
  timer = window.setTimeout(() => setNotice(undefined), NOTICE_TIME);
  setNotice({ address, text });
  // It stays for good, once: the page that shows the notice may be gone before it hears of the next address.
  window.addEventListener('hashchange', onAddressChange);
  replaceAddress(address);
}

/** Subscribes to the notice. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Hook that returns what to tell a visitor who has just come from an address that does not exist, if this is one. */
export const useUnknownAddress = () => useSyncExternalStore(subscribe, () => notice?.text);
