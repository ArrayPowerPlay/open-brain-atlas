/**
 * Connections between numbered cells as one number, so that they fit into the settings and into a link. Every possible
 * connection, from each cell to each other one, has a bit of its own. Cells count from 0 here and from 1 on the page.
 */

/** A connection that carries signals one way. */
export interface CellLink {
  from: number;
  to: number;
}

/** Returns the position of a connection among all that are possible. */
export const linkIndex = (from: number, to: number, cells: number) => from * (cells - 1) + (to > from ? to - 1 : to);

/** Returns every possible connection, in the order of the bits. */
export const allLinks = (cells: number): CellLink[] =>
  Array.from({ length: cells * (cells - 1) }, (_, index) => {
    const from = Math.floor(index / (cells - 1));
    const other = index % (cells - 1);
    return { from, to: other >= from ? other + 1 : other };
  });

/** Whether a connection is part of a number. */
export const hasLink = (value: number, from: number, to: number, cells: number) => (value & (1 << linkIndex(from, to, cells))) !== 0;

/** Returns the number with a connection added, or without it if it was there. */
export const toggleLink = (value: number, from: number, to: number, cells: number) => value ^ (1 << linkIndex(from, to, cells));

/** Counts the connections in a number. */
export function countLinks(value: number): number {
  let count = 0;
  for (let rest = value; rest !== 0; rest &= rest - 1) count += 1;
  return count;
}

/** Turns connections, written as `from-to` with the numbers on the page, into one number. */
export const packLinks = (cells: number, ...links: readonly `${number}-${number}`[]): number =>
  links.reduce((sum, link) => {
    const [from, to] = link.split('-').map(Number) as [number, number];
    return sum | (1 << linkIndex(from - 1, to - 1, cells));
  }, 0);
