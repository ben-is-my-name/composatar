import { createComposatar, Composatar } from './composatar.js';
export { Composatar, createComposatar };
export { ComposatarError, ThemeNotFoundError, ThemeValidationError } from './errors.js';
export type { AvatarOptions, AvatarPlan, ColorSpec, ComposatarOptions, LoadedTheme, LoadOptions, SaturationOption, ThemeDefinition, ThemeLayerDefinition, ThemeSource, } from './types.js';
declare const composatar: Composatar;
export default composatar;
export declare const avatar: (seed: string | number, options?: import("./types.js").AvatarOptions) => Promise<Buffer>;
export declare const load: (source: import("./types.js").ThemeSource, options?: import("./types.js").LoadOptions) => Promise<Composatar>;
export declare const plan: (seed: string | number, options?: import("./types.js").AvatarOptions) => Promise<import("./types.js").AvatarPlan>;
//# sourceMappingURL=index.d.ts.map