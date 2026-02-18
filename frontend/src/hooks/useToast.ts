import { useCallback } from 'react'

type ToastType = 'success' | 'error' | 'info'

const toasts: Array<{ id: number; message: string; type: ToastType }> = []
let id = 0
let listener: ((t: typeof toasts) => void) | null = null

function emit() {
  listener?.([...toasts])
}

export function useToast() {
  const add = useCallback((message: string, type: ToastType = 'info') => {
    toasts.push({ id: ++id, message, type })
    emit()
    setTimeout(() => {
      const i = toasts.findIndex((t) => t.id === id)
      if (i !== -1) toasts.splice(i, 1)
      emit()
    }, 4000)
  }, [])

  const remove = useCallback((toastId: number) => {
    const i = toasts.findIndex((t) => t.id === toastId)
    if (i !== -1) toasts.splice(i, 1)
    emit()
  }, [])

  const success = useCallback((m: string) => add(m, 'success'), [add])
  const error = useCallback((m: string) => add(m, 'error'), [add])
  const info = useCallback((m: string) => add(m, 'info'), [add])

  return { add, remove, success, error, info, setListener: (l: (t: typeof toasts) => void) => { listener = l } }
}

export function getToasts() {
  return toasts
}
