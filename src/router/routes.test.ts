/**
 * Tests for turning URL hashes into routes and back.
 */
import { describe, expect, it } from 'vitest';
import { formatRoute, parseRoute, type Route } from './routes.ts';

const CASES: [string, Route][] = [
  ['#/', { tab: 'brain' }],
  ['#/region/hippocampus', { tab: 'brain', region: 'hippocampus' }],
  ['#/neuron', { tab: 'neuron' }],
  ['#/neuron/action-potential', { tab: 'neuron', scene: 'action-potential' }],
  ['#/quiz', { tab: 'quiz' }],
  ['#/quiz/find', { tab: 'quiz', mode: 'find' }],
  ['#/facts', { tab: 'facts' }],
  ['#/resources', { tab: 'resources' }],
];

describe('routes', () => {
  it.each(CASES)('%s survives a round trip', (hash, route) => {
    expect(parseRoute(hash)).toEqual(route);
    expect(formatRoute(route)).toBe(hash);
  });

  it.each(['', '#'])('treats %j as the home page', (hash) => {
    expect(parseRoute(hash)).toEqual({ tab: 'brain' });
  });

  it('accepts a trailing slash', () => {
    expect(parseRoute('#/neuron/')).toEqual({ tab: 'neuron' });
  });

  it.each(['#/nope', '#/region', '#/facts/extra', '#/quiz/a/b', '#/region/%3Cscript%3E', '#neuron', '#/region/A B'])(
    'rejects %s',
    (hash) => {
      expect(parseRoute(hash)).toBeNull();
    },
  );
});
