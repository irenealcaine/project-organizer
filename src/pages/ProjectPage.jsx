import { useState } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { FiArrowLeft, FiEdit2, FiTrash2 } from "react-icons/fi"
import { CATEGORY_LABELS, CATEGORY_COLORS } from "../components/Board/CategoryRow"
import CopyButton from "../components/UI/CopyButton"
import "../styles/ProjectPage.css"

export default function ProjectPage({ projects, onDeleteProject, onUpdateProject }) {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [showEnv, setShowEnv] = useState(false)
  const project = projects.find((p) => p.slug === slug)

  if (!project) {
    return (
      <div className="project-page">
        <p>Proyecto no encontrado.</p>
        <Link to="/" className="btn btn-ghost">
          Volver al inicio
        </Link>
      </div>
    )
  }

  const handleDelete = async () => {
    if (!confirm("Eliminar este proyecto?")) return
    await onDeleteProject(project.id)
    navigate("/")
  }

  const completedTasks = project.completed_tasks ?? []

  const toggleTask = async (taskIndex) => {
    const newCompleted = completedTasks.includes(taskIndex)
      ? completedTasks.filter((i) => i !== taskIndex)
      : [...completedTasks, taskIndex]
    await onUpdateProject(project.id, { completed_tasks: newCompleted })
  }

  const categoryColor = CATEGORY_COLORS[project.category]

  return (
    <div className="project-page">
      <div className="project-page-header">
        <Link to="/" className="icon-btn icon-btn-back">
          <FiArrowLeft size={18} />
        </Link>
        <div className="project-actions">
          <Link to={`/edit/${project.slug}`} className="icon-btn icon-btn-edit">
            <FiEdit2 size={16} />
          </Link>
          <button className="icon-btn icon-btn-delete" onClick={handleDelete}>
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      <div className="project-screenshots">
        <div>
          <p className="project-screenshot-label">Captura Web</p>
          <img
            src={project.web_screenshot || "/placeholder.svg"}
            alt="Captura web"
            className="project-screenshot-img"
          />
        </div>
      </div>

      <div className="project-meta">
        <h1 className="project-name">{project.name}</h1>
        <span
          className="project-category-badge"
          style={{
            background: `${categoryColor}22`,
            color: categoryColor,
            border: `1px solid ${categoryColor}44`,
          }}
        >
          <span className="category-dot" style={{ background: categoryColor }} />
          {CATEGORY_LABELS[project.category]}
        </span>

        <div className="project-links">
          <a
            href={project.repo_url}
            target="_blank"
            rel="noopener noreferrer"
            className="project-link"
          >
            Repositorio: {project.repo_url}
          </a>
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="project-link"
            >
              Sitio web: {project.url}
            </a>
          )}
        </div>
      </div>

      {project.technologies?.length > 0 && (
        <div className="project-section">
          <h2 className="project-section-title">Tecnologias</h2>
          <div className="project-techs">
            {project.technologies.map((tech) => (
              <span key={tech} className="project-tech-badge">
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="project-section">
        <h2 className="project-section-title">Descripcion</h2>
        <p className="project-description">{project.description}</p>
      </div>

      {project.pending_tasks?.length > 0 && (
        <div className="project-section">
          <h2 className="project-section-title">Tareas Pendientes</h2>
          <ul className="project-tasks">
            {project.pending_tasks.map((task, i) => {
              const isCompleted = completedTasks.includes(i)
              return (
                <li
                  key={i}
                  className={`project-task ${isCompleted ? "project-task-done" : ""}`}
                  onClick={() => toggleTask(i)}
                >
                  <span className={`project-task-check ${isCompleted ? "checked" : ""}`} />
                  {task}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {project.env_example && (
        <div className="project-section">
          <button
            className="project-env-toggle"
            onClick={() => setShowEnv(!showEnv)}
            type="button"
          >
            <span>Variables de Entorno (.env)</span>
            <span className={`project-env-arrow ${showEnv ? "open" : ""}`}>&#9656;</span>
          </button>
          {showEnv && (
            <div className="project-env">
              <CopyButton text={project.env_example} />
              <pre className="project-env-code">{project.env_example}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
