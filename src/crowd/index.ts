import { SimulatedCrowd } from './SimulatedCrowd';
import type { CrowdProvider } from './types';

export const crowd: CrowdProvider = new SimulatedCrowd();
