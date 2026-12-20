import { applyColorToRaster, isTransparentBackground, parseBackgroundRgb } from './color.js';
import { ThemeValidationError } from './errors.js';
import { decodePng, encodePng } from './png.js';
import { compositeOver, createRaster, flatten, resizeLanczos, type Raster, type Rgba } from './raster.js';
import type { Bytes } from './bytes.js';
import type { AvatarPlan, LoadedTheme } from './types.js';

export async function renderAvatar(theme: LoadedTheme, plan: AvatarPlan, size?: number): Promise<Bytes> {
  const canvas = await createCanvas(theme, plan.background);

  for (const planned of plan.layers) {
    const layer = theme.layers.find((entry) => entry.name === planned.name);
    if (!layer) {
      throw new ThemeValidationError(`Theme "${theme.name}" is missing layer "${planned.name}"`);
    }
    const image = applyColorToRaster(
      await decodePng(await layer.read(planned.variant)),
      planned.color,
      plan.background,
    );
    compositeOver(canvas, image);
  }

  if (!isTransparentBackground(plan.background)) {
    flatten(canvas, parseBackground(plan.background));
  }

  let image: Raster = canvas;
  if (size != null) {
    if (!Number.isFinite(size) || size < 1) {
      throw new ThemeValidationError('size must be a positive number');
    }
    const pixels = Math.round(size);
    if (pixels !== theme.width || pixels !== theme.height) {
      image = resizeLanczos(canvas, pixels, pixels);
    }
  }

  return encodePng(image);
}

async function createCanvas(theme: LoadedTheme, background: string): Promise<Raster> {
  const canvas = createRaster(theme.width, theme.height, parseBackground(background));

  if (theme.backgroundImage && !isTransparentBackground(background)) {
    compositeOver(canvas, await decodePng(theme.backgroundImage));
  }

  return canvas;
}

function parseBackground(background: string): Rgba {
  if (isTransparentBackground(background)) {
    return { r: 0, g: 0, b: 0, alpha: 0 };
  }
  const rgb = parseBackgroundRgb(background) ?? [255, 255, 255];
  return { r: rgb[0], g: rgb[1], b: rgb[2], alpha: 1 };
}
