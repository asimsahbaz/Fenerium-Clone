/**
 * SSG (prerender) sayfaları varsayılan dilde üretilir. Kullanıcının çerezdeki dil tercihi farklıysa
 * dil, hidrasyon tamamlandıktan sonra değiştirilir — böylece hidrasyon uyuşmazlığı oluşmaz.
 *
 * Dil her değiştiğinde API'den gelen içerik (ürün adları, kategoriler, kampanyalar...) seçili dilde
 * yeniden alınır: useAsyncData/useFetch verileri yenilenir, store önbellekleri temizlenir,
 * sepetteki ürün metinleri güncellenir.
 */
export default defineNuxtPlugin(() => {
  const { locale, cookieLocale } = useLocale()

  watch(locale, async () => {
    const catalog = useCatalogStore()
    const checkout = useCheckoutStore()
    const cart = useCartStore()
    const hadTree = catalog.categoryTree.length > 0
    const hadBrands = catalog.brands.length > 0
    catalog.clearLocalized()
    await Promise.allSettled([
      refreshNuxtData(),
      hadTree ? catalog.loadCategoryTree(true) : Promise.resolve(),
      hadBrands ? catalog.loadBrands(true) : Promise.resolve(),
      checkout.shippingOptions.length ? checkout.loadShippingOptions(true) : Promise.resolve(),
      cart.relocalize(),
      catalog.relocalizeRecent(),
    ])
  })

  onNuxtReady(async () => {
    if (!cookieLocale.value || cookieLocale.value === locale.value) return
    // Tembel bileşenler önce mevcut (Türkçe) DOM ile hidrasyona girer, ardından dil değişir
    await hydrateLocaleLazy()
    locale.value = cookieLocale.value
  })
})
