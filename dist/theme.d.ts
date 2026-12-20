import type { LoadedTheme, LoadOptions, ThemeDefinition, ThemeSource } from './types.js';
export declare const builtinThemeNames: readonly ["lemm", "classic"];
export declare function builtinThemePath(name: string): string;
export declare function loadThemeSource(source: ThemeSource, options?: LoadOptions): Promise<LoadedTheme>;
export declare function loadBuiltinThemes(): Promise<LoadedTheme[]>;
export declare function loadThemeDefinition(definition: ThemeDefinition, root?: string): Promise<LoadedTheme>;
//# sourceMappingURL=theme.d.ts.map