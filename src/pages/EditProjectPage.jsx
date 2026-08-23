import { useState } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { FiArrowLeft, FiTrash2 } from "react-icons/fi"
import ImageUpload from "../components/UI/ImageUpload"
import { generateSlug } from "../utils/slug"
import { CATEGORY_LABELS } from "../components/Board/CategoryRow"
import "../styles/EditProjectPage.css"

const CATEGORIES = ["portfolio", "published", "ai", "in_progress", "ideas"]

const DEFAULT_TASKS = [
  "Favicon, title, description y meta tags",
  "Crear manifest.json",
  "Responsive design",
  "SEO básico / consola Google",
  "Accesibilidad básica",
  "README.md actualizado",
  "url Github",
  "Footer con redes"
]

const TECH_SUGGESTIONS = [
  "React", "Next.js", "Vue",
  "Tailwind CSS", "CSS", "Sass", 
  "Node.js", "Express",
  "Supabase", "Firebase",
  "React Native", "Expo"
]

function ArrayInput({ label, value = [], onChange, placeholder, suggestions = [] }) {
  const [input, setInput] = useState("")

  const addItem = (item) => {
    const trimmed = (item || input).trim()
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed])
      setInput("")
    }
  }

  const removeItem = (item) => {
    onChange(value.filter((i) => i !== item))
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addItem()
    }
  }

  const availableSuggestions = suggestions.filter((s) => !value.includes(s))

  return (
    <div className="edit-field">
      <label className="edit-label">{label}</label>
      <div className="edit-array-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
        />
        <button type="button" className="edit-array-add" onClick={() => addItem()}>
          +
        </button>
      </div>
      {availableSuggestions.length > 0 && (
        <div className="edit-array-suggestions">
          {availableSuggestions.map((tech) => (
            <button
              key={tech}
              type="button"
              className="edit-suggestion-tag"
              onClick={() => addItem(tech)}
            >
              + {tech}
            </button>
          ))}
        </div>
      )}
      {value.length > 0 && (
        <div className="edit-array-tags">
          {value.map((item) => (
            <span key={item} className="edit-array-tag">
              {item}
              <button
                type="button"
                className="edit-array-tag-remove"
                onClick={() => removeItem(item)}
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default function EditProjectPage({
  projects,
  onSaveProject,
  onDeleteProject,
  onUploadScreenshot,
  onRemoveScreenshot,
  isNew,
}) {
  const { slug } = useParams()
  const navigate = useNavigate()

  const existing = isNew ? null : projects.find((p) => p.slug === slug)

  const [form, setForm] = useState({
    name: existing?.name ?? "",
    slug: existing?.slug ?? "",
    repo_url: existing?.repo_url ?? "",
    description: existing?.description ?? "",
    pending_tasks: existing?.pending_tasks ?? (isNew ? [...DEFAULT_TASKS] : []),
    category: existing?.category ?? "ideas",
    env_example: existing?.env_example ?? "",
    web_screenshot: existing?.web_screenshot ?? "",
    url: existing?.url ?? "",
    technologies: existing?.technologies ?? [],
  })

  const [newTask, setNewTask] = useState("")
  const [saving, setSaving] = useState(false)

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }))

  const addTask = () => {
    const trimmed = newTask.trim()
    if (trimmed) {
      update("pending_tasks", [...form.pending_tasks, trimmed])
      setNewTask("")
    }
  }

  const removeTask = (index) => {
    update("pending_tasks", form.pending_tasks.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    await onSaveProject(form, isNew, existing?.id)
    setSaving(false)
    navigate("/")
  }

  const handleScreenshotUpload = async (file) => {
    if (!existing) return
    const { url, error } = await onUploadScreenshot(file, existing.id, "web")
    if (!error && url) {
      update("web_screenshot", url)
    }
  }

  const handleScreenshotRemove = async () => {
    if (!existing) return
    const { error } = await onRemoveScreenshot(existing.id, form.web_screenshot)
    if (!error) {
      update("web_screenshot", "")
    }
  }

  const handleDelete = async () => {
    if (!existing || !confirm("Eliminar este proyecto?")) return
    await onDeleteProject(existing.id)
    navigate("/")
  }

  return (
    <div className="edit-page">
      <div className="edit-page-header">
        <Link to={existing ? `/project/${existing.slug}` : "/"} className="icon-btn icon-btn-back">
          <FiArrowLeft size={18} />
        </Link>
        <h1 className="edit-title">{isNew ? "Nuevo Proyecto" : "Editar Proyecto"}</h1>
      </div>

      <form className="edit-form" onSubmit={handleSubmit}>
        <div className="edit-field">
          <label className="edit-label">Nombre *</label>
          <input
            value={form.name}
            onChange={(e) => {
              const name = e.target.value
              update("name", name)
              if (isNew || !existing) {
                update("slug", generateSlug(name))
              }
            }}
            required
            placeholder="Mi proyecto"
          />
        </div>

        <div className="edit-field">
          <label className="edit-label">URL Repositorio *</label>
          <input
            value={form.repo_url}
            onChange={(e) => update("repo_url", e.target.value)}
            required
            placeholder="https://github.com/user/repo"
          />
        </div>

        <div className="edit-field">
          <label className="edit-label">Descripcion *</label>
          <textarea
            className="edit-textarea"
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            required
            placeholder="Descripcion del proyecto..."
          />
        </div>

        <div className="edit-field">
          <label className="edit-label">Categoria</label>
          <select
            value={form.category}
            onChange={(e) => update("category", e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>

        <div className="edit-field">
          <label className="edit-label">URL del sitio</label>
          <input
            value={form.url}
            onChange={(e) => update("url", e.target.value)}
            placeholder="https://mi-proyecto.com"
          />
        </div>

        <ArrayInput
          label="Tecnologias"
          value={form.technologies}
          onChange={(v) => update("technologies", v)}
          placeholder="Escribe o selecciona..."
          suggestions={TECH_SUGGESTIONS}
        />

        <div className="edit-field">
          <label className="edit-label">Tareas Pendientes *</label>
          <div className="edit-array-input">
            <input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTask())}
              placeholder="Nueva tarea..."
            />
            <button type="button" className="edit-array-add" onClick={addTask}>
              +
            </button>
          </div>
          {form.pending_tasks.length > 0 && (
            <ul className="project-tasks">
              {form.pending_tasks.map((task, i) => (
                <li key={i} className="project-task">
                  <span className="project-task-check" />
                  {task}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => removeTask(i)}
                    style={{ marginLeft: "auto" }}
                  >
                    &times;
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="edit-field">
          <label className="edit-label">Variables de Entorno (.env)</label>
          <span className="edit-hint">Pega aqui el contenido de tu archivo .env</span>
          <textarea
            className="edit-textarea"
            value={form.env_example}
            onChange={(e) => update("env_example", e.target.value)}
            placeholder="VITE_SUPABASE_URL=https://..."
            style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}
          />
        </div>

        {existing && (
          <ImageUpload
            label="Captura Web"
            currentUrl={form.web_screenshot}
            onUpload={handleScreenshotUpload}
            onRemove={handleScreenshotRemove}
          />
        )}

        <div className="edit-actions">
          {existing && (
            <button
              type="button"
              className="icon-btn icon-btn-delete edit-delete"
              onClick={handleDelete}
            >
              <FiTrash2 size={16} />
            </button>
          )}
          <Link
            to={existing ? `/project/${existing.slug}` : "/"}
            className="btn btn-ghost"
          >
            Cancelar
          </Link>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Guardando..." : isNew ? "Crear" : "Guardar"}
          </button>
        </div>
      </form>
    </div>
  )
}
