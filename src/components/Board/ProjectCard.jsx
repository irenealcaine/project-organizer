import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import "../../styles/ProjectCard.css"

export default function ProjectCard({ project, overlay = false, onClick, categoryColor = "#818cf8" }) {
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

  const style = {
    transform: CSS.Transform.toString(transform),
    borderColor: `${categoryColor}`,
  }

  const overlayStyle = overlay
    ? { boxShadow: `0 12px 32px ${categoryColor}40`, borderColor: `${categoryColor}60` }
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
        <h3 className="project-card-name">{project.name}</h3>
        <div className="project-card-mobile-meta">
          {project.technologies?.length > 0 && (
            <div className="project-card-techs">
              {project.technologies.slice(0, 2).map((tech) => (
                <span key={tech} className="project-card-tech">
                  {tech}
                </span>
              ))}
              {project.technologies.length > 2 && (
                <span className="project-card-tech">+{project.technologies.length - 2}</span>
              )}
            </div>
          )}
          <span className="project-card-tasks">
            {(project.pending_tasks?.length ?? 0) -
              (project.completed_tasks?.filter((i) => i < (project.pending_tasks?.length ?? 0)).length ?? 0)}{" "}
            tareas
          </span>
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="project-card-link"
              onPointerDown={(e) => e.stopPropagation()}
            >
              Ver sitio
            </a>
          )}
        </div>
      </div>
      <img
        src={project.web_screenshot || "/placeholder.svg"}
        alt={project.name}
        className="project-card-screenshot"
        draggable={false}
      />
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
          {(project.pending_tasks?.length ?? 0) -
            (project.completed_tasks?.filter((i) => i < (project.pending_tasks?.length ?? 0)).length ?? 0)}{" "}
          tareas
        </span>
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="project-card-link"
            onPointerDown={(e) => e.stopPropagation()}
          >
            Ver sitio
          </a>
        )}
      </div>
    </div>
  )
}
