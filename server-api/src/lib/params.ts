/**
 * Sorgu parametresi ayrıştırıcıları. Hatalar toplanır ve tek bir VALIDATION_ERROR olarak döner.
 * Express `req.query` değerleri string | string[] | ParsedQs olabildiği için `unknown` olarak alınır.
 */
import { ApiError } from './http'

export class ParamReader {
  private readonly errors: Record<string, string> = {}

  constructor(private readonly query: Record<string, unknown>) {}

  private raw(name: string): string | undefined {
    const value = this.query[name]
    if (value === undefined || value === '') return undefined
    if (typeof value === 'string') return value.trim()
    if (Array.isArray(value) && typeof value[0] === 'string') return value.join(',')
    this.errors[name] = 'Geçersiz biçim'
    return undefined
  }

  string(name: string, maxLength = 100): string | undefined {
    const v = this.raw(name)
    if (v !== undefined && v.length > maxLength) {
      this.errors[name] = `En fazla ${maxLength} karakter olabilir`
      return undefined
    }
    return v
  }

  list(name: string): string[] | undefined {
    const v = this.raw(name)
    if (v === undefined) return undefined
    const items = v.split(',').map(s => s.trim()).filter(Boolean)
    return items.length ? items : undefined
  }

  int(name: string, opts: { min?: number, max?: number } = {}): number | undefined {
    const v = this.raw(name)
    if (v === undefined) return undefined
    if (!/^-?\d+$/.test(v)) {
      this.errors[name] = 'Tam sayı olmalı'
      return undefined
    }
    const n = Number(v)
    if (opts.min !== undefined && n < opts.min) {
      this.errors[name] = `En az ${opts.min} olmalı`
      return undefined
    }
    if (opts.max !== undefined && n > opts.max) {
      this.errors[name] = `En fazla ${opts.max} olabilir`
      return undefined
    }
    return n
  }

  number(name: string, opts: { min?: number } = {}): number | undefined {
    const v = this.raw(name)
    if (v === undefined) return undefined
    const n = Number(v)
    if (!Number.isFinite(n)) {
      this.errors[name] = 'Sayı olmalı'
      return undefined
    }
    if (opts.min !== undefined && n < opts.min) {
      this.errors[name] = `En az ${opts.min} olmalı`
      return undefined
    }
    return n
  }

  bool(name: string): boolean | undefined {
    const v = this.raw(name)
    if (v === undefined) return undefined
    if (v === 'true' || v === '1') return true
    if (v === 'false' || v === '0') return false
    this.errors[name] = 'true veya false olmalı'
    return undefined
  }

  oneOf<T extends string>(name: string, allowed: readonly T[]): T | undefined {
    const v = this.raw(name)
    if (v === undefined) return undefined
    const match = allowed.find(a => a === v)
    if (!match) this.errors[name] = `Şunlardan biri olmalı: ${allowed.join(', ')}`
    return match
  }

  listOf<T extends string>(name: string, allowed: readonly T[]): T[] | undefined {
    const items = this.list(name)
    if (!items) return undefined
    const result: T[] = []
    for (const item of items) {
      const match = allowed.find(a => a === item)
      if (!match) {
        this.errors[name] = `Geçersiz değer: ${item}`
        return undefined
      }
      result.push(match)
    }
    return result
  }

  addError(name: string, message: string) {
    this.errors[name] = message
  }

  /** Toplanan hata varsa 400 VALIDATION_ERROR fırlatır */
  assertValid(): void {
    if (Object.keys(this.errors).length > 0) {
      throw new ApiError('VALIDATION_ERROR', 'Sorgu parametreleri geçersiz.', this.errors)
    }
  }
}
