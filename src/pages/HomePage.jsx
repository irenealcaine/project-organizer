import Board from "../components/Board/Board"

export default function HomePage({ projects, onMoveProject }) {
  return (
    <Board
      projects={projects}
      onMoveProject={onMoveProject}
    />
  )
}
