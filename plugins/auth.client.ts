/**
 * Oturum + kullanıcı verisi senkronizasyonu (yalnızca istemci).
 * - auth.init(): Firebase/yerel servisin oturum değişikliklerini dinler (route middleware'leri bunu bekler).
 * - Sepet ve favoriler localStorage'dan HİDRASYONDAN SONRA (onNuxtReady) geri yüklenir; böylece SSR
 *   sayfalarında sunucu HTML'i ile istemci ilk render'ı aynı kalır (hidrasyon uyuşmazlığı olmaz).
 * - Giriş yapan kullanıcının sepeti/favorileri Firestore ile birleştirilir ve değişiklikler senkronlanır.
 */
export default defineNuxtPlugin({
  name: 'auth',
  dependsOn: ['services'],
  setup() {
    const auth = useAuthStore()
    const cart = useCartStore()
    const favorites = useFavoritesStore()
    const account = useAccountStore()
    const checkout = useCheckoutStore()

    let resolveAppReady: () => void = () => {}
    const appReady = new Promise<void>((resolve) => {
      resolveAppReady = resolve
    })

    auth.init(async (user, previous) => {
      await appReady
      const { data } = useServices()
      if (user) {
        try {
          const [remoteCart, remoteFavorites] = await Promise.all([data.getCart(user.uid), data.getFavorites(user.uid)])
          cart.merge(remoteCart)
          favorites.merge(remoteFavorites)
          await Promise.all([data.saveCart(user.uid, cart.items), data.saveFavorites(user.uid, favorites.ids)])
        }
        catch (error) {
          console.warn('[sync] kullanıcı verisi alınamadı', error)
        }
      }
      else if (previous) {
        // Paylaşılan cihazda hesabın sepeti/favorileri görünmesin
        cart.clear()
        favorites.clear()
        account.clear()
        checkout.reset()
      }
    })

    onNuxtReady(() => {
      cart.ensureRestored()
      favorites.ensureRestored()
      resolveAppReady()

      let cartTimer: ReturnType<typeof setTimeout> | undefined
      watch(() => [cart.items, cart.coupon], () => {
        cart.persistLocal()
        if (cartTimer) clearTimeout(cartTimer)
        cartTimer = setTimeout(() => {
          if (auth.user) useServices().data.saveCart(auth.user.uid, cart.items).catch(() => {})
        }, 800)
      }, { deep: true })

      watch(() => favorites.ids, () => {
        favorites.persistLocal()
        if (auth.user) useServices().data.saveFavorites(auth.user.uid, favorites.ids).catch(() => {})
      }, { deep: true })
    })
  },
})
