// frontend/vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',  
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true, // 🔥 ADD THIS to prevent "Host Check" errors from ngrok
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        ws: true // 🔥 Recommended if your /sse endpoint uses WebSockets later
      }
    }
  }
})