import { useRef, useState } from "react"
import { compress } from "compresso.js"
import { FiTrash2 } from "react-icons/fi"

export default function ImageUpload({ label, currentUrl, onUpload, onRemove }) {
  const inputRef = useRef(null)
  const [compressing, setCompressing] = useState(false)

  const handleChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setCompressing(true)
    try {
      const result = await compress(file, {
        quality: 0.8,
        maxWidth: 1920,
        format: "auto",
      })
      await onUpload(result.file)
    } catch {
      await onUpload(file)
    } finally {
      setCompressing(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  const handleRemove = async () => {
    if (!onRemove) return
    await onRemove()
  }

  return (
    <div className="edit-screenshot-upload">
      {label && <span className="edit-label">{label}</span>}
      {currentUrl && (
        <img src={currentUrl} alt={label} className="edit-screenshot-preview" />
      )}
      <div className="edit-screenshot-actions">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          style={{ display: "none" }}
        />
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => inputRef.current?.click()}
          disabled={compressing}
        >
          {compressing
            ? "Comprimiendo..."
            : currentUrl
              ? "Cambiar imagen"
              : "Subir imagen"}
        </button>
        {currentUrl && onRemove && (
          <button
            type="button"
            className="btn btn-ghost btn-sm edit-screenshot-remove"
            onClick={handleRemove}
          >
            <FiTrash2 size={14} />
            <span>Eliminar</span>
          </button>
        )}
      </div>
    </div>
  )
}
