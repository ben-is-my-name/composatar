import { type Bytes } from './bytes.js';
import type { Raster } from './raster.js';
export declare function isPng(bytes: Bytes): boolean;
export declare function decodePng(bytes: Bytes): Promise<Raster>;
export declare function encodePng(raster: Raster): Promise<Bytes>;
//# sourceMappingURL=png.d.ts.map