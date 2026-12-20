/**
 * SSR sayfalarında bileşen stilleri zaten HTML içine gömülür (Nuxt `features.inlineStyles`).
 * Aynı stillerin ayrıca <link rel="stylesheet"> ile yüklenmesi ilk boyamayı (FCP/LCP) engelliyordu.
 * Bu eklenti bağlantıları "render'ı engellemeyen" hale getirir: dosyalar yine indirilir ve uygulanır
 * (sonradan açılan pencereler ve istemci tarafı gezinme için), ama ilk boyama beklemez.
 *
 * Güvenli olduğu doğrulandı: SSR çıktısındaki tüm scoped stil kimliklerinin CSS'i satır içinde mevcut.
 */
const STYLESHEET_LINK = /<link rel="stylesheet" href="([^"]+)" crossorigin>/g

export default defineNitroPlugin((nitroApp) => {
  if (import.meta.dev) return

  nitroApp.hooks.hook('render:html', (html) => {
    html.head = html.head.map(chunk => chunk.replace(
      STYLESHEET_LINK,
      (_match, href: string) =>
        `<link rel="stylesheet" href="${href}" crossorigin media="print" onload="this.media='all'">`
        + `<noscript><link rel="stylesheet" href="${href}" crossorigin></noscript>`,
    ))
  })
})
