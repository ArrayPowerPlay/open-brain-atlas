/**
 * Tests for how the 3D brain adapts to weak devices.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FrameMeter,
  guessQuality,
  lowerQuality,
  MEASURED_QUALITY_KEY,
  MEASURED_QUALITY_TTL_MS,
  parseMeasuredQuality,
  pauseAfter,
  QUALITIES,
  readMeasuredQuality,
  resolveQuality,
  saveMeasuredQuality,
  SETTINGS,
  startQuality,
} from './quality.ts';
import { drawsInSoftware } from './webgl.ts';

vi.mock('./webgl.ts', () => ({ drawsInSoftware: vi.fn(() => false) }));

/** Feeds a number of equally long frames and tells whether any of them led to the verdict "too slow". */
function feed(meter: FrameMeter, seconds: number, count: number): boolean {
  let slow = false;
  for (let index = 0; index < count; index += 1) slow = meter.add(seconds) || slow;
  return slow;
}

describe('guessQuality', () => {
  it('gives strong computers everything, phones less, and weak devices the least', () => {
    expect(guessQuality({ cores: 8, memory: 8, isTouch: false })).toBe('full');
    expect(guessQuality({ cores: 8, memory: 8, isTouch: true })).toBe('balanced');
    expect(guessQuality({ cores: 4, memory: 8, isTouch: false })).toBe('balanced');
    expect(guessQuality({ cores: 4, memory: 4, isTouch: true })).toBe('light');
    expect(guessQuality({ cores: 2, memory: 8, isTouch: false })).toBe('light');
  });

  it('does not need to know the memory', () => {
    expect(guessQuality({ cores: 8, isTouch: false })).toBe('full');
    expect(guessQuality({ cores: 6, isTouch: true })).toBe('balanced');
  });
});

describe('guessQuality without a graphics card', () => {
  it('starts with the least, however strong the processor is', () => {
    expect(guessQuality({ cores: 16, memory: 32, isTouch: false, isSoftware: true })).toBe('light');
    expect(guessQuality({ cores: 8, isTouch: true, isSoftware: true })).toBe('light');
    expect(guessQuality({ cores: 16, memory: 32, isTouch: false, isSoftware: false })).toBe('full');
  });
});

describe('quality steps', () => {
  it('goes down one step at a time and stops at the lowest', () => {
    expect(lowerQuality('full')).toBe('balanced');
    expect(lowerQuality('balanced')).toBe('light');
    expect(lowerQuality('light')).toBe('light');
  });

  it('draws every triangle only in the best picture, and shares one lighter model between the others', () => {
    expect(SETTINGS.full.model).toBe('models/brain.glb');
    expect(SETTINGS.balanced.model).toBe('models/brain-medium.glb');
    expect(SETTINGS.light.model).toBe(SETTINGS.balanced.model);
  });

  it('never gives a lower step more work', () => {
    const steps = QUALITIES.map((quality) => SETTINGS[quality]);
    for (const [index, step] of steps.entries()) {
      const next = steps[index + 1];
      if (!next) continue;
      expect(step.pixelRatio).toBeLessThan(next.pixelRatio);
      expect(step.signals).toBeLessThan(next.signals);
    }
  });
});

describe('pauseAfter', () => {
  it('lets only exhausted devices rest, but never so long that signals seem to stop', () => {
    expect(pauseAfter(0.2, SETTINGS.full)).toBe(0);
    expect(pauseAfter(1 / 60, SETTINGS.light)).toBe(0);
    expect(pauseAfter(1 / 20, SETTINGS.light)).toBe(0);
    expect(pauseAfter(0.4, SETTINGS.light)).toBe(200);
    expect(pauseAfter(30, SETTINGS.light)).toBe(500);
  });
});

describe('startQuality', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
  });

  it('asks whether there is a graphics card', () => {
    vi.stubGlobal('navigator', { hardwareConcurrency: 16, deviceMemory: 8 });
    expect(startQuality()).toEqual({ quality: 'full', adapts: true, antialias: true });
    vi.mocked(drawsInSoftware).mockReturnValueOnce(true);
    expect(startQuality()).toEqual({ quality: 'light', adapts: true, antialias: false });
  });

  it('smooths edges wherever a graphics card does it at hardly any cost, and in every better picture', () => {
    vi.stubGlobal('navigator', { hardwareConcurrency: 2 });
    expect(startQuality()).toMatchObject({ quality: 'light', antialias: true });
    localStorage.setItem('oba-brain-quality', 'full');
    vi.mocked(drawsInSoftware).mockReturnValueOnce(true);
    expect(startQuality()).toMatchObject({ quality: 'full', antialias: true });
  });

  it('adapts by itself, unless a quality was set by hand', () => {
    expect(startQuality().adapts).toBe(true);
    localStorage.setItem('oba-brain-quality', 'light');
    expect(startQuality()).toMatchObject({ quality: 'light', adapts: false });
  });

  it('starts at the remembered measured quality when it is lower than the guess', () => {
    vi.stubGlobal('navigator', { hardwareConcurrency: 16, deviceMemory: 8 });
    saveMeasuredQuality('light');
    expect(startQuality()).toEqual({ quality: 'light', adapts: true, antialias: true });
  });

  it('ignores a remembered quality higher than the guess', () => {
    vi.stubGlobal('navigator', { hardwareConcurrency: 2, deviceMemory: 2 });
    saveMeasuredQuality('full');
    expect(startQuality()).toEqual({ quality: 'light', adapts: true, antialias: true });
  });

  it('lets the manual oba-brain-quality override win over a measured quality', () => {
    vi.stubGlobal('navigator', { hardwareConcurrency: 16, deviceMemory: 8 });
    saveMeasuredQuality('light');
    localStorage.setItem('oba-brain-quality', 'full');
    expect(startQuality()).toEqual({ quality: 'full', adapts: false, antialias: true });
  });

  it('does not save a measured quality when manual override is not auto', () => {
    localStorage.setItem('oba-brain-quality', 'full');
    saveMeasuredQuality('light');
    expect(localStorage.getItem(MEASURED_QUALITY_KEY)).toBeNull();
  });

  it('keeps software rendering behaviour unchanged even if storage has a measured quality', () => {
    vi.stubGlobal('navigator', { hardwareConcurrency: 16, deviceMemory: 8 });
    saveMeasuredQuality('balanced');
    vi.mocked(drawsInSoftware).mockReturnValueOnce(true);
    expect(startQuality()).toEqual({ quality: 'light', adapts: true, antialias: false });
  });
});

describe('measured quality persistence', () => {
  const NOW = 1_700_000_000_000;

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('picks the lower of guessed and measured quality', () => {
    expect(resolveQuality('full', undefined)).toBe('full');
    expect(resolveQuality('full', 'balanced')).toBe('balanced');
    expect(resolveQuality('full', 'light')).toBe('light');
    expect(resolveQuality('balanced', 'light')).toBe('light');
    expect(resolveQuality('balanced', 'full')).toBe('balanced');
    expect(resolveQuality('light', 'balanced')).toBe('light');
  });

  it('parses valid fresh measurements and rejects expired, future or corrupt data', () => {
    expect(parseMeasuredQuality(JSON.stringify({ quality: 'balanced', at: NOW }), NOW)).toBe('balanced');
    expect(parseMeasuredQuality(JSON.stringify({ quality: 'light', at: NOW - MEASURED_QUALITY_TTL_MS + 1 }), NOW)).toBe('light');
    expect(parseMeasuredQuality(JSON.stringify({ quality: 'light', at: NOW - MEASURED_QUALITY_TTL_MS }), NOW)).toBeUndefined();
    expect(parseMeasuredQuality(JSON.stringify({ quality: 'light', at: NOW + 1 }), NOW)).toBeUndefined();
    expect(parseMeasuredQuality(JSON.stringify({ quality: 'ultra', at: NOW }), NOW)).toBeUndefined();
    expect(parseMeasuredQuality(JSON.stringify({ quality: 'light', at: 'today' }), NOW)).toBeUndefined();
    expect(parseMeasuredQuality(JSON.stringify({ quality: 'light', at: Number.NaN }), NOW)).toBeUndefined();
    expect(parseMeasuredQuality('{broken json', NOW)).toBeUndefined();
    expect(parseMeasuredQuality('null', NOW)).toBeUndefined();
    expect(parseMeasuredQuality(null, NOW)).toBeUndefined();
  });

  it('saves and reads back a valid measurement', () => {
    saveMeasuredQuality('balanced', NOW);
    expect(readMeasuredQuality(NOW)).toBe('balanced');
    expect(readMeasuredQuality(NOW + MEASURED_QUALITY_TTL_MS)).toBeUndefined();
  });

  it('treats blocked localStorage as absent without throwing', () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    expect(() => saveMeasuredQuality('light', NOW)).not.toThrow();
    expect(readMeasuredQuality(NOW)).toBeUndefined();
  });
});

describe('FrameMeter', () => {
  it('stays quiet at a normal speed', () => {
    expect(feed(new FrameMeter(), 1 / 60, 200)).toBe(false);
    expect(feed(new FrameMeter(), 1 / 50, 200)).toBe(false);
  });

  it('puts an even pace above detail: 30 frames per second are too few', () => {
    expect(feed(new FrameMeter(), 1 / 30, 20)).toBe(true);
  });

  it('notices slow frames after a while, and again if they stay slow', () => {
    const meter = new FrameMeter();
    expect(feed(meter, 0.1, 10)).toBe(false);
    expect(feed(meter, 0.1, 10)).toBe(true);
    expect(feed(meter, 0.1, 20)).toBe(true);
  });

  it('does not keep a very slow device waiting', () => {
    expect(feed(new FrameMeter(), 0.5, 9)).toBe(true);
  });

  it('forgives single slow frames and the first ones', () => {
    const meter = new FrameMeter();
    expect(feed(meter, 0.5, 4)).toBe(false);
    for (let round = 0; round < 40; round += 1) {
      expect(meter.add(0.3)).toBe(false);
      expect(feed(meter, 1 / 60, 4)).toBe(false);
    }
  });

  it('forgets everything when it is reset', () => {
    const meter = new FrameMeter();
    feed(meter, 0.1, 19);
    meter.reset();
    expect(feed(meter, 0.1, 10)).toBe(false);
  });
});
