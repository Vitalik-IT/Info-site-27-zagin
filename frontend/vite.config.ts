import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5351,
    hmr: {
      clientPort: 5351,
    },
    proxy: {
      '/api': {
        target: 'http://localhost:5350',
        changeOrigin: true,
      },
    },
  },
})
