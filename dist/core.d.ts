import { Composatar as RuntimeComposatar } from './composatar.js';
import type { ComposatarOptions } from './types.js';
export declare class Composatar extends RuntimeComposatar {
    constructor(options?: ComposatarOptions);
}
export declare function createComposatar(options?: ComposatarOptions): Composatar;
export { ComposatarError, ThemeNotFoundError, ThemeValidationError } from './errors.js';
export type { AvatarOptions, AvatarPlan, ColorSpec, ComposatarOptions, LoadedTheme, LoadOptions, SaturationOption, ThemeDefinition, ThemeLayerDefinition, ThemeSource, } from './types.js';
declare const composatar: Composatar;
export default composatar;
export declare const avatar: (seed: string | number, options?: import("./types.js").AvatarOptions) => Promise<import("./bytes.js").Bytes>;
export declare const load: (source: import("./types.js").ThemeSource, options?: import("./types.js").LoadOptions) => Promise<Composatar>;
export declare const plan: (seed: string | number, options?: import("./types.js").AvatarOptions) => Promise<import("./types.js").AvatarPlan>;
//# sourceMappingURL=core.d.ts.map