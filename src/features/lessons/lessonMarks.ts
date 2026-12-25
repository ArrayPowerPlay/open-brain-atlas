/**
 * Marks the difficult words of a lesson. The steps and the article are marked apart from each other, each word where it
 * comes first: the player shows one step at a time, so whoever reads the article cannot see what was marked in the steps.
 */
import { createMarker, type Piece } from '../../data/glossary/index.ts';
import type { LessonScene } from '../../data/lessons/index.ts';
import type { ArticleBlock, LessonArticle } from '../../data/lessons/articles/index.ts';
import type { Language } from '../../i18n/index.ts';

type Pieces = readonly Piece[];

/** Returns the marked text of each step. */
export function markSteps(scene: LessonScene, language: Language): Pieces[] {
  const mark = createMarker(language, scene.id);
  return scene.phases.map(({ text }) => mark(text[language]));
}

/** A block of the article with its texts in one language. Titles and questions stay plain, only running text is marked. */
export type MarkedBlock =
  | { kind: 'paragraph'; text: Pieces }
  | { kind: 'list'; items: { lead?: string; text: Pieces }[] }
  | { kind: 'box'; title: string; text: Pieces };

/** Returns the blocks of each section of the article. */
export function markArticle(scene: LessonScene, article: LessonArticle, language: Language): MarkedBlock[][] {
  const mark = createMarker(language, scene.id);
  /** Marks one block; its texts are read from top to bottom. */
  const markBlock = (block: ArticleBlock): MarkedBlock => {
    if (block.kind === 'paragraph') return { kind: 'paragraph', text: mark(block.text[language]) };
    if (block.kind === 'box') return { kind: 'box', title: block.title[language], text: mark(block.text[language]) };
    return { kind: 'list', items: block.items.map(({ lead, text }) => ({ lead: lead?.[language], text: mark(text[language]) })) };
  };
  return article.sections.map(({ blocks }) => blocks.map(markBlock));
}
