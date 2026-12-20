import { Composatar as RuntimeComposatar } from './composatar.js';
import { createNodeThemeRuntime } from './theme.js';
import type {
  AvatarOptions,
  AvatarPlan,
  ComposatarOptions,
  LoadedTheme,
  LoadOptions,
  ThemeSource,
} from './types.js';

const runtime = createNodeThemeRuntime();

export class Composatar {
  readonly #inner: RuntimeComposatar;

  constructor(options: ComposatarOptions = {}) {
    this.#inner = new RuntimeComposatar(options, runtime);
  }

  async load(source: ThemeSource, options?: LoadOptions): Promise<this> {
    await this.#inner.load(source, options);
    return this;
  }

  listThemes(): Promise<string[]> {
    return this.#inner.listThemes();
  }

  hasTheme(name: string): Promise<boolean> {
    return this.#inner.hasTheme(name);
  }

  getTheme(name: string): Promise<LoadedTheme> {
    return this.#inner.getTheme(name);
  }

  plan(seed: string | number, options?: AvatarOptions): Promise<AvatarPlan> {
    return this.#inner.plan(seed, options);
  }

  async avatar(seed: string | number, options?: AvatarOptions): Promise<Buffer> {
    return Buffer.from(await this.#inner.avatar(seed, options));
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
