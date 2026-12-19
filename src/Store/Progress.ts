import { reactive, watch } from 'vue';
import { STORAGE_KEY } from '../Config';
import type { Prediction, Question } from '../Types';
import type { SwapTrial } from '../Logic/Stage2';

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
  stage3: {
    tags: Record<string, Record<string, Question[]>>;
    checked: Record<string, boolean>;
  };
};

export function emptyProgress(): Progress {
  return {
    stage1: { answers: {} },
    stage2: { choices: {}, plan: null, reasons: {}, noticed: {}, phase: 'intro', aborted: false },
    stage3: { tags: {}, checked: {} },
  };
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const base = emptyProgress();
      return {
        stage1: { ...base.stage1, ...parsed.stage1 },
        stage2: { ...base.stage2, ...parsed.stage2 },
        stage3: { ...base.stage3, ...parsed.stage3 },
      };
    }
  } catch {
    // Corrupted or unavailable storage: start fresh.
  }
  return emptyProgress();
}

export const progress = reactive<Progress>(load());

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

export function resetStage(stage: 'stage1' | 'stage2' | 'stage3'): void {
  Object.assign(progress[stage], emptyProgress()[stage]);
}

export function resetAll(): void {
  Object.assign(progress, emptyProgress());
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
