import { defineConfig, passthroughImageService } from 'astro/config';
import node from '@astrojs/node';
import vercel from '@astrojs/vercel';

export default defineConfig({
  adapter: process.env.VERCEL ? vercel() : node({ mode: 'standalone' }),
  image: { service: passthroughImageService() },
  devToolbar: { enabled: false }
});
