#!/usr/bin/env node
/**
 * Katalog API'sini (server-api) başlatır, hazır olmasını bekler, verilen komutu çalıştırır ve sonunda API'yi kapatır.
 * SSG sayfaları build sırasında API'den veri çektiği için `build` / `generate` bu betikle çalıştırılır;
 * `dev:all` ile de API + Nuxt tek komutla açılır.
 *
 *   node scripts/run-with-api.mjs nuxt generate
 *
 * API zaten çalışıyorsa (ör. ayrı terminalde `npm run api`) yeniden başlatılmaz.
 * Windows, macOS ve Linux'ta çalışır.
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'

if (existsSync('.env')) process.loadEnvFile('.env')

const port = process.env.API_PORT || '3001'
const healthUrl = `http://127.0.0.1:${port}/api/health`
const [command, ...args] = process.argv.slice(2)

if (!command) {
  console.error('Kullanım: node scripts/run-with-api.mjs <komut> [argümanlar]')
  process.exit(1)
}

async function apiIsUp() {
  try {
    const response = await fetch(healthUrl, { signal: AbortSignal.timeout(1500) })
    return response.ok
  }
  catch {
    return false
  }
}

let api = null

function stopApi() {
  if (api && api.exitCode === null) api.kill()
}

if (await apiIsUp()) {
  console.info(`[run-with-api] API zaten çalışıyor (${healthUrl})`)
}
else {
  console.info('[run-with-api] Katalog API başlatılıyor...')
  // tsx yükleyicisiyle doğrudan node çalıştırılır (kabuk yok → Windows'ta da süreç düzgün kapanır)
  api = spawn(process.execPath, ['--import', 'tsx', 'server-api/src/index.ts'], {
    stdio: ['ignore', 'inherit', 'inherit'],
    env: process.env,
  })
  api.on('exit', (code) => {
    if (code && code !== 0) console.error(`[run-with-api] API ${code} koduyla kapandı`)
  })

  let ready = false
  for (let i = 0; i < 60 && !ready; i++) {
    await sleep(500)
    ready = await apiIsUp()
  }
  if (!ready) {
    console.error(`[run-with-api] API 30 sn içinde hazır olmadı (${healthUrl}). API_PORT kullanımda olabilir.`)
    stopApi()
    process.exit(1)
  }
  console.info(`[run-with-api] API hazır: ${healthUrl}`)
}

// `npm run` yerel node_modules/.bin klasörünü PATH'e ekler; Windows'ta .cmd betikleri için kabuk gerekir
const child = spawn(command, args, {
  stdio: 'inherit',
  env: process.env,
  shell: process.platform === 'win32',
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    child.kill(signal)
    stopApi()
  })
}

child.on('exit', (code) => {
  stopApi()
  process.exit(code ?? 0)
})
