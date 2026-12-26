/**
 * Tests the tags in index.html that tell chat apps and social networks how to show a link to the site. They read the page
 * without running it and know nothing about the build, so every address must be complete and every fact must be true.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const SITE = 'https://arraypowerplay.github.io/open-brain-atlas/';
/** Larger pictures are slow to fetch, and some apps then show none. */
const MAX_BYTES = 300_000;

const page = new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html');

/** Returns the contents of all tags with a name. Open Graph tags carry it in `property`, the others in `name`. */
const readAll = (name: string) =>
  [...page.querySelectorAll(name.startsWith('og:') ? `meta[property="${name}"]` : `meta[name="${name}"]`)].map((tag) => tag.getAttribute('content') ?? '');
/** Returns the content of a tag that must be there exactly once. */
const read = (name: string) => {
  const [content, ...others] = readAll(name);
  expect(others, `${name} is there twice`).toEqual([]);
  return content;
};

/** Reads width and height from the frame header of a JPEG file. */
function jpegSize(file: Buffer) {
  expect(file.subarray(0, 3).toString('hex'), 'not a JPEG file').toBe('ffd8ff');
  let position = 2;
  while (position < file.length) {
    const marker = file.readUInt8(position + 1);
    if (marker >= 0xc0 && marker <= 0xc3) return { width: file.readUInt16BE(position + 7), height: file.readUInt16BE(position + 5) };
    position += 2 + file.readUInt16BE(position + 2);
  }
  throw new Error('The JPEG file has no frame header');
}

describe('tags for shared links', () => {
  it('has every tag, each with something in it', () => {
    const tags = ['og:type', 'og:site_name', 'og:title', 'og:description', 'og:url', 'og:locale', 'og:locale:alternate', 'og:image', 'og:image:type', 'og:image:width', 'og:image:height', 'og:image:alt', 'twitter:card'];
    expect(tags.filter((name) => !read(name))).toEqual([]);
    expect(read('twitter:card')).toBe('summary_large_image');
  });

  it('speaks to readers of both languages', () => {
    const description = read('og:description');
    expect(description).toMatch(/brain/);
    expect(description).toMatch(/bộ não/);
    expect(read('og:locale')).toBe('en_GB');
    expect(readAll('og:locale:alternate')).toEqual(['vi_VN']);
  });

  it('names the page and its picture by their full addresses', () => {
    expect(read('og:url')).toBe(SITE);
    expect(readFileSync('README.md', 'utf8')).toContain(SITE);
    expect(read('og:image')).toMatch(new RegExp(`^${SITE}[a-z-]+\\.jpg$`));
  });

  it('has a picture of the promised type and size that is light enough', () => {
    const file = readFileSync((read('og:image') ?? '').replace(SITE, 'public/'));
    expect(read('og:image:type')).toBe('image/jpeg');
    expect(jpegSize(file)).toEqual({ width: Number(read('og:image:width')), height: Number(read('og:image:height')) });
    expect(jpegSize(file)).toEqual({ width: 1200, height: 630 });
    expect(file.length).toBeLessThan(MAX_BYTES);
  });
});
