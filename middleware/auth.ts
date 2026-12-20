/**
 * auth: Giriş gerektiren sayfalar (hesabım, ödeme, sipariş onayı).
 * Giriş yoksa /giris?redirect=... sayfasına yönlendirir.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.whenReady()
  if (!auth.isLoggedIn) {
    return navigateTo({ path: '/giris', query: { redirect: to.fullPath } })
  }
})
