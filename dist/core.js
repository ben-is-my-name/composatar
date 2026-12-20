import { Composatar as RuntimeComposatar } from './composatar.js';
import { createPortableThemeRuntime } from './core-theme.js';
const runtime = createPortableThemeRuntime();
export class Composatar extends RuntimeComposatar {
    constructor(options = {}) {
        super(options, runtime);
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
//# sourceMappingURL=core.js.map