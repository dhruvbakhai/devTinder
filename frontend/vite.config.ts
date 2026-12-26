import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // The browser only talks to Vite (localhost:5173). Vite passes every /api call
    // on to the backend, so the login cookie stays on one site and CORS never comes up.
    proxy: {
      '/api': {
        target: 'http://localhost:7777',
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
