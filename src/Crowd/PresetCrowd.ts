// Crowd backed by predefined guesses (Data/CrowdPresets.ts); prototype values, not real data.

import { crowdPresets, PRESET_DETECTION_RATE } from '../Data/CrowdPresets';
import type { Prediction, Winner } from '../Types';
import type { CrowdProvider } from './CrowdProvider';

/** Lower bound of the effect slider (%). */
export const SLIDER_MIN = -20;
/** Upper bound of the effect slider (%). */
export const SLIDER_MAX = 20;
const NONE_THRESHOLD = 2; // |effect| below this is treated as "no difference"

/** Maps an effect size (B relative to A, %) to the winning variant. */
export function determineWinner(effectPct: number): Winner {
  if (Math.abs(effectPct) < NONE_THRESHOLD) return 'none';
  return effectPct > 0 ? 'B' : 'A';
}

/** Crowd that returns the predefined guesses of each case. */
export class PresetCrowd implements CrowdProvider {
  async getPredictions(caseId: string): Promise<Prediction[]> {
    const guesses = crowdPresets[caseId] ?? [];
    return guesses.map(([effectPct, confidence]) => ({ winner: determineWinner(effectPct), effectPct, confidence }));
  }

  async getDetectionRate(): Promise<number> {
    return PRESET_DETECTION_RATE;
  }
}
