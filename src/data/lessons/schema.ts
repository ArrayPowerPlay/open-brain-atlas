/**
 * Shape of the content of one lesson scene. The picture itself is a component in
 * src/features/lessons/scenes; it takes its timing and its labels from here.
 */
import type { Localized } from '../../i18n/index.ts';
import type { SourceRef } from '../sources.ts';

/** One step of a scene, with the explanation shown while it plays. */
export interface ScenePhase<PhaseId extends string = string> {
  id: PhaseId;
  /** Length at normal speed. Long enough to read the text. */
  seconds: number;
  title: Localized;
  /** What is happening right now, in 1–3 short sentences. */
  text: Localized;
}

/** Everything about a scene except its drawing. */
export interface LessonScene<PhaseId extends string = string, Label extends string = string, Id extends string = string> {
  /** Stable kebab-case id, used in the address `#/lessons/<id>`. */
  id: Id;
  title: Localized;
  /** What the picture shows, for people who cannot see it. */
  description: Localized;
  phases: readonly ScenePhase<PhaseId>[];
  /** Words written inside the picture. */
  labels: Readonly<Record<Label, Localized>>;
  /** What the scene leaves out or bends, one sentence or two per item. */
  simplified: readonly Localized[];
  /** Sources that were opened, read and support the text. */
  sources: readonly [SourceRef, ...SourceRef[]];
}

/** Returns the scene unchanged, but lets TypeScript remember its id, phase ids and label names. */
export function defineScene<const PhaseId extends string, const Label extends string, const Id extends string>(
  scene: LessonScene<PhaseId, Label, Id>,
): LessonScene<PhaseId, Label, Id> {
  return scene;
}

/** The part of a scene that timing needs. */
interface Timed<PhaseId extends string = string> {
  phases: readonly Pick<ScenePhase<PhaseId>, 'id' | 'seconds'>[];
}

/** Returns the length of a scene in seconds at normal speed. */
export function sceneDuration(scene: Timed): number {
  return scene.phases.reduce((total, phase) => total + phase.seconds, 0);
}

/** Returns when a phase starts and ends, in seconds from the start of the scene. */
export function phaseRange<PhaseId extends string>(scene: Timed<PhaseId>, id: NoInfer<PhaseId>) {
  let start = 0;
  for (const phase of scene.phases) {
    if (phase.id === id) return { start, end: start + phase.seconds };
    start += phase.seconds;
  }
  throw new Error(`Unknown phase: ${id}`);
}

/** Returns the index of the phase playing at a moment. The end of the scene belongs to the last phase. */
export function phaseIndexAt(scene: Timed, time: number): number {
  let end = 0;
  const index = scene.phases.findIndex((phase) => {
    end += phase.seconds;
    return time < end;
  });
  return index === -1 ? scene.phases.length - 1 : index;
}
