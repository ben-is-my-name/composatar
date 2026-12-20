export type Rng = () => number;

export async function seedFromString(value: string | number): Promise<number> {
  const digest = await globalThis.crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(String(value)),
  );
  const bytes = new Uint8Array(digest);
  return (
    ((bytes[0] ?? 0) << 24)
    | ((bytes[1] ?? 0) << 16)
    | ((bytes[2] ?? 0) << 8)
    | (bytes[3] ?? 0)
  ) >>> 0;
}

export function createRng(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let next = Math.imul(state ^ (state >>> 15), 1 | state);
    next ^= next + Math.imul(next ^ (next >>> 7), 61 | next);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(rng: Rng, items: readonly T[]): T {
  const item = items[Math.floor(rng() * items.length)];
  if (item === undefined) {
    throw new Error('Cannot pick from an empty list');
  }
  return item;
}

export function wrapHue(hue: number): number {
  const wrapped = hue % 1;
  return wrapped < 0 ? wrapped + 1 : wrapped;
}

export function randomHue(rng: Rng, range?: [number, number]): number {
  if (!range) return rng();
  let [low, high] = range;
  if (high < low) high += 1;
  return wrapHue(low + rng() * (high - low));
}
