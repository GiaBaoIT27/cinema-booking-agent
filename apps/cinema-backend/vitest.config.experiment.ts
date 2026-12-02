import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const srcDir = fileURLToPath(new URL('./src/', import.meta.url));

/**
 * Thí nghiệm đo đạc cho báo cáo (không chạy trong CI). Cần Postgres + Redis như integration test.
 *   npm run experiment:seat-hold
 */
export default defineConfig({
  resolve: {
    alias: [
      { find: /^#modules\/(.*)\.js$/, replacement: `${srcDir}modules/$1.ts` },
      { find: /^#src\/(.*)\.js$/, replacement: `${srcDir}$1.ts` },
    ],
  },
  test: {
    globals: true,
    include: ['src/experiments/**/*.experiment.ts'],
    testTimeout: 120_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
});
