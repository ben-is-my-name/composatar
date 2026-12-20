import type { Bytes } from './bytes.js';
export type VariantId = string | number;
export type ColorSpec = 'random' | 'white' | 'fill' | {
    hue?: number | [number, number];
    saturation?: number;
};
export type SaturationOption = number | {
    min?: number;
    max?: number;
};
export type LayerColor = string | Record<string, VariantId[]>;
export interface ThemeLayerDefinition {
    name: string;
    variants: number | VariantId[];
    color?: LayerColor;
    assets?: Record<string, Bytes | string>;
}
export interface ThemeDefinition {
    name: string;
    author?: string;
    version?: string;
    width?: number;
    height?: number;
    background?: string | {
        color?: string;
        image?: string | Bytes;
    };
    palette?: Record<string, ColorSpec>;
    layers: ThemeLayerDefinition[];
}
export interface ThemeModule {
    default?: ThemeDefinition;
    theme?: ThemeDefinition;
}
export type ThemeSource = string | URL | ThemeDefinition | ThemeModule;
export interface LoadOptions {
    paths?: string[];
}
export interface AvatarOptions {
    theme?: string;
    background?: string;
    size?: number;
    saturation?: SaturationOption;
}
export interface ComposatarOptions {
    theme?: string;
    background?: string;
    size?: number;
    saturation?: SaturationOption;
    builtins?: boolean;
}
export interface ResolvedColor {
    type: 'white' | 'hsl' | 'fill';
    hue?: number;
    saturation?: number;
    red?: number;
    green?: number;
    blue?: number;
}
export interface PlannedLayer {
    name: string;
    variant: VariantId;
    color: ResolvedColor | null;
}
export interface AvatarPlan {
    seed: string;
    theme: string;
    width: number;
    height: number;
    background: string;
    saturation?: SaturationOption;
    palette: Record<string, ResolvedColor>;
    layers: PlannedLayer[];
}
export interface LoadedLayer {
    name: string;
    variants: VariantId[];
    color: LayerColor | null;
    read(variant: VariantId): Promise<Bytes>;
}
export interface LoadedTheme {
    name: string;
    author?: string;
    version?: string;
    width: number;
    height: number;
    backgroundColor: string;
    backgroundImage: Bytes | null;
    palette: Record<string, ColorSpec> | null;
    layers: LoadedLayer[];
}
export interface ThemeRuntime {
    loadSource(source: ThemeSource, options?: LoadOptions): Promise<LoadedTheme>;
    loadBuiltins(): Promise<LoadedTheme[]>;
}
export type AssetReader = (assetPath: string) => Promise<Bytes>;
//# sourceMappingURL=types.d.ts.map