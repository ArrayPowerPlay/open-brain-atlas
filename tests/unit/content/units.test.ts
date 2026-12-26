/**
 * Keeps every number together with its unit: "−55 mV" must not end one line with the number and start the next with "mV".
 * The space between them is a no-break space, written `\u00a0` so that it can be seen in the source. The test reads every
 * text of the site, in both languages, so new texts are covered without being listed here.
 */
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const UNITS = [
  // Signs. A lone letter counts only as the whole word.
  'mV', 'ms', 'µm', 'μm', 'mm', 'cm', 'm', 'km', 'ml', 'kg', 'g', 'Hz', '°C', '%',
  // Words in English and in Vietnamese.
  '(?:milli)?volts?', '(?:milli)?seconds?', 'minutes?', 'hours?', '(?:micro|milli|centi|kilo)?met(?:re|er)s?', '(?:kilo)?grams?', '(?:milli)?lit(?:re|er)s?', 'percent',
  '(?:mili)?vôn', '(?:mili ?)?giây', 'phút', 'giờ', '(?:micrô|mili|xenti|kilô)?mét', '(?:ki ?lô ?)?gam', '(?:mili)?lít', 'phần trăm',
].join('|');

/** A number, or a place that is filled with one, an ordinary space and a unit. */
const LOOSE = new RegExp(`[\\d}] (?:${UNITS})(?![\\p{L}\\d])`, 'u');

/** Returns the texts of a source file, without its comments. `{}` stands for every value that is filled in. */
function textsOf(source: string): string[] {
  const texts: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node)) texts.push(node.text);
    else if (ts.isJsxElement(node) || ts.isJsxFragment(node)) texts.push(node.children.map((child) => (ts.isJsxText(child) ? child.text : '{}')).join(''));
    else if (ts.isTemplateExpression(node)) texts.push(node.head.text + node.templateSpans.map(({ literal }) => `{}${literal.text}`).join(''));
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile('file.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
  return texts;
}

const files = import.meta.glob<string>(['/src/**/*.{ts,tsx}', '!/src/**/*.test.*'], { query: '?raw', import: 'default', eager: true });

describe('numbers with a unit', () => {
  it('are found by the check in either language, also where the number is filled in later', () => {
    for (const text of ['about −55 mV', 'khoảng 150 ml nước', '{gap} ms apart', '0,5 đến 2 mét mỗi giây', 'after 90 minutes.', '30 %']) expect(text).toMatch(LOOSE);
    for (const text of ['about −55\u00a0mV', '20 người', 'in 1861 messages', '2 mmol', '5 giống nhau', '100%']) expect(text).not.toMatch(LOOSE);
    expect(textsOf('// 5 mV\nconst a = <p>{c} mV {`${b} ms`}</p>;')).toEqual(['{} mV {}', '{} ms']);
  });

  it('stay on one line in every text of the site', () => {
    expect(Object.keys(files).length).toBeGreaterThan(100);
    // Reading a file into its texts is slow, so only those with such a place anywhere, also in a comment, are read.
    const problems = Object.entries(files).filter(([, source]) => LOOSE.test(source.replace(/\s+/g, ' '))).flatMap(([file, source]) =>
      textsOf(source).filter((text) => LOOSE.test(text)).map((text) => `${file}: “${text.slice(Math.max(0, text.search(LOOSE) - 25), text.search(LOOSE) + 20)}”`));
    expect(problems).toEqual([]);
  });
});
