/**
 * Menü ve footer tembel hidrasyona girer; rota onlardan önce değişirse aktif bağlantı sınıfları
 * sunucu HTML'i ile uyuşmaz. Bu yüzden ilk sayfa değişiminden hemen önce hidrasyonları tamamlanır.
 */
export default defineNuxtPlugin(() => {
  useRouter().beforeEach(async (to, from) => {
    if (to.path !== from.path) await hydrateLayoutLazy()
  })
})
