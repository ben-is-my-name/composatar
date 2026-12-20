import { isBytes, type Bytes } from './bytes.js';
import { ThemeValidationError } from './errors.js';
import type {
  AssetReader,
  LoadedLayer,
  LoadedTheme,
  ThemeDefinition,
  ThemeLayerDefinition,
  ThemeModule,
  VariantId,
} from './types.js';

const SAFE_NAME = /^[A-Za-z0-9._-]+$/;

export const builtinThemeNames = ['lemm', 'classic'] as const;

export async function loadThemeDefinition(
  definition: ThemeDefinition,
  reader?: AssetReader,
): Promise<LoadedTheme> {
  if (!definition || typeof definition !== 'object') {
    throw new ThemeValidationError('Theme definition must be an object');
  }
  if (!definition.name || !SAFE_NAME.test(definition.name)) {
    throw new ThemeValidationError('Theme name must use letters, numbers, dots, underscores, or hyphens');
  }
  if (!Array.isArray(definition.layers) || definition.layers.length === 0) {
    throw new ThemeValidationError(`Theme "${definition.name}" must declare at least one layer`);
  }

  const width = Number(definition.width ?? 120);
  const height = Number(definition.height ?? 120);
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new ThemeValidationError(`Theme "${definition.name}" has an invalid size`);
  }

  const background = normalizeBackground(definition.background);
  const backgroundImage = await readOptionalImage(background.image, reader);
  const layers = await Promise.all(definition.layers.map((layer) => loadLayer(definition.name, layer, reader)));

  return {
    name: definition.name,
    author: definition.author,
    version: definition.version,
    width,
    height,
    backgroundColor: background.color,
    backgroundImage,
    palette: definition.palette ?? null,
    layers,
  };
}

export function unwrapTheme(source: ThemeDefinition | ThemeModule): ThemeDefinition {
  if ('layers' in source && Array.isArray(source.layers)) {
    return source;
  }
  const module = source as ThemeModule;
  if (module.theme) return module.theme;
  if (module.default) return module.default;
  throw new ThemeValidationError('Theme module must export a theme definition');
}

async function loadLayer(
  themeName: string,
  layer: ThemeLayerDefinition,
  reader?: AssetReader,
): Promise<LoadedLayer> {
  if (!layer?.name || !SAFE_NAME.test(layer.name)) {
    throw new ThemeValidationError(`Theme "${themeName}" has an invalid layer name`);
  }

  const variants = expandVariants(layer.variants, themeName, layer.name);
  const assets = layer.assets ?? {};

  return {
    name: layer.name,
    variants,
    color: layer.color ?? null,
    async read(variant: VariantId) {
      const key = String(variant);
      const asset = assets[key];
      if (isBytes(asset)) return asset;
      if (typeof asset === 'string') {
        return readRequiredAsset(asset, reader, themeName, layer.name, key);
      }
      return readRequiredAsset(`${layer.name}_${key}.png`, reader, themeName, layer.name, key);
    },
  };
}

function expandVariants(variants: ThemeLayerDefinition['variants'], themeName: string, layerName: string): VariantId[] {
  if (typeof variants === 'number') {
    if (!Number.isInteger(variants) || variants < 1) {
      throw new ThemeValidationError(`Theme "${themeName}" layer "${layerName}" has an invalid variant count`);
    }
    return Array.from({ length: variants }, (_, index) => index + 1);
  }
  if (!Array.isArray(variants) || variants.length === 0) {
    throw new ThemeValidationError(`Theme "${themeName}" layer "${layerName}" must declare variants`);
  }
  for (const variant of variants) {
    if (!SAFE_NAME.test(String(variant))) {
      throw new ThemeValidationError(`Theme "${themeName}" layer "${layerName}" has an unsafe variant`);
    }
  }
  return variants;
}

function normalizeBackground(background: ThemeDefinition['background']): { color: string; image?: string | Bytes } {
  if (!background) return { color: '#ffffff' };
  if (typeof background === 'string') {
    if (background.endsWith('.png')) return { color: '#ffffff', image: background };
    return { color: background };
  }
  return {
    color: background.color ?? '#ffffff',
    image: background.image,
  };
}

async function readOptionalImage(image: string | Bytes | undefined, reader?: AssetReader): Promise<Bytes | null> {
  if (!image) return null;
  if (isBytes(image)) return image;
  if (!reader) return null;
  try {
    return await reader(image);
  } catch {
    return null;
  }
}

async function readRequiredAsset(
  asset: string,
  reader: AssetReader | undefined,
  themeName: string,
  layerName: string,
  key: string,
): Promise<Bytes> {
  if (!reader) {
    throw new ThemeValidationError(`Theme "${themeName}" is missing asset ${layerName}_${key}`);
  }
  try {
    return await reader(asset);
  } catch (cause) {
    throw new ThemeValidationError(`Missing theme part ${asset}`, { cause });
  }
}
