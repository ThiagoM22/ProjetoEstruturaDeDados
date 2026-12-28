import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  appType: 'mpa',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: [
        resolve(root, 'index.html'),
        resolve(root, 'visualizador.html'),
        resolve(root, 'guia/index.html'),
        resolve(root, 'guia/array.html'),
        resolve(root, 'guia/pilha.html'),
        resolve(root, 'guia/fila.html'),
        resolve(root, 'guia/lista-encadeada.html'),
        resolve(root, 'guia/arvore-binaria.html')
      ]
    }
  }
});
