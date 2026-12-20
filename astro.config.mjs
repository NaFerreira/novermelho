// @ts-check

import fs from 'node:fs';
import path from 'node:path';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// Lê pubDate/updatedDate do frontmatter para informar `lastmod` no sitemap.
function readArticleLastmods() {
  const contentDir = process.env.BLOG_CONTENT_DIR || './src/content/blog';
  const dir = path.resolve(process.cwd(), contentDir);
  const lastmods = new Map();
  if (!fs.existsSync(dir)) return lastmods;

  for (const file of fs.readdirSync(dir)) {
    if (!/\.(md|mdx)$/i.test(file)) continue;
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const frontmatter = raw.match(/^---\s*([\s\S]*?)\s*---/);
    if (!frontmatter) continue;
    const updated = frontmatter[1].match(/^updatedDate:\s*["']?([^"'\r\n]+?)["']?\s*$/m);
    const published = frontmatter[1].match(/^pubDate:\s*["']?([^"'\r\n]+?)["']?\s*$/m);
    const rawDate = (updated?.[1] ?? published?.[1] ?? '').trim();
    if (!rawDate) continue;
    const date = new Date(rawDate.length === 10 ? `${rawDate}T00:00:00.000Z` : rawDate);
    if (Number.isNaN(date.valueOf())) continue;
    const slug = file.replace(/\.(md|mdx)$/i, '');
    lastmods.set(`/blog/${slug}/`, date.toISOString());
  }
  return lastmods;
}

const articleLastmods = readArticleLastmods();

// Plugins do processador de Markdown padrão do Astro 7 (satteri).
// Aqui: links externos escritos em artigos (.md/.mdx) abrem em nova aba com rel seguro.
const externalLinksPlugin = {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const href = node.properties?.href;
      if (typeof href === 'string' && /^https?:\/\//i.test(href)) {
        ctx.setProperty(node, 'target', '_blank');
        ctx.setProperty(node, 'rel', 'noopener noreferrer');
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: 'https://novermelho.blog.naferreira.com.br',
  // outDir alternativo usado pelos builds isolados dos testes (tests/servers/start.mjs)
  outDir: process.env.ASTRO_OUT_DIR || './dist',
  adapter: node({ mode: 'standalone' }),
  integrations: [
    mdx(),
    sitemap({
      serialize(item) {
        const pathname = new URL(item.url).pathname.replace(/\/?$/, '/');
        const lastmod = articleLastmods.get(pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],

  markdown: {
    processor: satteri({ hastPlugins: [externalLinksPlugin] }),
  },

  fonts: [
      {
          provider: fontProviders.local(),
          name: 'Rethink Sans',
          cssVariable: '--font-rethink',
          fallbacks: ['system-ui', 'sans-serif'],
          options: {
              variants: [
                  {
                      src: ['./src/assets/fonts/rethink-sans-latin.woff2'],
                      weight: '400 700',
                      style: 'normal',
                      display: 'swap',
                  },
              ],
          },
      },
    ],

  vite: {
    plugins: [tailwindcss()],
  },
});