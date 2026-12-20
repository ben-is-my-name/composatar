import { ThemeNotFoundError, ThemeValidationError } from './errors.js';
import { planAvatar } from './planner.js';
import { renderAvatar } from './render.js';
import { loadBuiltinThemes, loadThemeSource } from './theme.js';
export class Composatar {
    #themes = new Map();
    #defaults;
    #builtins;
    #ready = null;
    constructor(options = {}) {
        this.#defaults = {
            theme: options.theme ?? 'lemm',
            background: options.background ?? '#ffffff',
            size: options.size,
            saturation: options.saturation,
        };
        this.#builtins = options.builtins ?? true;
    }
    async load(source, options) {
        await this.#ensureReady();
        const theme = await loadThemeSource(source, options);
        this.#themes.set(theme.name, theme);
        return this;
    }
    async listThemes() {
        await this.#ensureReady();
        return [...this.#themes.keys()].sort();
    }
    async hasTheme(name) {
        await this.#ensureReady();
        return this.#themes.has(name);
    }
    async getTheme(name) {
        await this.#ensureReady();
        const theme = this.#themes.get(name);
        if (!theme)
            throw new ThemeNotFoundError(name);
        return theme;
    }
    async plan(seed, options = {}) {
        if (seed == null || seed === '') {
            throw new ThemeValidationError('seed is required to generate an avatar');
        }
        const theme = await this.getTheme(options.theme ?? this.#defaults.theme);
        return planAvatar(theme, seed, options.background ?? this.#defaults.background, options.saturation ?? this.#defaults.saturation);
    }
    async avatar(seed, options = {}) {
        const plan = await this.plan(seed, options);
        const theme = await this.getTheme(plan.theme);
        return renderAvatar(theme, plan, options.size ?? this.#defaults.size);
    }
    async #ensureReady() {
        if (!this.#ready) {
            this.#ready = this.#loadBuiltins();
        }
        await this.#ready;
    }
    async #loadBuiltins() {
        if (!this.#builtins)
            return;
        for (const theme of await loadBuiltinThemes()) {
            this.#themes.set(theme.name, theme);
        }
    }
}
export function createComposatar(options) {
    return new Composatar(options);
}
//# sourceMappingURL=composatar.js.map