/**
 * SSG (prerender) sayfaları varsayılan dilde üretilir. Kullanıcının çerezdeki dil tercihi farklıysa
 * dil, hidrasyon tamamlandıktan sonra değiştirilir — böylece hidrasyon uyuşmazlığı oluşmaz.
 */
export default defineNuxtPlugin(() => {
  const { locale, cookieLocale } = useLocale()
  onNuxtReady(() => {
    if (cookieLocale.value && cookieLocale.value !== locale.value) locale.value = cookieLocale.value
  })
})
