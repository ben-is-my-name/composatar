# composatar

Generate a deterministic composite avatar from a seed. A theme supplies layered parts; composatar selects those parts from the seed and renders a PNG.

The npm package is `@baronvoninternet/composatar`. It is a general avatar generator. Themes decide what the parts look like. The source repository is [innerdvations/composatar](https://github.com/innerdvations/composatar). The renderer is portable JavaScript, so the same package runs in Node, browsers, and other modern runtimes. Two themes ship with it:

- `lemm` is the default. It uses Katherine Garner's hand-drawn MonsterID parts, with seeded HSL colorization.
- `classic` uses Andreas Gohr's MonsterID parts, with a seed-based body color.

## Example avatars

### lemm theme

![a232h42h](themes/lemm/examples/a232h42h.png)
![bododo](themes/lemm/examples/bododo.png)
![yar](themes/lemm/examples/yar.png)

### classic theme

![default123](themes/classic/examples/default123.png)
![ff213](themes/classic/examples/ff213.png)

### transparent and dark backgrounds

Transparent examples have no fill, so they take on the page background.

![yar on a transparent background](themes/lemm/examples/yar-transparent.png)
![yar on a dark background](themes/lemm/examples/yar-dark.png)
![alice on a transparent background](themes/lemm/examples/alice-transparent.png)
![alice on a dark background](themes/lemm/examples/alice-dark.png)
![default123 on a transparent background](themes/classic/examples/default123-transparent.png)
![default123 on a dark background](themes/classic/examples/default123-dark.png)

## Installation

```bash
npm install @baronvoninternet/composatar
```

The default Node entry needs Node.js 20 or newer. Browser and edge builds can import the portable core.

From a clone of this repository:

```bash
pnpm install
pnpm build
```

## Usage

```js
import { writeFile } from 'node:fs/promises';
import composatar from '@baronvoninternet/composatar';

const image = await composatar.avatar('alice@example.com', {
  size: 128,
  background: '#ffffff',
});

await writeFile('./avatarcache/alice.png', image);
```

In a browser or another runtime without a filesystem, import the portable core and load in-memory theme assets:

```js
import composatar from '@baronvoninternet/composatar/core';

const image = await composatar.avatar('alice@example.com', {
  size: 128,
  background: '#ffffff',
});
```

Create an isolated instance when you want your own defaults or theme set:

```js
import { createComposatar } from '@baronvoninternet/composatar';

const avatars = createComposatar({ theme: 'classic', size: 96 });
const image = await avatars.avatar('bob');
```

`plan()` returns the selected parts and colors without rendering, which is useful for debugging or caching keys:

```js
const plan = await composatar.plan('alice@example.com');
```

### Options

| Option | Default | Description |
| --- | --- | --- |
| `theme` | `"lemm"` | Registered theme name |
| `background` | `"#ffffff"` | Background color, or `"transparent"` |
| `size` | theme size | Output width and height in pixels |
| `saturation` | theme default | Optional saturation override, as `0-1` or `{ min, max }` |

Lemm keeps its original saturation range unless `saturation` is set. Parts marked `"white"` stay dark line art on light or transparent backgrounds, and invert to light ink on dark backgrounds.

The classic theme recolors each body from the seed, so the same body shape can appear in different colors.

The same seed, theme, and options always produce the same PNG. Seeds are hashed with SHA-256, so avatars from the earlier MD5-based release will not match. Cache generated files if you serve the same seed often.

## Loading themes

On Node, `load()` registers a theme from a package name, directory, file URL, module, or in-memory definition. The portable core accepts modules and in-memory definitions:

```js
import { createComposatar } from '@baronvoninternet/composatar';

const avatars = createComposatar();

await avatars.load('composatar-theme-robots');
await avatars.load('./themes/sketch');
await avatars.load({
  name: 'badge',
  width: 64,
  height: 64,
  layers: [
    {
      name: 'mark',
      variants: ['dot'],
      assets: { dot: pngBuffer },
    },
  ],
});

const image = await avatars.avatar('alice', { theme: 'badge' });
```

A theme package can point at its definition from `package.json`:

```json
{
  "name": "composatar-theme-robots",
  "composatar": {
    "theme": "./theme.json"
  }
}
```

## Theme format

A theme directory contains `theme.json` and PNG files named `{layer}_{variant}.png`.

```json
{
  "name": "sketch",
  "width": 120,
  "height": 120,
  "palette": {
    "body": "random",
    "white": "white"
  },
  "layers": [
    { "name": "body", "variants": 8, "color": "body" },
    { "name": "eyes", "variants": ["round", "wide"] }
  ]
}
```

`variants` can be a count or an explicit list. Palette values may be `"random"`, `"fill"`, `"white"`, or a hue range such as `{ "hue": [0.6, 0.75] }`.

See `themes/lemm/theme.json` and `themes/classic/theme.json` for the built-in themes.

## CLI

```bash
npx @baronvoninternet/composatar some-user-id --size 120 --out avatar.png
npx @baronvoninternet/composatar some-user-id --theme classic --out classic.png
npx @baronvoninternet/composatar some-user-id --background transparent --out avatar.png
npx @baronvoninternet/composatar some-user-id --saturation 0.9 --out avatar.png
npx @baronvoninternet/composatar some-user-id --load ./themes/sketch --theme sketch --out sketch.png
```

## Development

```bash
pnpm install
pnpm test
```

## License

MIT. See [LICENSE](LICENSE).

## Credits

- [Andreas Gohr](http://www.splitbrain.org/personal) for the original PHP MonsterID library and concept.
- [Gabriele D'arrigo](https://github.com/gabrieledarrigo) for the Node.js conversion this was based on.
- [Katherine Garner](http://kathgarner.com/) for the hand-drawn "Lemm" monster theme.
- [Scott Sherrill-Mix](http://scott.sherrillmix.com/) for the WordPress MonsterID colorization rules used by the Lemm theme.
