/**
 * Nunjucks template environment configuration.
 *
 * Configures the Nunjucks templating engine with custom
 * globals, filters, and utilities for the build system.
 *
 * @author Nate Meyer <hi@n8.engineer>
 * @module lib/nunjucks
*/

import nunjucks from 'nunjucks';
import { decode } from 'html-entities';

import * as constants from '#lib/constants.js';
import markdown from '#lib/markdown.js';

// =========================================================
// ENVIRONMENT
// =========================================================

/** @type {nunjucks.NunjucksEnvironment} */
const env = nunjucks.configure(constants.SRC_DIR, {
  noCache: true,
});

// =========================================================
// GLOBALS
// =========================================================

/**
 * Returns the current Nunjucks context.
 *
 * @param {Object} [extraContext={}]
 * @returns {Object}
 */
env.addGlobal('ctx', function () {
  return this.ctx;
});

/**
 * Returns selected properties from the current Node
 * environment.
 *
 * @returns {Object}
 */
env.addGlobal('env', {
  origin: process.env.ORIGIN,
  nodeEnv: process.env.NODE_ENV,
  hash: process.env.HASH,
  date: new Date(),
});

// =========================================================
// FILTERS
// =========================================================

/**
 * Renders markdown to HTML.
 *
 * @param {string} str
 * @returns {string}
 * @example
 * {{ "# Heading" | markdown | safe }}
 * => "<div><h1>Heading</h1></div>"
 */
env.addFilter('markdown', (str) => {
  return markdown.render(str);
});

/**
 * Renders inline markdown without wrapping `<p>` tags.
 *
 * @param {string} str
 * @returns {string}
 * @example
 * {{ "# Heading" | markdownInline | safe }}
 * => "<h1>Heading</h1>"
 */
env.addFilter('markdownInline', (str) => {
  return markdown.renderInline(str);
});

/**
 * Filters an array given the truthiness of a specified field.
 *
 * @param {Array} items
 * @param {string} field
 * @returns {Array}
 * @example
 * {% set blogPosts = pages | selectByField('blogPost') %}
 */
env.addFilter('selectByField', (items, field) => {
  return items.filter((item) => {
    return Boolean(item.fields[field]);
  });
});

/**
 * Sorts an array given value of a specified field.
 *
 * @param {Array} items
 * @param {string} field
 * @returns {Array}
 * @example
 * {% set tags = pages | sortByField('name') %}
 */
env.addFilter('sortByField', (items, field, reverse = false) => {
  return items.toSorted((a, b) => {
    const aValue = a.fields[field];
    const bValue = b.fields[field];

    if (aValue < bValue) {
      return reverse ? 1 : -1;
    } else {
      return reverse ? -1 : 1;
    }
  });
});

/**
 * Converts a date time string into a UTC string.
 *
 * @param {string} str
 * @returns {string}
 * @example
 * {{ "2024-06-29T00:00:00.000Z" | toDateObject }}
 * => Date
 */
env.addFilter('toDateObject', (str) => {
  return new Date(str);
});

/**
 * Dumps object wrapped in `<pre>` tags.
 *
 * @param {Object} obj
 * @returns {string}
 * @example
 * {{ ctx() | debug }}
 * => "<pre>...</pre>"
 */
env.addFilter('debug', function (obj) {
  const str = env.filters.escape(env.filters.dump(obj, 2));

  return env.filters.safe(`<pre>${str}</pre>`);
});

/**
 * Unescapes html entities.
 *
 * @param {string} str
 * @returns {string}
 * @example
 * {{ '&lt;br /&gt;' | unescape }}
 * => "<br />"
 */
env.addFilter('unescape', (str) => {
  return env.filters.safe(decode(str));
});

export default env;
