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

const CATEGORY_COLORS_RAW = {
  portfolio: "#818cf8",
  published: "#34d399",
  ai: "#e879f9",
  in_progress: "#fbbf24",
  ideas: "#60a5fa",
  abandoned: "#94a3b8",
}

export default function CategoryRow({ category, projects, onProjectClick }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `category-${category}`,
    data: { type: "category", category },
  })

  const projectIds = projects.map((p) => p.id)
  const color = CATEGORY_COLORS_RAW[category]

  return (
    <div className={`category-row ${isOver ? "category-row-drop-active" : ""}`}>
      <div className="category-row-header">
        <div className="category-row-title" style={{ color: CATEGORY_COLORS[category] }}>
          {CATEGORY_LABELS[category]}
          <span className="category-count">{projects.length}</span>
        </div>
      </div>
      <div className="category-row-body" ref={setNodeRef}>
        <SortableContext items={projectIds} strategy={horizontalListSortingStrategy}>
          <div className="category-row-cards">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={onProjectClick}
                categoryColor={color}
              />
            ))}
          </div>
        </SortableContext>
      </div>
    </div>
  )
}

export { CATEGORY_LABELS, CATEGORY_COLORS }
