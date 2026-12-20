import type { Bytes } from './bytes.js';
export interface Raster {
    width: number;
    height: number;
    data: Uint8Array;
}
export interface Rgba {
    r: number;
    g: number;
    b: number;
    alpha: number;
}
export declare function createRaster(width: number, height: number, color: Rgba): Raster;
export declare function cloneRaster(raster: Raster): Raster;
export declare function compositeOver(destination: Raster, source: Raster): void;
export declare function flatten(raster: Raster, background: Rgba): void;
export declare function resizeLanczos(raster: Raster, width: number, height: number): Raster;
export declare function rasterFromBytes(bytes: Bytes, width: number, height: number): Raster;
//# sourceMappingURL=raster.d.ts.map