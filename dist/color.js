import { decodePng, encodePng } from './png.js';
import { cloneRaster } from './raster.js';
import { randomHue } from './rng.js';
const ALPHA_CUTOFF = 16;
const DEFAULT_SATURATION_MIN = 0.25;
const DEFAULT_SATURATION_MAX = 1;
const FILL_MIN = 20;
const FILL_MAX = 235;
export function resolveColor(spec, rng, saturation) {
    if (spec === 'white')
        return { type: 'white' };
    if (spec === 'fill') {
        return applyFillSaturation({
            type: 'fill',
            red: FILL_MIN + Math.floor(rng() * (FILL_MAX - FILL_MIN + 1)),
            green: FILL_MIN + Math.floor(rng() * (FILL_MAX - FILL_MIN + 1)),
            blue: FILL_MIN + Math.floor(rng() * (FILL_MAX - FILL_MIN + 1)),
        }, rng, saturation);
    }
    if (spec === 'random') {
        return {
            type: 'hsl',
            hue: rng(),
            saturation: resolveSaturation(rng, undefined, saturation),
        };
    }
    const hue = Array.isArray(spec.hue) ? randomHue(rng, spec.hue) : (spec.hue ?? rng());
    return {
        type: 'hsl',
        hue,
        saturation: resolveSaturation(rng, spec.saturation, saturation),
    };
}
export async function applyColor(input, color, background = '#ffffff') {
    if (!color)
        return input;
    return encodePng(applyColorToRaster(await decodePng(input), color, background));
}
export function applyColorToRaster(input, color, background = '#ffffff') {
    if (!color)
        return input;
    const raster = cloneRaster(input);
    const { data } = raster;
    const tone = backgroundTone(background);
    for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3] ?? 0;
        if (alpha < ALPHA_CUTOFF)
            continue;
        const red = data[i] ?? 0;
        const green = data[i + 1] ?? 0;
        const blue = data[i + 2] ?? 0;
        const lightness = (red + green + blue) / 3 / 255;
        if (color.type === 'white') {
            // Keep dark line art on light or transparent canvases so the strokes stay visible.
            // Invert to light ink only when the chosen background is dark.
            if (tone === 'dark' && lightness <= 0.1) {
                const value = Math.round((1 - lightness) * 255);
                data[i] = value;
                data[i + 1] = value;
                data[i + 2] = value;
            }
            continue;
        }
        if (color.type === 'fill') {
            if (lightness > 0.1) {
                data[i] = color.red ?? 0;
                data[i + 1] = color.green ?? 0;
                data[i + 2] = color.blue ?? 0;
            }
            continue;
        }
        if (lightness > 0.1 && lightness < 0.99) {
            const [nextRed, nextGreen, nextBlue] = hslToRgb(color.hue ?? 0, color.saturation ?? 0, lightness);
            data[i] = nextRed;
            data[i + 1] = nextGreen;
            data[i + 2] = nextBlue;
        }
    }
    return raster;
}
export function hslToRgb(hue, saturation, lightness) {
    if (saturation === 0) {
        const value = Math.round(lightness * 255);
        return [value, value, value];
    }
    const chromaHigh = lightness < 0.5
        ? lightness * (1 + saturation)
        : lightness + saturation - saturation * lightness;
    const chromaLow = 2 * lightness - chromaHigh;
    return [
        Math.round(255 * hueToChannel(chromaLow, chromaHigh, hue + 1 / 3)),
        Math.round(255 * hueToChannel(chromaLow, chromaHigh, hue)),
        Math.round(255 * hueToChannel(chromaLow, chromaHigh, hue - 1 / 3)),
    ];
}
export function backgroundTone(background) {
    if (isTransparentBackground(background))
        return 'light';
    const rgb = parseBackgroundRgb(background);
    if (!rgb)
        return 'light';
    const luma = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
    return luma >= 0.55 ? 'light' : 'dark';
}
export function isTransparentBackground(background) {
    return background === 'transparent' || background === 'none';
}
export function parseBackgroundRgb(background) {
    const value = background.trim().toLowerCase();
    if (value === 'white')
        return [255, 255, 255];
    if (value === 'black')
        return [0, 0, 0];
    const hex = value.startsWith('#') ? value.slice(1) : value;
    if (/^[0-9a-f]{3}$/.test(hex)) {
        return [
            Number.parseInt(`${hex.charAt(0)}${hex.charAt(0)}`, 16),
            Number.parseInt(`${hex.charAt(1)}${hex.charAt(1)}`, 16),
            Number.parseInt(`${hex.charAt(2)}${hex.charAt(2)}`, 16),
        ];
    }
    if (/^[0-9a-f]{6}$/.test(hex)) {
        return [
            Number.parseInt(hex.slice(0, 2), 16),
            Number.parseInt(hex.slice(2, 4), 16),
            Number.parseInt(hex.slice(4, 6), 16),
        ];
    }
    return null;
}
function resolveSaturation(rng, specSaturation, option) {
    if (typeof option === 'number')
        return clamp01(option);
    if (option) {
        const min = clamp01(option.min ?? DEFAULT_SATURATION_MIN);
        const max = clamp01(option.max ?? DEFAULT_SATURATION_MAX);
        return Math.min(min, max) + rng() * Math.abs(max - min);
    }
    if (specSaturation != null)
        return clamp01(specSaturation);
    return DEFAULT_SATURATION_MIN + rng() * (DEFAULT_SATURATION_MAX - DEFAULT_SATURATION_MIN);
}
function applyFillSaturation(color, rng, option) {
    if (option == null)
        return color;
    const saturation = resolveSaturation(rng, undefined, option);
    const [hue, , lightness] = rgbToHsl(color.red ?? 0, color.green ?? 0, color.blue ?? 0);
    const [red, green, blue] = hslToRgb(hue, saturation, lightness);
    return { type: 'fill', red, green, blue };
}
function hueToChannel(low, high, hue) {
    let wrapped = hue;
    if (wrapped < 0)
        wrapped += 1;
    else if (wrapped > 1)
        wrapped -= 1;
    if (6 * wrapped < 1)
        return low + (high - low) * 6 * wrapped;
    if (2 * wrapped < 1)
        return high;
    if (3 * wrapped < 2)
        return low + (high - low) * ((2 / 3 - wrapped) * 6);
    return low;
}
function rgbToHsl(red, green, blue) {
    const r = red / 255;
    const g = green / 255;
    const b = blue / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const lightness = (max + min) / 2;
    if (max === min)
        return [0, 0, lightness];
    const delta = max - min;
    const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    let hue;
    switch (max) {
        case r:
            hue = (g - b) / delta + (g < b ? 6 : 0);
            break;
        case g:
            hue = (b - r) / delta + 2;
            break;
        default:
            hue = (r - g) / delta + 4;
    }
    return [hue / 6, saturation, lightness];
}
function clamp01(value) {
    return Math.min(1, Math.max(0, value));
}
//# sourceMappingURL=color.js.map