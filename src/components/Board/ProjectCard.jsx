import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { FiExternalLink } from "react-icons/fi"
import "../../styles/ProjectCard.css"

export default function ProjectCard({ project, overlay = false, onClick, categoryColor = "#a78bfa" }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: project.id,
    data: { type: "project", project },
  })

  const total = project.pending_tasks?.length ?? 0
  const done = project.completed_tasks?.length ?? 0
  const left = Math.max(total - done, 0)
  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    "--cat": categoryColor,
  }

  const overlayStyle = overlay
    ? { boxShadow: `0 12px 32px ${categoryColor}55` }
    : {}

  const className = `project-card ${isDragging ? "project-card-dragging" : ""} ${
    overlay ? "project-card-drag-overlay" : ""
  }`

  return (
    <div
      ref={setNodeRef}
      style={{ ...style, ...overlayStyle }}
      className={className}
      {...attributes}
      {...listeners}
      onClick={() => !isDragging && onClick?.(project)}
    >
      <div className="project-card-mobile">
        <span className="project-card-mobile-dot" aria-hidden="true" />
        <h3 className="project-card-name">{project.name}</h3>
        {total > 0 && <span className="project-card-mobile-tasks">{left}</span>}
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="project-card-mobile-link"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <FiExternalLink size={14} />
          </a>
        )}
      </div>
      <div className="project-card-media">
        <img
          src={project.web_screenshot || "/placeholder.svg"}
          alt={project.name}
          className="project-card-screenshot"
          draggable={false}
        />
      </div>
      <div className="project-card-body">
        <h3 className="project-card-name">{project.name}</h3>
        <p className="project-card-desc">{project.description}</p>
        {project.technologies?.length > 0 && (
          <div className="project-card-techs">
            {project.technologies.slice(0, 3).map((tech) => (
              <span key={tech} className="project-card-tech">
                {tech}
              </span>
            ))}
            {project.technologies.length > 3 && (
              <span className="project-card-tech">+{project.technologies.length - 3}</span>
            )}
          </div>
        )}
      </div>
      <div className="project-card-footer">
        <span className="project-card-tasks">
          {total > 0 ? `${left} tareas · ${pct}%` : "Sin tareas"}
        </span>
        {total > 0 && (
          <span className="project-card-progress" aria-hidden="true">
            <span className="project-card-progress-fill" style={{ width: `${pct}%` }} />
          </span>
        )}
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="project-card-link"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            Ver sitio
          </a>
        )}
      </div>
    </div>
  )
}
