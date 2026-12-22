/**
 * Fener Store katalog API'si (Express 5).
 *   npm run api        -> geliştirme (dosya değişince yeniden başlar)
 *   npm run api:start  -> tek seferlik çalıştırma
 */
import { createApp } from './app'

try {
  process.loadEnvFile('.env')
}
catch {
  // .env yoksa varsayılanlar kullanılır
}

// API_PORT (.env) yoksa barındırma servisinin verdiği PORT kullanılır (ör. Render)
const port = Number(process.env.API_PORT ?? process.env.PORT ?? 3001)
const corsOrigins = (process.env.API_CORS_ORIGINS ?? 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean)

const app = createApp({
  corsOrigins,
  allowLocalhost: process.env.NODE_ENV !== 'production',
  delayMs: Number(process.env.API_DELAY_MS ?? 0),
  logRequests: process.env.NODE_ENV !== 'test',
})

app.listen(port, () => {
  console.info(`[api] Fener Store API http://localhost:${port}/api (CORS: ${corsOrigins.join(', ')})`)
})
