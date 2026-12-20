export type Rng = () => number;
export declare function seedFromString(value: string | number): Promise<number>;
export declare function createRng(seed: number): Rng;
export declare function pick<T>(rng: Rng, items: readonly T[]): T;
export declare function wrapHue(hue: number): number;
export declare function randomHue(rng: Rng, range?: [number, number]): number;
//# sourceMappingURL=rng.d.ts.map