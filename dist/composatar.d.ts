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
//# sourceMappingURL=composatar.d.ts.map