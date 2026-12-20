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
  if (step === 'odeme-yontemi' && !checkout.shippingMethod) {
    return navigateTo('/odeme/kargo')
  }
})
