// Reactive progress store synced to localStorage (no state library).

import { reactive, watch } from 'vue';
import { STORAGE_KEY } from '../Config';
import type { Prediction } from '../Types';
import type { SwapTrial } from '../Logic/Stage2';
import type { Stage3Answer } from '../Logic/Stage3';
import type { Plan, PlanRun } from '../Stage4/Plan.ts';
import { MISSIONS, type MissionId } from '../Stage4/Missions.ts';

/** Stage 4 tab: free play or one of the challenges. */
export type Stage4Mode = 'free' | MissionId;

/** The latest run shown in a tab; in a challenge it is judged as soon as it runs. */
export type Stage4Shown = { run: PlanRun; judged: boolean; passed: boolean | null };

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
  stage4: {
    mode: Stage4Mode;
    plans: Record<Stage4Mode, Plan>; // the cards currently chosen in each tab
    shown: Record<Stage4Mode, Stage4Shown | null>;
    history: Record<string, number[]>; // estimates of past runs, keyed by plan key
    triedPlans: string[]; // distinct plan keys that were run
    cleared: MissionId[];
    nextSeed: number;
    lastRun: PlanRun | null; // the most recent run in any tab
  };
};

/** Creates the initial Stage 4 state. */
function createStage4State(): Progress['stage4'] {
  const free: Plan = { effect: 'sunk', comparison: 'c1', target: 'all', size: 'oneVenue20' };
  return {
    mode: 'hit',
    plans: { free, hit: { ...free, effect: MISSIONS.hit.effect }, fool: { ...free, effect: MISSIONS.fool.effect }, fix: { ...MISSIONS.fix.bossPlan } },
    shown: { free: null, hit: null, fool: null, fix: null },
    history: {},
    triedPlans: [],
    cleared: [],
    nextSeed: 1,
    lastRun: null,
  };
}

/** Creates a blank progress object. */
export function createEmptyProgress(): Progress {
  return {
    stage1: { answers: {} },
    stage2: { choices: {}, plan: null, reasons: {}, noticed: {}, phase: 'intro', aborted: false },
    stage3: { answers: {} },
    stage4: createStage4State(),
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
        // Saves from older Stage 4 designs have no `plans`; drop them.
        stage4: parsed.stage4?.plans ? { ...base.stage4, ...parsed.stage4 } : base.stage4,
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
