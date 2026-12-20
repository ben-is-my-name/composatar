import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';
import { decodePng, encodePng } from '../../dist/png.js';
import { createRaster } from '../../dist/raster.js';

describe('png', () => {
  it('round-trips an RGBA raster', async () => {
    const raster = createRaster(2, 2, { r: 12, g: 34, b: 56, alpha: 0.5 });
    raster.data.set([255, 0, 0, 255], 0);
    const decoded = await decodePng(await encodePng(raster));
    assert.equal(decoded.width, 2);
    assert.equal(decoded.height, 2);
    assert.deepEqual([...decoded.data.subarray(0, 4)], [255, 0, 0, 255]);
    assert.deepEqual([...decoded.data.subarray(4, 8)], [12, 34, 56, 128]);
  });

  it('decodes a built-in theme part', async () => {
    const decoded = await decodePng(await readFile(new URL('../../themes/lemm/body_1.png', import.meta.url)));
    assert.equal(decoded.width, 120);
    assert.equal(decoded.height, 120);
    assert.equal(decoded.data.length, 120 * 120 * 4);
  });
});
