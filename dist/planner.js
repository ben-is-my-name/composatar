import { createRng, pick, seedFromString } from './rng.js';
import { resolveColor } from './color.js';
export async function planAvatar(theme, seed, background, saturation) {
    const numericSeed = await seedFromString(seed);
    const palette = buildPalette(theme, numericSeed, saturation);
    const rng = createRng(numericSeed);
    const layers = theme.layers.map((layer) => {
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
function buildPalette(theme, seed, saturation) {
    if (!theme.palette)
        return {};
    const rng = createRng(seed);
    const palette = {};
    for (const [name, spec] of Object.entries(theme.palette)) {
        palette[name] = resolveColor(spec, rng, saturation);
    }
    return palette;
}
function colorForVariant(color, variant, palette) {
    if (!color)
        return null;
    if (typeof color === 'string')
        return palette[color] ?? null;
    const wanted = String(variant);
    for (const [name, variants] of Object.entries(color)) {
        if (variants.some((entry) => String(entry) === wanted)) {
            return palette[name] ?? null;
        }
    }
    return null;
}
//# sourceMappingURL=planner.js.map