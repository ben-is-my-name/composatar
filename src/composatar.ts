import type { Bytes } from './bytes.js';
import { ThemeNotFoundError, ThemeValidationError } from './errors.js';
import { planAvatar } from './planner.js';
import { renderAvatar } from './render.js';
import type {
  AvatarOptions,
  AvatarPlan,
  ComposatarOptions,
  LoadedTheme,
  LoadOptions,
  ThemeRuntime,
  ThemeSource,
} from './types.js';

export class Composatar {
  readonly #themes = new Map<string, LoadedTheme>();
  readonly #defaults: Required<Pick<ComposatarOptions, 'theme' | 'background'>> & Pick<ComposatarOptions, 'size' | 'saturation'>;
  readonly #builtins: boolean;
  readonly #runtime: ThemeRuntime;
  #ready: Promise<void> | null = null;

  constructor(options: ComposatarOptions = {}, runtime: ThemeRuntime) {
    this.#defaults = {
      theme: options.theme ?? 'lemm',
      background: options.background ?? '#ffffff',
      size: options.size,
      saturation: options.saturation,
    };
    this.#builtins = options.builtins ?? true;
    this.#runtime = runtime;
  }

  async load(source: ThemeSource, options?: LoadOptions): Promise<this> {
    await this.#ensureReady();
    const theme = await this.#runtime.loadSource(source, options);
    this.#themes.set(theme.name, theme);
    return this;
  }

  async listThemes(): Promise<string[]> {
    await this.#ensureReady();
    return [...this.#themes.keys()].sort();
  }

  async hasTheme(name: string): Promise<boolean> {
    await this.#ensureReady();
    return this.#themes.has(name);
  }

  async getTheme(name: string): Promise<LoadedTheme> {
    await this.#ensureReady();
    const theme = this.#themes.get(name);
    if (!theme) throw new ThemeNotFoundError(name);
    return theme;
  }

  async plan(seed: string | number, options: AvatarOptions = {}): Promise<AvatarPlan> {
    if (seed == null || seed === '') {
      throw new ThemeValidationError('seed is required to generate an avatar');
    }
    const theme = await this.getTheme(options.theme ?? this.#defaults.theme);
    return await planAvatar(
      theme,
      seed,
      options.background ?? this.#defaults.background,
      options.saturation ?? this.#defaults.saturation,
    );
  }

  async avatar(seed: string | number, options: AvatarOptions = {}): Promise<Bytes> {
    const plan = await this.plan(seed, options);
    const theme = await this.getTheme(plan.theme);
    return renderAvatar(theme, plan, options.size ?? this.#defaults.size);
  }

  async #ensureReady(): Promise<void> {
    if (!this.#ready) {
      this.#ready = this.#loadBuiltins();
    }
    await this.#ready;
  }

  async #loadBuiltins(): Promise<void> {
    if (!this.#builtins) return;
    for (const theme of await this.#runtime.loadBuiltins()) {
      this.#themes.set(theme.name, theme);
    }
  }
}

export function createComposatar(options: ComposatarOptions | undefined, runtime: ThemeRuntime): Composatar {
  return new Composatar(options, runtime);
}
