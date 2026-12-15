/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import type { IncomingMessage, ServerResponse } from 'node:http'

// ================= Навчальний «сервер» (лише для npm run dev / preview) =================
function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((r) => {
    let b = ''
    req.on('data', (c) => (b += c))
    req.on('end', () => r(b))
  })
}

async function api(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const url = new URL(req.url ?? '/', 'http://localhost')
  if (url.pathname !== '/api/consultation' || req.method !== 'POST') return next()
  const body = JSON.parse((await readBody(req)) || '{}')
  console.log('[api] заявка:', body)
  // текст зі словом «помилка» сервер відхиляє — щоб перевірити обробку помилок
  const fail = String(body.message).toLowerCase().includes('помилка')
  setTimeout(() => {
    if (res.writableEnded || res.destroyed) return
    res.statusCode = fail ? 500 : 200
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(fail ? { error: 'fail' } : { id: Date.now() }))
  }, 1000)
}

const mockApi = (): Plugin => ({
  name: 'mock-api',
  configureServer: (s) => void s.middlewares.use((req, res, next) => void api(req, res, next)),
  configurePreviewServer: (s) => void s.middlewares.use((req, res, next) => void api(req, res, next)),
})

export default defineConfig({
  plugins: [react(), tailwindcss(), mockApi()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.tsx'],
  },
})
