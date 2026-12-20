import { createRng, pick, seedFromString } from './rng.js';
import { resolveColor } from './color.js';
import type { AvatarPlan, LayerColor, LoadedTheme, PlannedLayer, ResolvedColor, SaturationOption, VariantId } from './types.js';

export async function planAvatar(
  theme: LoadedTheme,
  seed: string | number,
  background?: string,
  saturation?: SaturationOption,
): Promise<AvatarPlan> {
  const numericSeed = await seedFromString(seed);
  const palette = buildPalette(theme, numericSeed, saturation);
  const rng = createRng(numericSeed);
  const layers: PlannedLayer[] = theme.layers.map((layer) => {
    const variant = pick(rng, layer.variants);
    return {
      name: layer.name,
      variant,
      color: colorForVariant(layer.color, variant, palette),
    };
  });

  return {
    seed: String(seed),
    theme: theme.name,
    width: theme.width,
    height: theme.height,
    background: background ?? theme.backgroundColor,
    saturation,
    palette,
    layers,
  };
}

function buildPalette(
  theme: LoadedTheme,
  seed: number,
  saturation?: SaturationOption,
): Record<string, ResolvedColor> {
  if (!theme.palette) return {};
  const rng = createRng(seed);
  const palette: Record<string, ResolvedColor> = {};
  for (const [name, spec] of Object.entries(theme.palette)) {
    palette[name] = resolveColor(spec, rng, saturation);
  }
  return palette;
}

function colorForVariant(
  color: LayerColor | null,
  variant: VariantId,
  palette: Record<string, ResolvedColor>,
): ResolvedColor | null {
  if (!color) return null;
  if (typeof color === 'string') return palette[color] ?? null;

  const wanted = String(variant);
  for (const [name, variants] of Object.entries(color)) {
    if (variants.some((entry) => String(entry) === wanted)) {
      return palette[name] ?? null;
    }
  }
  return null;
}
