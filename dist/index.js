import { createComposatar, Composatar } from './composatar.js';
export { Composatar, createComposatar };
export { ComposatarError, ThemeNotFoundError, ThemeValidationError } from './errors.js';
const composatar = createComposatar();
export default composatar;
export const avatar = composatar.avatar.bind(composatar);
export const load = composatar.load.bind(composatar);
export const plan = composatar.plan.bind(composatar);
//# sourceMappingURL=index.js.map