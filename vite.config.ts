import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // three.js is large and loaded on its own after the page renders
  build: { chunkSizeWarningLimit: 700 },
  // used by `npm start` when the site runs as a Render Web Service
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 4173,
    allowedHosts: true,
  },
});
