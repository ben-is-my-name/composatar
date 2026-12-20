import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createRng, pick, randomHue, seedFromString, wrapHue } from '../../dist/rng.js';

describe('rng', () => {
  it('hashes the same seed to the same integer', () => {
    assert.equal(seedFromString('avatar'), seedFromString('avatar'));
    assert.notEqual(seedFromString('avatar'), seedFromString('other'));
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
