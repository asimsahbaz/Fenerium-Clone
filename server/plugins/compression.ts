/**
 * SSR ile üretilen HTML yanıtlarını sıkıştırır (Lighthouse: "metin sıkıştırmayı etkinleştirin").
 * Statik dosyalar build sırasında sıkıştırılır (nuxt.config.ts → nitro.compressPublicAssets).
 * Not: Gerçek yayında bu işi genelde CDN / ters vekil sunucu yapar; yerel `npm run start` için eklenmiştir.
 */
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

export default defineNitroPlugin((nitroApp) => {
  // Geliştirme ve build-zamanı ön render (SSG) sırasında dokunulmaz: dosyaya sıkıştırılmış içerik yazılmasın
  if (import.meta.dev || import.meta.prerender) return

  nitroApp.hooks.hook('render:response', (response, { event }) => {
    // Hata sayfası Nuxt tarafından iç istekle (/__nuxt_error) üretilip dış yanıta metin olarak kopyalanır;
    // burada sıkıştırılırsa gövde bozulur. Bu yüzden hata render'ı sıkıştırılmaz.
    if (event.path.startsWith('/__nuxt_error')) return
    if (typeof response.body !== 'string' || response.body.length < 1024) return
    const headers = response.headers ?? {}
    if (headers['content-encoding']) return

    const accept = getRequestHeader(event, 'accept-encoding') ?? ''
    if (/\bbr\b/.test(accept)) {
      response.body = brotliCompressSync(response.body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })
      headers['content-encoding'] = 'br'
    }
    else if (/\bgzip\b/.test(accept)) {
      response.body = gzipSync(response.body, { level: 6 })
      headers['content-encoding'] = 'gzip'
    }
    else {
      return
    }
    headers.vary = 'Accept-Encoding'
    response.headers = headers
  })
})
