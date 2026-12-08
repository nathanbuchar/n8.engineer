import path from 'path';

import client from '#lib/client.js';
import render from '#lib/render.js';
import runtime from '#lib/runtime.js';

import call from '#lib/plugins/call.js';
import clean from '#lib/plugins/clean.js';
import contentful from '#lib/plugins/contentful.js';
import copy from '#lib/plugins/copy.js';
import watch from '#lib/plugins/watch.js';

import { hasFlag } from '#lib/utils/args.js';
import { src, dist } from '#lib/utils/paths.js';
import { log } from 'console';

const watchEnabled = hasFlag('--watch');
const cacheDisabled = hasFlag('--no-cache');

const config = {
  render,
  plugins: [
    clean(dist()),
    contentful({
      client,
      enableCache: runtime.isDevelopment && !cacheDisabled,
      sources: [
        {
          key: 'tags',
          contentType: 'tag',
        },
        {
          key: 'pages',
          contentType: 'page',
        },
      ],
    }),
    // Denormalizes posts counts for each tag.
    call((ctx) => {
      ctx.tags.forEach((tag) => {
        tag.fields.postCount = ctx.pages.filter((page) => {
          if (!page.fields.blogPost || !page.fields.tags) return false;

          return page.fields.tags.some((t) => t.sys.id === tag.sys.id);
        }).length;
      });
    }),
    copy({
      from: src('static'),
      to: dist(),
    }),
    watch({
      dir: src(),
      enabled: watchEnabled,
      async handler(ctx, builder) {
        await builder.build();
      },
    }),
  ],
  targets: [
    {
      template: '404.njk',
      dest: dist('404.html'),
    },
    {
      template: 'debug.njk',
      dest: dist('debug/index.html'),
      include: '*',
    },
    {
      template: 'rss.njk',
      dest: dist('rss.xml'),
      include: ['pages'],
    },
    {
      template: 'guestbook.njk',
      dest: dist('guestbook/index.html'),
    },
    {
      template: 'journal.njk',
      dest: dist('journal/index.html'),
      include: ['pages'],
    },
    {
      template: 'tags.njk',
      dest: dist('tags/index.html'),
      include: ['tags'],
    },
    (data) => {
      return data.pages.map((page) => {
        return [
          {
            template: 'page.njk',
            dest: dist(`${page.fields.url}/index.html`),
            include: '*',
            extraContext: {
              ...page.fields,
              page,
            },
          },

          // .md version for blog posts
          ...(page.fields.blogPost ? [
            {
              template: 'markdown.njk',
              dest: dist(`${page.fields.url}.md`),
              include: '*',
              extraContext: {
                ...page.fields,
              },
            },
          ] : []),
        ];
      });
    },
    (data) => {
      return data.tags.map((tag) => ({
        template: 'tag.njk',
        dest: dist(`tags/${tag.fields.slug}/index.html`),
        extraContext: {
          ...tag.fields,
          posts: data.pages.filter((page) => {
            if (!page.fields.blogPost || !page.fields.tags) return false;

            return page.fields.tags.some((t) => t.sys.id === tag.sys.id);
          }),
        },
      }));
    },
  ],
};

export default config;
