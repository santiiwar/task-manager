"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { api, type Task } from "@/lib/api"
import { clearToken, isLoggedIn } from "@/lib/auth"
import { getErrorMessage } from "@/lib/errors"
import { Plus, Trash2, LogOut, Pencil, X } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { cn } from "@/lib/utils"

const columns: { key: Task["status"]; label: string }[] = [
  { key: "TODO", label: "Por hacer" },
  { key: "IN_PROGRESS", label: "En progreso" },
  { key: "DONE", label: "Completado" },
]

const inputClass =
  "w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors disabled:opacity-60"

export default function TasksPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [error, setError] = useState("")

  // Crear
  const [newTitle, setNewTitle] = useState("")
  const [newDesc, setNewDesc] = useState("")
  const [adding, setAdding] = useState(false)
  const [showForm, setShowForm] = useState(false)
  // Guard síncrono: evita doble envío aunque el botón todavía no se haya re-renderizado como deshabilitado
  const addingRef = useRef(false)

  // Editar
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [editDesc, setEditDesc] = useState("")

  // Tareas con una operación en curso (cambio de estado / guardado)
  const [busyIds, setBusyIds] = useState<Set<number>>(new Set())

  // Borrar
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadTasks = useCallback(() => {
    setLoadingTasks(true)
    setLoadError("")
    api
      .getTasks()
      .then(setTasks)
      // Un 401 ya lo maneja api.ts (cierra la sesión y redirige al login)
      .catch((err) => setLoadError(getErrorMessage(err, "No se pudieron cargar las tareas")))
      .finally(() => setLoadingTasks(false))
  }, [])

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login")
      return
    }
    loadTasks()
  }, [router, loadTasks])

  function setBusy(id: number, busy: boolean) {
    setBusyIds((prev) => {
      const next = new Set(prev)
      if (busy) next.add(id)
      else next.delete(id)
      return next
    })
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault()
    if (addingRef.current) return
    if (!newTitle.trim()) {
      setError("El título es obligatorio")
      return
    }
    addingRef.current = true
    setAdding(true)
    setError("")
    try {
      const task = await api.createTask(newTitle, newDesc)
      setTasks((prev) => [...prev, task])
      setNewTitle("")
      setNewDesc("")
      setShowForm(false)
    } catch (err) {
      setError(getErrorMessage(err, "No se pudo crear la tarea"))
    } finally {
      addingRef.current = false
      setAdding(false)
    }
  }

  async function changeStatus(task: Task, status: Task["status"]) {
    if (busyIds.has(task.id)) return
    setBusy(task.id, true)
    setError("")
    try {
      const updated = await api.updateTask(task.id, { status })
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)))
    } catch (err) {
      setError(getErrorMessage(err, "No se pudo cambiar el estado"))
    } finally {
      setBusy(task.id, false)
    }
  }

  function startEdit(task: Task) {
    setEditingId(task.id)
    setEditTitle(task.title)
    setEditDesc(task.description ?? "")
    setError("")
  }

  function cancelEdit() {
    setEditingId(null)
  }

  async function saveEdit(e: React.FormEvent, task: Task) {
    e.preventDefault()
    if (busyIds.has(task.id)) return
    if (!editTitle.trim()) {
      setError("El título es obligatorio")
      return
    }
    setBusy(task.id, true)
    setError("")
    try {
      const updated = await api.updateTask(task.id, { title: editTitle, description: editDesc })
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)))
      setEditingId(null)
    } catch (err) {
      setError(getErrorMessage(err, "No se pudo guardar la tarea"))
    } finally {
      setBusy(task.id, false)
    }
  }

  async function confirmDelete() {
    if (!taskToDelete || deleting) return
    setDeleting(true)
    setError("")
    try {
      await api.deleteTask(taskToDelete.id)
      setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id))
      setTaskToDelete(null)
    } catch (err) {
      setError(getErrorMessage(err, "No se pudo eliminar la tarea"))
      setTaskToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const cancelDelete = useCallback(() => setTaskToDelete(null), [])

  function logout() {
    clearToken()
    router.push("/login")
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-border px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <h1 className="font-semibold truncate">Task Manager</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowForm(!showForm)}
            className={cn(buttonVariants({ size: "sm" }))}
          >
            <Plus className="w-4 h-4 mr-1" />
            Nueva tarea
          </button>
          <button
            onClick={logout}
            className="p-1 text-muted-foreground hover:text-foreground transition-colors"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {showForm && (
        <div className="px-4 sm:px-6 py-4 border-b border-border bg-card">
          <form onSubmit={addTask} className="flex flex-col sm:flex-row gap-3 sm:items-end max-w-xl">
            <div className="flex-1 space-y-2">
              <input
                type="text"
                placeholder="Título de la tarea"
                required
                maxLength={255}
                disabled={adding}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className={inputClass}
              />
              <input
                type="text"
                placeholder="Descripción (opcional)"
                maxLength={255}
                disabled={adding}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={adding}
              aria-busy={adding}
              className={cn(buttonVariants({ size: "sm" }), "shrink-0")}
            >
              {adding ? "Cargando..." : "Agregar"}
            </button>
          </form>
        </div>
      )}

      {error && (
        <div className="px-4 sm:px-6 pt-4">
          <p
            role="alert"
            className="flex items-start justify-between gap-3 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2"
          >
            <span>{error}</span>
            <button onClick={() => setError("")} aria-label="Cerrar aviso" className="shrink-0">
              <X className="w-4 h-4" />
            </button>
          </p>
        </div>
      )}

      {loadingTasks ? (
        <p className="p-6 text-sm text-muted-foreground">Cargando...</p>
      ) : loadError ? (
        <div className="p-6 space-y-3">
          <p role="alert" className="text-sm text-red-400">
            {loadError}
          </p>
          <button onClick={loadTasks} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
            Reintentar
          </button>
        </div>
      ) : (
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.key)
            return (
              <section key={col.key} className="min-w-0">
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    {col.label}
                  </h2>
                  <span className="text-xs bg-secondary text-muted-foreground rounded-full px-2 py-0.5">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colTasks.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center border border-dashed border-border rounded-xl py-8">
                      No hay tareas
                    </p>
                  )}

                  {colTasks.map((task) => {
                    const busy = busyIds.has(task.id)

                    if (editingId === task.id) {
                      return (
                        <form
                          key={task.id}
                          onSubmit={(e) => saveEdit(e, task)}
                          className="bg-card border border-primary/30 rounded-xl p-4 space-y-2"
                        >
                          <input
                            type="text"
                            aria-label="Título"
                            placeholder="Título de la tarea"
                            required
                            maxLength={255}
                            autoFocus
                            disabled={busy}
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyDown={(e) => e.key === "Escape" && cancelEdit()}
                            className={inputClass}
                          />
                          <textarea
                            aria-label="Descripción"
                            placeholder="Descripción (opcional)"
                            maxLength={255}
                            rows={3}
                            disabled={busy}
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            onKeyDown={(e) => e.key === "Escape" && cancelEdit()}
                            className={cn(inputClass, "resize-y")}
                          />
                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={cancelEdit}
                              disabled={busy}
                              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                            >
                              Cancelar
                            </button>
                            <button
                              type="submit"
                              disabled={busy}
                              aria-busy={busy}
                              className={cn(buttonVariants({ size: "sm" }))}
                            >
                              {busy ? "Cargando..." : "Guardar"}
                            </button>
                          </div>
                        </form>
                      )
                    }

                    return (
                      <div
                        key={task.id}
                        className={cn(
                          "bg-card border border-border rounded-xl p-4 hover:border-border/80 transition-colors",
                          busy && "opacity-60"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <p className="text-sm font-medium leading-snug break-words min-w-0">{task.title}</p>
                          <div className="flex items-center gap-1 shrink-0 -mr-1 -mt-1">
                            <button
                              onClick={() => startEdit(task)}
                              disabled={busy}
                              title="Editar tarea"
                              aria-label="Editar tarea"
                              className="p-1 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setTaskToDelete(task)}
                              disabled={busy}
                              title="Eliminar tarea"
                              aria-label="Eliminar tarea"
                              className="p-1 text-muted-foreground hover:text-red-400 transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {task.description && (
                          <p className="text-xs text-muted-foreground mb-3 break-words whitespace-pre-line">
                            {task.description}
                          </p>
                        )}

                        <div className="flex items-center gap-2">
                          <select
                            value={task.status}
                            disabled={busy}
                            aria-label="Estado"
                            onChange={(e) => changeStatus(task, e.target.value as Task["status"])}
                            className="text-xs bg-secondary border border-border rounded-md px-2 py-1 focus:outline-none cursor-pointer disabled:cursor-not-allowed"
                          >
                            <option value="TODO">Por hacer</option>
                            <option value="IN_PROGRESS">En progreso</option>
                            <option value="DONE">Completado</option>
                          </select>
                          {busy && <span className="text-xs text-muted-foreground">Cargando...</span>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={taskToDelete !== null}
        title="¿Eliminar tarea?"
        description={
          <>
            Vas a eliminar <span className="text-foreground font-medium">“{taskToDelete?.title}”</span>. Esta acción
            no se puede deshacer.
          </>
        }
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </div>
  )
}
