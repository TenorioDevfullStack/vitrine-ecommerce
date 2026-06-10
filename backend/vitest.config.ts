import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    setupFiles: ['./src/tests/setup.ts'],
    // mongodb-memory-server baixa o binario na 1a execucao; folga no timeout.
    testTimeout: 60000,
    hookTimeout: 120000,
    fileParallelism: false,
  },
});
