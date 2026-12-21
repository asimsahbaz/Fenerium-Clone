import { getInfoPage, type InfoPage } from '~/content/info-pages'
import { INFO_PAGES_CONTENT_EN } from '~/content/info-pages.en'

/**
 * Bilgilendirme sayfası içeriğini seçili dilde döndürür (bilinmeyen slug → 404) ve SEO etiketlerini ayarlar.
 * İçerik statik olduğu için SSG ile build sırasında HTML'e gömülür; dil değişince anında güncellenir.
 */
export function useInfoPage(slug: string): ComputedRef<InfoPage> {
  const base = getInfoPage(slug)
  if (!base) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
  }
  const { locale } = useLocale()
  const page = computed(() => (locale.value === 'en' ? INFO_PAGES_CONTENT_EN[slug] ?? base : base))
  usePageSeo({
    title: () => `${page.value.titleStrong} ${page.value.titleRest}`.trim(),
    description: () => page.value.description,
    type: 'article',
  })
  return page
}
