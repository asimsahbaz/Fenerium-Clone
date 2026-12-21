import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { rules, useFormValidation } from '~/composables/useFormValidation'

describe('rules', () => {
  it('required: boş, yalnızca boşluk, null ve false hatalıdır', () => {
    const rule = rules.required()
    expect(rule('', {})).toEqual({ key: 'validation.required' })
    expect(rule('   ', {})).not.toBeNull()
    expect(rule(null, {})).not.toBeNull()
    expect(rule(false, {})).not.toBeNull()
    expect(rule('x', {})).toBeNull()
  })

  it('isteğe bağlı alan kuralları boş değeri kabul eder', () => {
    expect(rules.email()('', {})).toBeNull()
    expect(rules.phone()('', {})).toBeNull()
    expect(rules.email()('yanlis', {})).toEqual({ key: 'validation.email' })
  })

  it('minLength parametreyi hata mesajına taşır', () => {
    expect(rules.minLength(3)('ab', {})).toEqual({ key: 'validation.minLength', params: { n: 3 } })
  })

  it('sameAs başka alanla karşılaştırır', () => {
    const rule = rules.sameAs<{ password: string, confirm: string }>('password')
    expect(rule('abc12345', { password: 'abc12345', confirm: '' })).toBeNull()
    expect(rule('farkli', { password: 'abc12345', confirm: '' })).toEqual({ key: 'validation.passwordMatch' })
  })

  it('cvv kuralı seçili kart markasına göre değişir', () => {
    let brand: 'amex' | 'visa' = 'visa'
    const rule = rules.cvv(() => brand)
    expect(rule('1234', {})).not.toBeNull()
    brand = 'amex'
    expect(rule('1234', {})).toBeNull()
  })
})

describe('useFormValidation', () => {
  function createLoginForm() {
    return useFormValidation(
      { email: '', password: '', remember: false },
      { email: [rules.required(), rules.email()], password: [rules.required(), rules.minLength(8)] },
    )
  }

  it('validate() tüm alanları kontrol eder ve ilk hatayı yazar', () => {
    const form = createLoginForm()
    expect(form.validate()).toBe(false)
    expect(form.errors.email?.key).toBe('validation.required')
    expect(form.errors.password?.key).toBe('validation.required')
    expect(form.isValid.value).toBe(false)
  })

  it('geçerli değerlerle doğrulama başarılı olur', () => {
    const form = createLoginForm()
    form.values.email = 'test@fenerstore.dev'
    form.values.password = 'Fener2026'
    expect(form.validate()).toBe(true)
    expect(form.isValid.value).toBe(true)
  })

  it('dokunulmuş alan değiştikçe yeniden doğrulanır', async () => {
    const form = createLoginForm()
    form.touch('email')
    expect(form.errors.email).toBeDefined()
    form.values.email = 'test@fenerstore.dev'
    await nextTick()
    expect(form.errors.email).toBeUndefined()
  })

  it('dokunulmamış alan yazarken hata göstermez', async () => {
    const form = createLoginForm()
    form.values.password = 'kısa'
    await nextTick()
    expect(form.errors.password).toBeUndefined()
  })

  it('reset() değerleri ve hataları temizler, setError() sunucu hatasını alana yazar', () => {
    const form = createLoginForm()
    form.values.email = 'a@b.co'
    form.setError('email', { key: 'auth.errors.auth/invalid-credentials' })
    expect(form.errors.email?.key).toBe('auth.errors.auth/invalid-credentials')
    form.reset()
    expect(form.values.email).toBe('')
    expect(form.errors.email).toBeUndefined()
    expect(form.touched.email).toBeUndefined()
  })
})
