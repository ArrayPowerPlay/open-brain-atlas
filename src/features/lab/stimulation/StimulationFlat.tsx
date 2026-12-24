/**
 * The experiment "Stimulate a neuron" without 3D: inputs, cell body and axon as a simple drawing, and the voltage beside it.
 */
import { stimulate } from '../../../data/lab/index.ts';
import { useI18n } from '../../../i18n/index.ts';
import { useClockValue } from '../../lessons/clock/useClockValue.ts';
import { ramp } from '../../lessons/drawing/motion.ts';
import styles from '../flat.module.css';
import type { FlatProps } from '../view.tsx';
import { INHIBITORY, TRAVEL, type Stimulation } from './live.ts';
import { VoltagePanel } from './VoltagePanel.tsx';

/** Where each input comes from. The cell body stands at 200, 150. */
const STARTS = [[60, 40], [30, 150], [60, 260], [215, 285]] as const;
const CELL = [200, 150] as const;
const AXON = { from: 235, to: 400, speed: 90 } as const;

/** Draws one input with its signal and its sign. */
function Input({ index, time, simulation }: { index: number; time: number; simulation: Stimulation }) {
  const [x, y] = STARTS[index]!;
  const { power, sent, arrival } = simulation.inputs[index]!;
  const share = ramp(time - arrival, -TRAVEL, 0);
  const cold = index === INHIBITORY;
  // The ending stands a little before the cell body.
  const length = Math.hypot(CELL[0] - x, CELL[1] - y);
  const reach = (length - 42) / length;
  const at = (part: number) => [x + (CELL[0] - x) * reach * part, y + (CELL[1] - y) * reach * part] as const;
  const [endX, endY] = at(1);
  const [signalX, signalY] = at(share);
  return (
    <g className={cold ? styles.cold : styles.warm} opacity={0.35 + 0.65 * ramp(power, 0, 0.3)}>
      <line x1={x} y1={y} x2={endX} y2={endY} />
      {sent > 0.02 && time < arrival + 0.05 && <circle cx={signalX} cy={signalY} r={4 + 4 * sent} />}
      <text x={x} y={y - 10} textAnchor="middle">{cold ? '−' : '+'}</text>
    </g>
  );
}

/** Renders the drawing. */
export function StimulationFlat({ clock, simulation }: FlatProps<Stimulation>) {
  const { pick } = useI18n();
  const time = useClockValue(clock, (current) => current.getTime());
  const glow = Math.min(1, Math.max(0, simulation.neuron.level));
  return (
    <>
      <svg viewBox="0 0 640 310" className={styles.drawing} role="img" aria-label={pick(stimulate.description)}>
        {STARTS.map((_, index) => <Input key={index} index={index} time={time} simulation={simulation} />)}
        <line className={styles.fibre} x1={AXON.from} x2={AXON.to} y1={CELL[1]} y2={CELL[1]} />
        <circle className={styles.cell} cx={CELL[0]} cy={CELL[1]} r={36} />
        <circle className={styles.charge} cx={CELL[0]} cy={CELL[1]} r={36} opacity={glow} />
        {simulation.impulses
          .map((impulse) => AXON.from + (time - impulse.time) * AXON.speed)
          .filter((x) => x < AXON.to)
          .map((x, index) => <circle key={index} className={styles.signal} cx={x} cy={CELL[1]} r={9} />)}
      </svg>
      <VoltagePanel clock={clock} simulation={simulation} compact={false} />
    </>
  );
}
