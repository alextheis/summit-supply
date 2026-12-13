import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api/v1/orders': 'http://127.0.0.1:8002',
      '/api/v1/products': 'http://127.0.0.1:8001',
    },
  },
  test: {
    maxWorkers: 2,
    testTimeout: 15000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/*.test.*'],
      reporter: ['text', 'html', 'json-summary', 'lcov'],
      thresholds: { lines: 80 },
    },
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
