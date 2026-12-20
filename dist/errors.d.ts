export declare class ComposatarError extends Error {
    constructor(message: string, options?: {
        cause?: unknown;
    });
}
export declare class ThemeNotFoundError extends ComposatarError {
    constructor(theme: string, options?: {
        cause?: unknown;
    });
}
export declare class ThemeValidationError extends ComposatarError {
    constructor(message: string, options?: {
        cause?: unknown;
    });
}
//# sourceMappingURL=errors.d.ts.map