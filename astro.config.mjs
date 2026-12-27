import { defineConfig, envField, svgoOptimizer } from 'astro/config';
import icon from 'astro-icon';
import remarkDescription from 'astro-remark-description';
import cloudflare from '@astrojs/cloudflare';
import { unified } from '@astrojs/markdown-remark';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from "@tailwindcss/vite";
import basicSsl from '@vitejs/plugin-basic-ssl';
import Unimport from 'unimport/unplugin';
import unimportConfig from './unimport.config.mjs';
import { site } from './src/config';
import templates from './src/data/templates.json';
import { createSlug } from './src/helpers/createSlug';
import { remarkExternalLinks } from './src/helpers/remarkExternalLinks';
import { remarkReadingTime } from './src/helpers/remarkReadingTime';

// https://astro.build/config
export default defineConfig({
  // Vitest externalises Node built-ins, which the Cloudflare Vite plugin rejects.
  adapter: process.env.VITEST ? undefined : cloudflare({
    imageService: 'compile',
    prerenderEnvironment: 'node',
  }),
  session: false,
  env: {
    schema: {
      TURNSTILE_SITE_KEY: envField.string({ access: 'public', context: 'client', optional: true }),
      GOOGLE_TAG_MANAGER_ID: envField.string({ access: 'public', context: 'client', optional: true }),
    },
  },
  experimental: {
    chromeDevtoolsWorkspace: true,
    contentIntellisense: true,
    incrementalBuild: true,
    svgOptimizer: svgoOptimizer(),
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },
  integrations: [
    icon({
      iconDir: './src/images/icons',
    }),
    react({
      compiler: true,
    }),
    sitemap({
      customPages: [
        ...templates.map(({ name }) =>
          `${site.url}/templates/${createSlug(name)}/preview/`),
      ],
    }),
    (await import('astro-compress')).default(),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [
        [remarkDescription, { name: 'excerpt' }],
        [remarkExternalLinks, {}],
        [remarkReadingTime, {}],
      ],
    }),
    shikiConfig: {
      theme: 'dracula',
      wrap: false,
    },
  },
  prefetch: {
    defaultStrategy: 'hover',
  },
  server: {
  },
  site: site.url,
  vite: {
    plugins: [
      basicSsl(),
      tailwindcss(),
      Unimport.vite(unimportConfig),
    ],
    server: {
      https: true,
    },
  },
});
