import sharp from 'sharp';
import { applyColor, isTransparentBackground } from './color.js';
import { ThemeValidationError } from './errors.js';
export async function renderAvatar(theme, plan, size) {
    const layers = [];
    for (const planned of plan.layers) {
        const layer = theme.layers.find((entry) => entry.name === planned.name);
        if (!layer) {
            throw new ThemeValidationError(`Theme "${theme.name}" is missing layer "${planned.name}"`);
        }
        const image = await applyColor(await layer.read(planned.variant), planned.color, plan.background);
        layers.push({ input: image, blend: 'over' });
    }
    const canvas = await createCanvas(theme, plan.background);
    let image = sharp(await canvas.composite(layers).png().toBuffer());
    if (!isTransparentBackground(plan.background)) {
        image = image.flatten({ background: parseBackground(plan.background) });
    }
    if (size != null) {
        if (!Number.isFinite(size) || size < 1) {
            throw new ThemeValidationError('size must be a positive number');
        }
        const pixels = Math.round(size);
        if (pixels !== theme.width || pixels !== theme.height) {
            image = sharp(await image.png().toBuffer()).resize(pixels, pixels);
        }
    }
    return image.png().toBuffer();
}
async function createCanvas(theme, background) {
    const canvas = sharp({
        create: {
            width: theme.width,
            height: theme.height,
            channels: 4,
            background: parseBackground(background),
        },
    });
    if (theme.backgroundImage && !isTransparentBackground(background)) {
        return sharp(await canvas.composite([{ input: theme.backgroundImage, blend: 'over' }]).png().toBuffer());
    }
    return canvas;
}
function parseBackground(background) {
    if (isTransparentBackground(background)) {
        return { r: 0, g: 0, b: 0, alpha: 0 };
    }
    return background;
}
//# sourceMappingURL=render.js.map