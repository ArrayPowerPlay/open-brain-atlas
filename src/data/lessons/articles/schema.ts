/**
 * Shape of the article "In more detail" below a lesson. Length and completeness are checked in
 * tests/unit/content/articles.test.ts. Difficult words need no markup: they are found with the list in src/data/glossary.
 */
import type { Localized } from '../../../i18n/index.ts';
import type { SourceRef } from '../../sources.ts';

/** An item of a list, with an optional question or keyword that stands out in front of it. */
export interface ArticleItem {
  lead?: Localized;
  text: Localized;
}

/** A part of a section. Use a list or a box only where it helps more than a paragraph. */
export type ArticleBlock =
  | { kind: 'paragraph'; text: Localized }
  | { kind: 'list'; items: readonly [ArticleItem, ...ArticleItem[]] }
  /** A box for something concrete that deserves a closer look, such as one experiment. */
  | { kind: 'box'; title: Localized; text: Localized };

export interface ArticleSection {
  /** Kebab-case id, unique in the article. */
  id: string;
  title: Localized;
  blocks: readonly [ArticleBlock, ...ArticleBlock[]];
  /** Pages that were opened, read and support this section. */
  sources: readonly [SourceRef, ...SourceRef[]];
}

export interface LessonArticle {
  sections: readonly [ArticleSection, ...ArticleSection[]];
}

/** Returns every text of a section in reading order, its title first. */
export function sectionTexts({ title, blocks }: ArticleSection): Localized[] {
  return [
    title,
    ...blocks.flatMap((block) => {
      if (block.kind === 'paragraph') return [block.text];
      if (block.kind === 'box') return [block.title, block.text];
      return block.items.flatMap(({ lead, text }) => (lead ? [lead, text] : [text]));
    }),
  ];
}

/** Counts what spaces separate in the whole article: words in English, syllables in Vietnamese. */
export function countWords({ sections }: LessonArticle): Localized<number> {
  const count = (language: 'en' | 'vi') =>
    sections.flatMap(sectionTexts).reduce((total, text) => total + text[language].split(/\s+/).length, 0);
  return { en: count('en'), vi: count('vi') };
}
