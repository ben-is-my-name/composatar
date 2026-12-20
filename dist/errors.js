export class ComposatarError extends Error {
    constructor(message, options) {
        super(message, options);
        this.name = 'ComposatarError';
    }
}
export class ThemeNotFoundError extends ComposatarError {
    constructor(theme, options) {
        super(`Theme "${theme}" was not found`, options);
        this.name = 'ThemeNotFoundError';
    }
}
export class ThemeValidationError extends ComposatarError {
    constructor(message, options) {
        super(message, options);
        this.name = 'ThemeValidationError';
    }
}
//# sourceMappingURL=errors.js.map