/**
 * Beden etiketleri. Veride beden değerleri Türkçe ve dil bağımsız "kimlik" olarak kalır
 * (sepet satırı, URL filtresi `?size=` aynı değeri kullanır); yalnızca ekranda gösterim çevrilir.
 * Hem Nuxt hem Express API (facet etiketleri) kullanır.
 */
export function sizeLabel(size: string, locale: 'tr' | 'en'): string {
  if (locale === 'tr') return size
  if (size === 'Standart') return 'One Size'
  return size.replace(/ Yaş$/, ' yrs').replace(/ Ay$/, ' mo')
}
