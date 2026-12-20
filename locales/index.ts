import type { Locale } from '~/types'
import { en } from './en'
import { tr } from './tr'
import type { MessageKey, MessageParams, Messages } from './types'

export type { MessageKey, MessageParams, Messages }

export const MESSAGES: Record<Locale, Messages> = { tr, en }

function lookup(messages: Messages, key: string): string | undefined {
  let node: unknown = messages
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null || !(part in node)) return undefined
    node = (node as Record<string, unknown>)[part]
  }
  return typeof node === 'string' ? node : undefined
}

/** Saf çeviri fonksiyonu: "{n} ürün" gibi yer tutucuları parametrelerle doldurur. */
export function translate(locale: Locale, key: MessageKey, params?: MessageParams): string {
  const template = lookup(MESSAGES[locale], key) ?? lookup(MESSAGES.tr, key) ?? key
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match))
}
