/**
 * A stage for lessons in 3D: the canvas, a camera that follows the steps of the scene, words tied to things, and the
 * controls to turn and zoom. This file pulls in Three.js, so load the scenes that use it on demand.
 *
 * Whatever is shown follows from the scene time and, once the visitor has turned the scene, from their view. Nothing is
 * drawn while neither changes.
 */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { PerspectiveCamera } from 'three';
import { Button } from '../../../components/Button.tsx';
import { IconButton } from '../../../components/IconButton.tsx';
import { MinusIcon, PlusIcon, ResetViewIcon } from '../../../components/icons.tsx';
import { useI18n } from '../../../i18n/index.ts';
import { startQuality } from '../../brain/scene/quality.ts';
import type { Clock } from '../clock/clock.ts';
import { useClockValue } from '../clock/useClockValue.ts';
import type { CameraPose, Spot } from './cameraPath.ts';
import { LabelLayer, type LabelLayerHandle, type StageLabel } from './LabelLayer.tsx';
import { ClockContext } from './moment.ts';
import { StagePace } from './pace.ts';
import { createCamera, placeCamera, project } from './projection.ts';
import styles from './Stage3D.module.css';
import { useViewControl } from './useViewControl.ts';
import type { ViewController } from './viewController.ts';

/** Height in pixels of the strip with the buttons, which labels keep clear of. */
const TOOLS_HEIGHT = 48;

/** What a scene tells the stage. */
export interface StageScript {
  /** Returns the camera for a moment. `aspect` is the picture's width divided by its height. */
  camera: (time: number, aspect: number) => CameraPose;
  /** Place in the scene that a label names. */
  anchors: Readonly<Record<string, Spot>>;
  /** Returns the place that a label names at a moment, for scenes in which such things move. Takes the place of `anchors`. */
  locate?: (id: string, time: number) => Spot;
  /** Returns how visible a label is at a moment (0–1). */
  labelStrength: (id: string, time: number) => number;
  /** Where the words stand: near their spots (the default), or along the edge of the picture, clear of a large object. */
  labelRows?: 'near' | 'edge';
}

interface DirectorProps {
  clock: Clock;
  script: StageScript;
  view: ViewController;
  labels: RefObject<LabelLayerHandle | null>;
  /** Receives a function that asks for a new picture. */
  connect: (redraw: () => void) => void;
  /** Called with every picture: the moment and the camera. */
  onShow: (time: number, pose: CameraPose) => void;
}

/** Moves the camera and the labels before each picture, and asks for a new one whenever the clock moves. */
function Director({ clock, script, view, labels, connect, onShow }: DirectorProps) {
  const { camera, size, viewport, invalidate, gl } = useThree();
  const [pace] = useState(() => new StagePace(startQuality()));

  useEffect(() => {
    connect(() => invalidate());
    invalidate();
    return clock.subscribe(() => invalidate());
  }, [clock, invalidate, connect]);

  useEffect(() => {
    /** A hidden tab hardly gets any frames, and the first one afterwards is late. */
    const rest = () => pace.rest();
    document.addEventListener('visibilitychange', rest);
    return () => document.removeEventListener('visibilitychange', rest);
  }, [pace]);

  useFrame(() => {
    // Changed here, right before drawing: anywhere else the canvas would be empty for a moment. Setting it on the canvas
    // itself, and not through React Three Fiber, keeps the limit when the page around the canvas is rendered again.
    pace.next(performance.now(), clock.isPlaying() && !document.hidden);
    const pixelRatio = pace.limit(viewport.dpr);
    if (gl.getPixelRatio() !== pixelRatio) gl.setPixelRatio(pixelRatio);

    const time = clock.getTime();
    const aspect = size.width / size.height;
    const { pose, moving } = view.resolve(script.camera(time, aspect));
    placeCamera(camera as PerspectiveCamera, pose, aspect);
    labels.current?.place(
      { width: size.width, height: size.height, reserved: TOOLS_HEIGHT, rows: script.labelRows },
      (id) => project(script.locate?.(id, time) ?? script.anchors[id]!, camera as PerspectiveCamera, size),
      (id) => script.labelStrength(id, time),
    );
    // Asked for from in here, the next picture comes in the very next frame. A request from the clock alone, after the loop
    // of React Three Fiber has come to rest, takes one frame longer: only every second one would show something new.
    if (moving || clock.isPlaying()) invalidate();
    onShow(time, pose);
  });
  return null;
}

interface Stage3DProps {
  clock: Clock;
  script: StageScript;
  labels: readonly StageLabel[];
  /** Name of the scene, and what can be seen in it. */
  name: string;
  description: string;
  /** Draw fewer pixels, for phones. */
  light: boolean;
  /** Called with every picture; the first one means that the scene can start. Must be stable. */
  onReady: () => void;
  /** Things to draw; they read the moment with `useMoment`. */
  children: ReactNode;
  /** Page content on top of the picture, such as a chart. Clicks and drags pass through it. */
  overlay?: ReactNode;
}

/** Renders the stage. A click or tap plays or pauses, a drag turns the scene. */
export function Stage3D({ clock, script, labels, name, description, light, onReady, children, overlay }: Stage3DProps) {
  const { t } = useI18n();
  const playing = useClockValue(clock, (current) => current.isPlaying());
  const frame = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLButtonElement>(null);
  const layer = useRef<LabelLayerHandle>(null);
  const latestRedraw = useRef<() => void>(() => undefined);
  const redraw = useCallback(() => latestRedraw.current(), []);
  const connect = useCallback((newest: () => void) => {
    latestRedraw.current = newest;
  }, []);
  const show = useCallback(
    (time: number, pose: CameraPose) => {
      if (frame.current) {
        // Tells tests and scripts which moment is shown, and from where.
        frame.current.dataset.shown = time.toFixed(3);
        frame.current.dataset.view = JSON.stringify(pose);
      }
      onReady();
    },
    [onReady],
  );
  const { controller, free, handlers } = useViewControl(surface, redraw);
  const [camera] = useState(createCamera);
  const hint = useId();

  return (
    <div ref={frame} className={styles.frame} data-stage="3d">
      <div className={styles.canvas} aria-hidden="true">
        <Canvas frameloop="demand" flat dpr={[1, light ? 1.75 : 2]} camera={camera} gl={{ alpha: false, antialias: true }}>
          <ClockContext value={clock}>
            <Director clock={clock} script={script} view={controller} labels={layer} connect={connect} onShow={show} />
            {children}
          </ClockContext>
        </Canvas>
      </div>
      <LabelLayer ref={layer} labels={labels} onResize={redraw} />
      {overlay}
      <button
        ref={surface}
        type="button"
        className={styles.surface}
        aria-label={playing ? t('lessons.stage.pause', { scene: name }) : t('lessons.stage.play', { scene: name })}
        aria-describedby={hint}
        {...handlers}
        onClick={() => {
          if (controller.wasDragged) return;
          if (playing) clock.pause();
          else clock.play();
        }}
      />
      <p id={hint} className="visually-hidden">
        {description} {t('lessons.view.hint')}
      </p>
      <div role="group" aria-label={t('brain.viewControls')} className={styles.tools}>
        {free && (
          <Button onClick={() => controller.release()}>
            <ResetViewIcon />
            {t('lessons.view.release')}
          </Button>
        )}
        <div className={styles.zoom}>
          <IconButton label={t('brain.zoomIn')} onClick={() => controller.step('in')}>
            <PlusIcon />
          </IconButton>
          <IconButton label={t('brain.zoomOut')} onClick={() => controller.step('out')}>
            <MinusIcon />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
