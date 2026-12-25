/**
 * Tests for connections that are packed into one number.
 */
import { expect, it } from 'vitest';
import { allLinks, countLinks, hasLink, linkIndex, packLinks, toggleLink } from './links.ts';

it('gives every possible connection a bit of its own', () => {
  const links = allLinks(6);
  expect(links).toHaveLength(30);
  links.forEach(({ from, to }, index) => {
    expect(from).not.toBe(to);
    expect(linkIndex(from, to, 6)).toBe(index);
  });
});

it('adds, finds, counts and removes connections, each way by itself', () => {
  const value = packLinks(6, '1-2', '6-5');
  expect(countLinks(value)).toBe(2);
  expect(hasLink(value, 0, 1, 6)).toBe(true);
  expect(hasLink(value, 1, 0, 6)).toBe(false);
  expect(hasLink(value, 5, 4, 6)).toBe(true);
  expect(toggleLink(toggleLink(value, 1, 0, 6), 1, 0, 6)).toBe(value);
  expect(countLinks(2 ** 30 - 1)).toBe(30);
});
