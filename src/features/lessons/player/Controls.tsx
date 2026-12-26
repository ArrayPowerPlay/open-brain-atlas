/**
 * Controls below the picture: play or pause, play from the start, timeline and speed.
 */
import { useEffect, useRef } from 'react';
import { Button } from '../../../components/Button.tsx';
import { IconButton } from '../../../components/IconButton.tsx';
import { PauseIcon, PlayIcon, RestartIcon } from '../../../components/icons.tsx';
import { phaseIndexAt, phaseRange, type LessonScene } from '../../../data/lessons/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { MAX_SPEED, MIN_SPEED, NORMAL_SPEED, type Clock } from '../clock/clock.ts';
import { useClockValue } from '../clock/useClockValue.ts';
import styles from './Controls.module.css';

interface ControlsProps {
  clock: Clock;
  scene: LessonScene;
  /** Called with a newly chosen speed, so that the next scene can start with it. */
  onSpeedChange: (speed: number) => void;
}

/** Step of the speed slider. Normal speed is a whole number of steps from each end, so it is easy to hit. */
const SPEED_STEP = 0.25;

/** Returns where a speed lies on its slider: 0 at the slow end, 1 at the fast end. */
const speedShare = (speed: number) => (speed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED);

/** Returns a share as a CSS length for the filled part of a slider. */
const percent = (share: number) => `${share * 100}%`;

/** A slider over the whole scene, with a mark where each phase starts. Dragging it keeps playing or paused as it was. */
function Timeline({ clock, scene }: Pick<ControlsProps, 'clock' | 'scene'>) {
  const { t, pick } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const phase = useClockValue(clock, (current) => phaseIndexAt(scene, current.getTime()));
  const { duration } = clock;

  // The slider follows the clock directly, so moving it does not re-render anything.
  useEffect(() => {
    /** Copies the clock's time to the slider. */
    function follow() {
      const slider = input.current;
      if (!slider) return;
      slider.value = String(clock.getTime());
      slider.style.setProperty('--filled', percent(clock.getTime() / clock.duration));
    }
    follow();
    return clock.subscribe(follow);
  }, [clock]);

  return (
    <div className={styles.timeline}>
      <input
        ref={input}
        type="range"
        className={styles.slider}
        min={0}
        max={duration}
        step="any"
        defaultValue={0}
        aria-label={t('lessons.timeline')}
        aria-valuetext={t('lessons.timelineValue', {
          step: phase + 1,
          total: scene.phases.length,
          title: pick(scene.phases[phase]!.title),
        })}
        onInput={(event) => clock.seek(event.currentTarget.valueAsNumber)}
      />
      <div className={styles.marks} aria-hidden="true">
        {scene.phases.slice(1).map(({ id }) => (
          <span key={id} style={{ left: percent(phaseRange(scene, id).start / duration) }} />
        ))}
      </div>
    </div>
  );
}

/** Slider from half to double speed, with a mark at normal speed. It acts at once, also while the scene plays. */
function SpeedSlider({ clock, onSpeedChange }: Pick<ControlsProps, 'clock' | 'onSpeedChange'>) {
  const { t } = useI18n();
  const speed = useClockValue(clock, (current) => current.getSpeed());
  return (
    <label className={styles.speed}>
      <span className={styles.speedName}>{t('lessons.speed')}</span>
      <output className={styles.value}>{speed}×</output>
      <span className={styles.limit} aria-hidden="true">
        {MIN_SPEED}×
      </span>
      <span className={styles.speedTrack}>
        <input
          type="range"
          className={styles.slider}
          min={MIN_SPEED}
          max={MAX_SPEED}
          step={SPEED_STEP}
          value={speed}
          aria-label={t('lessons.speed')}
          aria-valuetext={`${speed}×`}
          style={{ ['--filled' as string]: percent(speedShare(speed)) }}
          onChange={(event) => {
            clock.setSpeed(event.currentTarget.valueAsNumber);
            onSpeedChange(clock.getSpeed());
          }}
        />
        <span className={styles.marks} aria-hidden="true">
          <span style={{ left: percent(speedShare(NORMAL_SPEED)) }} />
        </span>
      </span>
      <span className={styles.limit} aria-hidden="true">
        {MAX_SPEED}×
      </span>
    </label>
  );
}

/** Renders all controls in one row, or on phones in two: the speed gets its own row, so that nobody drags the wrong slider. */
export function Controls({ clock, scene, onSpeedChange }: ControlsProps) {
  const { t } = useI18n();
  const playing = useClockValue(clock, (current) => current.isPlaying());
  return (
    <div className={styles.controls}>
      <Button
        variant="primary"
        aria-label={playing ? t('lessons.pause') : t('lessons.play')}
        onClick={() => (playing ? clock.pause() : clock.play())}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </Button>
      <IconButton label={t('lessons.restart')} onClick={() => clock.restart()}>
        <RestartIcon />
      </IconButton>
      <Timeline clock={clock} scene={scene} />
      <SpeedSlider clock={clock} onSpeedChange={onSpeedChange} />
    </div>
  );
}
