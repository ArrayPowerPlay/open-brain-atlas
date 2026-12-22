/**
 * Tests for how `npm run check:links` reads an HTTP answer.
 */
import { describe, expect, it } from 'vitest';
import { classifyStatus } from '../../../src/data/link-status.ts';

describe('classifyStatus', () => {
  it.each([
    [200, 'ok'],
    [204, 'ok'],
    [404, 'broken'],
    [410, 'broken'],
    [400, 'broken'],
  ] as const)('reads %i as %s', (status, expected) => {
    expect(classifyStatus(status)).toBe(expected);
  });

  it.each([401, 403, 405, 429, 500, 503, undefined])('asks a person to look when the answer is %s', (status) => {
    expect(classifyStatus(status)).toBe('manual');
  });
});
