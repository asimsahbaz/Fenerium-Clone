/**
 * checkout-step: Adımlar sırayla ilerler (adres -> kargo -> ödeme).
 * Önceki adım tamamlanmadan sonraki adıma doğrudan URL ile gidilemez.
 */
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return
  const checkout = useCheckoutStore()
  const step = to.meta.checkoutStep
  if ((step === 'kargo' || step === 'odeme-yontemi') && !checkout.addressId) {
    return navigateTo('/odeme/adres')
  }
  // Yalnızca hediye kartı (dijital ürün) varsa kargo seçimi atlanır
  if (checkout.digitalOnly) {
    if (step === 'kargo') return navigateTo('/odeme/odeme-yontemi')
    return
  }
  if (step === 'odeme-yontemi' && !checkout.shippingMethod) {
    return navigateTo('/odeme/kargo')
  }
})
