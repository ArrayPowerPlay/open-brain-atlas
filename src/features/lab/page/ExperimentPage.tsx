/**
 * One experiment: picture and settings side by side, below them what has just happened and what to try, then the notes.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { ExternalLink } from '../../../components/ExternalLink.tsx';
import { IconButton } from '../../../components/IconButton.tsx';
import { PreviousIcon, NextIcon } from '../../../components/icons.tsx';
import type { experiments, LabExperiment, LabSettings } from '../../../data/lab/index.ts';
import { locateScene } from '../../../data/lessons/index.ts';
import { resolveSource } from '../../../data/sources.ts';
import { formatMessage, useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import { navigate } from '../../../router/useRoute.ts';
import { MarkedText } from '../../glossary/MarkedText.tsx';
import { markNotes, markOutcome, markTelling } from '../../glossary/pageMarks.ts';
import type { Clock } from '../../lessons/clock/clock.ts';
import { formatSettings, initialSettings, parseSettings } from '../settings.ts';
import { createLabClock, type Simulation, type Telling } from '../simulation.ts';
import { views } from '../views.ts';
import { Challenges } from './Challenges.tsx';
import styles from './ExperimentPage.module.css';
import { Picture } from './Picture.tsx';
import { SettingsPanel } from './SettingsPanel.tsx';

/** How long after the last change the address follows. Browsers limit how often it may change. */
const ADDRESS_DELAY = 300;

interface State {
  settings: LabSettings;
  /** Settings in the address when it was last looked at, and those that this page has put there itself. */
  seen: string | undefined;
  written: string | undefined;
}

/** Keeps the settings, and the address in step with them. A link that is followed while the page is open changes them, too. */
function useSettings(experiment: LabExperiment, query: string | undefined) {
  const [state, setState] = useState<State>(() => ({ settings: parseSettings(experiment, query), seen: query, written: undefined }));
  if (query !== state.seen) {
    // What this page has written is forgotten once another address is open: coming back to it later has to bring its settings back.
    setState(query === state.written ? { ...state, seen: query } : { seen: query, written: undefined, settings: parseSettings(experiment, query) });
  }
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const change = useCallback(
    (settings: LabSettings) => {
      const text = formatSettings(experiment, settings);
      setState((now) => ({ ...now, settings, written: text }));
      const address = window.location.hash;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        // Once the visitor has followed a link, the address is no longer about these settings. This page may still be there:
        // the link can lead to the same experiment, and a busy browser changes the address before the page.
        if (window.location.hash === address) navigate({ tab: 'lab', experiment: experiment.id, settings: text }, { replace: true });
      }, ADDRESS_DELAY);
    },
    [experiment],
  );
  return [state.settings, change] as const;
}

/** Moves through the steps of a story by hand. */
function Steps({ telling: { step, steps }, onStep }: { telling: Telling; onStep: (step: number) => void }) {
  const { t } = useI18n();
  return (
    <div className={styles.steps} role="group" aria-label={t('lab.steps')}>
      <IconButton label={t('lab.back')} onClick={() => onStep((step + steps - 1) % steps)}>
        <PreviousIcon />
      </IconButton>
      <span>{t('lab.step', { step: step + 1, steps })}</span>
      <IconButton label={t('lab.next')} onClick={() => onStep((step + 1) % steps)}>
        <NextIcon />
      </IconButton>
    </div>
  );
}

/**
 * Says in words what the simulation has just shown. A story brings its own words, and buttons to go through its steps.
 * Opening a difficult word pauses the experiment, or the text could change while the visitor reads the meaning.
 */
function Outcome({ experiment, simulation, clock }: { experiment: LabExperiment; simulation: Simulation; clock: Clock }) {
  const { t, pick, language } = useI18n();
  const { outcome, numbers, telling } = useSyncExternalStore(simulation.subscribe, simulation.getReport);
  if (telling) {
    /** Goes to a step and lets it play. */
    const go = (step: number) => {
      simulation.goTo?.(step);
      clock.play();
    };
    return (
      <section className={styles.outcome} data-outcome={outcome}>
        <div className={styles.told}>
          <h2>{pick(telling.title)}</h2>
          {telling.steps > 1 && <Steps telling={telling} onStep={go} />}
        </div>
        <p aria-live="polite">
          <MarkedText pieces={markTelling(telling, language)} onOpen={clock.pause} />
        </p>
      </section>
    );
  }
  const written = Object.fromEntries(Object.entries(numbers).map(([name, value]) => [name, value.toLocaleString(language)]));
  return (
    <section className={styles.outcome} data-outcome={outcome}>
      <h2>{t('lab.now')}</h2>
      <p aria-live="polite">
        <MarkedText pieces={markOutcome(experiment, formatMessage(pick(experiment.outcomes[outcome]!), written), language)} onOpen={clock.pause} />
      </p>
    </section>
  );
}

/** What the experiment leaves out, the lessons that explain more, and the sources. */
function Notes({ experiment }: { experiment: LabExperiment }) {
  const { t, pick, language } = useI18n();
  const simplified = useMemo(() => markNotes(experiment, language), [experiment, language]);
  // A lesson that nobody has written yet is left out.
  const lessons = [experiment.lesson, ...(experiment.moreLessons ?? [])].flatMap((id) => locateScene(id)?.scene ?? []);
  return (
    <div className={styles.notes}>
      <section>
        <h2>{t('lessons.simplified')}</h2>
        <ul>
          {simplified.map((note, index) => (
            <li key={index}>
              <MarkedText pieces={note} />
            </li>
          ))}
        </ul>
      </section>
      <section>
        <div className={styles.lessons}>
          {lessons.map((lesson) => (
            <a key={lesson.id} href={formatRoute({ tab: 'lessons', scene: lesson.id })}>
              {t('lab.lesson', { lesson: pick(lesson.title) })}
            </a>
          ))}
        </div>
        <h2>{t('lessons.sources')}</h2>
        <ul>
          {experiment.sources.map(resolveSource).map(({ title, publisher, url }) => (
            <li key={url}>
              <ExternalLink url={url} title={title} />
              <span className={styles.publisher}>{publisher}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

interface ExperimentPageProps {
  experiment: (typeof experiments)[number];
  /** Settings in the address, not checked yet. */
  query: string | undefined;
}

/** Renders the experiment and keeps it running while it is on the page. Give it `key={experiment.id}`. */
export function ExperimentPage({ experiment, query }: ExperimentPageProps) {
  const { pick } = useI18n();
  const [settings, change] = useSettings(experiment, query);
  const [clock] = useState(createLabClock);
  const [view] = useState(() => views[experiment.id](settings));
  const { simulation } = view;

  useEffect(() => simulation.set(settings), [simulation, settings]);
  useEffect(() => clock.subscribe(() => simulation.advance(clock.getTime())), [clock, simulation]);
  /** Takes over what the visitor has set. Where that would stay invisible while the picture stands still, it goes on. */
  const adjust = (next: LabSettings) => {
    change(next);
    if (simulation.goTo || simulation.send) clock.play();
  };
  const started = useRef(false);
  /** Starts the experiment with its first picture. Later pictures change nothing. */
  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    clock.play();
  }, [clock]);
  useEffect(
    () => () => {
      clock.pause();
      started.current = false;
    },
    [clock],
  );

  return (
    <article className={styles.experiment} data-experiment={experiment.id}>
      <header>
        <h1 tabIndex={-1}>{pick(experiment.title)}</h1>
        <p>{pick(experiment.intro)}</p>
      </header>
      <div className={`${styles.bench} ${simulation.goTo ? styles.story : ''}`}>
        <Picture view={view} clock={clock} onReady={start} settings={settings} onChange={adjust} />
        <SettingsPanel
          experiment={experiment}
          settings={settings}
          onChange={adjust}
          onReset={() => {
            adjust(initialSettings(experiment));
            simulation.reset?.();
          }}
          clock={clock}
          simulation={simulation}
        />
        <Outcome experiment={experiment} simulation={simulation} clock={clock} />
        <Challenges experiment={experiment} simulation={simulation} />
      </div>
      <Notes experiment={experiment} />
    </article>
  );
}
