import { cases } from '../Data/Cases';
import type { Confidence, Prediction, Winner } from '../Types';
import type { CrowdProvider } from './CrowdProvider';
import { gaussian, hashString, mulberry32 } from './Rng';

export const CROWD_SIZE = 30;
export const SLIDER_MIN = -20;
export const SLIDER_MAX = 20;
const NONE_THRESHOLD = 2; // |effect| below this is treated as "no difference"
const DETECTION_TRIALS = 60; // simulated swap trials for the detection rate
const DETECTION_PROB = 0.3; // roughly in line with the literature (about a third noticed)

export function winnerFromEffect(effectPct: number): Winner {
  if (Math.abs(effectPct) < NONE_THRESHOLD) return 'none';
  return effectPct > 0 ? 'B' : 'A';
}

// Deterministic, fictional crowd. Individual guesses are noisy and
// slightly biased towards "the new idea (B) helps"; the average is closer.
export class SimulatedCrowd implements CrowdProvider {
  async getPredictions(caseId: string): Promise<Prediction[]> {
    const truth = cases.find((c) => c.id === caseId)?.effectPct ?? 0;
    const rng = mulberry32(hashString('crowd:' + caseId));
    const out: Prediction[] = [];
    for (let i = 0; i < CROWD_SIZE; i++) {
      const raw = truth + 3 + gaussian(rng) * 9;
      const effectPct = Math.round(Math.max(SLIDER_MIN, Math.min(SLIDER_MAX, raw)));
      const confidence = (1 + Math.floor(rng() * 3)) as Confidence;
      out.push({ winner: winnerFromEffect(effectPct), effectPct, confidence });
    }
    return out;
  }

  async getDetectionRate(): Promise<number> {
    const rng = mulberry32(hashString('detection'));
    let hit = 0;
    for (let i = 0; i < DETECTION_TRIALS; i++) if (rng() < DETECTION_PROB) hit++;
    return hit / DETECTION_TRIALS;
  }
}
