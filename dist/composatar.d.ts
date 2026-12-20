import type { Bytes } from './bytes.js';
import type { AvatarOptions, AvatarPlan, ComposatarOptions, LoadedTheme, LoadOptions, ThemeRuntime, ThemeSource } from './types.js';
export declare class Composatar {
    #private;
    constructor(options: ComposatarOptions | undefined, runtime: ThemeRuntime);
    load(source: ThemeSource, options?: LoadOptions): Promise<this>;
    listThemes(): Promise<string[]>;
    hasTheme(name: string): Promise<boolean>;
    getTheme(name: string): Promise<LoadedTheme>;
    plan(seed: string | number, options?: AvatarOptions): Promise<AvatarPlan>;
    avatar(seed: string | number, options?: AvatarOptions): Promise<Bytes>;
}
export declare function createComposatar(options: ComposatarOptions | undefined, runtime: ThemeRuntime): Composatar;
//# sourceMappingURL=composatar.d.ts.map