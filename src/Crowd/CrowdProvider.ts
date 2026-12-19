// Contract between the views and whatever provides crowd data.

import type { Prediction } from '../Types';

/** Source of crowd data; replace the implementation to use a real aggregation backend. */
export interface CrowdProvider {
  /** Returns every crowd member's prediction for the case. */
  getPredictions(caseId: string): Promise<Prediction[]>;
  /** Returns the share (0..1) of people who notice a swapped choice. */
  getDetectionRate(): Promise<number>;
}
