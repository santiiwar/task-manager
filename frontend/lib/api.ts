import { clearToken, getToken } from "./auth"
import { ApiError, ServerUnavailableError } from "./errors"
import { requestFinished, requestStarted } from "./server-status"

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE"

export type Task = {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  createdAt: string
}

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/+$/, "")

// El plan gratis de Render puede tardar ~1 minuto en despertar: se espera hasta 90 s antes de rendirse
const REQUEST_TIMEOUT_MS = 90_000

export const MIN_PASSWORD_LENGTH = 6

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  const requestId = requestStarted()

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })
  } catch {
    // fetch solo falla así si no hubo respuesta: servidor caído, sin red, CORS o timeout
    throw new ServerUnavailableError()
  } finally {
    clearTimeout(timeout)
    requestFinished(requestId)
  }

  if (res.status === 401 && token) {
    // Token vencido o inválido: se cierra la sesión y se vuelve al login
    clearToken()
    window.location.href = "/login?expired=1"
    throw new ApiError("Tu sesión expiró. Iniciá sesión de nuevo.", 401)
  }

  if (!res.ok) {
    const data = await res.json().catch(() => null)
    const message = data && typeof data.error === "string" ? data.error : defaultMessage(res.status)
    throw new ApiError(message, res.status)
  }

  return res.json() as Promise<T>
}

function defaultMessage(status: number) {
  if (status >= 500) return "Ocurrió un error en el servidor. Probá de nuevo en unos minutos."
  if (status === 404) return "No se encontró lo que buscabas."
  return "No se pudo completar la operación."
}

function validTitle(title: string) {
  const trimmed = title.trim()
  if (!trimmed) throw new Error("El título es obligatorio")
  if (trimmed.length > 255) throw new Error("El título no puede superar los 255 caracteres")
  return trimmed
}

export const api = {
  register: async (username: string, email: string, password: string) => {
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`La contraseña es muy corta: tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres`)
    }
    return request<{ token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    })
  },

  login: (email: string, password: string) =>
    request<{ token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  getTasks: () => request<Task[]>("/api/tasks"),

  createTask: async (title: string, description: string) =>
    request<Task>("/api/tasks", {
      method: "POST",
      body: JSON.stringify({ title: validTitle(title), description: description.trim() }),
    }),

  updateTask: async (id: number, data: { title?: string; description?: string; status?: TaskStatus }) => {
    const body = { ...data }
    if (body.title !== undefined) body.title = validTitle(body.title)
    if (body.description !== undefined) body.description = body.description.trim()
    return request<Task>(`/api/tasks/${id}`, { method: "PUT", body: JSON.stringify(body) })
  },

  deleteTask: (id: number) => request<{ ok: boolean }>(`/api/tasks/${id}`, { method: "DELETE" }),
}
