import type { tr } from './tr'

/** Tüm yaprakları string olan, tr.ts ile aynı şekilde nesne */
type DeepStringify<T> = { [K in keyof T]: T[K] extends string ? string : DeepStringify<T[K]> }

export type Messages = DeepStringify<typeof tr>

/** "cart.summary" gibi nokta ile ayrılmış tüm geçerli anahtarlar */
type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>
}[keyof T & string]

export type MessageKey = Leaves<Messages>

export type MessageParams = Record<string, string | number>
