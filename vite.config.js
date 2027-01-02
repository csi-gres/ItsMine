import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './', 
  plugins: [react()],
  resolve: { dedupe: ['react', 'react-dom'] },
  server: { port: 5173, allowedHosts: true },
  preview: { port: 5173, allowedHosts: true },
  build: { outDir: 'dist', assetsDir: 'assets/app' },
});
