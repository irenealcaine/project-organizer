import { useRef, useState } from "react"
import { compress } from "compresso.js"

export default function ImageUpload({ label, currentUrl, onUpload }) {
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

  return (
    <div className="edit-screenshot-upload">
      {label && <span className="edit-label">{label}</span>}
      {currentUrl && (
        <img src={currentUrl} alt={label} className="edit-screenshot-preview" />
      )}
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
    </div>
  )
}
