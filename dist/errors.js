export class GenavaError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'GenavaError';
    }
}
export class ThemeNotFoundError extends GenavaError {
    constructor(theme, options) {
        super(`Theme "${theme}" was not found`, options);
        this.name = 'ThemeNotFoundError';
    }
}
export class ThemeValidationError extends GenavaError {
    constructor(message, options) {
        super(message, options);
        this.name = 'ThemeValidationError';
    }
}
//# sourceMappingURL=errors.js.map