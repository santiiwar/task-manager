// Lo único que se guarda en el navegador es el JWT que devuelve el backend
const TOKEN_KEY = "token"

// Claves de la versión anterior, que guardaba usuarios y tareas en localStorage
const LEGACY_KEYS = ["users", "tasks", "currentUserId"]

function removeLegacyData() {
  LEGACY_KEYS.forEach((key) => localStorage.removeItem(key))
}

export function getToken() {
  if (typeof window === "undefined") return null
  removeLegacyData()
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function isLoggedIn() {
  return !!getToken()
}
