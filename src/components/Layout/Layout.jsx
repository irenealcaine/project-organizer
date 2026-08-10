import Header from "./Header"
import "../../styles/Layout.css"

export default function Layout({ children, user, onSignOut }) {
  return (
    <div className="layout">
      <Header user={user} onSignOut={onSignOut} />
      <main className="layout-main">{children}</main>
    </div>
  )
}
