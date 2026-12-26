/**
 * The addresses of the site. They live in the URL hash, so shared links work on GitHub Pages without a server.
 */

/** A place in the site. Optional parts open something specific inside a tab. */
export type Route =
  | { tab: 'brain'; region?: string }
  | { tab: 'lessons'; scene?: string; check?: string }
  | { tab: 'lab'; experiment?: string; settings?: string }
  | { tab: 'quiz'; mode?: string }
  | { tab: 'history'; event?: string }
  | { tab: 'facts' }
  /** The dictionary is a page of this tab, with an address of its own. */
  | { tab: 'resources'; page?: 'glossary'; term?: string };

export type TabId = Route['tab'];

/** Allowed shape of region, scene, mode, event and term ids: lowercase words joined by hyphens. */
const ID = '[a-z0-9]+(?:-[a-z0-9]+)*';
const ROUTE_PATTERN = new RegExp(`^#/([a-z]+)(?:/(${ID}))?/?$`);
/** The settings of an experiment, behind a question mark. Anything else there is ignored. */
const SETTINGS_PATTERN = /^[a-z0-9=&]{1,120}$/;
/** The questions at the end of a chapter. */
const LESSON_CHECK_PATTERN = new RegExp(`^#/lessons/check/(${ID})/?$`);

/**
 * Reads a URL hash. Returns null when no page has that address.
 * It does not know which ids and settings exist, so a page must handle an unknown region, scene, mode, event, term or setting itself.
 */
export function parseRoute(hash: string): Route | null {
  if (hash === '' || hash === '#' || hash === '#/') return { tab: 'brain' };
  const [path = '', ...rest] = hash.startsWith('#/lab') ? hash.split('?') : [hash];
  const [, section, id] = ROUTE_PATTERN.exec(path) ?? [];
  const checkMatch = LESSON_CHECK_PATTERN.exec(hash);
  if (checkMatch?.[1]) return { tab: 'lessons', check: checkMatch[1] };
  switch (section) {
    case 'region':
      return id ? { tab: 'brain', region: id } : null;
    case 'lessons':
    case 'neuron': // The tab's first name. Links shared back then must keep working.
      if (id === 'check') return null;
      return id ? { tab: 'lessons', scene: id } : { tab: 'lessons' };
    case 'lab': {
      const settings = rest.join('?');
      return { tab: 'lab', ...(id && { experiment: id }), ...(id && SETTINGS_PATTERN.test(settings) && { settings }) };
    }
    case 'quiz':
      return id ? { tab: 'quiz', mode: id } : { tab: 'quiz' };
    case 'history':
      return id ? { tab: 'history', event: id } : { tab: 'history' };
    case 'glossary':
      return { tab: 'resources', page: 'glossary', ...(id && { term: id }) };
    case 'facts':
    case 'resources':
      return id ? null : { tab: section };
    default:
      return null;
  }
}

/** Returns the hash of a route, ready to use as a link's `href`. */
export function formatRoute(route: Route): string {
  switch (route.tab) {
    case 'brain':
      return route.region ? `#/region/${route.region}` : '#/';
    case 'lessons':
      if (route.check) return `#/lessons/check/${route.check}`;
      return route.scene ? `#/lessons/${route.scene}` : '#/lessons';
    case 'lab':
      return route.experiment ? `#/lab/${route.experiment}${route.settings ? `?${route.settings}` : ''}` : '#/lab';
    case 'quiz':
      return route.mode ? `#/quiz/${route.mode}` : '#/quiz';
    case 'history':
      return route.event ? `#/history/${route.event}` : '#/history';
    case 'resources':
      if (route.page === 'glossary') return route.term ? `#/glossary/${route.term}` : '#/glossary';
      return '#/resources';
    default:
      return `#/${route.tab}`;
  }
}
