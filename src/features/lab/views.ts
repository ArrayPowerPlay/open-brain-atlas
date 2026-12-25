/**
 * How each experiment runs and looks. The pictures in 3D are downloaded when first shown.
 */
import { lazy } from 'react';
import type { ExperimentId, LabSettings } from '../../data/lab/index.ts';
import { ConductionFlat } from './conduction/ConductionFlat.tsx';
import { createConduction } from './conduction/live.ts';
import { createPairing } from './pairing/live.ts';
import { PairingFlat } from './pairing/PairingFlat.tsx';
import { createStimulation } from './stimulation/live.ts';
import { StimulationFlat } from './stimulation/StimulationFlat.tsx';
import { createWhen } from './when/live.ts';
import { WhenFlat } from './when/WhenFlat.tsx';
import { createWiring } from './wiring/live.ts';
import { WiringFlat } from './wiring/WiringFlat.tsx';
import { defineView, type RunningView } from './view.tsx';

export const views: Record<ExperimentId, (settings: LabSettings) => RunningView> = {
  stimulate: defineView(createStimulation, lazy(() => import('./stimulation/StimulationStage.tsx')), StimulationFlat),
  myelin: defineView(createConduction, lazy(() => import('./conduction/ConductionStage.tsx')), ConductionFlat),
  teach: defineView(createPairing, lazy(() => import('./pairing/PairingStage.tsx')), PairingFlat),
  network: defineView(createWiring, lazy(() => import('./wiring/WiringStage.tsx')), WiringFlat),
  when: defineView(createWhen, lazy(() => import('./when/WhenStage.tsx')), WhenFlat),
};
