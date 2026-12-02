// Lleva la cuenta de las requests que están tardando más de lo normal, para avisar
// cuando el backend (plan gratis de Render) se está despertando.

export const SLOW_REQUEST_MS = 4_000

let nextId = 0
const timers = new Map<number, ReturnType<typeof setTimeout>>()
const slow = new Set<number>()
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

export function requestStarted() {
  const id = nextId++
  timers.set(
    id,
    setTimeout(() => {
      slow.add(id)
      notify()
    }, SLOW_REQUEST_MS)
  )
  return id
}

export function requestFinished(id: number) {
  clearTimeout(timers.get(id))
  timers.delete(id)
  if (slow.delete(id)) notify()
}

// API para useSyncExternalStore
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function isServerSlow() {
  return slow.size > 0
}
