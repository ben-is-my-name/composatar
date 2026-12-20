import { access, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ThemeNotFoundError, ThemeValidationError } from './errors.js';
import { builtinThemeNames, loadThemeDefinition as loadThemeDefinitionPortable, unwrapTheme, } from './theme-load.js';
const builtinsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'themes');
export { builtinThemeNames };
export function builtinThemePath(name) {
    return path.join(builtinsDir, name);
}
export async function loadThemeDefinition(definition, root) {
    return loadThemeDefinitionPortable(definition, root ? createFileReader(root) : undefined);
}
export async function loadThemeSource(source, options = {}) {
    if (source instanceof URL) {
        return loadThemeSource(fileURLToPath(source), options);
    }
    if (typeof source === 'string') {
        return loadThemeFromString(source, options);
    }
    return loadThemeDefinition(unwrapTheme(source));
}
export async function loadBuiltinThemes() {
    return Promise.all(builtinThemeNames.map((name) => loadThemeFromDirectory(builtinThemePath(name), name)));
}
export function createNodeThemeRuntime() {
    return {
        loadSource: loadThemeSource,
        loadBuiltins: loadBuiltinThemes,
    };
}
async function loadThemeFromString(source, options) {
    const paths = options.paths ?? [process.cwd()];
    if (await exists(source)) {
        return loadThemeFromPath(path.resolve(source));
    }
    for (const base of paths) {
        const candidate = path.resolve(base, source);
        if (await exists(candidate)) {
            return loadThemeFromPath(candidate);
        }
    }
    if (isPathLike(source)) {
        throw new ThemeNotFoundError(source);
    }
    return loadThemeFromPackage(source, paths);
}
async function loadThemeFromPackage(name, paths) {
    const packageDir = resolvePackageDir(name, paths);
    const manifest = await readJson(path.join(packageDir, 'package.json'));
    const configured = manifest.composatar;
    if (typeof configured === 'string') {
        return loadThemeFromPath(path.resolve(packageDir, configured));
    }
    if (configured?.theme) {
        return loadThemeFromPath(path.resolve(packageDir, configured.theme));
    }
    if (configured?.themes?.[0]) {
        return loadThemeFromPath(path.resolve(packageDir, configured.themes[0]));
    }
    if (await exists(path.join(packageDir, 'theme.json'))) {
        return loadThemeFromDirectory(packageDir, name);
    }
    if (manifest.main) {
        return loadThemeFromPath(path.resolve(packageDir, manifest.main));
    }
    throw new ThemeValidationError(`Package "${name}" does not export a composatar theme`);
}
async function loadThemeFromPath(target) {
    const info = await stat(target).catch((cause) => {
        throw new ThemeNotFoundError(target, { cause });
    });
    if (info.isDirectory()) {
        return loadThemeFromDirectory(target, path.basename(target));
    }
    if (target.endsWith('.json')) {
        const definition = await readJson(target);
        return loadThemeDefinition(definition, path.dirname(target));
    }
    const imported = await import(pathToFileURL(target).href);
    return loadThemeDefinition(unwrapTheme(imported), path.dirname(target));
}
async function loadThemeFromDirectory(directory, fallbackName) {
    const themeJson = path.join(directory, 'theme.json');
    if (await exists(themeJson)) {
        const definition = await readJson(themeJson);
        return loadThemeDefinition({ ...definition, name: definition.name ?? fallbackName }, directory);
    }
    const modulePath = await firstExisting([
        path.join(directory, 'theme.js'),
        path.join(directory, 'index.js'),
    ]);
    if (modulePath) {
        return loadThemeFromPath(modulePath);
    }
    throw new ThemeValidationError(`No theme.json found in ${directory}`);
}
function createFileReader(root) {
    return async (assetPath) => {
        const filePath = path.isAbsolute(assetPath) ? assetPath : path.join(root, assetPath);
        return readFile(filePath);
    };
}
function resolvePackageDir(name, paths) {
    for (const base of paths) {
        for (const candidate of [path.join(base, name), path.join(base, 'node_modules', name)]) {
            if (existsSync(path.join(candidate, 'package.json'))) {
                return candidate;
            }
        }
    }
    const require = createRequire(pathToFileURL(path.join(paths[0] ?? process.cwd(), 'noop.js')));
    try {
        return path.dirname(require.resolve(`${name}/package.json`, { paths }));
    }
    catch {
        try {
            let current = path.dirname(require.resolve(name, { paths }));
            while (current !== path.dirname(current)) {
                if (existsSync(path.join(current, 'package.json'))) {
                    return current;
                }
                current = path.dirname(current);
            }
        }
        catch (cause) {
            throw new ThemeNotFoundError(name, { cause });
        }
    }
    throw new ThemeNotFoundError(name);
}
function isPathLike(value) {
    return value.startsWith('.') || value.startsWith('/') || value.startsWith('file:') || value.includes('\\') || value.includes('/');
}
async function readJson(filePath) {
    try {
        return JSON.parse(await readFile(filePath, 'utf8'));
    }
    catch (cause) {
        throw new ThemeValidationError(`Unable to read ${filePath}`, { cause });
    }
}
async function firstExisting(filePaths) {
    for (const filePath of filePaths) {
        if (await exists(filePath))
            return filePath;
    }
    return null;
}
async function exists(filePath) {
    try {
        await access(filePath);
        return true;
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=theme.js.map