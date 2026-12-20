// Reactive progress store synced to localStorage (no state library).

import { reactive, watch } from 'vue';
import { STORAGE_KEY } from '../Config';
import type { Prediction } from '../Types';
import type { SwapTrial } from '../Logic/Stage2';
import type { Stage3Answer } from '../Logic/Stage3';
import type { Stage4Run } from '../Logic/Stage4';

/** Everything the participant has done, persisted in localStorage. */
export type Progress = {
  stage1: { answers: Record<string, Prediction> };
  stage2: {
    choices: Record<string, 'A' | 'B'>; // phase 1 choices
    plan: SwapTrial[] | null; // phase 2 trials (decided after phase 1)
    reasons: Record<string, string>;
    noticed: Record<string, boolean>;
    phase: 'intro' | 1 | 2 | 3 | 'reveal';
    aborted: boolean;
  };
  stage3: { answers: Record<string, Stage3Answer> }; // keyed by case id
  stage4: { current: string | null; runs: Record<string, Stage4Run> }; // runs keyed by case id; a locked criterion is never edited
};

/** Creates a blank progress object. */
export function createEmptyProgress(): Progress {
  return {
    stage1: { answers: {} },
    stage2: { choices: {}, plan: null, reasons: {}, noticed: {}, phase: 'intro', aborted: false },
    stage3: { answers: {} },
    stage4: { current: null, runs: {} },
  };
}

/** Restores progress from localStorage, falling back to a blank one. */
function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const base = createEmptyProgress();
      return {
        stage1: { ...base.stage1, ...parsed.stage1 },
        stage2: { ...base.stage2, ...parsed.stage2 },
        // Saves from the old memo-tagging stage 3 have no `answers`; drop them.
        stage3: parsed.stage3?.answers ? { ...base.stage3, ...parsed.stage3 } : base.stage3,
        stage4: { ...base.stage4, ...parsed.stage4 },
      };
    }
  } catch {
    // Corrupted or unavailable storage: start fresh.
  }
  return createEmptyProgress();
}

/** The reactive progress store, auto-saved on every change. */
export const progress = reactive<Progress>(loadProgress());

watch(
  progress,
  (v) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
    } catch {
      // Storage may be blocked; the app still works in memory.
    }
  },
  { deep: true },
);

/** Clears the saved answers of one stage. */
export function resetStage(stage: 'stage1' | 'stage2' | 'stage3' | 'stage4'): void {
  Object.assign(progress[stage], createEmptyProgress()[stage]);
}

/** Clears all progress, including localStorage. */
export function resetAll(): void {
  Object.assign(progress, createEmptyProgress());
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
