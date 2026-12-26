/**
 * The texts in the panel of a region. They are on screen at once, and their difficult words can be pressed as soon as the
 * dictionary has been downloaded.
 */
import { useMemo, type ReactNode } from 'react';
import type { RegionContent } from '../../../data/regions/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { createLateModule } from '../../../lib/lateModule.ts';
import { WordGroups } from '../../glossary/WordGroups.tsx';
import { cutAtWords, mapTexts, panelTexts, type PanelTexts } from './wordPlaces.ts';

const words = createLateModule(() => import('./panelWords.ts'));

/** Downloads the dictionary for the panel. */
export const loadPanelWords = words.load;

/** Hook that returns the texts of a region, ready to render. Nothing moves when the difficult words get their marks. */
export function usePanelTexts(content: RegionContent | undefined): PanelTexts<ReactNode> | undefined {
  const { language } = useI18n();
  const dictionary = words.use();
  return useMemo(() => {
    if (!content) return undefined;
    if (dictionary) {
      const { markRegion, MarkedText } = dictionary;
      return mapTexts(markRegion(content, language), (pieces) => <MarkedText pieces={pieces} />);
    }
    return mapTexts(panelTexts(content, language), (text, number) => (
      <WordGroups pieces={cutAtWords(content.id, language, number, text)} isWord={({ isWord }) => isWord}>
        {(stretch) => stretch.text}
      </WordGroups>
    ));
  }, [content, language, dictionary]);
}
