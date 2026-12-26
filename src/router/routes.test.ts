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
  ['#/lab', { tab: 'lab' }],
  ['#/lab/myelin', { tab: 'lab', experiment: 'myelin' }],
  ['#/lab/stimulate?strength=60&inputs=2', { tab: 'lab', experiment: 'stimulate', settings: 'strength=60&inputs=2' }],
  ['#/lessons/check/brain-cells', { tab: 'lessons', check: 'brain-cells' }],
  ['#/lessons/check/connections-learning', { tab: 'lessons', check: 'connections-learning' }],
  ['#/quiz', { tab: 'quiz' }],
  ['#/quiz/find', { tab: 'quiz', mode: 'find' }],
  ['#/history', { tab: 'history' }],
  ['#/history/phineas-gage', { tab: 'history', event: 'phineas-gage' }],
  ['#/facts', { tab: 'facts' }],
  ['#/resources', { tab: 'resources' }],
  ['#/glossary', { tab: 'resources', page: 'glossary' }],
  ['#/glossary/basal-ganglia', { tab: 'resources', page: 'glossary', term: 'basal-ganglia' }],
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

  it.each(['?', '?<script>', '?a=1?b=2', `?${'a'.repeat(200)}`, '?strength=%31'])('opens an experiment without its settings when they are broken: %s', (settings) => {
    expect(parseRoute(`#/lab/stimulate${settings}`)).toEqual({ tab: 'lab', experiment: 'stimulate' });
  });

  it.each(['', '#'])('treats %j as the home page', (hash) => {
    expect(parseRoute(hash)).toEqual({ tab: 'brain' });
  });

  it('accepts a trailing slash', () => {
    expect(parseRoute('#/lessons/')).toEqual({ tab: 'lessons' });
  });

  it.each(['#/nope', '#/region', '#/facts/extra', '#/resources/extra', '#/glossary/a/b', '#/quiz/a/b', '#/history/a/b', '#/lab/a/b', '#/quiz?a=1', '#/labs', '#/lessons/check', '#/lessons/check/', '#/lessons/check/a/b', '#/region/%3Cscript%3E', '#neuron', '#/region/A B'])(
    'rejects %s',
    (hash) => {
      expect(parseRoute(hash)).toBeNull();
    },
  );
});
