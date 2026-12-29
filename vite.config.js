import { defineConfig } from 'vite';
import { resolve } from 'path';
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        en: resolve(__dirname, 'en/index.html'),
        faq: resolve(__dirname, 'faq/index.html'),
        fotoLdr: resolve(__dirname, 'foto-ldr/index.html'),
        guide: resolve(__dirname, 'photobooth-online/index.html'),
      },
    },
  },
});
