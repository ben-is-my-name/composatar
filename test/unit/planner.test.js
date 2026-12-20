import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Composatar } from '../../dist/index.js';
import { planAvatar } from '../../dist/planner.js';
import { loadThemeDefinition } from '../../dist/theme.js';
import { solidPng } from '../helpers.js';

describe('planner', () => {
  it('selects the same parts for the same seed', async () => {
    const composatar = new Composatar();
    const first = await composatar.plan('repeat-me', { theme: 'lemm' });
    const second = await composatar.plan('repeat-me', { theme: 'lemm' });
    assert.deepEqual(first, second);
  });

  it('selects different parts for different seeds', async () => {
    const composatar = new Composatar();
    const first = await composatar.plan('alpha');
    const second = await composatar.plan('beta');
    assert.notDeepEqual(first.layers, second.layers);
  });

  it('keeps part selection independent from palette rolls', async () => {
    const body = await solidPng('#cccccc');
    const theme = await loadThemeDefinition({
      name: 'tint',
      palette: { body: 'random', accent: 'random' },
      layers: [
        { name: 'body', variants: ['a', 'b', 'c'], color: 'body', assets: { a: body, b: body, c: body } },
        { name: 'mark', variants: ['x', 'y'], color: 'accent', assets: { x: body, y: body } },
      ],
    });

    const plan = await planAvatar(theme, 'palette-seed');
    const again = await planAvatar(theme, 'palette-seed');
    assert.deepEqual(plan.layers.map((layer) => layer.variant), again.layers.map((layer) => layer.variant));
    assert.equal(plan.layers[0].color?.type, 'hsl');
    assert.ok(plan.palette.body);
    assert.ok(plan.palette.accent);
  });

  it('maps variant-specific colors', async () => {
    const body = await solidPng('#cccccc');
    const theme = await loadThemeDefinition({
      name: 'mapped',
      palette: { body: 'random', white: 'white' },
      layers: [{
        name: 'arms',
        variants: ['plain', 'pale'],
        color: { white: ['pale'] },
        assets: { plain: body, pale: body },
      }],
    });

    const paleTheme = {
      ...theme,
      layers: [{
        ...theme.layers[0],
        variants: ['pale'],
      }],
    };
    const plan = await planAvatar(paleTheme, 'white-arms');
    assert.deepEqual(plan.layers[0].color, { type: 'white' });
  });
});
