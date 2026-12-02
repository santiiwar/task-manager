"use client"

import { useSyncExternalStore } from "react"
import { isServerSlow, subscribe } from "@/lib/server-status"

// Aviso global mientras alguna request tarda más de unos segundos (backend despertando en Render)
export function ServerWakeNotice() {
  const slow = useSyncExternalStore(subscribe, isServerSlow, () => false)
  if (!slow) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-md rounded-lg border border-border bg-card px-4 py-3 text-sm shadow-xl flex items-center gap-3"
    >
      <span className="size-3 shrink-0 rounded-full border-2 border-muted-foreground border-t-transparent animate-spin" />
      <span>Despertando el servidor, puede tardar hasta un minuto...</span>
    </div>
  )
}
