// Fictional crowd used by the prototype; every value is simulated, none is real data.

import { cases } from '../Data/Cases';
import type { Confidence, Prediction, Winner } from '../Types';
import type { CrowdProvider } from './CrowdProvider';
import { sampleGaussian, hashString, createMulberry32 } from './Rng';

/** Number of simulated people. */
export const CROWD_SIZE = 30;
/** Lower bound of the effect slider (%). */
export const SLIDER_MIN = -20;
/** Upper bound of the effect slider (%). */
export const SLIDER_MAX = 20;
const NONE_THRESHOLD = 2; // |effect| below this is treated as "no difference"
const DETECTION_TRIALS = 60; // simulated swap trials for the detection rate
const DETECTION_PROB = 0.3; // roughly in line with the literature (about a third noticed)

/** Maps an effect size (B relative to A, %) to the winning variant. */
export function determineWinner(effectPct: number): Winner {
  if (Math.abs(effectPct) < NONE_THRESHOLD) return 'none';
  return effectPct > 0 ? 'B' : 'A';
}

/** Deterministic, fictional crowd: noisy individual guesses, slightly biased towards "B helps". */
export class SimulatedCrowd implements CrowdProvider {
  async getPredictions(caseId: string): Promise<Prediction[]> {
    const truth = cases.find((c) => c.id === caseId)?.effectPct ?? 0;
    const rng = createMulberry32(hashString('crowd:' + caseId));
    const out: Prediction[] = [];
    for (let i = 0; i < CROWD_SIZE; i++) {
      const raw = truth + 3 + sampleGaussian(rng) * 9;
      const effectPct = Math.round(Math.max(SLIDER_MIN, Math.min(SLIDER_MAX, raw)));
      const confidence = (1 + Math.floor(rng() * 3)) as Confidence;
      out.push({ winner: determineWinner(effectPct), effectPct, confidence });
    }
    return out;
  }

  async getDetectionRate(): Promise<number> {
    const rng = createMulberry32(hashString('detection'));
    let hit = 0;
    for (let i = 0; i < DETECTION_TRIALS; i++) if (rng() < DETECTION_PROB) hit++;
    return hit / DETECTION_TRIALS;
  }
}
