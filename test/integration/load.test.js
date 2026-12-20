import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { createComposatar } from '../../dist/index.js';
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
    await writeThemePackage(path.join(dir, 'node_modules', 'composatar-theme-blocks'), 'composatar-theme-blocks', {
      ...definition,
      name: 'packed-blocks',
    }, assets);

    const composatar = createComposatar({ builtins: false });
    await composatar.load(path.join(dir, 'blocks'));
    await composatar.load(pathToFileURL(path.join(dir, 'blocks', 'theme.json')));
    await composatar.load('composatar-theme-blocks', { paths: [dir] });
    await composatar.load({
      name: 'memory-blocks',
      width: 16,
      height: 16,
      layers: [
        { name: 'body', variants: ['only'], assets: { only: assets['body_1.png'] } },
      ],
    });

    assert.deepEqual(await composatar.listThemes(), ['blocks', 'memory-blocks', 'packed-blocks']);

    for (const theme of ['blocks', 'packed-blocks', 'memory-blocks']) {
      const image = await composatar.avatar('seed', { theme });
      assert.equal(isPng(image), true);
      const meta = await sharp(image).metadata();
      assert.equal(meta.width, 16);
    }
  });

  it('throws when a requested theme is missing', async () => {
    const composatar = createComposatar();
    await assert.rejects(() => composatar.avatar('seed', { theme: 'nope' }), ThemeNotFoundError);
  });
});
