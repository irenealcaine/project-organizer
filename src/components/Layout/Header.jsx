import "../../styles/Header.css"

export default function Header({ user, onSignOut }) {
  return (
    <header className="header">
      <h1 className="header-title">Project Organizer</h1>
      <div className="header-actions">
        <span className="header-user">{user?.email}</span>
        <button className="btn btn-ghost btn-sm" onClick={onSignOut}>
          Salir
        </button>
      </div>
    </header>
  )
}
