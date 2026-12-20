import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';
import { ThemeNotFoundError, ThemeValidationError } from '../../dist/errors.js';
import { loadThemeDefinition, loadThemeSource } from '../../dist/theme.js';
import { makeTempDir, solidPng, writeThemeDirectory, writeThemePackage } from '../helpers.js';

describe('theme loading', () => {
  it('loads a theme definition from memory', async () => {
    const body = await solidPng('#88cc44');
    const theme = await loadThemeDefinition({
      name: 'memory',
      width: 16,
      height: 16,
      layers: [{ name: 'body', variants: ['dot'], assets: { dot: body } }],
    });

    assert.equal(theme.name, 'memory');
    assert.deepEqual(theme.layers[0].variants, ['dot']);
    assert.equal((await theme.layers[0].read('dot')).equals(body), true);
  });

  it('expands numeric variant counts', async () => {
    const theme = await loadThemeDefinition({
      name: 'counted',
      layers: [{
        name: 'body',
        variants: 3,
        assets: {
          1: await solidPng('#111111'),
          2: await solidPng('#222222'),
          3: await solidPng('#333333'),
        },
      }],
    });
    assert.deepEqual(theme.layers[0].variants, [1, 2, 3]);
  });

  it('loads a theme directory and package', async () => {
    const dir = await makeTempDir();
    const definition = {
      name: 'disk',
      width: 16,
      height: 16,
      layers: [{ name: 'body', variants: 1 }],
    };
    const assets = { 'body_1.png': await solidPng('#abcdef') };
    await writeThemeDirectory(path.join(dir, 'disk'), definition, assets);
    await writeThemePackage(path.join(dir, 'composatar-theme-disk'), 'composatar-theme-disk', { ...definition, name: 'packed' }, assets);

    const fromDir = await loadThemeSource(path.join(dir, 'disk'));
    const fromPackage = await loadThemeSource('composatar-theme-disk', { paths: [dir] });

    assert.equal(fromDir.name, 'disk');
    assert.equal(fromPackage.name, 'packed');
  });

  it('rejects invalid themes and missing sources', async () => {
    await assert.rejects(() => loadThemeDefinition({ name: 'bad name', layers: [] }), ThemeValidationError);
    await assert.rejects(() => loadThemeDefinition({ name: 'empty', layers: [] }), ThemeValidationError);
    await assert.rejects(() => loadThemeSource('./definitely-missing-theme'), ThemeNotFoundError);
  });
});
