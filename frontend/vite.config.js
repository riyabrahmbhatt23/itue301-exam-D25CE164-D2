import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@agent-route': fileURLToPath(new URL(
        mode === 'eager' ? './src/agent.eager.jsx' : './src/agent.lazy.jsx',
        import.meta.url,
      )),
    },
  },
  build: { outDir: mode === 'eager' ? 'dist/eager' : 'dist/lazy' },
}));