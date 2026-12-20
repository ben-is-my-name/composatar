import { createGenava, Genava } from './genava.js';
export { Genava, createGenava };
export { GenavaError, ThemeNotFoundError, ThemeValidationError } from './errors.js';
export type { AvatarOptions, AvatarPlan, ColorSpec, GenavaOptions, LoadedTheme, LoadOptions, SaturationOption, ThemeDefinition, ThemeLayerDefinition, ThemeSource, } from './types.js';
declare const genava: Genava;
export default genava;
export declare const avatar: (seed: string | number, options?: import("./types.js").AvatarOptions) => Promise<Buffer>;
export declare const load: (source: import("./types.js").ThemeSource, options?: import("./types.js").LoadOptions) => Promise<Genava>;
export declare const plan: (seed: string | number, options?: import("./types.js").AvatarOptions) => Promise<import("./types.js").AvatarPlan>;
//# sourceMappingURL=index.d.ts.map