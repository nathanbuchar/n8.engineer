/**
 * Vendors plugin.
 *
 * Copies packages from `node_modules`, with everything they depend on,
 * so the browser can load them. Each one's import map entry goes into
 * the context as `vendors`, for the page's import map and anything else
 * that needs to know where they're served.
 *
 * @author Claude Opus 5.5
 * @module lib/plugins/vendors
 */

import fs from 'fs/promises';
import path from 'path';

/**
 * Reads a package's `package.json`.
 *
 * @param {string} from
 * @param {string} name
 * @returns {Promise<Object>}
 */
const readPackage = async (from, name) => {
  return JSON.parse(await fs.readFile(path.join(from, name, 'package.json'), 'utf8'));
};

/**
 * The file a package's bare import resolves to.
 *
 * @param {Object} pkg
 * @returns {string}
 */
const entryOf = (pkg) => {
  const root = pkg.exports?.['.'] ?? pkg.exports;
  const entry = typeof root === 'string' ? root : root?.import ?? root?.default;

  return entry ?? pkg.module ?? pkg.main ?? 'index.js';
};

/**
 * Collects packages and everything they depend on.
 *
 * @param {string} from The `node_modules` directory.
 * @param {string[]} names
 * @returns {Promise<Map<string, Object>>} Package name → `package.json`.
 */
const withDependencies = async (from, names) => {
  const found = new Map();
  const visit = async (name) => {
    if (found.has(name)) return;
    found.set(name, null);

    const pkg = await readPackage(from, name);
    found.set(name, pkg);
    await Promise.all(Object.keys(pkg.dependencies ?? {}).map(visit));
  };

  await Promise.all(names.map(visit));

  return found;
};

/**
 * @param {Object} target
 * @param {string} target.from The `node_modules` directory.
 * @param {string[]} target.packages
 * @param {string} target.to Where the packages are copied.
 * @param {string} target.url Where `to` is served.
 * @returns {Plugin}
 * @example
 * plugins: [
 *   vendors({
 *     from: 'node_modules',
 *     packages: ['intl-messageformat'],
 *     to: 'dist/js/vendor',
 *     url: '/js/vendor',
 *   }),
 * ]
 */
function vendorsPlugin(target) {
  const { from } = target;

  return {
    async run(ctx) {
      const packages = await withDependencies(from, target.packages);

      const copy = (name) => fs.cp(path.join(from, name), path.join(target.to, name), {
        recursive: true,
        force: true,
      });

      await Promise.all([...packages.keys()].map(copy));

      ctx.vendors = Object.fromEntries([...packages].map(([name, pkg]) => {
        return [name, path.posix.join(target.url, name, entryOf(pkg))];
      }));
    },
  };
}

export default vendorsPlugin;
