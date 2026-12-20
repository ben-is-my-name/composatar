#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { createComposatar } from './composatar.js';
const args = process.argv.slice(2);
if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    console.log(`Usage: composatar <seed> [options]

Options:
  --theme <name>         Theme name (default: lemm)
  --load <package|path>  Load an additional theme before rendering
  --background <color>   Background color, or "transparent"
  --saturation <0-1>     Override color saturation
  --size <pixels>        Output size in pixels
  --out <file>           Write a PNG file (defaults to stdout)
`);
    process.exit(args.length === 0 ? 1 : 0);
}
const seed = args[0];
if (!seed) {
    console.error('seed is required');
    process.exit(1);
}
const composatar = createComposatar();
const options = {};
let outFile = null;
for (let i = 1; i < args.length; i += 1) {
    const arg = args[i];
    const next = args[i + 1];
    if (arg === '--theme' && next) {
        options.theme = next;
        i += 1;
    }
    else if (arg === '--load' && next) {
        await composatar.load(next);
        i += 1;
    }
    else if (arg === '--background' && next) {
        options.background = next;
        i += 1;
    }
    else if (arg === '--saturation' && next) {
        options.saturation = Number(next);
        i += 1;
    }
    else if (arg === '--size' && next) {
        options.size = Number(next);
        i += 1;
    }
    else if (arg === '--out' && next) {
        outFile = next;
        i += 1;
    }
    else {
        console.error(`Unknown argument: ${arg}`);
        process.exit(1);
    }
}
try {
    const image = await composatar.avatar(seed, options);
    if (outFile) {
        await writeFile(outFile, image);
    }
    else {
        process.stdout.write(image);
    }
}
catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
}
//# sourceMappingURL=cli.js.map