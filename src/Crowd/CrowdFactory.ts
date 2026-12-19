// Single place that chooses the CrowdProvider implementation.

import { SimulatedCrowd } from './SimulatedCrowd';
import type { CrowdProvider } from './CrowdProvider';

/** The crowd provider used by the app (simulated in the prototype). */
export const crowd: CrowdProvider = new SimulatedCrowd();
