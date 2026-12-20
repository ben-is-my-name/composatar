import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { decodePng, encodePng, isPng as isPngBytes } from '../dist/png.js';
import { createRaster } from '../dist/raster.js';

export const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export function isPng(buffer) {
  return Buffer.isBuffer(buffer) && isPngBytes(buffer);
}

export async function decode(buffer) {
  return decodePng(buffer);
}

export async function solidPng(color, size = 16) {
  const rgba = parseColor(color);
  return Buffer.from(await encodePng(createRaster(size, size, rgba)));
}

export async function pixelsPng(pixels) {
  const width = pixels.length;
  const data = new Uint8Array(width * 4);
  pixels.forEach((pixel, index) => {
    data.set(pixel, index * 4);
  });
  return Buffer.from(await encodePng({ width, height: 1, data }));
}

export async function makeTempDir(prefix = 'composatar-') {
  return mkdtemp(path.join(os.tmpdir(), prefix));
}

export async function writeThemeDirectory(root, definition, assets = {}) {
  await mkdir(root, { recursive: true });
  await writeFile(path.join(root, 'theme.json'), JSON.stringify(definition, null, 2));
  for (const [name, buffer] of Object.entries(assets)) {
    await writeFile(path.join(root, name), buffer);
  }
  return root;
}

export async function writeThemePackage(root, packageName, definition, assets = {}) {
  await mkdir(root, { recursive: true });
  await writeFile(path.join(root, 'package.json'), JSON.stringify({
    name: packageName,
    version: '1.0.0',
    type: 'module',
    composatar: { theme: './theme.json' },
  }, null, 2));
  return writeThemeDirectory(root, definition, assets);
}

function parseColor(color) {
  if (typeof color === 'object') {
    return {
      r: color.r ?? 0,
      g: color.g ?? 0,
      b: color.b ?? 0,
      alpha: color.alpha ?? 1,
    };
  }

  const hex = color.startsWith('#') ? color.slice(1) : color;
  if (hex.length === 3) {
    return {
      r: Number.parseInt(hex[0] + hex[0], 16),
      g: Number.parseInt(hex[1] + hex[1], 16),
      b: Number.parseInt(hex[2] + hex[2], 16),
      alpha: 1,
    };
  }
  return {
    r: Number.parseInt(hex.slice(0, 2), 16),
    g: Number.parseInt(hex.slice(2, 4), 16),
    b: Number.parseInt(hex.slice(4, 6), 16),
    alpha: 1,
  };
}
