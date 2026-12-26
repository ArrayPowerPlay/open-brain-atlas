/**
 * Lessons tab: the overview of the chapters, or the scene in the address.
 */
import { useEffect, useRef, useState } from 'react';
import { usePageTitle } from '../../components/usePageTitle.ts';
import { locateScene, openChapters } from '../../data/lessons/index.ts';
import { hasChapterCheck, questionsForChapter } from '../../data/lessons/questions/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { leaveUnknownAddress } from '../../router/unknownAddress.ts';
import { useRoute } from '../../router/useRoute.ts';
import { isReturning, startAtTop } from '../../router/visits.ts';
import { ChapterCheckPage } from './check/ChapterCheckPage.tsx';
import { NORMAL_SPEED } from './clock/clock.ts';
import { Overview } from './overview/Overview.tsx';
import { ScenePage } from './scene-page/ScenePage.tsx';

/**
 * Renders the page. The chosen speed stays from scene to scene. An unknown scene or chapter check is replaced by the overview.
 * Opening a scene or check scrolls up and moves the focus to its title; going to the overview moves it to the link of the scene
 * that was open, so that the visitor continues where they left the list.
 */
export default function LessonsPage() {
  const { t, pick } = useI18n();
  const route = useRoute();
  const requestedScene = route.tab === 'lessons' ? route.scene : undefined;
  const requestedCheck = route.tab === 'lessons' ? route.check : undefined;
  const place = requestedScene ? locateScene(requestedScene) : undefined;
  const checkIndex = requestedCheck ? openChapters.findIndex((chapter) => chapter.id === requestedCheck) : -1;
  const checkChapter = checkIndex >= 0 && requestedCheck && hasChapterCheck(requestedCheck) ? openChapters[checkIndex] : undefined;
  const shown = place?.scene.id ?? (checkChapter ? `check:${checkChapter.id}` : undefined);
  const [speed, setSpeed] = useState(NORMAL_SPEED);
  const page = useRef<HTMLDivElement>(null);
  const previous = useRef(shown);
  usePageTitle(
    place
      ? pick(place.scene.title)
      : checkChapter
        ? t('lessons.check.title', { number: checkIndex + 1 })
        : t('lessons.title'),
  );

  useEffect(() => {
    if ((requestedScene && !place) || (requestedCheck && !checkChapter)) {
      leaveUnknownAddress({ tab: 'lessons' });
    }
  }, [requestedScene, place, requestedCheck, checkChapter]);

  useEffect(() => {
    const left = previous.current;
    if (left === shown) return;
    previous.current = shown;
    startAtTop();
    const target = shown ? 'h1' : left?.startsWith('check:') ? `[data-check="${left.slice(6)}"]` : `[data-scene="${left}"]`;
    // Without `preventScroll`, the browser brings the link in the overview into view, clear of the bars.
    page.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: shown !== undefined || isReturning() });
  }, [shown]);

  return (
    <div ref={page}>
      {place ? (
        <ScenePage key={place.scene.id} place={place} speed={speed} onSpeedChange={setSpeed} />
      ) : checkChapter ? (
        <ChapterCheckPage
          key={checkChapter.id}
          chapter={checkChapter}
          chapterNumber={checkIndex + 1}
          questions={questionsForChapter(checkChapter.id)}
        />
      ) : (
        <Overview />
      )}
    </div>
  );
}
