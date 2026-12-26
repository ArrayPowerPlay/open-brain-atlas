/**
 * Keeps one Vietnamese name for each thing. The names were compared with Vietnamese medical sources, see docs/link-check.md.
 * The test reads every Vietnamese text in the source files, so a name that was dropped cannot come back unnoticed.
 */
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/** Names the site does not use, and the one it uses instead. */
const DROPPED: readonly (readonly [dropped: string, use: string])[] = [
  ['tế bào đệm', 'tế bào thần kinh đệm'],
  ['vỏ thính giác', 'vỏ não thính giác'],
  ['vỏ thị giác', 'vỏ não thị giác'],
  ['vỏ vận động', 'vỏ não vận động'],
  ['vỏ tiền vận động', 'vỏ não tiền vận động'],
  ['vỏ não tiền trán', 'vỏ não trước trán'],
  ['vỏ não đai', 'vỏ não hồi đai'],
  ['nhân nền', 'hạch nền'],
  ['thể hạnh nhân', 'hạch hạnh nhân'],
  ['đồi não', 'đồi thị'],
  ['hạ đồi', 'vùng dưới đồi'],
  ['trung não', 'não giữa'],
  ['hành tuỷ', 'hành não'],
  ['tuỷ gai', 'tuỷ sống'],
  ['đuôi gai', 'sợi nhánh'],
  ['nơ-ron', 'neuron'],
  ['nơron', 'neuron'],
  ['synap', 'synapse'],
  ['khớp thần kinh', 'synapse'],
  ['xung thần kinh', 'xung điện'],
  ['cơ gập', 'cơ gấp'],
  ['phản xạ kéo giãn', 'phản xạ căng cơ'],
  ['norepinephrine', 'noradrenaline'],
];

/** Lists of other names on purpose: search words and the "Also called" line. */
const OTHER_NAMES = ['aliases', 'alsoCalled'];

const PATTERNS = DROPPED.map(([dropped, use]) => ({ pattern: new RegExp(`(?<!\\p{L})${dropped}(?!\\p{L})`, 'iu'), problem: `"${dropped}" should be "${use}"` }));

/** Says which dropped names stand in a text, as whole words. */
const findDropped = (text: string) => PATTERNS.filter(({ pattern }) => pattern.test(text)).map(({ problem }) => problem);

/** Returns the Vietnamese texts of a source file: all of `everything`, or those with a letter that only Vietnamese has. */
function vietnameseTexts(source: string, everything: boolean): string[] {
  const texts: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isPropertyAssignment(node) && OTHER_NAMES.includes(node.name.getText())) return;
    const isText = ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node);
    if (isText && (everything || /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỷỹỵ]/i.test(node.text))) texts.push(node.text.normalize('NFC'));
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile('file.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
  return texts;
}

const files = import.meta.glob<string>(['/src/**/*.{ts,tsx}', '!/src/**/*.test.*'], { query: '?raw', import: 'default', eager: true });

describe('Vietnamese names', () => {
  it('are found by the check wherever they stand', () => {
    expect(findDropped('Tế bào đệm và cơ gập.')).toEqual(['"tế bào đệm" should be "tế bào thần kinh đệm"', '"cơ gập" should be "cơ gấp"']);
    expect(findDropped('Vi bào đệm, synapse, vỏ não vận động, hành não nối thành tuỷ sống.')).toEqual([]);
    expect(vietnameseTexts("const a = { aliases: { vi: ['nhân nền'] }, text: { en: 'Basal ganglia', vi: `Hạch nền ${b} đó` } };", false)).toEqual(['Hạch nền ', ' đó']);
  });

  it('are the same in every text of the site', () => {
    expect(Object.keys(files).length).toBeGreaterThan(100);
    // Reading a file into its texts is slow, so only those with a dropped name anywhere are read.
    const suspects = Object.entries(files).filter(([, source]) => findDropped(source.normalize('NFC')).length > 0);
    // The search words still have them; if this list were empty, the test would look at nothing.
    expect(suspects.map(([file]) => file)).toContain('/src/data/regions/names.ts');
    const problems = suspects.flatMap(([file, source]) =>
      vietnameseTexts(source, file.endsWith('/i18n/vi.ts')).flatMap((text) => findDropped(text).map((problem) => `${file}: ${problem} in “${text.slice(0, 80)}”`)));
    expect(problems).toEqual([]);
  });
});
