import { access, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ThemeNotFoundError, ThemeValidationError } from './errors.js';
import type {
  LoadedLayer,
  LoadedTheme,
  LoadOptions,
  ThemeDefinition,
  ThemeLayerDefinition,
  ThemeModule,
  ThemeSource,
  VariantId,
} from './types.js';

const SAFE_NAME = /^[A-Za-z0-9._-]+$/;
const builtinsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'themes');

export const builtinThemeNames = ['lemm', 'classic'] as const;

export function builtinThemePath(name: string): string {
  return path.join(builtinsDir, name);
}

export async function loadThemeSource(source: ThemeSource, options: LoadOptions = {}): Promise<LoadedTheme> {
  if (source instanceof URL) {
    return loadThemeSource(fileURLToPath(source), options);
  }

  if (typeof source === 'string') {
    return loadThemeFromString(source, options);
  }

  return loadThemeDefinition(unwrapTheme(source));
}

export async function loadBuiltinThemes(): Promise<LoadedTheme[]> {
  return Promise.all(builtinThemeNames.map((name) => loadThemeFromDirectory(builtinThemePath(name), name)));
}

async function loadThemeFromString(source: string, options: LoadOptions): Promise<LoadedTheme> {
  const paths = options.paths ?? [process.cwd()];

  if (await exists(source)) {
    return loadThemeFromPath(path.resolve(source));
  }

  for (const base of paths) {
    const candidate = path.resolve(base, source);
    if (await exists(candidate)) {
      return loadThemeFromPath(candidate);
    }
  }

  if (isPathLike(source)) {
    throw new ThemeNotFoundError(source);
  }

  return loadThemeFromPackage(source, paths);
}

async function loadThemeFromPackage(name: string, paths: string[]): Promise<LoadedTheme> {
  const packageDir = resolvePackageDir(name, paths);
  const manifest = await readJson(path.join(packageDir, 'package.json')) as {
    composatar?: string | { theme?: string; themes?: string[] };
    main?: string;
  };

  const configured = manifest.composatar;
  if (typeof configured === 'string') {
    return loadThemeFromPath(path.resolve(packageDir, configured));
  }
  if (configured?.theme) {
    return loadThemeFromPath(path.resolve(packageDir, configured.theme));
  }
  if (configured?.themes?.[0]) {
    return loadThemeFromPath(path.resolve(packageDir, configured.themes[0]));
  }
  if (await exists(path.join(packageDir, 'theme.json'))) {
    return loadThemeFromDirectory(packageDir, name);
  }
  if (manifest.main) {
    return loadThemeFromPath(path.resolve(packageDir, manifest.main));
  }

  throw new ThemeValidationError(`Package "${name}" does not export a composatar theme`);
}

async function loadThemeFromPath(target: string): Promise<LoadedTheme> {
  const info = await stat(target).catch((cause) => {
    throw new ThemeNotFoundError(target, { cause });
  });

  if (info.isDirectory()) {
    return loadThemeFromDirectory(target, path.basename(target));
  }

  if (target.endsWith('.json')) {
    const definition = await readJson(target) as ThemeDefinition;
    return loadThemeDefinition(definition, path.dirname(target));
  }

  const imported = await import(pathToFileURL(target).href) as ThemeModule;
  return loadThemeDefinition(unwrapTheme(imported), path.dirname(target));
}

async function loadThemeFromDirectory(directory: string, fallbackName: string): Promise<LoadedTheme> {
  const themeJson = path.join(directory, 'theme.json');
  if (await exists(themeJson)) {
    const definition = await readJson(themeJson) as ThemeDefinition;
    return loadThemeDefinition({ ...definition, name: definition.name ?? fallbackName }, directory);
  }

  const modulePath = await firstExisting([
    path.join(directory, 'theme.js'),
    path.join(directory, 'index.js'),
  ]);
  if (modulePath) {
    return loadThemeFromPath(modulePath);
  }

  throw new ThemeValidationError(`No theme.json found in ${directory}`);
}

export async function loadThemeDefinition(definition: ThemeDefinition, root?: string): Promise<LoadedTheme> {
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
  const backgroundImage = await readOptionalImage(background.image, root);
  const layers = await Promise.all(definition.layers.map((layer) => loadLayer(definition.name, layer, root)));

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

async function loadLayer(themeName: string, layer: ThemeLayerDefinition, root?: string): Promise<LoadedLayer> {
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
      if (Buffer.isBuffer(asset)) return asset;
      if (typeof asset === 'string') {
        return readFile(resolveAssetPath(asset, root));
      }
      if (!root) {
        throw new ThemeValidationError(`Theme "${themeName}" is missing asset ${layer.name}_${key}`);
      }
      const filePath = path.join(root, `${layer.name}_${key}.png`);
      try {
        return await readFile(filePath);
      } catch (cause) {
        throw new ThemeValidationError(`Missing theme part ${filePath}`, { cause });
      }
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

function normalizeBackground(background: ThemeDefinition['background']): { color: string; image?: string | Buffer } {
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

async function readOptionalImage(image: string | Buffer | undefined, root?: string): Promise<Buffer | null> {
  if (!image) return null;
  if (Buffer.isBuffer(image)) return image;
  const filePath = resolveAssetPath(image, root);
  if (!(await exists(filePath))) return null;
  return readFile(filePath);
}

function unwrapTheme(source: ThemeDefinition | ThemeModule): ThemeDefinition {
  if ('layers' in source && Array.isArray(source.layers)) {
    return source;
  }
  const module = source as ThemeModule;
  if (module.theme) return module.theme;
  if (module.default) return module.default;
  throw new ThemeValidationError('Theme module must export a theme definition');
}

function resolvePackageDir(name: string, paths: string[]): string {
  for (const base of paths) {
    for (const candidate of [path.join(base, name), path.join(base, 'node_modules', name)]) {
      if (existsSync(path.join(candidate, 'package.json'))) {
        return candidate;
      }
    }
  }

  const require = createRequire(pathToFileURL(path.join(paths[0] ?? process.cwd(), 'noop.js')));
  try {
    return path.dirname(require.resolve(`${name}/package.json`, { paths }));
  } catch {
    try {
      let current = path.dirname(require.resolve(name, { paths }));
      while (current !== path.dirname(current)) {
        if (existsSync(path.join(current, 'package.json'))) {
          return current;
        }
        current = path.dirname(current);
      }
    } catch (cause) {
      throw new ThemeNotFoundError(name, { cause });
    }
  }
  throw new ThemeNotFoundError(name);
}

function resolveAssetPath(asset: string, root?: string): string {
  if (path.isAbsolute(asset)) return asset;
  if (!root) {
    throw new ThemeValidationError(`Relative asset "${asset}" requires a theme directory`);
  }
  return path.join(root, asset);
}

function isPathLike(value: string): boolean {
  return value.startsWith('.') || value.startsWith('/') || value.startsWith('file:') || value.includes('\\') || value.includes('/');
}

async function readJson(filePath: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(filePath, 'utf8'));
  } catch (cause) {
    throw new ThemeValidationError(`Unable to read ${filePath}`, { cause });
  }
}

async function firstExisting(filePaths: string[]): Promise<string | null> {
  for (const filePath of filePaths) {
    if (await exists(filePath)) return filePath;
  }
  return null;
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}
