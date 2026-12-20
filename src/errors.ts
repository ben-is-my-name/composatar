export class GenavaError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'GenavaError';
  }
}

export class ThemeNotFoundError extends GenavaError {
  constructor(theme: string, options?: { cause?: unknown }) {
    super(`Theme "${theme}" was not found`, options);
    this.name = 'ThemeNotFoundError';
  }
}

export class ThemeValidationError extends GenavaError {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'ThemeValidationError';
  }
}
