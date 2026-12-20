// Single place that chooses the CrowdProvider implementation.

import { PresetCrowd } from './PresetCrowd';
import type { CrowdProvider } from './CrowdProvider';

/** The crowd provider used by the app (predefined values in the prototype). */
export const crowd: CrowdProvider = new PresetCrowd();
