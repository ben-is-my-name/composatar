import { Composatar as RuntimeComposatar } from './composatar.js';
import { createNodeThemeRuntime } from './theme.js';
const runtime = createNodeThemeRuntime();
export class Composatar {
    #inner;
    constructor(options = {}) {
        this.#inner = new RuntimeComposatar(options, runtime);
    }
    async load(source, options) {
        await this.#inner.load(source, options);
        return this;
    }
    listThemes() {
        return this.#inner.listThemes();
    }
    hasTheme(name) {
        return this.#inner.hasTheme(name);
    }
    getTheme(name) {
        return this.#inner.getTheme(name);
    }
    plan(seed, options) {
        return this.#inner.plan(seed, options);
    }
    async avatar(seed, options) {
        return Buffer.from(await this.#inner.avatar(seed, options));
    }
}
export function createComposatar(options) {
    return new Composatar(options);
}
export { ComposatarError, ThemeNotFoundError, ThemeValidationError } from './errors.js';
const composatar = createComposatar();
export default composatar;
export const avatar = composatar.avatar.bind(composatar);
export const load = composatar.load.bind(composatar);
export const plan = composatar.plan.bind(composatar);
//# sourceMappingURL=index.js.map