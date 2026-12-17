import { defineConfig, passthroughImageService } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
  adapter: node({ mode: 'standalone' }),
  image: { service: passthroughImageService() },
  devToolbar: { enabled: false }
});
