import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  // The tests' demo server (--mode demo) gets its own cache, so it can run beside "npm run dev".
  ...(mode === 'demo' && { cacheDir: 'node_modules/.vite-demo' }),
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  // Same address for the page and the API, as in production, so no CORS and the login cookie will work.
  server: { proxy: { '/api': 'http://localhost:8080' } },
}))
