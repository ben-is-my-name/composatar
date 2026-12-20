import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

export const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export function isPng(buffer) {
  return Buffer.isBuffer(buffer) && buffer.subarray(0, 8).equals(PNG_SIGNATURE);
}

export async function solidPng(color, size = 16) {
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: color,
    },
  }).png().toBuffer();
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
