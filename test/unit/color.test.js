import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import sharp from 'sharp';
import { applyColor, hslToRgb, resolveColor } from '../../dist/color.js';
import { createRng } from '../../dist/rng.js';

describe('color', () => {
  it('resolves random, white, and ranged hues', () => {
    const rng = createRng(99);
    const random = resolveColor('random', rng);
    assert.equal(random.type, 'hsl');
    assert.ok(random.hue >= 0 && random.hue < 1);
    assert.ok(random.saturation >= 0.25 && random.saturation <= 1);

    assert.deepEqual(resolveColor('white', rng), { type: 'white' });

    const ranged = resolveColor({ hue: [0.6, 0.75], saturation: 0.5 }, rng);
    assert.equal(ranged.type, 'hsl');
    assert.ok(ranged.hue >= 0.6 && ranged.hue <= 0.75);
    assert.equal(ranged.saturation, 0.5);
  });

  it('converts HSL primaries to RGB', () => {
    assert.deepEqual(hslToRgb(0, 1, 0.5), [255, 0, 0]);
    assert.deepEqual(hslToRgb(1 / 3, 1, 0.5), [0, 255, 0]);
    assert.deepEqual(hslToRgb(2 / 3, 1, 0.5), [0, 0, 255]);
    assert.deepEqual(hslToRgb(0, 0, 0.5), [128, 128, 128]);
  });

  it('recolors mid-lightness pixels and leaves outlines alone', async () => {
    const input = await sharp({
      create: { width: 3, height: 1, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([
        { input: await pixel(0, 0, 0, 255), left: 0, top: 0 },
        { input: await pixel(180, 180, 180, 255), left: 1, top: 0 },
        { input: await pixel(255, 255, 255, 255), left: 2, top: 0 },
      ])
      .png()
      .toBuffer();

    const output = await applyColor(input, { type: 'hsl', hue: 0, saturation: 1 });
    const { data } = await sharp(output).raw().toBuffer({ resolveWithObject: true });

    assert.deepEqual([...data.subarray(0, 3)], [0, 0, 0]);
    assert.ok(data[4] > data[5] && data[4] > data[6]);
    assert.deepEqual([...data.subarray(8, 11)], [255, 255, 255]);
  });

  it('keeps line art dark on light and transparent backgrounds', async () => {
    const input = await pixel(0, 0, 0, 255);
    for (const background of ['#ffffff', 'transparent']) {
      const output = await applyColor(input, { type: 'white' }, background);
      const { data } = await sharp(output).raw().toBuffer({ resolveWithObject: true });
      assert.deepEqual([...data.subarray(0, 3)], [0, 0, 0]);
    }
  });

  it('inverts line art on dark backgrounds', async () => {
    const input = await pixel(0, 0, 0, 255);
    const output = await applyColor(input, { type: 'white' }, '#111111');
    const { data } = await sharp(output).raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([...data.subarray(0, 3)], [255, 255, 255]);
  });

  it('recolors classic-theme fills and leaves outlines alone', async () => {
    const input = await sharp({
      create: { width: 2, height: 1, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    })
      .composite([
        { input: await pixel(0, 0, 0, 255), left: 0, top: 0 },
        { input: await pixel(143, 208, 79, 255), left: 1, top: 0 },
      ])
      .png()
      .toBuffer();

    const output = await applyColor(input, { type: 'fill', red: 20, green: 40, blue: 200 });
    const { data } = await sharp(output).raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([...data.subarray(0, 3)], [0, 0, 0]);
    assert.deepEqual([...data.subarray(4, 7)], [20, 40, 200]);
  });

  it('leaves default saturation unchanged unless an option is passed', () => {
    const first = resolveColor('random', createRng(5));
    const second = resolveColor('random', createRng(5));
    assert.equal(first.saturation, second.saturation);
    assert.ok(first.saturation >= 0.25 && first.saturation <= 1);

    const boosted = resolveColor('random', createRng(5), 0.9);
    assert.equal(boosted.saturation, 0.9);
  });
});

async function pixel(r, g, b, alpha) {
  return sharp({
    create: {
      width: 1,
      height: 1,
      channels: 4,
      background: { r, g, b, alpha: alpha / 255 },
    },
  }).png().toBuffer();
}
