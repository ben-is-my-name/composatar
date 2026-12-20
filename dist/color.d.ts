import { type Rng } from './rng.js';
import type { ColorSpec, ResolvedColor, SaturationOption } from './types.js';
export declare function resolveColor(spec: ColorSpec, rng: Rng, saturation?: SaturationOption): ResolvedColor;
export declare function applyColor(input: Buffer, color: ResolvedColor | null, background?: string): Promise<Buffer>;
export declare function hslToRgb(hue: number, saturation: number, lightness: number): [number, number, number];
export declare function backgroundTone(background: string): 'light' | 'dark';
export declare function isTransparentBackground(background: string): boolean;
//# sourceMappingURL=color.d.ts.map