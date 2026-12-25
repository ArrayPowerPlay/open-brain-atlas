/**
 * Keeps a stage moving evenly on a slow device: fewer pixels are better than fewer pictures. It judges by the same meter
 * and takes the same steps as the 3D brain. Pure rules without Three.js.
 */
import { FrameMeter, lowerQuality, SETTINGS, type Quality, type QualityStart } from '../../brain/scene/quality.ts';

/** Watches the pictures of one stage and limits their pixels. The limit only ever goes down, so it cannot swing. */
export class StagePace {
  private readonly meter = new FrameMeter();
  private readonly adapts: boolean;
  private quality: Quality;
  /** When the previous picture was drawn, in milliseconds. Unknown after a rest. */
  private last: number | undefined;

  /**
   * A quality that was set by hand stays. Otherwise the stage starts with every pixel, whatever is guessed about the
   * device: a scene is far lighter than the full brain, and a wrong guess would blur it for no reason.
   */
  constructor({ quality, adapts }: Pick<QualityStart, 'quality' | 'adapts'>) {
    this.quality = adapts ? 'full' : quality;
    this.adapts = adapts;
  }

  /**
   * Notes a picture drawn at `now`, in milliseconds. While the scene is not `running`, pictures only follow the visitor,
   * so the time between them says nothing about the device.
   */
  next(now: number, running: boolean) {
    if (!running || !this.adapts) return this.rest();
    if (this.last !== undefined && this.meter.add((now - this.last) / 1000)) this.quality = lowerQuality(this.quality);
    this.last = now;
  }

  /** Starts measuring again with the next picture. */
  rest() {
    this.last = undefined;
    this.meter.reset();
  }

  /** Returns how many pixels to draw per CSS pixel, in each direction, where the screen could show `most`. */
  limit(most: number): number {
    return Math.min(most, SETTINGS[this.quality].pixelRatio);
  }
}
