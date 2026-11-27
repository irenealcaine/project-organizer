import { useState } from "react"
import { FiPlus, FiCheck, FiEdit2, FiTrash2, FiChevronUp, FiChevronDown, FiX } from "react-icons/fi"
import "../../styles/TaskList.css"

export default function TaskList({ tasks = [], completed = [], onChange }) {
  const [newTask, setNewTask] = useState("")
  const [editingIndex, setEditingIndex] = useState(null)
  const [editValue, setEditValue] = useState("")

  const isCompleted = (index) => completed.includes(index)

  const toggle = (index) => {
    const next = isCompleted(index)
      ? completed.filter((i) => i !== index)
      : [...completed, index]
    onChange(tasks, next)
  }

  const addTask = () => {
    const trimmed = newTask.trim()
    if (!trimmed) return
    onChange([...tasks, trimmed], completed)
    setNewTask("")
  }

  const startEdit = (index) => {
    setEditingIndex(index)
    setEditValue(tasks[index])
  }

  const saveEdit = () => {
    if (editingIndex === null) return
    const trimmed = editValue.trim()
    if (trimmed) {
      const next = tasks.map((task, i) => (i === editingIndex ? trimmed : task))
      onChange(next, completed)
    }
    cancelEdit()
  }

  const cancelEdit = () => {
    setEditingIndex(null)
    setEditValue("")
  }

  const removeTask = (index) => {
    cancelEdit()
    const nextTasks = tasks.filter((_, i) => i !== index)
    const nextCompleted = completed
      .filter((i) => i !== index)
      .map((i) => (i > index ? i - 1 : i))
    onChange(nextTasks, nextCompleted)
  }

  const move = (index, direction) => {
    cancelEdit()
    const target = index + direction
    if (target < 0 || target >= tasks.length) return

    const nextTasks = [...tasks]
    const temp = nextTasks[index]
    nextTasks[index] = nextTasks[target]
    nextTasks[target] = temp

    const wasIndex = completed.includes(index)
    const wasTarget = completed.includes(target)
    const nextCompleted = completed.filter((i) => i !== index && i !== target)
    if (wasIndex) nextCompleted.push(target)
    if (wasTarget) nextCompleted.push(index)
    nextCompleted.sort((a, b) => a - b)

    onChange(nextTasks, nextCompleted)
  }

  return (
    <div className="task-list">
      <ul className="task-list-items">
        {tasks.map((task, i) => {
          const done = isCompleted(i)
          const editing = editingIndex === i
          return (
            <li key={i} className={`task-item ${done ? "task-item-done" : ""}`}>
              <button
                type="button"
                className={`task-check ${done ? "checked" : ""}`}
                onClick={() => toggle(i)}
                aria-label={done ? "Marcar como pendiente" : "Marcar como completada"}
                aria-pressed={done}
              >
                {done && <FiCheck size={13} />}
              </button>

              {editing ? (
                <>
                  <input
                    className="task-edit-input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        saveEdit()
                      } else if (e.key === "Escape") {
                        cancelEdit()
                      }
                    }}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="task-action-btn task-action-confirm"
                    onClick={saveEdit}
                    aria-label="Guardar tarea"
                  >
                    <FiCheck size={14} />
                  </button>
                  <button
                    type="button"
                    className="task-action-btn"
                    onClick={cancelEdit}
                    aria-label="Cancelar edicion"
                  >
                    <FiX size={14} />
                  </button>
                </>
              ) : (
                <>
                  <span className="task-text">{task}</span>
                  <div className="task-actions">
                    <button
                      type="button"
                      className="task-action-btn"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      aria-label="Subir tarea"
                    >
                      <FiChevronUp size={15} />
                    </button>
                    <button
                      type="button"
                      className="task-action-btn"
                      onClick={() => move(i, 1)}
                      disabled={i === tasks.length - 1}
                      aria-label="Bajar tarea"
                    >
                      <FiChevronDown size={15} />
                    </button>
                    <button
                      type="button"
                      className="task-action-btn"
                      onClick={() => startEdit(i)}
                      aria-label="Editar tarea"
                    >
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      type="button"
                      className="task-action-btn task-action-danger"
                      onClick={() => removeTask(i)}
                      aria-label="Eliminar tarea"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </>
              )}
            </li>
          )
        })}
      </ul>

      <div className="task-add">
        <input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              addTask()
            }
          }}
          placeholder="Anadir tarea..."
        />
        <button type="button" className="task-add-btn" onClick={addTask} aria-label="Anadir tarea">
          <FiPlus size={16} />
        </button>
      </div>
    </div>
  )
}
