import { useState, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { FiSearch, FiPlus, FiStar, FiGlobe, FiCpu, FiTool, FiZap, FiGrid } from "react-icons/fi"
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import CategoryRow from "./CategoryRow"
import ProjectCard from "./ProjectCard"
import Statistics from "./Statistics"
import "../../styles/Board.css"

const CATEGORIES = ["portfolio", "published", "ai", "in_progress", "ideas"]

const CATEGORY_META = {
  portfolio: { label: "En Portfolio", color: "#a78bfa", Icon: FiStar },
  published: { label: "Publicados", color: "#34d399", Icon: FiGlobe },
  ai: { label: "IA", color: "#e879f9", Icon: FiCpu },
  in_progress: { label: "En Proceso", color: "#fbbf24", Icon: FiTool },
  ideas: { label: "Ideas", color: "#38bdf8", Icon: FiZap },
}

export default function Board({ projects, onMoveProject, onReorderProject }) {
  const [activeId, setActiveId] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeFilter, setActiveFilter] = useState(null)
  const [collapsed, setCollapsed] = useState({})
  const navigate = useNavigate()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  )

  const activeProject = projects.find((p) => p.id === activeId)

  const counts = useMemo(() => {
    const map = {}
    for (const cat of CATEGORIES) {
      map[cat] = projects.filter((p) => p.category === cat).length
    }
    return map
  }, [projects])

  const totalPending = useMemo(
    () =>
      projects.reduce(
        (sum, p) => sum + ((p.pending_tasks?.length ?? 0) - (p.completed_tasks?.length ?? 0)),
        0
      ),
    [projects]
  )

  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return projects
    const q = searchQuery.toLowerCase()
    return projects.filter(
      (p) =>
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q))
    )
  }, [projects, searchQuery])

  const projectsByCategory = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = filteredProjects
      .filter((p) => p.category === cat)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    return acc
  }, {})

  const visibleCategories = activeFilter ? [activeFilter] : CATEGORIES
  const isSearching = searchQuery.trim().length > 0

  const findCategory = (id) => {
    if (id?.startsWith("category-")) {
      return id.replace("category-", "")
    }
    const project = projects.find((p) => p.id === id)
    return project?.category ?? null
  }

  const handleDragStart = (event) => {
    setActiveId(event.active.id)
  }

  const handleDragOver = (event) => {
    const { active, over } = event
    if (!over) return

    const activeCategory = findCategory(active.id)
    const overCategory = findCategory(over.id)

    if (!activeCategory || !overCategory) return

    if (activeCategory !== overCategory) {
      onMoveProject(activeId, overCategory)
    }
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeId = active.id
    const overId = over.id

    if (activeId === overId) return

    const activeCategory = findCategory(activeId)
    const overCategory = findCategory(overId)

    if (activeCategory === overCategory) {
      const categoryProjects = projectsByCategory[activeCategory]
      const oldIndex = categoryProjects.findIndex((p) => p.id === activeId)
      const newIndex = categoryProjects.findIndex((p) => p.id === overId)

      if (oldIndex !== -1 && newIndex !== -1) {
        onReorderProject?.(activeCategory, oldIndex, newIndex)
      }
    }
  }

  const handleProjectClick = (project) => {
    navigate(`/project/${project.slug}`)
  }

  const handleNewProject = () => {
    navigate("/new")
  }

  const toggleCollapse = (cat) => {
    setCollapsed((prev) => ({ ...prev, [cat]: !prev[cat] }))
  }

  const selectFilter = (cat) => {
    setActiveFilter((prev) => (prev === cat ? null : cat))
    if (cat) {
      setCollapsed((prev) => ({ ...prev, [cat]: false }))
      requestAnimationFrame(() => {
        document.getElementById(`cat-${cat}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
      })
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="board">
        <section className="board-hero">
          <div className="board-hero-top">
            <div className="board-hero-titles">
              <h1 className="board-hero-title">Mis proyectos</h1>
              <p className="board-hero-sub">
                {projects.length} proyectos · {counts.in_progress} en proceso · {totalPending} tareas pendientes
              </p>
            </div>
          </div>

          <div className="board-hero-controls">
            <div className="search-container">
              <FiSearch className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Buscar por nombre o descripción..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="btn-new-project" onClick={handleNewProject}>
              <FiPlus size={18} />
              <span className="btn-new-project-label">Nuevo</span>
            </button>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Filtrar por categoría">
            <button
              className={`filter-pill ${activeFilter === null ? "active" : ""}`}
              onClick={() => setActiveFilter(null)}
            >
              <FiGrid size={13} />
              <span>Todos</span>
              <span className="filter-pill-count">{projects.length}</span>
            </button>
            {CATEGORIES.map((cat) => {
              const meta = CATEGORY_META[cat]
              const Icon = meta.Icon
              return (
                <button
                  key={cat}
                  className={`filter-pill ${activeFilter === cat ? "active" : ""}`}
                  style={{ "--cat": meta.color }}
                  onClick={() => selectFilter(cat)}
                >
                  <span className="filter-pill-dot" />
                  <Icon size={13} />
                  <span>{meta.label}</span>
                  <span className="filter-pill-count">{counts[cat] ?? 0}</span>
                </button>
              )
            })}
          </div>
        </section>

        <div className="board-rows">
          {visibleCategories.map((cat) => (
            <CategoryRow
              key={cat}
              category={cat}
              projects={projectsByCategory[cat]}
              onProjectClick={handleProjectClick}
              collapsed={!!collapsed[cat] && !isSearching}
              onToggleCollapse={() => toggleCollapse(cat)}
            />
          ))}
          {isSearching && visibleCategories.every((c) => projectsByCategory[c].length === 0) && (
            <div className="board-empty">Sin resultados para “{searchQuery}”</div>
          )}
        </div>

        <Statistics projects={projects} />
      </div>

      <DragOverlay dropAnimation={{ duration: 200 }}>
        {activeProject ? <ProjectCard project={activeProject} overlay /> : null}
      </DragOverlay>
    </DndContext>
  )
}
