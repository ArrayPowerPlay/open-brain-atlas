/**
 * The running experiment "When you…": which story is on, how fast it runs, what is said about it, and which challenges are
 * done. The picture comes from the ensemble, which changes from one story to the next without a cut.
 */
import type { LabSettings } from '../../../data/lab/index.ts';
import { compareSteps, followSteps, readLens, SAME, SITUATIONS, type Lens, type Said } from '../../../data/lab/when/index.ts';
import type { BrainPlay } from '../../lessons/brain3d/story.ts';
import { createReporter, type Simulation, type Telling } from '../simulation.ts';
import { createEnsemble } from './ensemble.ts';
import { everyTale, tellComparison, tellPart, tellSteps, type Tale } from './stories.ts';

/** What is on: the story, and the words for each of its steps. */
interface Program {
  name: string;
  tale: Tale;
  tellings: Telling[];
  /** What the visitor looks at. A comparison of a situation with itself falls back to its steps. */
  kind: Lens['kind'] | 'same';
}

export interface When extends Simulation {
  /** What the stage draws. */
  play: BrainPlay;
}

/** Numbers the words of the steps. Where the titles name what the texts are about, they count as read, too. */
const numbered = (said: readonly Said[], { titlesTell = false } = {}): Telling[] =>
  said.map(({ title, text }, step) => ({
    title, text, step, steps: said.length,
    before: [...(titlesTell ? said.map((item) => item.title) : []), ...said.slice(0, step).map((item) => item.text)],
  }));

/** Finds the story for the settings. */
function choose({ what, lens: value }: LabSettings): Program {
  const lens = readLens(value!);
  const situation = SITUATIONS[what!]!;
  if (lens.kind === 'follow') return { name: lens.part, kind: 'follow', tale: tellPart(lens.part), tellings: numbered(followSteps(lens.part), { titlesTell: true }) };
  if (lens.kind === 'compare' && lens.other !== what) {
    const other = SITUATIONS[lens.other]!;
    // These texts are mostly lists of names. If every name could be pressed, there would be little else left.
    const tellings = numbered(compareSteps(situation, other)).map((telling) => ({ ...telling, before: undefined }));
    return { name: `${situation.id}+${other.id}`, kind: 'compare', tale: tellComparison(what!, lens.other), tellings };
  }
  const tale = tellSteps(what!);
  if (lens.kind === 'compare') return { name: `${situation.id}+${situation.id}`, kind: 'same', tale, tellings: situation.steps.map(() => ({ ...SAME, step: 0, steps: 1 })) };
  return { name: situation.id, kind: 'steps', tale, tellings: numbered(situation.steps) };
}

/** Starts the experiment. */
export function createWhen(initial: LabSettings): When {
  let settings = initial;
  let program = choose(settings);
  let before: number | undefined;
  const ensemble = createEnsemble([program.tale.play, ...everyTale().map(({ play }) => play)]);
  const { getReport, subscribe, narrate, complete } = createReporter(`${program.name}/1`, program.tellings[0]);

  /** Returns when a step starts. */
  const startOf = (step: number) => program.tale.phases.slice(0, step).reduce((sum, { seconds }) => sum + seconds, 0);
  /** Says what the current step shows. */
  const report = () => {
    const time = ensemble.getTime();
    const step = program.tale.phases.findLastIndex((_phase, index) => time >= startOf(index));
    narrate(`${program.name}/${step + 1}`, program.tellings[step]!);
    const last = step === program.tellings.length - 1;
    if (program.name === 'sleep' && last) complete('night');
    if (program.kind === 'compare' && last) complete('shared');
    if (program.kind === 'follow' && program.tellings.length === SITUATIONS.length) complete('everywhere');
  };

  return {
    play: ensemble.play,
    getReport,
    subscribe,
    advance: (time) => {
      const seconds = Math.max(0, time - (before ?? time));
      before = time;
      ensemble.advance(seconds, settings.pace! / 100);
      if (ensemble.getTime() >= program.tale.play.duration) ensemble.start(program.tale.play, 0);
      report();
    },
    set: (next) => {
      settings = next;
      const chosen = choose(next);
      if (chosen.name === program.name) return;
      program = chosen;
      ensemble.start(program.tale.play, 0);
      report();
    },
    reset: () => ensemble.start(program.tale.play, 0),
    goTo: (step) => {
      ensemble.start(program.tale.play, startOf(step));
      report();
    },
  };
}
