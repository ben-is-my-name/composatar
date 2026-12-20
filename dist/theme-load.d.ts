import type { AssetReader, LoadedTheme, ThemeDefinition, ThemeModule } from './types.js';
export declare const builtinThemeNames: readonly ["lemm", "classic"];
export declare function loadThemeDefinition(definition: ThemeDefinition, reader?: AssetReader): Promise<LoadedTheme>;
export declare function unwrapTheme(source: ThemeDefinition | ThemeModule): ThemeDefinition;
//# sourceMappingURL=theme-load.d.ts.map