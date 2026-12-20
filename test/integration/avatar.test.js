import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import sharp from 'sharp';
import composatar, { createComposatar } from '../../dist/index.js';
import { isPng } from '../helpers.js';

describe('avatar generation', () => {
  it('renders the built-in lemm theme by default', async () => {
    const image = await composatar.avatar('default123');
    const plan = await composatar.plan('default123');
    assert.equal(plan.theme, 'lemm');
    assert.equal(isPng(image), true);
    const meta = await sharp(image).metadata();
    assert.equal(meta.width, 120);
    assert.equal(meta.height, 120);
    assert.equal(meta.format, 'png');
  });

  it('renders the classic theme when requested', async () => {
    const image = await composatar.avatar('default123', { theme: 'classic' });
    const plan = await composatar.plan('default123', { theme: 'classic' });
    assert.equal(plan.theme, 'classic');
    assert.equal(isPng(image), true);
  });

  it('seeds classic-theme body color independently of body shape', async () => {
    const first = await composatar.plan('default-a', { theme: 'classic' });
    const second = await composatar.plan('default-b', { theme: 'classic' });
    assert.equal(first.palette.body.type, 'fill');
    assert.equal(second.palette.body.type, 'fill');

    const seen = new Map();
    let pair = null;
    for (let i = 0; i < 80 && !pair; i += 1) {
      const plan = await composatar.plan(`body-color-${i}`, { theme: 'classic' });
      const body = plan.layers.find((layer) => layer.name === 'body');
      const previous = seen.get(body.variant);
      if (previous) {
        pair = [previous, plan.palette.body];
      } else {
        seen.set(body.variant, plan.palette.body);
      }
    }
    assert.ok(pair, 'expected two seeds to share a body shape');
    assert.notDeepEqual(
      [pair[0].red, pair[0].green, pair[0].blue],
      [pair[1].red, pair[1].green, pair[1].blue],
    );
  });

  it('renders a colorized lemm avatar on a white background', async () => {
    const image = await composatar.avatar('a232h42h', { theme: 'lemm' });
    const { data, info } = await sharp(image).raw().toBuffer({ resolveWithObject: true });
    let colorful = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      const red = data[i];
      const green = data[i + 1];
      const blue = data[i + 2];
      if (Math.max(red, green, blue) - Math.min(red, green, blue) > 20) colorful += 1;
    }
    assert.ok(colorful > 200, `expected a colorized monster, saw ${colorful} colorful pixels`);
    assert.deepEqual([data[0], data[1], data[2]], [255, 255, 255]);
  });

  it('is deterministic and seed-sensitive', async () => {
    const first = await composatar.avatar('same-seed', { theme: 'lemm' });
    const second = await composatar.avatar('same-seed', { theme: 'lemm' });
    const other = await composatar.avatar('other-seed', { theme: 'lemm' });
    assert.equal(first.equals(second), true);
    assert.equal(first.equals(other), false);
  });

  it('resizes and supports transparent backgrounds', async () => {
    const resized = await composatar.avatar('sized', { size: 64 });
    const resizedMeta = await sharp(resized).metadata();
    assert.equal(resizedMeta.width, 64);
    assert.equal(resizedMeta.height, 64);

    const transparent = await composatar.avatar('ghost', { background: 'transparent' });
    const { data } = await sharp(transparent).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(data[3], 0);

    const lemm = await composatar.avatar('ghost', { theme: 'lemm', background: 'transparent' });
    const lemmRaw = await sharp(lemm).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(lemmRaw.data[3], 0);
  });

  it('keeps default saturation unless the option is passed', async () => {
    const normal = await composatar.plan('sat-seed', { theme: 'lemm' });
    const boosted = await composatar.plan('sat-seed', { theme: 'lemm', saturation: 0.95 });
    assert.ok(normal.palette.body.saturation >= 0.25 && normal.palette.body.saturation <= 1);
    assert.equal(boosted.palette.body.saturation, 0.95);
    assert.deepEqual(
      normal.layers.map((layer) => layer.variant),
      boosted.layers.map((layer) => layer.variant),
    );
  });

  it('keeps concurrent renders independent', async () => {
    const [first, second, again] = await Promise.all([
      composatar.avatar('one', { theme: 'lemm' }),
      composatar.avatar('two', { theme: 'lemm' }),
      composatar.avatar('one', { theme: 'lemm' }),
    ]);
    assert.equal(first.equals(again), true);
    assert.equal(first.equals(second), false);
  });

  it('uses constructor defaults', async () => {
    const custom = createComposatar({ theme: 'lemm', size: 48, background: '#112233' });
    const image = await custom.avatar('defaults');
    const meta = await sharp(image).metadata();
    assert.equal(meta.width, 48);
    const { data } = await sharp(image).raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([data[0], data[1], data[2]], [0x11, 0x22, 0x33]);
  });
});
