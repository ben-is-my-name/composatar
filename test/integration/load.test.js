import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { createGenava } from '../../dist/index.js';
import { ThemeNotFoundError } from '../../dist/errors.js';
import { isPng, makeTempDir, solidPng, writeThemeDirectory, writeThemePackage } from '../helpers.js';

describe('theme.load', () => {
  it('loads themes from a directory, file URL, package, and object', async () => {
    const dir = await makeTempDir();
    const definition = {
      name: 'blocks',
      width: 16,
      height: 16,
      layers: [
        { name: 'body', variants: 1 },
        { name: 'eyes', variants: 1 },
      ],
    };
    const assets = {
      'body_1.png': await solidPng('#336699', 16),
      'eyes_1.png': await solidPng('#ffffff', 16),
    };

    await writeThemeDirectory(path.join(dir, 'blocks'), definition, assets);
    await writeThemePackage(path.join(dir, 'node_modules', 'genava-theme-blocks'), 'genava-theme-blocks', {
      ...definition,
      name: 'packed-blocks',
    }, assets);

    const genava = createGenava({ builtins: false });
    await genava.load(path.join(dir, 'blocks'));
    await genava.load(pathToFileURL(path.join(dir, 'blocks', 'theme.json')));
    await genava.load('genava-theme-blocks', { paths: [dir] });
    await genava.load({
      name: 'memory-blocks',
      width: 16,
      height: 16,
      layers: [
        { name: 'body', variants: ['only'], assets: { only: assets['body_1.png'] } },
      ],
    });

    assert.deepEqual(await genava.listThemes(), ['blocks', 'memory-blocks', 'packed-blocks']);

    for (const theme of ['blocks', 'packed-blocks', 'memory-blocks']) {
      const image = await genava.avatar('seed', { theme });
      assert.equal(isPng(image), true);
      const meta = await sharp(image).metadata();
      assert.equal(meta.width, 16);
    }
  });

  it('throws when a requested theme is missing', async () => {
    const genava = createGenava();
    await assert.rejects(() => genava.avatar('seed', { theme: 'nope' }), ThemeNotFoundError);
  });
});
