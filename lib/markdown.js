/**
 * Markdown rendering configuration.
 *
 * Configures the markdown-it parser with plugins for
 * rendering markdown content to HTML throughout the site.
 *
 * @author Nate Meyer <hi@n8.engineer>
 * @module lib/markdown
*/

import md from 'markdown-it';
import mdAnchor from 'markdown-it-anchor';
import mdContainer from 'markdown-it-container';
import mdFootnotes from 'markdown-it-footnote';
import mdKatex from 'markdown-it-katex';
import mdSup from 'markdown-it-sup';
import mdToc from 'markdown-it-table-of-contents';

import highlight from '#lib/highlight.js';

/** @type {md.MarkdownIt} */
const markdown = md({
  linkify: true,
  breaks: true,
  html: true,
  typographer: false,
  highlight,
});

markdown.use(mdAnchor);
markdown.use(mdKatex);
markdown.use(mdSup);

// Table of contents
markdown.use(mdToc, {
  containerHeaderHtml: "<h2>Contents</h2>",
  includeLevel: [2, 3],
});

// ::: visuallyHidden
markdown.use(mdContainer, 'visuallyHidden', {
  render: (tokens, idx) => (
    tokens[idx].nesting === 1 ? '<div class="visually-hidden">\n' : '</div>\n'
  ),
});

// ::: details Summary
markdown.use(mdContainer, 'details', {
  render: (tokens, idx) => {
    if (tokens[idx].nesting === -1) return '</details>\n';

    const summary = tokens[idx].info.trim().slice('details'.length).trim();

    return `<details>\n<summary>${markdown.renderInline(summary || 'Details')}</summary>\n`;
  },
});

// ::: xlarge
markdown.use(mdContainer, 'xlarge', {
  render: (tokens, idx) => {
    if (tokens[idx].nesting === 1) {
      // opening tag
      return '<span className="xlarge">\n';

    } else {
      // closing tag
      return '</span>\n';
    }
  }
});

// ::: large
markdown.use(mdContainer, 'large', {
  render: (tokens, idx) => {
    if (tokens[idx].nesting === 1) {
      // opening tag
      return '<span className="large">\n';

    } else {
      // closing tag
      return '</span>\n';
    }
  }
});

// Footnotes
markdown.use(mdFootnotes);
markdown.renderer.rules.footnote_block_open = () => (
  '<hr/>' +
  '<section class="footnotes">\n' +
  '<h2>Footnotes</h2>\n' +
  '<ol class="footnotes-list">\n'
);
markdown.renderer.rules.footnote_block_close = () => (
  '</ol>\n' +
  '</section>\n'
);

export default markdown;
