import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { isPng, makeTempDir } from '../helpers.js';

const cli = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist', 'cli.js');

describe('cli', () => {
  it('writes a PNG avatar', async () => {
    const dir = await makeTempDir();
    const outFile = path.join(dir, 'avatar.png');
    const result = await run(['cli-seed', '--theme', 'lemm', '--size', '80', '--out', outFile]);
    assert.equal(result.code, 0, result.stderr);
    const image = await readFile(outFile);
    assert.equal(isPng(image), true);
  });

  it('exits with an error when the seed is missing', async () => {
    const result = await run([]);
    assert.equal(result.code, 1);
  });
});

function run(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [cli, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
    const stdout = [];
    const stderr = [];
    child.stdout.on('data', (chunk) => stdout.push(chunk));
    child.stderr.on('data', (chunk) => stderr.push(chunk));
    child.on('close', (code) => {
      resolve({
        code,
        stdout: Buffer.concat(stdout),
        stderr: Buffer.concat(stderr).toString('utf8'),
      });
    });
  });
}
