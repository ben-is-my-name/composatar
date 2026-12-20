export function isBytes(value) {
    return ArrayBuffer.isView(value) && !(value instanceof DataView);
}
export function toBytes(value) {
    if (value instanceof Uint8Array)
        return value;
    if (ArrayBuffer.isView(value)) {
        return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    }
    return new Uint8Array(value);
}
export function bytesEqual(left, right) {
    if (left.byteLength !== right.byteLength)
        return false;
    for (let i = 0; i < left.byteLength; i += 1) {
        if (left[i] !== right[i])
            return false;
    }
    return true;
}
export function concatBytes(chunks) {
    let total = 0;
    for (const chunk of chunks)
        total += chunk.byteLength;
    const out = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
        out.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return out;
}
//# sourceMappingURL=bytes.js.map