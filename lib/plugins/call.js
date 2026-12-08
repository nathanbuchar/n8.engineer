/**
 * Call plugin.
 *
 * @author Nate Meyer <hi@n8.engineer>
 * @module lib/plugins/call
*/

/**
 * Runs a function.
 *
 * @param {Function} fn
 * @returns {Plugin}
 * @example
 * plugins: [
 *   call(async (ctx, builder) => {
 *     ctx.foo = 'bar';
 *   }),
 * ]
 */
function callPlugin(fn) {
  return {
    async run(ctx, builder) {
      await fn(ctx, builder);
    },
  };
}

export default callPlugin;
