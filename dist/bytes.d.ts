export type Bytes = Uint8Array;
export declare function isBytes(value: unknown): value is Bytes;
export declare function toBytes(value: ArrayBufferView | ArrayBuffer): Bytes;
export declare function bytesEqual(left: Bytes, right: Bytes): boolean;
export declare function concatBytes(chunks: readonly Bytes[]): Bytes;
//# sourceMappingURL=bytes.d.ts.map