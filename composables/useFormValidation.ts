import { computed, reactive, ref, shallowReactive, watch } from 'vue'
import type { MessageKey, MessageParams } from '~/locales'
import type { CardBrand } from '~/types'
// Açık importlar: composable Nuxt dışında (Vitest birim testlerinde) de çalışabilsin
import {
  isCvv,
  isEmail,
  isJerseyName,
  isJerseyNumber,
  isPhoneTR,
  isPostalCodeTR,
  isStrongPassword,
  isTrackingNo,
  isValidExpiry,
  luhnCheck,
} from '~/utils/validators'

export type FieldValue = string | number | boolean | null

/** Hata, çeviri anahtarı olarak tutulur; böylece doğrulama mantığı dilden bağımsız ve test edilebilir. */
export interface FieldError {
  key: MessageKey
  params?: MessageParams
}

export type Rule<V, T> = (value: V, values: T) => FieldError | null

export type Schema<T extends Record<string, FieldValue>> = { [K in keyof T]?: Array<Rule<T[K], T>> }

const err = (key: MessageKey, params?: MessageParams): FieldError => ({ key, params })
const asText = (v: FieldValue) => (v === null || v === undefined ? '' : String(v))

/** Hazır kurallar */
export const rules = {
  required: <T>(): Rule<FieldValue, T> => v => (v === null || v === false || asText(v).trim() === '' ? err('validation.required') : null),
  accepted: <T>(): Rule<FieldValue, T> => v => (v === true ? null : err('validation.terms')),
  email: <T>(): Rule<FieldValue, T> => v => (asText(v) === '' || isEmail(asText(v)) ? null : err('validation.email')),
  phone: <T>(): Rule<FieldValue, T> => v => (asText(v) === '' || isPhoneTR(asText(v)) ? null : err('validation.phone')),
  minLength: <T>(n: number): Rule<FieldValue, T> => v => (asText(v).trim().length >= n ? null : err('validation.minLength', { n })),
  maxLength: <T>(n: number): Rule<FieldValue, T> => v => (asText(v).length <= n ? null : err('validation.maxLength', { n })),
  password: <T>(): Rule<FieldValue, T> => v => (isStrongPassword(asText(v)) ? null : err('validation.password')),
  sameAs: <T extends Record<string, FieldValue>>(field: keyof T): Rule<FieldValue, T> => (v, values) => (v === values[field] ? null : err('validation.passwordMatch')),
  cardNumber: <T>(): Rule<FieldValue, T> => v => (luhnCheck(asText(v)) ? null : err('validation.cardNumber')),
  expiry: <T>(): Rule<FieldValue, T> => v => (isValidExpiry(asText(v)) ? null : err('validation.expiry')),
  cvv: <T>(brand: () => CardBrand | null): Rule<FieldValue, T> => v => (isCvv(asText(v), brand()) ? null : err('validation.cvv')),
  postalCode: <T>(): Rule<FieldValue, T> => v => (asText(v) === '' || isPostalCodeTR(asText(v)) ? null : err('validation.postalCode')),
  jerseyNumber: <T>(): Rule<FieldValue, T> => v => (asText(v) === '' || isJerseyNumber(asText(v)) ? null : err('validation.jerseyNumber')),
  jerseyName: <T>(): Rule<FieldValue, T> => v => (asText(v) === '' || isJerseyName(asText(v)) ? null : err('validation.jerseyName')),
  rating: <T>(): Rule<FieldValue, T> => v => (Number(v) >= 1 && Number(v) <= 5 ? null : err('validation.rating')),
  trackingNo: <T>(): Rule<FieldValue, T> => v => (isTrackingNo(asText(v)) ? null : err('validation.trackingNo')),
  pastDate: <T>(): Rule<FieldValue, T> => (v) => {
    if (asText(v) === '') return null
    const d = new Date(asText(v))
    return Number.isNaN(d.getTime()) || d > new Date() || d.getFullYear() < 1900 ? err('validation.birthDate') : null
  },
}

/**
 * Genel form doğrulama composable'ı.
 *   const form = useFormValidation({ email: '', password: '' }, { email: [rules.required(), rules.email()] })
 *   form.validate() -> boolean, form.errors.email -> FieldError | undefined
 */
export function useFormValidation<T extends Record<string, FieldValue>>(initial: T, schema: Schema<T>) {
  type Field = Extract<keyof T, string>
  // T yalnızca ilkel alanlar içerdiğinden reactive<T>'nin açılmış tipi T ile aynıdır.
  const values = reactive({ ...initial }) as T
  const errors = shallowReactive<Record<string, FieldError | undefined>>({})
  const touched = shallowReactive<Record<string, boolean | undefined>>({})
  const submitting = ref(false)
  const fields = Object.keys(schema).filter((k): k is Field => k in initial)

  function validateField(name: Field): boolean {
    const fieldRules = schema[name] ?? []
    for (const rule of fieldRules) {
      const result = rule(values[name], values)
      if (result) {
        errors[name] = result
        return false
      }
    }
    errors[name] = undefined
    return true
  }

  function validate(): boolean {
    let ok = true
    for (const name of fields) {
      touched[name] = true
      if (!validateField(name)) ok = false
    }
    return ok
  }

  function touch(name: Field) {
    touched[name] = true
    validateField(name)
  }

  /** Dokunulmuş alanlar değiştikçe yeniden doğrula */
  watch(values, () => {
    for (const name of fields) {
      if (touched[name]) validateField(name)
    }
  }, { deep: true })

  function reset(next: Partial<T> = {}) {
    Object.assign(values, initial, next)
    for (const key of Object.keys(errors)) errors[key] = undefined
    for (const key of Object.keys(touched)) touched[key] = undefined
  }

  function setError(name: Field, error: FieldError) {
    errors[name] = error
    touched[name] = true
  }

  const isValid = computed(() => Object.values(errors).every(e => !e))

  return { values, errors, touched, submitting, validate, validateField, touch, reset, setError, isValid }
}
