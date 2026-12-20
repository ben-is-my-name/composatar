import { createGenava, Genava } from './genava.js';
export { Genava, createGenava };
export { GenavaError, ThemeNotFoundError, ThemeValidationError } from './errors.js';
const genava = createGenava();
export default genava;
export const avatar = genava.avatar.bind(genava);
export const load = genava.load.bind(genava);
export const plan = genava.plan.bind(genava);
//# sourceMappingURL=index.js.map