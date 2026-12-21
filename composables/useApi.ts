import type { ApiFailure, ApiResponse, Locale } from '~/types'

type QueryValue = string | number | boolean | string[] | null | undefined
export type ApiQuery = Record<string, QueryValue>

/** Boş değerleri atar, dizileri virgülle birleştirir: { size: ['M','L'], q: '' } -> { size: 'M,L' } */
export function cleanQuery(query: ApiQuery = {}): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      if (value.length) out[key] = value.join(',')
    }
    else out[key] = String(value)
  }
  return out
}

/** API'nin döndürdüğü hata gövdesini okunabilir hataya çevirir */
export class ApiRequestError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: Record<string, string>

  constructor(status: number, body: ApiFailure | null, fallback: string) {
    super(body?.error.message ?? fallback)
    this.name = 'ApiRequestError'
    this.status = status
    this.code = body?.error.code ?? (status === 0 ? 'NETWORK_ERROR' : 'INTERNAL_ERROR')
    this.details = body?.error.details
  }

  /** Nuxt createError/useAsyncData ile uyum için */
  get statusCode(): number {
    return this.status || 503
  }
}

function isApiFailure(value: unknown): value is ApiFailure {
  return typeof value === 'object' && value !== null && 'success' in value && value.success === false && 'error' in value
}

/**
 * Express katalog API'si için tipli istemci.
 * `api.get<Product>('/products/slug')` -> Product (başarısızsa ApiRequestError fırlatır)
 */
export function useApi() {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiBase
  // İçerik dili: API ürün/kategori/kampanya metinlerini bu dilde döndürür
  const locale = useState<Locale>('locale', () => 'tr')

  async function get<T>(path: string, query?: ApiQuery): Promise<T> {
    try {
      const res = await $fetch<ApiResponse<T>>(path, { baseURL, query: { ...cleanQuery(query), lang: locale.value }, retry: 1, timeout: 10000 })
      if (!res.success) throw new ApiRequestError(400, res, 'İstek başarısız')
      return res.data
    }
    catch (error: unknown) {
      if (error instanceof ApiRequestError) throw error
      let status = 0
      let body: ApiFailure | null = null
      if (typeof error === 'object' && error !== null) {
        if ('statusCode' in error && typeof error.statusCode === 'number') status = error.statusCode
        if ('data' in error && isApiFailure(error.data)) body = error.data
      }
      const message = error instanceof Error ? error.message : 'API\'ye ulaşılamadı'
      throw new ApiRequestError(status, body, message)
    }
  }

  return { get, baseURL }
}
