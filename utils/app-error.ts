import type { AppErrorCode } from '~/types'

/** Servis katmanının fırlattığı tipli hata; arayüz `code` alanına göre mesaj seçer */
export class AppError extends Error {
  readonly code: AppErrorCode

  constructor(code: AppErrorCode, message?: string) {
    super(message ?? code)
    this.name = 'AppError'
    this.code = code
  }
}

const FIREBASE_CODE_MAP: Record<string, AppErrorCode> = {
  'auth/invalid-credential': 'auth/invalid-credentials',
  'auth/invalid-login-credentials': 'auth/invalid-credentials',
  'auth/wrong-password': 'auth/invalid-credentials',
  'auth/invalid-email': 'auth/invalid-credentials',
  'auth/user-not-found': 'auth/user-not-found',
  'auth/email-already-in-use': 'auth/email-already-in-use',
  'auth/weak-password': 'auth/weak-password',
  'auth/too-many-requests': 'auth/too-many-requests',
  'auth/network-request-failed': 'auth/network',
  'permission-denied': 'data/permission-denied',
  'not-found': 'data/not-found',
}

/** Firebase / bilinmeyen hataları AppError'a çevirir */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const raw = error.code
    const mapped = typeof raw === 'string' ? FIREBASE_CODE_MAP[raw] : undefined
    if (typeof raw === 'string' && mapped) return new AppError(mapped, raw)
  }
  const message = error instanceof Error ? error.message : String(error)
  return new AppError('unknown', message)
}
