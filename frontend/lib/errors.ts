// Error con el mensaje que devolvió el backend ({ "error": "..." }) y el código HTTP
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message)
    this.name = "ApiError"
  }
}

// El backend no respondió: está caído, sin conexión, bloqueado por CORS o tardó demasiado
export class ServerUnavailableError extends Error {
  constructor() {
    super("No se pudo conectar con el servidor. Revisá tu conexión o probá de nuevo en unos minutos.")
    this.name = "ServerUnavailableError"
  }
}

// Convierte cualquier error en un mensaje legible para mostrar en pantalla
export function getErrorMessage(err: unknown, fallback: string) {
  if (err instanceof Error && err.message) return err.message
  return fallback
}
