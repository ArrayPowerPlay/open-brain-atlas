/**
 * The flat stand-in for lessons on the 3D brain, where the browser has no 3D graphics. It draws the same story from its
 * outlines: the same lights, lines, signals and names, seen from the side or from behind.
 */
import { useId } from 'react';
import type { LessonScene } from '../../../data/lessons/index.ts';
import { LAYERS, REGION_NAMES, REGIONS } from '../../../data/regions/index.ts';
import { useI18n, type Localized } from '../../../i18n/index.ts';
import { Label } from '../drawing/Label.tsx';
import type { SceneProps } from '../scenes/types.ts';
import { placeLabels } from '../stage3d/labelLayout.ts';
import { placeOn } from './course.ts';
import styles from './FlatBrain.module.css';
import { OUTLINES } from './outlines.ts';
import type { Place } from './points.ts';
import type { BrainPlay, StoryInset } from './story.ts';

type View = keyof typeof OUTLINES;

/** Layers from the back of the drawing to the front. Deep parts lie on top, or nobody would see them. */
const BACK_TO_FRONT = ['white-matter', 'brainstem-cerebellum', 'cortex', 'deep'] as const satisfies readonly (typeof LAYERS)[number][];

/** Returns the point of the drawing where a place of the model appears. */
const project = ([x, y, z]: Place, view: View) => ({ x: (view === 'side' ? -z : -x) * 100, y: -y * 100 });

interface FlatBrainProps extends SceneProps {
  scene: LessonScene;
  play: BrainPlay;
  inset?: StoryInset<string> | undefined;
  caption?: Localized | undefined;
}

/** Draws one view of the brain with everything that is lit in it. */
function BrainView({ play, time, view }: { play: BrainPlay; time: number; view: View }) {
  const state = play.stateAt(time);
  const hatch = useId();
  const darkens = [...state.dim.values()].some(([left, right]) => left + right > 0) || [...state.dimSpots.values()].some((loss) => loss > 0);
  return (
    <>
      {darkens && (
        <defs>
          <pattern id={hatch} width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect className={styles.dimGround} width={5} height={5} />
            <line className={styles.dimStripe} y2={5} />
          </pattern>
        </defs>
      )}
      {state.cord > 0 && <path className={styles.cord} opacity={state.cord} d={view === 'side' ? 'M16 66C18 90 20 110 20 150' : 'M0 66V150'} />}
      {BACK_TO_FRONT.map((layer) => {
        const ids = layer === 'white-matter' ? ['white-matter'] : REGIONS.filter((region) => region.layer === layer).flatMap(({ meshes }) => meshes);
        const { opacity, density } = state.layers[layer];
        return ids.map((id) => {
          const outline = OUTLINES[view][id];
          if (!outline || id === 'ventricles') return null;
          const light = Math.max(...(state.lit.get(id) ?? [0]));
          const dark = Math.max(...(state.dim.get(id) ?? [0]));
          const region = REGIONS.find(({ meshes }) => meshes.includes(id));
          const tone = state.tones.get(id) ?? region?.id;
          return (
            <g key={id}>
              <path className={styles.glass} opacity={opacity} fillOpacity={0.7 + 0.8 * density} d={outline} data-part={id} />
              {light > 0 && <path className={styles.lit} style={{ fill: tone ? `var(${REGION_NAMES[tone].color})` : 'var(--brain-white-matter)' }} opacity={light} d={outline} />}
              {dark > 0 && <path className={styles.dim} fill={`url(#${hatch})`} opacity={dark} d={outline} data-dim={id} />}
            </g>
          );
        });
      })}
      {play.spots.map(({ ref, at, radius }) => {
        const { x, y } = project(at, view);
        const strength = state.spots.get(ref) ?? 0;
        return strength > 0 && <circle key={ref} className={styles.spot} cx={x} cy={y} r={radius * 70} opacity={strength * 0.75} />;
      })}
      {play.spots.map(({ ref, at, radius }) => {
        const { x, y } = project(at, view);
        const loss = state.dimSpots.get(ref) ?? 0;
        return loss > 0 && <circle key={ref} className={styles.dim} fill={`url(#${hatch})`} cx={x} cy={y} r={radius * 70} opacity={loss} data-dim={ref} />;
      })}
      {play.paths.map(({ id, course, kind }, index) => {
        const { level, heads } = state.lines[index]!;
        if (level <= 0) return null;
        const line = course.places.map((place) => project(place, view)).map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
        return (
          <g key={id} opacity={level} data-kind={kind}>
            <path className={styles.line} d={`M${line}`} />
            {heads.map(({ at, strength }, slot) => {
              const { x, y } = project(placeOn(course, at), view);
              return strength > 0 && at < course.length && <circle key={slot} className={styles.signal} cx={x} cy={y} r={3.2} opacity={strength} />;
            })}
          </g>
        );
      })}
    </>
  );
}

/** Draws the lesson at one moment. */
export function FlatBrain({ scene, play, inset, caption, time, compact }: FlatBrainProps) {
  const { pick } = useI18n();
  const { width, height } = compact ? { width: 380, height: 304 } : { width: 960, height: 480 };
  const scale = compact ? 1.35 : 2.2;
  const insetStrength = play.insetAt(time);
  const centre = { x: (width / 2) * (1 - 0.25 * insetStrength), y: height / 2 - (compact ? 0 : 2) };
  const behind = play.flatAt(time);
  const view: View = behind > 0.5 ? 'back' : 'side';
  // The cord reaches below the brain, so everything moves up a little while it is there.
  const lift = play.stateAt(time).cord * (compact ? 22 : 36);
  const requests = play.labels
    .map(({ id, side, at }) => {
      const { x, y } = project(at, view);
      const text = pick(scene.labels[id]!);
      return { id, side, text, strength: play.labelAt(id, time, compact), target: { x: centre.x + x * scale, y: centre.y - lift + y * scale }, width: text.length * 8.4, height: 18 };
    })
    .filter(({ strength }) => strength > 0);
  return (
    <>
      <g transform={`translate(${centre.x} ${centre.y - lift}) scale(${scale})`}>
        {(['side', 'back'] as const).map((side) => {
          // One view goes before the other comes.
          const strength = Math.max(0, side === 'back' ? behind * 2 - 1 : 1 - behind * 2);
          return strength > 0 && <g key={side} opacity={strength}><BrainView play={play} time={time} view={side} /></g>;
        })}
      </g>
      {placeLabels(requests, { width, height, reserved: caption ? 26 : 0 }).map(({ id, x, y, target }) => {
        const { text, strength } = requests.find((request) => request.id === id)!;
        return <Label key={id} part={id} text={text} at={{ x, y: y + 5 }} anchor="middle" target={target} strength={strength} />;
      })}
      {caption && <Label text={pick(caption)} at={{ x: 10, y: height - 10 }} />}
      {inset && insetStrength > 0 && (
        <svg x={width * 0.72} y={8} width={width * 0.26} height={(width * 0.26 * (inset.height ?? 200)) / 200} viewBox={`0 0 200 ${inset.height ?? 200}`} opacity={insetStrength}>
          <inset.Drawing time={time} compact={compact} />
        </svg>
      )}
    </>
  );
}
