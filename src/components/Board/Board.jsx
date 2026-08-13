import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import { arrayMove } from "@dnd-kit/sortable"
import CategoryRow from "./CategoryRow"
import ProjectCard from "./ProjectCard"
import Statistics from "./Statistics"
import "../../styles/Board.css"

const CATEGORIES = ["portfolio", "published", "ai", "in_progress", "ideas"]

export default function Board({ projects, onMoveProject, onReorderProject }) {
  const [activeId, setActiveId] = useState(null)
  const navigate = useNavigate()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  )

  const activeProject = projects.find((p) => p.id === activeId)

  const projectsByCategory = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = projects
      .filter((p) => p.category === cat)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    return acc
  }, {})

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

    const activeId = active.id
    const overId = over.id

    const activeCategory = findCategory(activeId)
    const overCategory = findCategory(overId)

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
        onReorderProject(activeCategory, oldIndex, newIndex)
      }
    }
  }

  const handleProjectClick = (project) => {
    navigate(`/project/${project.slug}`)
  }

  const handleNewProject = () => {
    navigate("/new")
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
        <div className="board-header">
          <button className="btn-new-project" onClick={handleNewProject}>
            +
          </button>
        </div>
        {CATEGORIES.map((cat) => (
          <CategoryRow
            key={cat}
            category={cat}
            projects={projectsByCategory[cat]}
            onProjectClick={handleProjectClick}
          />
        ))}
        <Statistics projects={projects} />
      </div>

      <DragOverlay dropAnimation={{ duration: 200 }}>
        {activeProject ? <ProjectCard project={activeProject} overlay /> : null}
      </DragOverlay>
    </DndContext>
  )
}
