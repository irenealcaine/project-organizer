import { useDroppable } from "@dnd-kit/core"
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable"
import { FiStar, FiGlobe, FiCpu, FiTool, FiZap, FiChevronDown } from "react-icons/fi"
import ProjectCard from "./ProjectCard"
import "../../styles/CategoryRow.css"

const CATEGORY_LABELS = {
  portfolio: "En Portfolio",
  published: "Publicados",
  ai: "IA",
  in_progress: "En Proceso",
  ideas: "Ideas",
}

const CATEGORY_COLORS = {
  portfolio: "var(--category-portfolio)",
  published: "var(--category-published)",
  ai: "var(--category-ai)",
  in_progress: "var(--category-in_progress)",
  ideas: "var(--category-ideas)",
}

const CATEGORY_COLORS_RAW = {
  portfolio: "#a78bfa",
  published: "#34d399",
  ai: "#e879f9",
  in_progress: "#fbbf24",
  ideas: "#38bdf8",
}

const CATEGORY_ICONS = {
  portfolio: FiStar,
  published: FiGlobe,
  ai: FiCpu,
  in_progress: FiTool,
  ideas: FiZap,
}

export default function CategoryRow({ category, projects, onProjectClick, collapsed = false, onToggleCollapse }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `category-${category}`,
    data: { type: "category", category },
  })

  const projectIds = projects.map((p) => p.id)
  const color = CATEGORY_COLORS_RAW[category]
  const Icon = CATEGORY_ICONS[category] ?? FiStar

  return (
    <section
      id={`cat-${category}`}
      className={`category-row ${isOver ? "category-row-drop-active" : ""} ${collapsed ? "is-collapsed" : ""}`}
      style={{ "--cat": color }}
    >
      <button className="category-row-header" onClick={onToggleCollapse} aria-expanded={!collapsed}>
        <span className="category-row-title">
          <span className="category-icon">
            <Icon size={15} />
          </span>
          <span className="category-dot" />
          {CATEGORY_LABELS[category]}
          <span className="category-count">{projects.length}</span>
        </span>
        <FiChevronDown className={`category-chevron ${collapsed ? "rotated" : ""}`} size={16} />
      </button>
      {!collapsed && (
        <>
          <span className="category-row-accent" aria-hidden="true" />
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
        </>
      )}
    </section>
  )
}

export { CATEGORY_LABELS, CATEGORY_COLORS }
