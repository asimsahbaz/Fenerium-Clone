/**
 * cart-not-empty: Ödeme adımları boş sepetle açılamaz; sepete yönlendirir.
 */
export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return
  const cart = useCartStore()
  // Ödeme sayfaları CSR olduğu için burada geri yüklemek hidrasyonu etkilemez
  cart.ensureRestored()
  if (cart.isEmpty) return navigateTo('/sepet')
})
