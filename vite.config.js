import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },

    server: {
      port: 5173,
      allowedHosts: ['paralyses-subfloor-overdraft.ngrok-free.dev'],
      // Dev only: forwards /api/* to the backend so the browser never makes a cross-origin call (no CORS).
      proxy: {
        // Interview Intelligence service (generate, difficulty, regenerate, duplicates, reference-answer).
        // Listed first so it wins over '/api'. The regex keeps it off the main backend's /api/v1/interviews/* routes.
        '^/api/v1/interview/': {
          target: env.VITE_AI_PROXY_TARGET || env.VITE_PROXY_TARGET,
          changeOrigin: true,
          secure: true,
          headers: { 'ngrok-skip-browser-warning': 'true' },
        },
        // Everything else goes to the main backend.
        '/api': {
          target: env.VITE_PROXY_TARGET,
          changeOrigin: true,
          secure: true,
          headers: { 'ngrok-skip-browser-warning': 'true' },
        },
      },
    },

    test: {
      environment: 'jsdom',
      globals: true,
    },
  };
});