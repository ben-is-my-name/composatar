import { createGenava, Genava } from './genava.js';

export { Genava, createGenava };
export { GenavaError, ThemeNotFoundError, ThemeValidationError } from './errors.js';
export type {
  AvatarOptions,
  AvatarPlan,
  ColorSpec,
  GenavaOptions,
  LoadedTheme,
  LoadOptions,
  SaturationOption,
  ThemeDefinition,
  ThemeLayerDefinition,
  ThemeSource,
} from './types.js';

const genava = createGenava();

export default genava;
export const avatar = genava.avatar.bind(genava);
export const load = genava.load.bind(genava);
export const plan = genava.plan.bind(genava);
