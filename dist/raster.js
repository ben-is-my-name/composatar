export function createRaster(width, height, color) {
    const data = new Uint8Array(width * height * 4);
    const alpha = Math.round(color.alpha * 255);
    for (let i = 0; i < data.length; i += 4) {
        data[i] = color.r;
        data[i + 1] = color.g;
        data[i + 2] = color.b;
        data[i + 3] = alpha;
    }
    return { width, height, data };
}
export function cloneRaster(raster) {
    return {
        width: raster.width,
        height: raster.height,
        data: new Uint8Array(raster.data),
    };
}
export function compositeOver(destination, source) {
    const width = Math.min(destination.width, source.width);
    const height = Math.min(destination.height, source.height);
    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            const dest = (y * destination.width + x) * 4;
            const src = (y * source.width + x) * 4;
            const srcA = (source.data[src + 3] ?? 0) / 255;
            if (srcA === 0)
                continue;
            const dstA = (destination.data[dest + 3] ?? 0) / 255;
            const outA = srcA + dstA * (1 - srcA);
            if (outA === 0) {
                destination.data[dest] = 0;
                destination.data[dest + 1] = 0;
                destination.data[dest + 2] = 0;
                destination.data[dest + 3] = 0;
                continue;
            }
            destination.data[dest] = Math.floor(((source.data[src] ?? 0) * srcA + (destination.data[dest] ?? 0) * dstA * (1 - srcA)) / outA);
            destination.data[dest + 1] = Math.floor(((source.data[src + 1] ?? 0) * srcA + (destination.data[dest + 1] ?? 0) * dstA * (1 - srcA)) / outA);
            destination.data[dest + 2] = Math.floor(((source.data[src + 2] ?? 0) * srcA + (destination.data[dest + 2] ?? 0) * dstA * (1 - srcA)) / outA);
            destination.data[dest + 3] = Math.floor(outA * 255);
        }
    }
}
export function flatten(raster, background) {
    const bgA = background.alpha;
    for (let i = 0; i < raster.data.length; i += 4) {
        const srcA = (raster.data[i + 3] ?? 0) / 255;
        const outA = srcA + bgA * (1 - srcA);
        if (outA === 0) {
            raster.data[i] = 0;
            raster.data[i + 1] = 0;
            raster.data[i + 2] = 0;
            raster.data[i + 3] = 0;
            continue;
        }
        raster.data[i] = Math.floor(((raster.data[i] ?? 0) * srcA + background.r * bgA * (1 - srcA)) / outA);
        raster.data[i + 1] = Math.floor(((raster.data[i + 1] ?? 0) * srcA + background.g * bgA * (1 - srcA)) / outA);
        raster.data[i + 2] = Math.floor(((raster.data[i + 2] ?? 0) * srcA + background.b * bgA * (1 - srcA)) / outA);
        raster.data[i + 3] = Math.floor(outA * 255);
    }
}
export function resizeLanczos(raster, width, height) {
    if (raster.width === width && raster.height === height)
        return cloneRaster(raster);
    const horizontal = resample(raster, width, raster.height, true);
    return resample(horizontal, width, height, false);
}
export function rasterFromBytes(bytes, width, height) {
    return { width, height, data: bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes) };
}
function resample(raster, width, height, horizontal) {
    const out = new Uint8Array(width * height * 4);
    const scale = horizontal ? raster.width / width : raster.height / height;
    const support = Math.max(1, scale) * 3;
    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            const center = ((horizontal ? x : y) + 0.5) * scale - 0.5;
            const start = Math.max(0, Math.ceil(center - support));
            const end = Math.min((horizontal ? raster.width : raster.height) - 1, Math.floor(center + support));
            let weightSum = 0;
            let red = 0;
            let green = 0;
            let blue = 0;
            let alpha = 0;
            for (let sample = start; sample <= end; sample += 1) {
                const weight = lanczos((center - sample) / Math.max(1, scale));
                if (weight === 0)
                    continue;
                const srcX = horizontal ? sample : x;
                const srcY = horizontal ? y : sample;
                const index = (srcY * raster.width + srcX) * 4;
                const srcA = (raster.data[index + 3] ?? 0) / 255;
                weightSum += weight;
                red += (raster.data[index] ?? 0) * srcA * weight;
                green += (raster.data[index + 1] ?? 0) * srcA * weight;
                blue += (raster.data[index + 2] ?? 0) * srcA * weight;
                alpha += srcA * weight;
            }
            const dest = (y * width + x) * 4;
            if (weightSum === 0 || alpha === 0) {
                out[dest] = 0;
                out[dest + 1] = 0;
                out[dest + 2] = 0;
                out[dest + 3] = 0;
                continue;
            }
            const outA = alpha / weightSum;
            out[dest] = clampByte(red / alpha);
            out[dest + 1] = clampByte(green / alpha);
            out[dest + 2] = clampByte(blue / alpha);
            out[dest + 3] = clampByte(outA * 255);
        }
    }
    return { width, height, data: out };
}
function lanczos(value) {
    if (value === 0)
        return 1;
    if (value <= -3 || value >= 3)
        return 0;
    const pix = Math.PI * value;
    return (3 * Math.sin(pix) * Math.sin(pix / 3)) / (pix * pix);
}
function clampByte(value) {
    return Math.min(255, Math.max(0, Math.round(value)));
}
//# sourceMappingURL=raster.js.map