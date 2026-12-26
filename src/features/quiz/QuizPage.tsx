/**
 * Quiz tab: the list of modes, or the mode named in the address.
 */
import { useEffect, useRef } from 'react';
import { leaveUnknownAddress } from '../../router/unknownAddress.ts';
import { useRoute } from '../../router/useRoute.ts';
import { startAtTop } from '../../router/visits.ts';
import { ModeMenu } from './menu/ModeMenu.tsx';
import { QUIZ_MODES } from './modes/index.ts';
import styles from './QuizPage.module.css';
import { RoundPage } from './round/RoundPage.tsx';

/** Renders the page. An unknown mode leads back to the list. Changing the view scrolls up and moves the focus. */
export default function QuizPage() {
  const route = useRoute();
  const requested = route.tab === 'quiz' ? route.mode : undefined;
  const mode = QUIZ_MODES.find(({ id }) => id === requested);
  const view = useRef<HTMLDivElement>(null);
  const shownMode = useRef(mode);

  useEffect(() => {
    if (requested && !mode) leaveUnknownAddress({ tab: 'quiz' });
  }, [requested, mode]);

  useEffect(() => {
    if (shownMode.current === mode) return;
    shownMode.current = mode;
    startAtTop();
    view.current?.focus({ preventScroll: true });
  }, [mode]);

  return (
    <div ref={view} tabIndex={-1} className={styles.view}>
      {mode ? <RoundPage key={mode.id} mode={mode} /> : <ModeMenu />}
    </div>
  );
}
