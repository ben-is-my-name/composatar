import { builtinThemeNames } from './theme-load.js';
import type { LoadedTheme, LoadOptions, ThemeDefinition, ThemeRuntime, ThemeSource } from './types.js';
export { builtinThemeNames };
export declare function builtinThemePath(name: string): string;
export declare function loadThemeDefinition(definition: ThemeDefinition, root?: string): Promise<LoadedTheme>;
export declare function loadThemeSource(source: ThemeSource, options?: LoadOptions): Promise<LoadedTheme>;
export declare function loadBuiltinThemes(): Promise<LoadedTheme[]>;
export declare function createNodeThemeRuntime(): ThemeRuntime;
//# sourceMappingURL=theme.d.ts.map