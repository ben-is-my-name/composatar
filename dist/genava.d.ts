import type { AvatarOptions, AvatarPlan, GenavaOptions, LoadedTheme, LoadOptions, ThemeSource } from './types.js';
export declare class Genava {
    #private;
    constructor(options?: GenavaOptions);
    load(source: ThemeSource, options?: LoadOptions): Promise<this>;
    listThemes(): Promise<string[]>;
    hasTheme(name: string): Promise<boolean>;
    getTheme(name: string): Promise<LoadedTheme>;
    plan(seed: string | number, options?: AvatarOptions): Promise<AvatarPlan>;
    avatar(seed: string | number, options?: AvatarOptions): Promise<Buffer>;
}
export declare function createGenava(options?: GenavaOptions): Genava;
//# sourceMappingURL=genava.d.ts.map