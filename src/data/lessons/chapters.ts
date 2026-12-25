/**
 * The chapters of the lessons, in teaching order; docs/lessons-plan.md explains why.
 * To add a scene: write its data in scenes/, put it in its chapter here, and register its drawing in
 * src/features/lessons/scenes/index.ts. A chapter stays hidden for as long as it has no scenes.
 */
import type { Localized } from '../../i18n/index.ts';
import { actionPotential } from './scenes/action-potential.ts';
import { attentionDecision } from './scenes/attention-decision.ts';
import { brainDisorders } from './scenes/brain-disorders.ts';
import { brainLifespan } from './scenes/brain-lifespan.ts';
import { brainMap } from './scenes/brain-map.ts';
import { cerebellumLearning } from './scenes/cerebellum-learning.ts';
import { dopaminePredictionError } from './scenes/dopamine-prediction-error.ts';
import { excitationInhibition } from './scenes/excitation-inhibition.ts';
import { glia } from './scenes/glia.ts';
import { fearResponse } from './scenes/fear-response.ts';
import { handMovement } from './scenes/hand-movement.ts';
import { hearingSpeech } from './scenes/hearing-speech.ts';
import { hebbianStdp } from './scenes/hebbian-stdp.ts';
import { ltpLtd } from './scenes/ltp-ltd.ts';
import { memoryFormation } from './scenes/memory-formation.ts';
import { myelin } from './scenes/myelin.ts';
import { networkFiring } from './scenes/network-firing.ts';
import { neuronAnatomy } from './scenes/neuron-anatomy.ts';
import { neuronTypes } from './scenes/neuron-types.ts';
import { reflexArc } from './scenes/reflex-arc.ts';
import { neurotransmitters } from './scenes/neurotransmitters.ts';
import { sleep } from './scenes/sleep.ts';
import { synapse } from './scenes/synapse.ts';
import { touchPain } from './scenes/touch-pain.ts';
import { vision } from './scenes/vision.ts';
import type { LessonScene } from './schema.ts';

/** A group of scenes that belong together. */
export interface Chapter<Id extends string = string, Scenes extends readonly LessonScene[] = readonly LessonScene[]> {
  /** Stable kebab-case id. */
  id: Id;
  title: Localized;
  /** One sentence on what there is to see. */
  description: Localized;
  /** In teaching order: a scene only needs what earlier ones have shown. */
  scenes: Scenes;
  /** Scenes that are clearly harder than the rest. They get a label, and a newcomer may skip them. */
  deeper?: readonly Scenes[number]['id'][];
}

/** Returns the chapter unchanged, but lets TypeScript remember its id and its scenes. */
function defineChapter<const Id extends string, const Scenes extends readonly LessonScene[]>(
  chapter: Chapter<Id, Scenes>,
): Chapter<Id, Scenes> {
  return chapter;
}

const brainCells = defineChapter({
  id: 'brain-cells',
  title: { en: 'Brain cells', vi: 'Tế bào não' },
  description: {
    en: 'Meet the cells that make up the brain, and see how one of them sends a signal.',
    vi: 'Làm quen với các tế bào trong não và xem một tế bào gửi tín hiệu đi ra sao.',
  },
  scenes: [neuronAnatomy, neuronTypes, actionPotential, myelin, glia],
});

const connectionsLearning = defineChapter({
  id: 'connections-learning',
  title: { en: 'Connections and learning', vi: 'Kết nối và học' },
  description: {
    en: 'See how neurons talk to each other, and how their connections change as we learn.',
    vi: 'Xem các neuron trò chuyện với nhau thế nào, và kết nối giữa chúng thay đổi ra sao khi ta học.',
  },
  scenes: [synapse, excitationInhibition, neurotransmitters, networkFiring, ltpLtd, hebbianStdp, dopaminePredictionError],
  deeper: ['ltp-ltd', 'hebbian-stdp'],
});

const sensingMoving = defineChapter({
  id: 'sensing-moving',
  title: { en: 'Sensing and moving', vi: 'Cảm nhận và cử động' },
  description: {
    en: 'Follow signals from your skin, eyes and ears to the brain, and back out to your hand.',
    vi: 'Đi theo tín hiệu từ da, mắt, tai lên não, rồi từ não ra bàn tay.',
  },
  scenes: [reflexArc, brainMap, touchPain, vision, hearingSpeech, handMovement, cerebellumLearning],
});

const everydayBrain = defineChapter({
  id: 'everyday-brain',
  title: { en: 'The brain in daily life', vi: 'Não trong đời sống' },
  description: {
    en: 'Remembering, feeling afraid, choosing, sleeping, growing older: what happens in the brain?',
    vi: 'Khi ta nhớ, sợ, lựa chọn, ngủ và già đi, chuyện gì diễn ra trong não?',
  },
  scenes: [memoryFormation, fearResponse, attentionDecision, sleep, brainLifespan, brainDisorders],
});

export type ChapterId = (typeof brainCells | typeof connectionsLearning | typeof sensingMoving | typeof everydayBrain)['id'];

/** Every chapter, also those that are still empty. */
export const chapters: readonly Chapter<ChapterId>[] = [brainCells, connectionsLearning, sensingMoving, everydayBrain];

/** The chapters to show. Their numbers on the page are their places in this list. */
export const openChapters = chapters.filter(({ scenes }) => scenes.length > 0);

/** Every scene, from the first chapter to the last. */
export const lessonScenes = [
  ...brainCells.scenes,
  ...connectionsLearning.scenes,
  ...sensingMoving.scenes,
  ...everydayBrain.scenes,
] as const;

/** Where a scene stands among the others. */
export interface ScenePlace {
  scene: (typeof lessonScenes)[number];
  chapter: Chapter<ChapterId>;
  /** Counted from 1, like `position`. */
  chapterNumber: number;
  /** Place of the scene in its chapter. */
  position: number;
  /** Neighbours in teaching order, which may belong to another chapter. */
  previous: LessonScene | undefined;
  next: LessonScene | undefined;
}

/** Finds a scene and its place. Returns undefined for an id that does not exist. */
export function locateScene(id: string): ScenePlace | undefined {
  const index = lessonScenes.findIndex((scene) => scene.id === id);
  const scene = lessonScenes[index];
  const chapterIndex = openChapters.findIndex(({ scenes }) => scenes.some((item) => item.id === id));
  const chapter = openChapters[chapterIndex];
  if (!scene || !chapter) return undefined;
  return {
    scene,
    chapter,
    chapterNumber: chapterIndex + 1,
    position: chapter.scenes.findIndex((item) => item.id === id) + 1,
    previous: lessonScenes[index - 1],
    next: lessonScenes[index + 1],
  };
}
