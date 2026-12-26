/**
 * The clock behind every neuron animation. It adds up "real time passed × speed" frame by frame,
 * so changing the speed only affects what comes next: the current moment never jumps.
 * It knows nothing about React or about what is drawn.
 */

/** Speeds the visitor can choose, from the slowest to the fastest. */
export const MIN_SPEED = 0.5;
export const MAX_SPEED = 2;
/** The speed a clock has unless another one is asked for: one second of the animation takes one second. */
export const NORMAL_SPEED = 1;

/**
 * Longest step of one frame. After a hidden tab the animation continues instead of leaping ahead.
 * It must stay well above the frame time of a slow device: a lower limit would not only drop frames there,
 * but also play the whole scene in slow motion. Half a second keeps normal time down to two frames per second.
 */
export const MAX_FRAME_SECONDS = 0.5;

/** Asks for the next frame; replaced by a fake one in tests. Times are in milliseconds. */
export interface FrameScheduler {
  request: (callback: (time: number) => void) => number;
  cancel: (handle: number) => void;
}

export interface ClockOptions {
  /** Length of the animation in seconds at speed 1. */
  duration: number;
  speed?: number;
  /** Start over at the end instead of stopping there. */
  loop?: boolean;
  scheduler?: FrameScheduler;
}

/** An animation clock. All times are in animation seconds. */
export interface Clock {
  readonly duration: number;
  getTime: () => number;
  isPlaying: () => boolean;
  getSpeed: () => number;
  /** Starts or continues. At the very end it starts over. */
  play: () => void;
  pause: () => void;
  /** Goes back to zero and plays. */
  restart: () => void;
  /** Goes to a moment, limited to the animation's length. Playing or paused stays as it was. */
  seek: (time: number) => void;
  /** Changes the speed from now on, limited to the allowed range. */
  setSpeed: (speed: number) => void;
  /** Calls the listener after every change (each frame, too). Returns a function that unsubscribes. */
  subscribe: (listener: () => void) => () => void;
}

const browserFrames: FrameScheduler = {
  request: (callback) => requestAnimationFrame(callback),
  cancel: (handle) => cancelAnimationFrame(handle),
};

/** Limits a speed to the allowed range. Anything that is not a number means normal speed. */
export function clampSpeed(speed: number): number {
  return Number.isNaN(speed) ? NORMAL_SPEED : Math.min(MAX_SPEED, Math.max(MIN_SPEED, speed));
}

/** Creates a paused clock at time zero. */
export function createClock({ duration, speed = NORMAL_SPEED, loop = false, scheduler = browserFrames }: ClockOptions): Clock {
  const listeners = new Set<() => void>();
  let time = 0;
  let currentSpeed = clampSpeed(speed);
  let frame: number | undefined;
  /** When the previous frame was shown. Unknown until the first frame after starting. */
  let previousFrame: number | undefined;

  const notify = () => listeners.forEach((listener) => listener());

  /** Moves the time forward by one frame, and handles the end. */
  function tick(now: number) {
    const elapsed = previousFrame === undefined ? 0 : (now - previousFrame) / 1000;
    previousFrame = now;
    time += Math.min(Math.max(elapsed, 0), MAX_FRAME_SECONDS) * currentSpeed;
    if (time >= duration && !loop) {
      time = duration;
      frame = undefined;
    } else {
      time %= duration;
      frame = scheduler.request(tick);
    }
    notify();
  }

  /** Starts the frame loop unless it is already running. */
  function start() {
    if (frame !== undefined) return;
    previousFrame = undefined;
    frame = scheduler.request(tick);
  }

  return {
    duration,
    getTime: () => time,
    isPlaying: () => frame !== undefined,
    getSpeed: () => currentSpeed,
    play() {
      if (time >= duration) time = 0;
      start();
      notify();
    },
    pause() {
      if (frame !== undefined) scheduler.cancel(frame);
      frame = undefined;
      notify();
    },
    restart() {
      time = 0;
      start();
      notify();
    },
    seek(target) {
      time = Math.min(duration, Math.max(0, target));
      notify();
    },
    setSpeed(target) {
      currentSpeed = clampSpeed(target);
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
