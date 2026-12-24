/**
 * Tests for turning URL hashes into routes and back.
 */
import { describe, expect, it } from 'vitest';
import { formatRoute, parseRoute, type Route } from './routes.ts';

const CASES: [string, Route][] = [
  ['#/', { tab: 'brain' }],
  ['#/region/hippocampus', { tab: 'brain', region: 'hippocampus' }],
  ['#/lessons', { tab: 'lessons' }],
  ['#/lessons/action-potential', { tab: 'lessons', scene: 'action-potential' }],
  ['#/quiz', { tab: 'quiz' }],
  ['#/quiz/find', { tab: 'quiz', mode: 'find' }],
  ['#/history', { tab: 'history' }],
  ['#/history/phineas-gage', { tab: 'history', event: 'phineas-gage' }],
  ['#/facts', { tab: 'facts' }],
  ['#/resources', { tab: 'resources' }],
];

describe('routes', () => {
  it.each(CASES)('%s survives a round trip', (hash, route) => {
    expect(parseRoute(hash)).toEqual(route);
    expect(formatRoute(route)).toBe(hash);
  });

  it.each([
    ['#/neuron', '#/lessons'],
    ['#/neuron/', '#/lessons'],
    ['#/neuron/action-potential', '#/lessons/action-potential'],
  ])('still opens %s, the address from before the tab was renamed', (old, current) => {
    expect(parseRoute(old)).toEqual(parseRoute(current));
    expect(parseRoute(old)).not.toBeNull();
  });

  it.each(['', '#'])('treats %j as the home page', (hash) => {
    expect(parseRoute(hash)).toEqual({ tab: 'brain' });
  });

  it('accepts a trailing slash', () => {
    expect(parseRoute('#/lessons/')).toEqual({ tab: 'lessons' });
  });

  it.each(['#/nope', '#/region', '#/facts/extra', '#/quiz/a/b', '#/history/a/b', '#/region/%3Cscript%3E', '#neuron', '#/region/A B'])(
    'rejects %s',
    (hash) => {
      expect(parseRoute(hash)).toBeNull();
    },
  );
});
