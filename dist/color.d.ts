import type { Bytes } from './bytes.js';
import { type Raster } from './raster.js';
import { type Rng } from './rng.js';
import type { ColorSpec, ResolvedColor, SaturationOption } from './types.js';
export declare function resolveColor(spec: ColorSpec, rng: Rng, saturation?: SaturationOption): ResolvedColor;
export declare function applyColor(input: Bytes, color: ResolvedColor | null, background?: string): Promise<Bytes>;
export declare function applyColorToRaster(input: Raster, color: ResolvedColor | null, background?: string): Raster;
export declare function hslToRgb(hue: number, saturation: number, lightness: number): [number, number, number];
export declare function backgroundTone(background: string): 'light' | 'dark';
export declare function isTransparentBackground(background: string): boolean;
export declare function parseBackgroundRgb(background: string): [number, number, number] | null;
//# sourceMappingURL=color.d.ts.map