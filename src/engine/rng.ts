/** Deterministyczny generator liczb pseudolosowych (mulberry32). */
export interface Rng {
  /** Liczba z przedziału ⟨0, 1). */
  next(): number;
  /** Liczba całkowita z przedziału ⟨min, max⟩. */
  int(min: number, max: number): number;
  /** Liczba całkowita z ⟨min, max⟩ z pominięciem podanych wartości. */
  intExcept(min: number, max: number, except: number[]): number;
  /** Losowy element tablicy. */
  pick<T>(items: readonly T[]): T;
  /** Losowy znak: 1 lub -1. */
  sign(): 1 | -1;
  /** true z prawdopodobieństwem p. */
  chance(p: number): boolean;
  shuffle<T>(items: readonly T[]): T[];
}

export function createRng(seed: number): Rng {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const rng: Rng = {
    next,
    int,
    intExcept(min, max, except) {
      const pool: number[] = [];
      for (let v = min; v <= max; v++) if (!except.includes(v)) pool.push(v);
      if (pool.length === 0) throw new Error('intExcept: pusty zbiór wartości');
      return pool[int(0, pool.length - 1)];
    },
    pick(items) {
      return items[int(0, items.length - 1)];
    },
    sign() {
      return next() < 0.5 ? 1 : -1;
    },
    chance(p) {
      return next() < p;
    },
    shuffle(items) {
      const a = [...items];
      for (let i = a.length - 1; i > 0; i--) {
        const j = int(0, i);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
  return rng;
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}
