import type { Prediction } from '../Types';

// Swap this interface's implementation for a real aggregation backend later.
export interface CrowdProvider {
  getPredictions(caseId: string): Promise<Prediction[]>;
  getDetectionRate(): Promise<number>;
}
