import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createRng, pick, randomHue, seedFromString, wrapHue } from '../../dist/rng.js';

async function expectedSeed(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(value)));
  const bytes = new Uint8Array(digest);
  return ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
}

describe('rng', () => {
  it('hashes the same seed to the same integer', async () => {
    assert.equal(await seedFromString('avatar'), await expectedSeed('avatar'));
    assert.equal(await seedFromString('avatar'), await seedFromString('avatar'));
    assert.notEqual(await seedFromString('avatar'), await seedFromString('other'));
    assert.equal(await seedFromString('alice@example.com'), await expectedSeed('alice@example.com'));
    assert.equal(await seedFromString(42), await expectedSeed(42));
  });

  it('replays the same sequence for a seed', () => {
    const first = createRng(42);
    const second = createRng(42);
    assert.deepEqual([first(), first(), first()], [second(), second(), second()]);
  });

  it('produces values in the half-open unit interval', () => {
    const rng = createRng(7);
    for (let i = 0; i < 100; i += 1) {
      const value = rng();
      assert.ok(value >= 0 && value < 1);
    }
  });

  it('picks from a list', () => {
    const rng = createRng(1);
    const items = ['a', 'b', 'c'];
    assert.ok(items.includes(pick(rng, items)));
  });

  it('wraps hues across the 0 boundary', () => {
    assert.equal(wrapHue(1.25), 0.25);
    assert.equal(wrapHue(-0.1), 0.9);
    const hue = randomHue(() => 0.5, [0.95, 0.05]);
    assert.ok(hue >= 0.95 || hue <= 0.05);
  });
});
