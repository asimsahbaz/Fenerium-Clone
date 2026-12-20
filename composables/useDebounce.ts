import type { Ref } from 'vue'

/** Bir ref'in gecikmeli kopyasını döndürür (arama kutusu gibi sık değişen girişler için). */
export function useDebounce<T>(source: Ref<T>, delay = 300): Ref<T> {
  const debounced = shallowRef(source.value)
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(source, (value) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  onScopeDispose(() => {
    if (timer) clearTimeout(timer)
  })

  return debounced
}

/** Fonksiyonu gecikmeli çağırır; son çağrı kazanır. */
export function useDebounceFn<A extends unknown[]>(fn: (...args: A) => void, delay = 300) {
  let timer: ReturnType<typeof setTimeout> | undefined
  onScopeDispose(() => {
    if (timer) clearTimeout(timer)
  })
  return (...args: A) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
