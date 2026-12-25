/**
 * Decides how much work the 3D brain may give this device: a first guess from what the browser tells, corrected by the
 * time that frames really take. Pure rules without Three.js.
 */
import { createPreference } from '../../../lib/preference.ts';
import { drawsInSoftware } from './webgl.ts';

/** From the least to the most work. */
export const QUALITIES = ['light', 'balanced', 'full'] as const;
export type Quality = (typeof QUALITIES)[number];

export interface QualitySettings {
  /** The model to draw, in the public folder. The number of triangles decides more than anything else how fast a frame is. */
  model: string;
  /** Most pixels drawn per CSS pixel, in each direction. */
  pixelRatio: number;
  /** Draws moist reflections and the fine variation of tissue. */
  sheen: boolean;
  /** Share of the signal paths that is drawn. */
  signals: number;
  /** Lets a device rest between frames when each of them takes very long, see pauseAfter. */
  rests: boolean;
}

/** Every fold, and a copy with fewer than half of the triangles that is made by scripts/model/slim.mjs. */
const MODELS = { full: 'models/brain.glb', medium: 'models/brain-medium.glb' } as const;

export const SETTINGS: Readonly<Record<Quality, QualitySettings>> = {
  full: { model: MODELS.full, pixelRatio: 2, sheen: true, signals: 1, rests: false },
  balanced: { model: MODELS.medium, pixelRatio: 1.5, sheen: true, signals: 0.6, rests: false },
  light: { model: MODELS.medium, pixelRatio: 1, sheen: false, signals: 0.35, rests: true },
};

/** Frames that take longer than this, in seconds, keep the browser too busy to react to presses in time. */
const EXHAUSTING_FRAME = 0.1;

/**
 * Returns how long to wait before the next frame while only signals move, in milliseconds. Usually not at all. Only a
 * device that needs very long for each frame gets as much time to rest, so that buttons and scrolling still react.
 */
export function pauseAfter(frameSeconds: number, { rests }: QualitySettings): number {
  // The time between two frames contains the last pause, so half of it settles at the time that drawing takes.
  return rests && frameSeconds > EXHAUSTING_FRAME ? Math.min(frameSeconds * 500, 500) : 0;
}

/** What the browser tells about the device. */
export interface DeviceHints {
  /** Number of processor cores. */
  cores: number;
  /** Memory in GB. Only some browsers tell. */
  memory?: number;
  /** The main pointer is a finger. */
  isTouch: boolean;
  /** There is no graphics card: the processor draws everything. */
  isSoftware?: boolean;
}

/**
 * Guesses from the hints. Phones start in the middle; few cores or little memory mean a weak device. Without a graphics
 * card even the lightest picture is slow, so nothing more is tried.
 */
export function guessQuality({ cores, memory = 8, isTouch, isSoftware = false }: DeviceHints): Quality {
  if (isSoftware) return 'light';
  if (cores <= 2 || memory <= 2 || (isTouch && (cores <= 4 || memory <= 3))) return 'light';
  return isTouch || cores <= 4 || memory <= 4 ? 'balanced' : 'full';
}

/** `auto` unless set by hand in the browser's storage, which is meant for tests, pictures and bug reports. */
const qualityPreference = createPreference<Quality | 'auto'>({
  key: 'oba-brain-quality',
  values: ['auto', ...QUALITIES],
  detect: () => 'auto',
});

/** Separate localStorage key for the quality lowered by FrameMeter. */
export const MEASURED_QUALITY_KEY = 'oba-brain-quality-measured';
/** Remembered measurements expire after a day: a strong device that was busy for a moment must soon get its full picture back. */
export const MEASURED_QUALITY_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Parses a stored measurement string and returns the quality only when it is valid, not from the future, and not
 * expired. Corrupt, malformed, or out-of-range values are treated as absent.
 */
export function parseMeasuredQuality(raw: string | null, now = Date.now()): Quality | undefined {
  if (!raw) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (!parsed || typeof parsed !== 'object') return undefined;
  const { quality, at } = parsed as { quality?: unknown; at?: unknown };
  if (typeof at !== 'number' || !Number.isFinite(at)) return undefined;
  if (at > now || now - at >= MEASURED_QUALITY_TTL_MS) return undefined;
  return QUALITIES.find((item) => item === quality);
}

/**
 * Picks the lower of the guessed quality and a remembered measurement. A measurement never raises the starting
 * quality above what the device hints allow.
 */
export function resolveQuality(guessed: Quality, measured: Quality | undefined): Quality {
  if (!measured) return guessed;
  return QUALITIES.indexOf(measured) < QUALITIES.indexOf(guessed) ? measured : guessed;
}

/** Reads the remembered measured quality from localStorage, returning undefined when absent or storage is blocked. */
export function readMeasuredQuality(now = Date.now()): Quality | undefined {
  try {
    return parseMeasuredQuality(localStorage.getItem(MEASURED_QUALITY_KEY), now);
  } catch {
    return undefined;
  }
}

/**
 * Stores a measured quality downgrade in localStorage. Does nothing when the manual `oba-brain-quality` preference
 * is set to anything other than `auto`, and ignores storage errors.
 */
export function saveMeasuredQuality(quality: Quality, now = Date.now()): void {
  if (qualityPreference.get() !== 'auto') return;
  try {
    localStorage.setItem(MEASURED_QUALITY_KEY, JSON.stringify({ quality, at: now }));
  } catch {
    // Storage may be blocked or full; ignore so the brain keeps working.
  }
}

/** How the drawing begins. */
export interface QualityStart {
  quality: Quality;
  /** Slow frames may lower the quality. */
  adapts: boolean;
  /**
   * Smooth the edges. This cannot change later. A graphics card does it at hardly any cost; the processor needs twice
   * the time for each frame, so there the lightest picture goes without.
   */
  antialias: boolean;
}

/** Returns how to begin on this device. */
export function startQuality(): QualityStart {
  const fixed = qualityPreference.get();
  const isSoftware = drawsInSoftware();
  const { hardwareConcurrency = 4, deviceMemory } = navigator as Navigator & { deviceMemory?: number };
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const guessed = guessQuality({ cores: hardwareConcurrency, memory: deviceMemory, isTouch, isSoftware });
  const measured = fixed === 'auto' && !isSoftware ? readMeasuredQuality() : undefined;
  const quality = fixed !== 'auto' ? fixed : resolveQuality(guessed, measured);
  return { quality, adapts: fixed === 'auto', antialias: quality !== 'light' || !isSoftware };
}

/** Returns the next lower quality, or the same when there is none. */
export function lowerQuality(quality: Quality): Quality {
  return QUALITIES[Math.max(QUALITIES.indexOf(quality) - 1, 0)] ?? quality;
}

/** Number of frames to judge by. The first ones of a movement are skipped, because they prepare the graphics card. */
const SAMPLE = 16;
const SKIPPED = 4;
/** After this many frames that took this long together, in seconds, there is no need to wait for the rest. */
const SHORT_SAMPLE = { frames: 5, seconds: 1.5 };
/** Slower than this, in seconds, movement is no longer even: 45 frames per second. An even pace matters more than detail. */
const SLOW_FRAME = 1 / 45;

/** Watches the time between frames. */
export class FrameMeter {
  private times: number[] = [];
  private skipped = 0;

  /** Adds the time since the previous frame, in seconds. Returns true once most of the recent frames were slow. */
  add(seconds: number): boolean {
    if (this.skipped < SKIPPED) {
      this.skipped += 1;
      return false;
    }
    this.times.push(seconds);
    const count = this.times.length;
    const total = this.times.reduce((sum, time) => sum + time, 0);
    if (count < SAMPLE && (count < SHORT_SAMPLE.frames || total < SHORT_SAMPLE.seconds)) return false;
    const middle = this.times.sort((a, b) => a - b)[Math.floor(count / 2)] ?? 0;
    this.reset();
    return middle > SLOW_FRAME;
  }

  /** Starts again, for example after a pause. */
  reset() {
    this.times = [];
    this.skipped = 0;
  }
}
