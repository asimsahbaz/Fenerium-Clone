/**
 * Express API ile ön yüz arasındaki sözleşme.
 * Tüm uçlar `ApiResponse<T>` döner; hata durumunda HTTP durum kodu + `ApiFailure` gövdesi gelir.
 */

export type ApiErrorCode =
  | 'VALIDATION_ERROR' // 400 — sorgu parametresi hatalı
  | 'NOT_FOUND' // 404 — kayıt / uç bulunamadı
  | 'INTERNAL_ERROR' // 500 — beklenmeyen hata

export interface ApiErrorBody {
  code: ApiErrorCode
  message: string
  /** Alan bazlı doğrulama hataları: { page: 'Pozitif tam sayı olmalı' } */
  details?: Record<string, string>
}

export interface ApiSuccess<T> {
  success: true
  data: T
}

export interface ApiFailure {
  success: false
  error: ApiErrorBody
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedResult<T> {
  items: T[]
  pagination: PaginationMeta
}
