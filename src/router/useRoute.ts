/**
 * Connects React to the address bar.
 */
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { formatRoute, parseRoute, type Route } from './routes.ts';
import { leaveUnknownAddress } from './unknownAddress.ts';
import { replaceAddress } from './visits.ts';

/** Subscribes to address changes, including the back and forward buttons. */
function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** Returns the current URL hash. */
const getHash = () => window.location.hash;

/**
 * Goes to a route from code; use a plain link with `formatRoute` where the visitor clicks.
 * With `replace`, the current history entry is overwritten, so "back" skips it.
 */
export function navigate(route: Route, { replace = false } = {}) {
  if (replace) replaceAddress(formatRoute(route));
  else window.location.hash = formatRoute(route);
}

/** Hook that returns the current route. An unknown address is shown as, and replaced by, the home page. */
export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash);
  const route = useMemo(() => parseRoute(hash), [hash]);
  useEffect(() => {
    if (!route) leaveUnknownAddress({ tab: 'brain' });
  }, [route]);
  return route ?? { tab: 'brain' };
}
