import { getInfoPage, type InfoPage } from '~/content/info-pages'

/**
 * Statik bilgilendirme sayfası içeriğini döndürür ve SEO etiketlerini ayarlar.
 * İçerik yoksa 404 fırlatır (SSG sırasında da çalışır).
 */
export function useInfoPage(slug: string): InfoPage {
  const page = getInfoPage(slug)
  if (!page) {
    throw createError({ statusCode: 404, statusMessage: 'Page Not Found', fatal: true })
  }
  usePageSeo({
    title: `${page.titleStrong} ${page.titleRest}`.trim(),
    description: page.description,
    type: 'article',
  })
  return page
}
