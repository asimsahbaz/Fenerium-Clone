import type { NextFunction, Request, Response } from 'express'
import type { ApiErrorCode, ApiFailure, ApiSuccess } from '../../../types'

const STATUS: Record<ApiErrorCode, number> = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
}

/** Rota içinden fırlatılan, istemciye anlamlı mesajla dönen hata */
export class ApiError extends Error {
  readonly code: ApiErrorCode
  readonly details?: Record<string, string>

  constructor(code: ApiErrorCode, message: string, details?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.details = details
  }

  get status(): number {
    return STATUS[this.code]
  }
}

export const notFound = (message: string) => new ApiError('NOT_FOUND', message)

export function ok<T>(data: T): ApiSuccess<T> {
  return { success: true, data }
}

/** Tipli başarılı yanıt gönderir */
export function send<T>(res: Response, data: T): void {
  res.json(ok(data))
}

/** Tanımsız uçlar için 404 */
export function notFoundHandler(req: Request, res: Response): void {
  const body: ApiFailure = {
    success: false,
    error: { code: 'NOT_FOUND', message: `Uç bulunamadı: ${req.method} ${req.path}` },
  }
  res.status(404).json(body)
}

/** Merkezi hata yakalayıcı — tüm hatalar ApiFailure gövdesiyle döner */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ApiError) {
    const body: ApiFailure = { success: false, error: { code: err.code, message: err.message, details: err.details } }
    res.status(err.status).json(body)
    return
  }
  console.error('[api] beklenmeyen hata', err)
  const body: ApiFailure = { success: false, error: { code: 'INTERNAL_ERROR', message: 'Sunucuda beklenmeyen bir hata oluştu.' } }
  res.status(500).json(body)
}
