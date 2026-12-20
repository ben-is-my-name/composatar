export declare class GenavaError extends Error {
    constructor(message: string, options?: {
        cause?: unknown;
    });
}
export declare class ThemeNotFoundError extends GenavaError {
    constructor(theme: string, options?: {
        cause?: unknown;
    });
}
export declare class ThemeValidationError extends GenavaError {
    constructor(message: string, options?: {
        cause?: unknown;
    });
}
//# sourceMappingURL=errors.d.ts.map