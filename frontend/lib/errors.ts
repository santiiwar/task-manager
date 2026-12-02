// Convierte cualquier error en un mensaje legible para mostrar en pantalla.
// fetch() lanza TypeError cuando el servidor no responde (caído, sin red, CORS),
// así que ese caso se traduce a un aviso específico.
export function getErrorMessage(err: unknown, fallback: string) {
  if (err instanceof TypeError) {
    return "No se pudo conectar con el servidor. Revisá tu conexión o probá de nuevo en unos minutos."
  }
  if (err instanceof Error && err.message) return err.message
  return fallback
}
