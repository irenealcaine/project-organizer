import { useState } from "react"
import { useNavigate } from "react-router-dom"
import Board from "../components/Board/Board"

export default function HomePage({ projects, onMoveProject, onCreateProject }) {
  const navigate = useNavigate()
  const [reorderMap, setReorderMap] = useState(null)

  const displayProjects = reorderMap
    ? projects.map((p) => {
        const reordered = reorderMap[p.category]?.find((id) => id === p.id)
        return reordered ? { ...p, _order: reorderMap[p.category].indexOf(id) } : p
      })
    : projects

  const handleReorder = (category, oldIndex, newIndex) => {
    const categoryProjects = projects
      .filter((p) => p.category === category)
      .map((p) => p.id)
    const newOrder = arrayMove(categoryProjects, oldIndex, newIndex)
    setReorderMap((prev) => ({ ...prev, [category]: newOrder }))
  }

  const handleAddProject = (category) => {
    onCreateProject(category)
    navigate("/new", { state: { category } })
  }

  return (
    <Board
      projects={displayProjects}
      onMoveProject={onMoveProject}
      onAddProject={handleAddProject}
      onReorderProject={handleReorder}
    />
  )
}
