import { useState } from "react"
import "../../styles/LoginForm.css"

export default function LoginForm({ onLogin }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isSignUp, setIsSignUp] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    const result = await onLogin(email, password, isSignUp)
    if (result?.error) setError(result.error.message)
    setLoading(false)
  }

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <h1 className="login-title">Project Organizer</h1>
        <p className="login-subtitle">
          {isSignUp ? "Crea tu cuenta" : "Inicia sesion para continuar"}
        </p>

        {error && <p className="login-error">{error}</p>}

        <div className="login-field">
          <label className="login-label">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div className="login-field">
          <label className="login-label">Contrasena</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete={isSignUp ? "new-password" : "current-password"}
          />
        </div>

        <button className="btn btn-primary login-submit" type="submit" disabled={loading}>
          {loading ? "Cargando..." : isSignUp ? "Crear cuenta" : "Iniciar sesion"}
        </button>

        <p className="login-toggle">
          {isSignUp ? "Ya tienes cuenta?" : "No tienes cuenta?"}{" "}
          <span onClick={() => setIsSignUp(!isSignUp)}>
            {isSignUp ? "Inicia sesion" : "Registrate"}
          </span>
        </p>
      </form>
    </div>
  )
}
