import type { AvatarOptions, AvatarPlan, ComposatarOptions, LoadedTheme, LoadOptions, ThemeSource } from './types.js';
export declare class Composatar {
    #private;
    constructor(options?: ComposatarOptions);
    load(source: ThemeSource, options?: LoadOptions): Promise<this>;
    listThemes(): Promise<string[]>;
    hasTheme(name: string): Promise<boolean>;
    getTheme(name: string): Promise<LoadedTheme>;
    plan(seed: string | number, options?: AvatarOptions): Promise<AvatarPlan>;
    avatar(seed: string | number, options?: AvatarOptions): Promise<Buffer>;
}
export declare function createComposatar(options?: ComposatarOptions): Composatar;
export { ComposatarError, ThemeNotFoundError, ThemeValidationError } from './errors.js';
export type { AvatarOptions, AvatarPlan, ColorSpec, ComposatarOptions, LoadedTheme, LoadOptions, SaturationOption, ThemeDefinition, ThemeLayerDefinition, ThemeSource, } from './types.js';
declare const composatar: Composatar;
export default composatar;
export declare const avatar: (seed: string | number, options?: AvatarOptions) => Promise<Buffer>;
export declare const load: (source: ThemeSource, options?: LoadOptions) => Promise<Composatar>;
export declare const plan: (seed: string | number, options?: AvatarOptions) => Promise<AvatarPlan>;
//# sourceMappingURL=index.d.ts.map