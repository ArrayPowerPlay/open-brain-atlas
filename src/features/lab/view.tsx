/**
 * Joins the simulation of an experiment with its picture in 3D and its flat drawing, and hides their types from the page.
 */
import type { ComponentType, ReactNode } from 'react';
import type { LabSettings } from '../../data/lab/index.ts';
import type { Drawing3DProps } from '../lessons/scenes/types.ts';
import type { Clock } from '../lessons/clock/clock.ts';
import type { Simulation } from './simulation.ts';

/** The settings, for pictures in which the visitor can change something. */
export interface HandsOn {
  settings: LabSettings;
  onChange: (settings: LabSettings) => void;
}

/** What every picture in 3D gets. */
export interface StageProps<Kind extends Simulation> extends Drawing3DProps, HandsOn {
  simulation: Kind;
}

/** What every flat drawing gets. */
export interface FlatProps<Kind extends Simulation> extends HandsOn {
  clock: Clock;
  simulation: Kind;
  /** Whether the screen is small. */
  compact: boolean;
}

/** A running experiment and how to show it. */
export interface RunningView {
  simulation: Simulation;
  renderStage: (props: Drawing3DProps & HandsOn) => ReactNode;
  renderFlat: (props: Omit<FlatProps<Simulation>, 'simulation'>) => ReactNode;
}

/** Returns a function that starts an experiment with some settings. */
export function defineView<Kind extends Simulation>(
  create: (settings: LabSettings) => Kind, Stage: ComponentType<StageProps<Kind>>, Flat: ComponentType<FlatProps<Kind>>,
): (settings: LabSettings) => RunningView {
  return (settings) => {
    const simulation = create(settings);
    return {
      simulation,
      renderStage: (props) => <Stage {...props} simulation={simulation} />,
      renderFlat: (props) => <Flat {...props} simulation={simulation} />,
    };
  };
}
