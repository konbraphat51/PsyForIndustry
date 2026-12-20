// Seeded random choices: picking a venue and drawing participants without replacement.

/** Creates a deterministic PRNG (mulberry32) returning values in [0, 1). */
export function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Picks one element uniformly at random. */
export function pickOne<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

/** Draws up to `count` items without replacement; returns all of them (in random order) when there are fewer. */
export function drawWithoutReplacement<T>(items: T[], count: number, random: () => number): T[] {
  const pool = items.slice();
  const n = Math.min(count, pool.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
