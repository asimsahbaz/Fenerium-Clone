/**
 * Kullanıcı verisi servislerini başlatır (yalnızca istemcide).
 * - .env içinde NUXT_PUBLIC_FIREBASE_API_KEY ve PROJECT_ID varsa: Firebase Auth + Firestore
 * - yoksa: "Yerel demo modu" (aynı arayüz, veriler localStorage'da)
 * Servisler dinamik import ile yüklenir; kullanılmayan SDK ana pakete girmez.
 */
import type { AuthService, DataMode, UserDataService } from '~/types'

export interface AppServices {
  mode: DataMode
  auth: AuthService
  data: UserDataService
}

export default defineNuxtPlugin({
  name: 'services',
  async setup() {
    const firebase = useRuntimeConfig().public.firebase
    let services: AppServices
    if (firebase.apiKey && firebase.projectId) {
      const { createFirebaseServices } = await import('~/services/firebase')
      services = createFirebaseServices(firebase)
    }
    else {
      const { createLocalServices } = await import('~/services/local')
      services = createLocalServices()
    }
    return { provide: { services } }
  },
})
