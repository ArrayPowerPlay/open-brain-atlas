/**
 * Unit tests for the personal pathway model: versioned storage, resilient parsing,
 * watched-scene tracking, chapter progress, resume target, and onboarding suggestions.
 */
import { describe, expect, it } from 'vitest';
import type { Chapter, LessonScene } from '../../../data/lessons/index.ts';
import {
  chapterProgress,
  consecutiveWatchedCount,
  continueTarget,
  EMPTY_PATHWAY,
  isSceneWatched,
  markWatched,
  parsePathway,
  PATHWAY_VERSION,
  recommendedStart,
  recordChapterCheck,
  recordPosition,
  saveOnboarding,
  serializePathway,
  shouldMarkWatched,
  skipOnboarding,
} from './model.ts';

/** Creates a minimal lesson scene for testing without hardcoding real lesson ids or counts. */
function makeScene(id: string, phaseLengths: number[] = [5, 5, 5]): LessonScene {
  return {
    id,
    title: { en: `Scene ${id}`, vi: `Cảnh ${id}` },
    description: { en: 'desc', vi: 'mô tả' },
    phases: phaseLengths.map((seconds, index) => ({
      id: `p${index}`,
      seconds,
      title: { en: `Phase ${index}`, vi: `Bước ${index}` },
      text: { en: 'text', vi: 'chữ' },
    })),
    labels: {},
    simplified: [{ en: 's', vi: 's' }],
    sources: ['brainfacts'],
  };
}

/** Creates a minimal chapter list for testing dynamic lesson counts (e.g. 9 now, 25 later). */
function makeChapters(): readonly Chapter[] {
  return [
    {
      id: 'ch-a',
      title: { en: 'A', vi: 'A' },
      description: { en: 'A', vi: 'A' },
      scenes: [makeScene('s1'), makeScene('s2'), makeScene('s3')],
    },
    {
      id: 'ch-b',
      title: { en: 'B', vi: 'B' },
      description: { en: 'B', vi: 'B' },
      scenes: [makeScene('s4'), makeScene('s5')],
      deeper: ['s5'],
    },
  ];
}

describe('parsePathway and serializePathway', () => {
  it('round-trips a full pathway state with version', () => {
    let state = recordPosition(EMPTY_PATHWAY, 's2', 7.5);
    state = markWatched(state, 's1');
    state = saveOnboarding(state, 'basics', 'learning');
    const json = serializePathway(state);
    expect((JSON.parse(json) as { version: number }).version).toBe(PATHWAY_VERSION);
    expect(parsePathway(json)).toEqual(state);
  });

  it('returns empty state for null, broken JSON, wrong version, or non-objects', () => {
    expect(parsePathway(null)).toEqual(EMPTY_PATHWAY);
    expect(parsePathway('{not json')).toEqual(EMPTY_PATHWAY);
    expect(parsePathway('[]')).toEqual(EMPTY_PATHWAY);
    expect(parsePathway(JSON.stringify({ version: 999, watched: ['s1'] }))).toEqual(EMPTY_PATHWAY);
    expect(parsePathway(JSON.stringify({ version: '1', watched: ['s1'] }))).toEqual(EMPTY_PATHWAY);
  });

  it('drops damaged fields while keeping valid progress', () => {
    const raw = JSON.stringify({
      version: PATHWAY_VERSION,
      watched: ['s1', 42, '', null, 's1', 's2'],
      last: { sceneId: 's2', time: -5 },
      onboarding: { status: 'done', level: 'invalid', goal: 'cells' },
    });
    const parsed = parsePathway(raw);
    expect(parsed.watched).toEqual(['s1', 's2']);
    expect(parsed.last).toBeNull();
    expect(parsed.onboarding).toEqual({ status: 'unset' });
  });

  it('keeps unknown scene ids safely so future or removed scenes never crash', () => {
    const raw = JSON.stringify({
      version: PATHWAY_VERSION,
      watched: ['legacy-scene', 's1'],
      last: { sceneId: 'legacy-scene', time: 12 },
      onboarding: { status: 'skipped' },
    });
    const parsed = parsePathway(raw);
    expect(parsed.watched).toEqual(['legacy-scene', 's1']);
    expect(parsed.last).toEqual({ sceneId: 'legacy-scene', time: 12 });
    expect(parsed.onboarding).toEqual({ status: 'skipped' });
  });

  it('sanitizes non-finite or negative times in last position', () => {
    const raw = JSON.stringify({
      version: PATHWAY_VERSION,
      watched: [],
      last: { sceneId: 's1', time: 'bad' },
      onboarding: { status: 'unset' },
    });
    expect(parsePathway(raw).last).toBeNull();
  });

  it('migrates version 1 data seamlessly with empty chapter check results', () => {
    const v1 = JSON.stringify({
      version: 1,
      watched: ['neuron-anatomy'],
      last: { sceneId: 'action-potential', time: 4.5 },
      onboarding: { status: 'done', level: 'basics', goal: 'cells' },
    });
    const parsed = parsePathway(v1);
    expect(PATHWAY_VERSION).toBe(2);
    expect(parsed.watched).toEqual(['neuron-anatomy']);
    expect(parsed.last).toEqual({ sceneId: 'action-potential', time: 4.5 });
    expect(parsed.onboarding).toEqual({ status: 'done', level: 'basics', goal: 'cells' });
    expect(parsed.checks).toEqual({});
  });

  it('round-trips chapter check results and drops malformed entries safely', () => {
    const saved = recordChapterCheck(EMPTY_PATHWAY, 'brain-cells', {
      score: 4,
      total: 5,
      missedQuestionIds: ['bc-myelin-race'],
      missedSceneIds: ['myelin'],
    });
    const json = serializePathway(saved);
    expect((JSON.parse(json) as { version: number }).version).toBe(2);
    expect(parsePathway(json).checks).toEqual({
      'brain-cells': {
        score: 4,
        total: 5,
        missedQuestionIds: ['bc-myelin-race'],
        missedSceneIds: ['myelin'],
      },
    });

    const damaged = JSON.stringify({
      version: 2,
      watched: ['s1'],
      last: null,
      onboarding: { status: 'unset' },
      checks: {
        'brain-cells': { score: 4, total: 5, missedQuestionIds: ['bc-1', 42], missedSceneIds: ['myelin', ''] },
        'bad-score': { score: 9, total: 5, missedQuestionIds: [], missedSceneIds: [] },
        'bad-total': { score: 0, total: 0, missedQuestionIds: [], missedSceneIds: [] },
        'not-object': 'oops',
      },
    });
    expect(parsePathway(damaged).checks).toEqual({
      'brain-cells': {
        score: 4,
        total: 5,
        missedQuestionIds: ['bc-1'],
        missedSceneIds: ['myelin'],
      },
    });
  });
});

describe('shouldMarkWatched', () => {
  const scene = makeScene('s1', [4, 6, 5]); // phases: [0,4), [4,10), [10,15]

  it('is false when just opening or watching earlier phases', () => {
    expect(shouldMarkWatched(scene, 0)).toBe(false);
    expect(shouldMarkWatched(scene, 3.9)).toBe(false);
    expect(shouldMarkWatched(scene, 9.99)).toBe(false);
  });

  it('is true once the visitor reaches the last phase or the end', () => {
    expect(shouldMarkWatched(scene, 10)).toBe(true);
    expect(shouldMarkWatched(scene, 12.5)).toBe(true);
    expect(shouldMarkWatched(scene, 15)).toBe(true);
    expect(shouldMarkWatched(scene, 99)).toBe(true);
  });

  it('handles a single-phase scene only near the end or once entered', () => {
    const single = makeScene('only', [10]);
    expect(shouldMarkWatched(single, 0)).toBe(true);
    expect(shouldMarkWatched(single, 10)).toBe(true);
  });
});

describe('markWatched and chapterProgress', () => {
  const chapters = makeChapters();

  it('marks a scene once without duplicates', () => {
    const once = markWatched(EMPTY_PATHWAY, 's2');
    const twice = markWatched(once, 's2');
    expect(once.watched).toEqual(['s2']);
    expect(twice).toBe(once);
    expect(isSceneWatched(once, 's2')).toBe(true);
    expect(isSceneWatched(once, 's1')).toBe(false);
  });

  it('computes progress per chapter ignoring unknown ids', () => {
    let state = markWatched(EMPTY_PATHWAY, 's1');
    state = markWatched(state, 's3');
    state = markWatched(state, 'removed-scene');
    expect(chapterProgress(chapters[0]!, state)).toEqual({ watched: 2, total: 3, share: 2 / 3 });
    expect(chapterProgress(chapters[1]!, state)).toEqual({ watched: 0, total: 2, share: 0 });
  });

  it('returns 0 share for an empty chapter without dividing by zero', () => {
    const empty: Chapter = { id: 'empty', title: { en: '', vi: '' }, description: { en: '', vi: '' }, scenes: [] };
    expect(chapterProgress(empty, EMPTY_PATHWAY)).toEqual({ watched: 0, total: 0, share: 0 });
  });

  it('counts consecutive watched scenes from the start of a chapter', () => {
    expect(consecutiveWatchedCount(chapters[0]!, EMPTY_PATHWAY)).toBe(0);
    // Watching scene 2 alone leaves the leading run at 0.
    expect(consecutiveWatchedCount(chapters[0]!, markWatched(EMPTY_PATHWAY, 's2'))).toBe(0);
    let state = markWatched(EMPTY_PATHWAY, 's1');
    state = markWatched(state, 's3');
    // Stops at the first unwatched gap (s2).
    expect(consecutiveWatchedCount(chapters[0]!, state)).toBe(1);
    state = markWatched(state, 's2');
    expect(consecutiveWatchedCount(chapters[0]!, state)).toBe(3);
  });
});

describe('continueTarget', () => {
  const chapters = makeChapters();

  it('returns the first scene as start when there is no progress', () => {
    expect(continueTarget(chapters, EMPTY_PATHWAY)).toEqual({
      kind: 'start',
      sceneId: 's1',
      time: 0,
    });
  });

  it('resumes an unfinished last scene at its saved time', () => {
    const state = recordPosition(EMPTY_PATHWAY, 's2', 6.5);
    expect(continueTarget(chapters, state)).toEqual({
      kind: 'resume',
      sceneId: 's2',
      time: 6.5,
    });
  });

  it('advances to the next unwatched scene after the last scene is watched', () => {
    let state = recordPosition(EMPTY_PATHWAY, 's2', 12);
    state = markWatched(state, 's2');
    expect(continueTarget(chapters, state)).toEqual({
      kind: 'next',
      sceneId: 's3',
      time: 0,
    });
  });

  it('falls back to the first unwatched scene when the last scene id no longer exists', () => {
    let state = recordPosition(EMPTY_PATHWAY, 'deleted-scene', 5);
    state = markWatched(state, 's1');
    expect(continueTarget(chapters, state)).toEqual({
      kind: 'next',
      sceneId: 's2',
      time: 0,
    });
  });

  it('wraps to the beginning as review when every scene is watched', () => {
    let state = EMPTY_PATHWAY;
    for (const id of ['s1', 's2', 's3', 's4', 's5']) state = markWatched(state, id);
    expect(continueTarget(chapters, state)).toEqual({
      kind: 'complete',
      sceneId: 's1',
      time: 0,
    });
  });

  it('uses onboarding recommendation as start when nothing has been watched yet', () => {
    const state = saveOnboarding(EMPTY_PATHWAY, 'basics', 'learning');
    const customChapters: readonly Chapter[] = [
      { id: 'brain-cells', title: { en: '1', vi: '1' }, description: { en: '', vi: '' }, scenes: [makeScene('a')] },
      { id: 'connections-learning', title: { en: '2', vi: '2' }, description: { en: '', vi: '' }, scenes: [makeScene('b')] },
    ];
    expect(continueTarget(customChapters, state)).toEqual({
      kind: 'start',
      sceneId: 'b',
      time: 0,
    });
  });
});

describe('recommendedStart and onboarding', () => {
  const realLike: readonly Chapter[] = [
    { id: 'brain-cells', title: { en: 'Cells', vi: 'Tế bào' }, description: { en: '', vi: '' }, scenes: [makeScene('neuron-anatomy'), makeScene('myelin')] },
    { id: 'connections-learning', title: { en: 'Connections', vi: 'Kết nối' }, description: { en: '', vi: '' }, scenes: [makeScene('synapse'), makeScene('ltp-ltd')] },
  ];

  it('starts at chapter 1 for newcomers regardless of goal', () => {
    const state = saveOnboarding(EMPTY_PATHWAY, 'new', 'learning');
    expect(recommendedStart(realLike, state)?.sceneId).toBe('neuron-anatomy');
  });

  it('starts at chapter 2 when the visitor knows the basics and wants learning', () => {
    const state = saveOnboarding(EMPTY_PATHWAY, 'basics', 'learning');
    expect(recommendedStart(realLike, state)?.sceneId).toBe('synapse');
  });

  it('falls back cleanly when the chosen goal points to a chapter that is not open yet', () => {
    const state = saveOnboarding(EMPTY_PATHWAY, 'curious', 'everyday');
    const start = recommendedStart(realLike, state);
    expect(start?.sceneId).toBe('synapse');
    expect(start?.fallback).toBe(true);
  });

  it('returns null when onboarding is unset or skipped', () => {
    expect(recommendedStart(realLike, EMPTY_PATHWAY)).toBeNull();
    expect(recommendedStart(realLike, skipOnboarding(EMPTY_PATHWAY))).toBeNull();
  });
});
