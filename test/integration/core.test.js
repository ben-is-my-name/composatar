import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import composatar, { createComposatar } from '../../dist/core.js';
import { decodePng, isPng } from '../../dist/png.js';
import { solidPng } from '../helpers.js';

describe('portable core', () => {
  it('renders built-in themes without Node filesystem loading', async () => {
    const image = await composatar.avatar('default123');
    assert.equal(isPng(image), true);
    const decoded = await decodePng(image);
    assert.equal(decoded.width, 120);
    assert.equal(decoded.height, 120);
  });

  it('loads an in-memory theme definition', async () => {
    const avatars = createComposatar({ builtins: false });
    await avatars.load({
      name: 'memory',
      width: 16,
      height: 16,
      layers: [{ name: 'body', variants: ['dot'], assets: { dot: await solidPng('#88cc44') } }],
    });
    const image = await avatars.avatar('seed', { theme: 'memory' });
    const decoded = await decodePng(image);
    assert.equal(decoded.width, 16);
  });
});
