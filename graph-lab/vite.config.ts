import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  // 保留全书的即时跳转和检索。按编排拆出可单独缓存的正文，改讲义时无需重下框架和公式库。
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/katex/')) return 'katex';
          if (id.includes('/node_modules/')) return 'runtime';
          const chapter = id.match(/\/src\/content\/ch(\d+)[ab]?\.ts$/);
          if (chapter) {
            const n = Number(chapter[1]);
            return n <= 3 ? 'ch01-03' : n <= 6 ? 'ch04-06' : n <= 8 ? 'ch07-08' : 'ch09-10';
          }
          if (/\/src\/content\/exam\d{4}\.ts$/.test(id)) return 'exams';
          if (id.endsWith('/src/content/backmatter.ts')) return 'appendices';
        },
      },
    },
  },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  test: { globals: true, environment: 'node', include: ['tests/**/*.test.ts'] },
});
