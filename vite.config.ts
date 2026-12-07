import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // three.js is large and loaded on its own after the page renders
  build: { chunkSizeWarningLimit: 700 },
});
