import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  build: {
    target: 'ES2021',
    rollupOptions: {
      external: ['@tauri-apps/api'],
    },
  },
  server: {
    strictPort: true,
    port: 5173,
  },
});
