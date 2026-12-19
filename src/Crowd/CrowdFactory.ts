import { SimulatedCrowd } from './SimulatedCrowd';
import type { CrowdProvider } from './CrowdProvider';

export const crowd: CrowdProvider = new SimulatedCrowd();
