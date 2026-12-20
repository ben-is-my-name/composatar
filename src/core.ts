import { Composatar as RuntimeComposatar } from './composatar.js';
import { createPortableThemeRuntime } from './core-theme.js';
import type { ComposatarOptions } from './types.js';

const runtime = createPortableThemeRuntime();

export class Composatar extends RuntimeComposatar {
  constructor(options: ComposatarOptions = {}) {
    super(options, runtime);
  }
}

export function createComposatar(options?: ComposatarOptions): Composatar {
  return new Composatar(options);
}

export { ComposatarError, ThemeNotFoundError, ThemeValidationError } from './errors.js';
export type {
  AvatarOptions,
  AvatarPlan,
  ColorSpec,
  ComposatarOptions,
  LoadedTheme,
  LoadOptions,
  SaturationOption,
  ThemeDefinition,
  ThemeLayerDefinition,
  ThemeSource,
} from './types.js';

const composatar = createComposatar();

export default composatar;
export const avatar = composatar.avatar.bind(composatar);
export const load = composatar.load.bind(composatar);
export const plan = composatar.plan.bind(composatar);
