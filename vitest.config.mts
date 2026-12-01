import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const from = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Unit tests for the server and browser helpers. Screens are checked in a real browser.
export default defineConfig({
  resolve: {
    alias: { '@nat/contracts': from('src/contracts'), '@': from('src') },
  },
  test: {
    include: ['test/**/*.test.ts'],
    environment: 'node',
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
