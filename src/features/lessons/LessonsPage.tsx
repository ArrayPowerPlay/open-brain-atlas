/**
 * Lessons tab: the overview of the chapters, or the scene in the address.
 */
import { useEffect, useRef, useState } from 'react';
import { usePageTitle } from '../../components/usePageTitle.ts';
import { locateScene } from '../../data/lessons/index.ts';
import { useI18n } from '../../i18n/index.ts';
import { navigate, useRoute } from '../../router/useRoute.ts';
import { MAX_SPEED } from './clock/clock.ts';
import { Overview } from './overview/Overview.tsx';
import { ScenePage } from './scene-page/ScenePage.tsx';

/**
 * Renders the page. The chosen speed stays from scene to scene. An unknown scene is replaced by the overview.
 * Opening a scene scrolls up and moves the focus to its title; going back to the overview moves it to the link of the
 * scene that was open, so that the visitor continues where they left the list.
 */
export default function LessonsPage() {
  const { t, pick } = useI18n();
  const route = useRoute();
  const requested = route.tab === 'lessons' ? route.scene : undefined;
  const place = requested ? locateScene(requested) : undefined;
  const shown = place?.scene.id;
  const [speed, setSpeed] = useState(MAX_SPEED);
  const page = useRef<HTMLDivElement>(null);
  const previous = useRef(shown);
  usePageTitle(place ? pick(place.scene.title) : t('lessons.title'));

  useEffect(() => {
    if (requested && !shown) navigate({ tab: 'lessons' }, { replace: true });
  }, [requested, shown]);

  useEffect(() => {
    const left = previous.current;
    if (left === shown) return;
    previous.current = shown;
    window.scrollTo(0, 0);
    if (shown) page.current?.querySelector('h1')?.focus({ preventScroll: true });
    // Without `preventScroll`, the browser brings the link into view, clear of the bars.
    else page.current?.querySelector<HTMLElement>(`[data-scene="${left}"]`)?.focus();
  }, [shown]);

  return (
    <div ref={page}>
      {place ? <ScenePage key={place.scene.id} place={place} speed={speed} onSpeedChange={setSpeed} /> : <Overview />}
    </div>
  );
}
