/**
 * Keeps wordPlaces.json in step with the dictionary and the texts of the regions.
 */
import { expect, it } from 'vitest';
import { regionContent, type RegionContent } from '../../../data/regions/index.ts';
import { LANGUAGES, type Language } from '../../../i18n/index.ts';
import { markRegion } from '../../glossary/pageMarks.ts';
import { cutAtWords, mapTexts, panelTexts, type PanelTexts } from './wordPlaces.ts';

/** Lists the texts of a region by their numbers. */
function textsInOrder<T>(texts: PanelTexts<T>): T[] {
  const list: T[] = [];
  mapTexts(texts, (text, number) => (list[number] = text));
  return list;
}

/** Returns the places of the words in each text that the dictionary marks. */
function findPlaces(content: RegionContent, language: Language) {
  const texts = textsInOrder(markRegion(content, language)).map((pieces) => {
    let end = 0;
    return pieces.flatMap(({ text, term }) => {
      const start = end;
      end += text.length;
      return term ? [start, end] : [];
    });
  });
  return Object.fromEntries(texts.map((places, index) => [index, places] as const).filter(([, places]) => places.length > 0));
}

it('the panel knows where the dictionary finds words. If not, run this test again with -u', async () => {
  const lines = regionContent.map((content) => {
    const places = Object.fromEntries(LANGUAGES.map((language) => [language, findPlaces(content, language)]));
    return `  ${JSON.stringify(content.id)}: ${JSON.stringify(places)}`;
  });
  await expect(`{\n${lines.join(',\n')}\n}\n`).toMatchFileSnapshot('./wordPlaces.json');
});

it('cuts out the same words as the dictionary, and loses no text', () => {
  for (const content of regionContent) {
    for (const language of LANGUAGES) {
      const marked = textsInOrder(markRegion(content, language));
      textsInOrder(panelTexts(content, language)).forEach((text, index) => {
        const stretches = cutAtWords(content.id, language, index, text);
        expect(stretches.map((stretch) => stretch.text).join('')).toBe(text);
        expect(stretches.filter(({ isWord }) => isWord).map((stretch) => stretch.text), `${content.id} ${language} ${index}`).toEqual(
          marked[index]!.filter(({ term }) => term).map((piece) => piece.text),
        );
      });
    }
  }
});
