interface PageSeo {
  title: MaybeRefOrGetter<string>
  description: MaybeRefOrGetter<string>
  image?: MaybeRefOrGetter<string | null | undefined>
  type?: 'website' | 'product' | 'article'
}

/**
 * Herkese açık sayfalar için başlık, açıklama ve Open Graph / Twitter etiketleri.
 * Görsel yolları mutlak adrese çevrilir (sosyal ağlar göreli yol kabul etmez).
 */
export function usePageSeo(seo: PageSeo) {
  const config = useRuntimeConfig()
  const route = useRoute()
  const { locale } = useLocale()
  const site = config.public.siteUrl.replace(/\/$/, '')
  const absolute = (path: string) => (path.startsWith('http') ? path : `${site}${path}`)

  useSeoMeta({
    title: () => toValue(seo.title),
    description: () => toValue(seo.description),
    ogTitle: () => `${toValue(seo.title)} | Tribün Store`,
    ogDescription: () => toValue(seo.description),
    ogType: seo.type === 'product' ? 'website' : (seo.type ?? 'website'),
    ogUrl: () => absolute(route.path),
    ogImage: () => absolute(toValue(seo.image) || '/og-image.png'),
    ogSiteName: 'Tribün Store',
    ogLocale: () => (locale.value === 'en' ? 'en_GB' : 'tr_TR'),
    twitterCard: 'summary_large_image',
    twitterTitle: () => toValue(seo.title),
    twitterDescription: () => toValue(seo.description),
    robots: config.public.noindex === 'true' ? 'noindex, nofollow' : 'index, follow',
  })

  useHead({
    link: [{ rel: 'canonical', href: () => absolute(route.path) }],
  })
}
