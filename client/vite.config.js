import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En développement, /api est redirigé vers le serveur Express (port 4000)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: { '/api': 'http://localhost:4000' },
  },
  build: { outDir: 'dist', target: 'es2020', chunkSizeWarningLimit: 1500 },
});
