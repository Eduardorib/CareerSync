import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    // Falhar em vez de trocar de porta em silêncio.
    strictPort: true,
    // Mesma origem no desenvolvimento: /api vai para o FastAPI (ADR 0003).
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  test: { environment: 'jsdom' },
})
