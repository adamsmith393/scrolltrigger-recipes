import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

// Every recipes/NN-slug/index.html is its own entry, plus the root index.
const recipes = readdirSync(resolve(import.meta.dirname, 'recipes'), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => [d.name, resolve(import.meta.dirname, 'recipes', d.name, 'index.html')]);

export default defineConfig({
  base: './',
  server: { port: 5191, strictPort: true },
  build: {
    rollupOptions: {
      input: { main: resolve(import.meta.dirname, 'index.html'), ...Object.fromEntries(recipes) },
    },
  },
});
