import { ThemeValidationError } from './errors.js';
import { embeddedBuiltinThemes } from './generated/builtin-themes.js';
import { loadThemeDefinition, unwrapTheme } from './theme-load.js';
import type { LoadedTheme, ThemeRuntime, ThemeSource } from './types.js';

export function createPortableThemeRuntime(): ThemeRuntime {
  return {
    loadSource: loadPortableThemeSource,
    loadBuiltins: loadEmbeddedBuiltinThemes,
  };
}

export async function loadPortableThemeSource(source: ThemeSource): Promise<LoadedTheme> {
  if (typeof source === 'string' || source instanceof URL) {
    throw new ThemeValidationError(
      'Filesystem and package theme loading needs the Node entry. Pass an in-memory theme definition instead.',
    );
  }
  return loadThemeDefinition(unwrapTheme(source));
}

export async function loadEmbeddedBuiltinThemes(): Promise<LoadedTheme[]> {
  return Promise.all(embeddedBuiltinThemes.map(async (theme) => {
    return loadThemeDefinition(theme.definition, async (assetPath) => {
      const encoded = theme.files[assetPath];
      if (!encoded) {
        throw new ThemeValidationError(`Missing theme part ${assetPath}`);
      }
      return decodeBase64(encoded);
    });
  }));
}

function decodeBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
