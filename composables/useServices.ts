import type { AppServices } from '~/plugins/firebase.client'

/** Firebase / yerel servis örneklerine erişim (yalnızca istemcide). */
export function useServices(): AppServices {
  const services = useNuxtApp().$services
  if (!services) throw new Error('useServices() yalnızca istemci tarafında kullanılabilir.')
  return services
}

/** Servis hatasını kullanıcıya gösterilecek çeviri anahtarına dönüştürür */
export function useErrorMessage() {
  const { t } = useLocale()
  return (error: unknown) => t(`auth.errors.${toAppError(error).code}`)
}
