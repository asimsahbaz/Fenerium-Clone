import type { ToastInput } from '~/types'

/** Bildirim (toast) kısayolları — ui store üzerinden çalışır. */
export function useToast() {
  const ui = useUiStore()
  const show = (input: ToastInput) => ui.pushToast(input)
  return {
    show,
    success: (title: string, message?: string, action?: ToastInput['action']) => show({ type: 'success', title, message, action }),
    error: (title: string, message?: string) => show({ type: 'error', title, message, duration: 6000 }),
    info: (title: string, message?: string) => show({ type: 'info', title, message }),
    warning: (title: string, message?: string) => show({ type: 'warning', title, message }),
    dismiss: (id: number) => ui.dismissToast(id),
  }
}
