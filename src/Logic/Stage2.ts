// Pure logic for Stage 2 (choice-blindness experiment).

/** A pair shown again in phase 2, possibly with the choice swapped. */
export type SwapTrial = { pairId: string; swapped: boolean };

/** Picks `count` distinct pairs and marks `swapCount` of them as swapped; `rng` should be seeded for reproducibility. */
export function planSwaps(pairIds: string[], count: number, swapCount: number, rng: () => number): SwapTrial[] {
  const pool = [...pairIds];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, count);
  const swappedIds = new Set(picked.slice(0, swapCount));
  const trials = picked.map((pairId) => ({ pairId, swapped: swappedIds.has(pairId) }));
  // shuffle presentation order so swaps are not always first.
  for (let i = trials.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [trials[i], trials[j]] = [trials[j], trials[i]];
  }
  return trials;
}

/** How many swaps there were, how many were noticed, and false alarms on unswapped pairs. */
export type Stage2Result = { swaps: number; detected: number; falseAlarms: number };

/** Counts detected swaps and false alarms from the participant's "noticed" answers. */
export function scoreDetection(trials: SwapTrial[], noticed: Record<string, boolean>): Stage2Result {
  let detected = 0;
  let falseAlarms = 0;
  for (const t of trials) {
    if (t.swapped && noticed[t.pairId]) detected++;
    if (!t.swapped && noticed[t.pairId]) falseAlarms++;
  }
  return { swaps: trials.filter((t) => t.swapped).length, detected, falseAlarms };
}
