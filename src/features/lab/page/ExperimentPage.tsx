/**
 * One experiment: picture and settings side by side, below them what has just happened and what to try, then the notes.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ExternalLink } from '../../../components/ExternalLink.tsx';
import type { experiments, LabExperiment, LabSettings } from '../../../data/lab/index.ts';
import { locateScene } from '../../../data/lessons/index.ts';
import { resolveSource } from '../../../data/sources.ts';
import { formatMessage, useI18n } from '../../../i18n/index.ts';
import { formatRoute } from '../../../router/routes.ts';
import { navigate } from '../../../router/useRoute.ts';
import { formatSettings, initialSettings, parseSettings } from '../settings.ts';
import { createLabClock, type Simulation } from '../simulation.ts';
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
    setState({ ...state, seen: query, settings: query === state.written ? state.settings : parseSettings(experiment, query) });
  }
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const change = useCallback(
    (settings: LabSettings) => {
      const text = formatSettings(experiment, settings);
      setState((now) => ({ ...now, settings, written: text }));
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => navigate({ tab: 'lab', experiment: experiment.id, settings: text }, { replace: true }), ADDRESS_DELAY);
    },
    [experiment],
  );
  return [state.settings, change] as const;
}

/** Says in words what the simulation has just shown. */
function Outcome({ experiment, simulation }: { experiment: LabExperiment; simulation: Simulation }) {
  const { t, pick, language } = useI18n();
  const { outcome, numbers } = useSyncExternalStore(simulation.subscribe, simulation.getReport);
  const written = Object.fromEntries(Object.entries(numbers).map(([name, value]) => [name, value.toLocaleString(language)]));
  return (
    <section className={styles.outcome} data-outcome={outcome}>
      <h2>{t('lab.now')}</h2>
      <p aria-live="polite">{formatMessage(pick(experiment.outcomes[outcome]!), written)}</p>
    </section>
  );
}

/** What the experiment leaves out, the lesson that explains more, and the sources. */
function Notes({ experiment }: { experiment: LabExperiment }) {
  const { t, pick } = useI18n();
  const lesson = locateScene(experiment.lesson)!.scene;
  return (
    <div className={styles.notes}>
      <section>
        <h2>{t('lessons.simplified')}</h2>
        <ul>
          {experiment.simplified.map((note) => (
            <li key={note.en}>{pick(note)}</li>
          ))}
        </ul>
      </section>
      <section>
        <a className={styles.lesson} href={formatRoute({ tab: 'lessons', scene: lesson.id })}>
          {t('lab.lesson', { lesson: pick(lesson.title) })}
        </a>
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
      <div className={styles.bench}>
        <Picture view={view} clock={clock} onReady={start} />
        <SettingsPanel
          experiment={experiment}
          settings={settings}
          onChange={change}
          onReset={() => {
            change(initialSettings(experiment));
            simulation.reset?.();
          }}
          clock={clock}
          simulation={simulation}
        />
        <Outcome experiment={experiment} simulation={simulation} />
        <Challenges experiment={experiment} simulation={simulation} />
      </div>
      <Notes experiment={experiment} />
    </article>
  );
}
