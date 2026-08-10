import { useDroppable } from "@dnd-kit/core"
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable"
import ProjectCard from "./ProjectCard"
import "../../styles/CategoryRow.css"

const CATEGORY_LABELS = {
  portfolio: "En Portfolio",
  published: "Publicados",
  ai: "IA",
  in_progress: "En Proceso",
  ideas: "Ideas",
  abandoned: "Abandonos",
}

const CATEGORY_COLORS = {
  portfolio: "var(--category-portfolio)",
  published: "var(--category-published)",
  ai: "var(--category-ai)",
  in_progress: "var(--category-in_progress)",
  ideas: "var(--category-ideas)",
  abandoned: "var(--category-abandoned)",
}

export default function CategoryRow({ category, projects, onAddProject, onProjectClick }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `category-${category}`,
    data: { type: "category", category },
  })

  const projectIds = projects.map((p) => p.id)

  return (
    <div className={`category-row ${isOver ? "category-row-drop-active" : ""}`}>
      <div className="category-row-header">
        <div className="category-row-title">
          <span
            className="category-dot"
            style={{ background: CATEGORY_COLORS[category] }}
          />
          {CATEGORY_LABELS[category]}
          <span className="category-count">{projects.length}</span>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => onAddProject(category)}>
          + Nuevo
        </button>
      </div>
      <div className="category-row-body" ref={setNodeRef}>
        <SortableContext items={projectIds} strategy={horizontalListSortingStrategy}>
          <div className="category-row-cards">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} onClick={onProjectClick} />
            ))}
          </div>
        </SortableContext>
      </div>
    </div>
  )
}

export { CATEGORY_LABELS, CATEGORY_COLORS }
