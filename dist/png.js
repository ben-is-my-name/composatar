import { concatBytes } from './bytes.js';
import { ThemeValidationError } from './errors.js';
const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
export function isPng(bytes) {
    if (bytes.byteLength < 8)
        return false;
    return SIGNATURE.every((value, index) => bytes[index] === value);
}
export async function decodePng(bytes) {
    if (!isPng(bytes)) {
        throw new ThemeValidationError('Image is not a PNG');
    }
    let offset = 8;
    let width = 0;
    let height = 0;
    let bitDepth = 0;
    let colorType = 0;
    let interlace = 0;
    let palette = null;
    let transparency = null;
    const idat = [];
    while (offset + 12 <= bytes.byteLength) {
        const length = readUint32(bytes, offset);
        const type = readType(bytes, offset + 4);
        const dataStart = offset + 8;
        const dataEnd = dataStart + length;
        if (dataEnd + 4 > bytes.byteLength) {
            throw new ThemeValidationError('PNG chunk is truncated');
        }
        const data = bytes.subarray(dataStart, dataEnd);
        const crc = readUint32(bytes, dataEnd);
        if (crc32(bytes.subarray(offset + 4, dataEnd)) !== crc) {
            throw new ThemeValidationError(`PNG chunk ${type} has an invalid CRC`);
        }
        if (type === 'IHDR') {
            if (length !== 13)
                throw new ThemeValidationError('PNG IHDR chunk is invalid');
            width = readUint32(data, 0);
            height = readUint32(data, 4);
            bitDepth = data[8] ?? 0;
            colorType = data[9] ?? 0;
            const compression = data[10] ?? 0;
            const filter = data[11] ?? 0;
            interlace = data[12] ?? 0;
            if (compression !== 0 || filter !== 0) {
                throw new ThemeValidationError('PNG uses an unsupported compression or filter method');
            }
            if (interlace !== 0) {
                throw new ThemeValidationError('Interlaced PNG images are not supported');
            }
        }
        else if (type === 'PLTE') {
            palette = data;
        }
        else if (type === 'tRNS') {
            transparency = data;
        }
        else if (type === 'IDAT') {
            idat.push(data);
        }
        else if (type === 'IEND') {
            break;
        }
        offset = dataEnd + 4;
    }
    if (!width || !height) {
        throw new ThemeValidationError('PNG is missing a valid IHDR chunk');
    }
    if (idat.length === 0) {
        throw new ThemeValidationError('PNG is missing image data');
    }
    const inflated = await inflate(concatBytes(idat));
    const samples = unfilter(inflated, width, height, bitDepth, colorType);
    return {
        width,
        height,
        data: toRgba(samples, width, height, bitDepth, colorType, palette, transparency),
    };
}
export async function encodePng(raster) {
    const { width, height, data } = raster;
    const stride = width * 4;
    const raw = new Uint8Array((stride + 1) * height);
    for (let y = 0; y < height; y += 1) {
        const dest = y * (stride + 1);
        raw[dest] = 0;
        raw.set(data.subarray(y * stride, y * stride + stride), dest + 1);
    }
    const ihdr = new Uint8Array(13);
    writeUint32(ihdr, 0, width);
    writeUint32(ihdr, 4, height);
    ihdr[8] = 8;
    ihdr[9] = 6;
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;
    return concatBytes([
        Uint8Array.from(SIGNATURE),
        chunk('IHDR', ihdr),
        chunk('IDAT', await deflate(raw)),
        chunk('IEND', new Uint8Array()),
    ]);
}
function unfilter(inflated, width, height, bitDepth, colorType) {
    const bitsPerPixel = bitDepth * channelsFor(colorType);
    const stride = Math.ceil((width * bitsPerPixel) / 8);
    const bpp = Math.max(1, Math.ceil(bitsPerPixel / 8));
    const expected = (stride + 1) * height;
    if (inflated.byteLength < expected) {
        throw new ThemeValidationError('PNG image data is truncated');
    }
    const out = new Uint8Array(stride * height);
    for (let y = 0; y < height; y += 1) {
        const filter = inflated[y * (stride + 1)] ?? 0;
        const src = y * (stride + 1) + 1;
        const dest = y * stride;
        const prev = dest - stride;
        for (let x = 0; x < stride; x += 1) {
            const raw = inflated[src + x] ?? 0;
            const left = x >= bpp ? (out[dest + x - bpp] ?? 0) : 0;
            const up = y > 0 ? (out[prev + x] ?? 0) : 0;
            const upLeft = y > 0 && x >= bpp ? (out[prev + x - bpp] ?? 0) : 0;
            out[dest + x] = (raw + filterByte(filter, left, up, upLeft)) & 0xff;
        }
    }
    return out;
}
function filterByte(filter, left, up, upLeft) {
    if (filter === 0)
        return 0;
    if (filter === 1)
        return left;
    if (filter === 2)
        return up;
    if (filter === 3)
        return Math.floor((left + up) / 2);
    if (filter === 4)
        return paeth(left, up, upLeft);
    throw new ThemeValidationError(`PNG uses an unsupported filter ${filter}`);
}
function paeth(left, up, upLeft) {
    const estimate = left + up - upLeft;
    const distLeft = Math.abs(estimate - left);
    const distUp = Math.abs(estimate - up);
    const distUpLeft = Math.abs(estimate - upLeft);
    if (distLeft <= distUp && distLeft <= distUpLeft)
        return left;
    if (distUp <= distUpLeft)
        return up;
    return upLeft;
}
function toRgba(samples, width, height, bitDepth, colorType, palette, transparency) {
    const rgba = new Uint8Array(width * height * 4);
    const channels = channelsFor(colorType);
    const stride = Math.ceil((width * bitDepth * channels) / 8);
    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            const dest = (y * width + x) * 4;
            if (colorType === 6 && bitDepth === 8) {
                const src = y * stride + x * 4;
                rgba[dest] = samples[src] ?? 0;
                rgba[dest + 1] = samples[src + 1] ?? 0;
                rgba[dest + 2] = samples[src + 2] ?? 0;
                rgba[dest + 3] = samples[src + 3] ?? 0;
                continue;
            }
            if (colorType === 2 && bitDepth === 8) {
                const src = y * stride + x * 3;
                const red = samples[src] ?? 0;
                const green = samples[src + 1] ?? 0;
                const blue = samples[src + 2] ?? 0;
                rgba[dest] = red;
                rgba[dest + 1] = green;
                rgba[dest + 2] = blue;
                rgba[dest + 3] = isTransparentRgb(transparency, red, green, blue) ? 0 : 255;
                continue;
            }
            if (colorType === 0) {
                const gray = readSample(samples, y * stride, x, bitDepth);
                const value = scaleSample(gray, bitDepth);
                rgba[dest] = value;
                rgba[dest + 1] = value;
                rgba[dest + 2] = value;
                rgba[dest + 3] = transparency && readUint16(transparency, 0) === gray ? 0 : 255;
                continue;
            }
            if (colorType === 4 && bitDepth === 8) {
                const src = y * stride + x * 2;
                const gray = samples[src] ?? 0;
                rgba[dest] = gray;
                rgba[dest + 1] = gray;
                rgba[dest + 2] = gray;
                rgba[dest + 3] = samples[src + 1] ?? 0;
                continue;
            }
            if (colorType === 3) {
                if (!palette)
                    throw new ThemeValidationError('Indexed PNG is missing a palette');
                const index = readSample(samples, y * stride, x, bitDepth);
                const src = index * 3;
                rgba[dest] = palette[src] ?? 0;
                rgba[dest + 1] = palette[src + 1] ?? 0;
                rgba[dest + 2] = palette[src + 2] ?? 0;
                rgba[dest + 3] = transparency?.[index] ?? 255;
                continue;
            }
            if ((colorType === 2 || colorType === 6 || colorType === 4) && bitDepth === 16) {
                const src = y * stride + x * channels * 2;
                rgba[dest] = samples[src] ?? 0;
                rgba[dest + 1] = samples[src + (colorType === 4 ? 0 : 2)] ?? 0;
                rgba[dest + 2] = samples[src + (colorType === 4 ? 0 : 4)] ?? 0;
                rgba[dest + 3] = colorType === 2 ? 255 : (samples[src + (colorType === 4 ? 2 : 6)] ?? 0);
                continue;
            }
            throw new ThemeValidationError(`Unsupported PNG format: color type ${colorType}, bit depth ${bitDepth}`);
        }
    }
    return rgba;
}
function channelsFor(colorType) {
    if (colorType === 0 || colorType === 3)
        return 1;
    if (colorType === 2)
        return 3;
    if (colorType === 4)
        return 2;
    if (colorType === 6)
        return 4;
    throw new ThemeValidationError(`Unsupported PNG color type ${colorType}`);
}
function readSample(samples, rowStart, x, bitDepth) {
    if (bitDepth === 8)
        return samples[rowStart + x] ?? 0;
    if (bitDepth === 16)
        return samples[rowStart + x * 2] ?? 0;
    const bitIndex = x * bitDepth;
    const byte = samples[rowStart + (bitIndex >> 3)] ?? 0;
    const shift = 8 - bitDepth - (bitIndex & 7);
    return (byte >> shift) & ((1 << bitDepth) - 1);
}
function scaleSample(value, bitDepth) {
    if (bitDepth === 8)
        return value;
    if (bitDepth === 16)
        return value;
    return Math.round((value * 255) / ((1 << bitDepth) - 1));
}
function isTransparentRgb(transparency, red, green, blue) {
    if (!transparency || transparency.byteLength < 6)
        return false;
    return readUint16(transparency, 0) === red
        && readUint16(transparency, 2) === green
        && readUint16(transparency, 4) === blue;
}
function chunk(type, data) {
    const out = new Uint8Array(12 + data.byteLength);
    writeUint32(out, 0, data.byteLength);
    out[4] = type.charCodeAt(0);
    out[5] = type.charCodeAt(1);
    out[6] = type.charCodeAt(2);
    out[7] = type.charCodeAt(3);
    out.set(data, 8);
    writeUint32(out, 8 + data.byteLength, crc32(out.subarray(4, 8 + data.byteLength)));
    return out;
}
async function inflate(data) {
    return transformBytes(data, new DecompressionStream('deflate'));
}
async function deflate(data) {
    return transformBytes(data, new CompressionStream('deflate'));
}
async function transformBytes(data, stream) {
    const writer = stream.writable.getWriter();
    const reader = stream.readable.getReader();
    const chunks = [];
    const reading = (async () => {
        while (true) {
            const { done, value } = await reader.read();
            if (done)
                break;
            if (value)
                chunks.push(value);
        }
    })();
    await writer.write(copyBytes(data));
    await writer.close();
    await reading;
    return concatBytes(chunks);
}
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
    let crc = i;
    for (let bit = 0; bit < 8; bit += 1) {
        crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
    CRC_TABLE[i] = crc >>> 0;
}
function copyBytes(bytes) {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return copy;
}
function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.byteLength; i += 1) {
        crc = (CRC_TABLE[(crc ^ (bytes[i] ?? 0)) & 0xff] ?? 0) ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
}
function readType(bytes, offset) {
    return String.fromCharCode(bytes[offset] ?? 0, bytes[offset + 1] ?? 0, bytes[offset + 2] ?? 0, bytes[offset + 3] ?? 0);
}
function readUint16(bytes, offset) {
    return ((bytes[offset] ?? 0) << 8) | (bytes[offset + 1] ?? 0);
}
function readUint32(bytes, offset) {
    return (((bytes[offset] ?? 0) * 0x1000000)
        + (((bytes[offset + 1] ?? 0) << 16) >>> 0)
        + ((bytes[offset + 2] ?? 0) << 8)
        + (bytes[offset + 3] ?? 0)) >>> 0;
}
function writeUint32(bytes, offset, value) {
    bytes[offset] = (value >>> 24) & 0xff;
    bytes[offset + 1] = (value >>> 16) & 0xff;
    bytes[offset + 2] = (value >>> 8) & 0xff;
    bytes[offset + 3] = value & 0xff;
}
//# sourceMappingURL=png.js.map