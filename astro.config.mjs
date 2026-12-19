// @ts-check

import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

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
  integrations: [mdx(), sitemap()],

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