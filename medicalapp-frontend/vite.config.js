import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5000,
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      '0.0.0.0',
      '.replit.dev',
      'd1fef9e2-eded-47e8-a27e-e842e5a2902f-00-200te8vp53g16.kirk.replit.dev'
    ],
    headers: {
      'Access-Control-Allow-Origin': 'https://d1fef9e2-eded-47e8-a27e-e842e5a2902f-00-200te8vp53g16.kirk.replit.dev',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Origin, X-Requested-With, Content-Type, Accept, Authorization',
      'Access-Control-Allow-Credentials': 'true',
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
    proxy: {
      '/api': {
        target: 'https://d1fef9e2-eded-47e8-a27e-e842e5a2902f-00-200te8vp53g16.kirk.replit.dev:8000',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})