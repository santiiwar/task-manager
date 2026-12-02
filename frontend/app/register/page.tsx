"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { api, MIN_PASSWORD_LENGTH } from "@/lib/api"
import { setToken } from "@/lib/auth"
import { getErrorMessage } from "@/lib/errors"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ username: "", email: "", password: "" })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError("")

    if (form.password.length < MIN_PASSWORD_LENGTH) {
      setError(`La contraseña es muy corta: tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres`)
      return
    }

    setLoading(true)
    try {
      const data = await api.register(form.username.trim(), form.email.trim(), form.password)
      setToken(data.token)
      router.push("/tasks")
    } catch (err) {
      setError(getErrorMessage(err, "No se pudo crear la cuenta. Probá de nuevo."))
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-1">Crear cuenta</h1>
        <p className="text-muted-foreground text-sm mb-8">
          ¿Ya tenés cuenta?{" "}
          <a href="/login" className="text-primary hover:underline">
            Iniciá sesión
          </a>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground block mb-1.5">Usuario</label>
            <input
              type="text"
              required
              disabled={loading}
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground block mb-1.5">Email</label>
            <input
              type="email"
              required
              disabled={loading}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>
          <div>
            <label className="text-sm text-muted-foreground block mb-1.5">Contraseña</label>
            <input
              type="password"
              required
              disabled={loading}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors"
            />
            <p className="text-xs text-muted-foreground mt-1.5">Mínimo {MIN_PASSWORD_LENGTH} caracteres.</p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className={cn(buttonVariants(), "w-full")}
          >
            {loading ? "Cargando..." : "Registrarse"}
          </button>
        </form>
      </div>
    </div>
  )
}
