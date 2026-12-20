export class ComposatarError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'ComposatarError';
  }
}

export class ThemeNotFoundError extends ComposatarError {
  constructor(theme: string, options?: { cause?: unknown }) {
    super(`Theme "${theme}" was not found`, options);
    this.name = 'ThemeNotFoundError';
  }
}

export class ThemeValidationError extends ComposatarError {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'ThemeValidationError';
  }
}
