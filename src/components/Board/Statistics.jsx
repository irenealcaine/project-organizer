import { CATEGORY_LABELS } from "./CategoryRow"
import "../../styles/Statistics.css"

const CATEGORY_COLORS = {
  portfolio: "#818cf8",
  published: "#34d399",
  ai: "#e879f9",
  in_progress: "#fbbf24",
  ideas: "#60a5fa",
}

const CATEGORIES = ["portfolio", "published", "ai", "in_progress", "ideas"]

function getIncompleteTasks(project) {
  const pending = project.pending_tasks?.length ?? 0
  const completed = project.completed_tasks?.length ?? 0
  return pending - completed
}

function getTotalTasks(project) {
  return project.pending_tasks?.length ?? 0
}

function getCompletedTasks(project) {
  return project.completed_tasks?.length ?? 0
}

export default function Statistics({ projects }) {
  const totalProjects = projects.length

  // -- Métricas por categoría --
  const byCategory = CATEGORIES.map((cat) => ({
    category: cat,
    label: CATEGORY_LABELS[cat],
    color: CATEGORY_COLORS[cat],
    count: projects.filter((p) => p.category === cat).length,
  }))

  // -- Tareas pendientes media --
  const totalPending = projects.reduce((sum, p) => sum + getIncompleteTasks(p), 0)
  const avgPending = totalProjects > 0 ? (totalPending / totalProjects).toFixed(1) : 0

  // -- Tareas pendientes totales (absoluto) --
  const totalPendingAbs = totalPending

  // -- Proyecto con más tareas pendientes --
  const mostTasks = projects.reduce(
    (max, p) => (getIncompleteTasks(p) > getIncompleteTasks(max) ? p : max),
    projects[0]
  )

  // -- Último publicado / portfolio --
  const published = projects
    .filter((p) => p.category === "published")
    .sort((a, b) => (new Date(b.updated_at ?? 0).getTime()) - (new Date(a.updated_at ?? 0).getTime()))

  const portfolio = projects
    .filter((p) => p.category === "portfolio")
    .sort((a, b) => (new Date(b.updated_at ?? 0).getTime()) - (new Date(a.updated_at ?? 0).getTime()))

  const lastPublished = published[0]
  const lastPortfolio = portfolio[0]

  // -- Tasa de completado global --
  const totalAll = projects.reduce((sum, p) => sum + getTotalTasks(p), 0)
  const totalCompleted = projects.reduce((sum, p) => sum + getCompletedTasks(p), 0)
  const completionRate = totalAll > 0 ? ((totalCompleted / totalAll) * 100).toFixed(0) : 0

  // -- Proyectos activos vs inactivos --
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
  const activeProjects = projects.filter((p) => {
    const ts = p.updated_at ? new Date(p.updated_at).getTime() : 0
    return ts > thirtyDaysAgo
  }).length
  const inactiveProjects = totalProjects - activeProjects

  // -- Diversidad tecnológica --
  const allTechs = new Set()
  projects.forEach((p) => p.technologies?.forEach((t) => allTechs.add(t)))
  const uniqueTechs = allTechs.size

  // -- Top 5 tecnologías --
  const techCount = {}
  projects.forEach((p) => p.technologies?.forEach((t) => { techCount[t] = (techCount[t] || 0) + 1 }))
  const topTechs = Object.entries(techCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  // -- Lenguaje principal (tech más usada) --
  const mainTech = topTechs.length > 0 ? topTechs[0][0] : null

  // -- Proporción publicados vs portfolio --
  const publishedCount = projects.filter((p) => p.category === "published").length
  const portfolioCount = projects.filter((p) => p.category === "portfolio").length
  const publishedVsPortfolio = portfolioCount > 0
    ? ((publishedCount / (publishedCount + portfolioCount)) * 100).toFixed(0)
    : 0

  // -- Tareas pendientes en portfolio --
  const portfolioProjects = projects.filter((p) => p.category === "portfolio")
  const pendingInPortfolio = portfolioProjects.reduce((sum, p) => sum + getIncompleteTasks(p), 0)

  // -- Proyectos nuevos este mes en portfolio --
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime()
  const newThisMonth = portfolioProjects.filter((p) => {
    const created = p.created_at ? new Date(p.created_at).getTime() : 0
    return created >= startOfMonth
  }).length

  // -- Proyectos estancados (sin update en 60 días en in_progress/ideas) --
  const sixtyDaysAgo = Date.now() - 60 * 24 * 60 * 60 * 1000
  const staleProjects = projects
    .filter((p) => ["in_progress", "ideas"].includes(p.category) && (p.updated_at ? new Date(p.updated_at).getTime() : 0) < sixtyDaysAgo)
    .sort((a, b) => (new Date(a.updated_at ?? 0).getTime()) - (new Date(b.updated_at ?? 0).getTime()))

  if (totalProjects === 0) return null

  return (
    <div className="statistics">
      <h2 className="statistics-title">Estadísticas</h2>

      {/* Sección: Distribución por categoría */}
      <div className="stat-section">
        <h3 className="stat-section-title">Distribución</h3>
        <div className="statistics-grid">
          <div className="stat-card stat-categories">
            <span className="stat-label">Proyectos por categoría</span>
            <div className="stat-bars">
              {byCategory.map((cat) => (
                <div key={cat.category} className="stat-bar-row">
                  <span className="stat-bar-label">{cat.label}</span>
                  <div className="stat-bar-track">
                    <div
                      className="stat-bar-fill"
                      style={{
                        width: totalProjects > 0 ? `${(cat.count / totalProjects) * 100}%` : "0%",
                        background: cat.color,
                      }}
                    />
                  </div>
                  <span className="stat-bar-count">{cat.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-label">Tasa de completado</span>
            <div className="stat-ring-wrapper">
              <svg className="stat-ring" viewBox="0 0 36 36">
                <path
                  className="stat-ring-bg"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="3"
                />
                <path
                  className="stat-ring-fill"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="3"
                  strokeDasharray={`${completionRate}, 100`}
                />
              </svg>
              <span className="stat-ring-text">{completionRate}%</span>
            </div>
            <span className="stat-sub">{totalCompleted} / {totalAll} tareas</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Activos vs inactivos</span>
            <div className="stat-split">
              <div className="stat-split-item">
                <span className="stat-split-value" style={{ color: "#34d399" }}>{activeProjects}</span>
                <span className="stat-split-label">Activos</span>
              </div>
              <div className="stat-split-divider" />
              <div className="stat-split-item">
                <span className="stat-split-value" style={{ color: "#94a3b8" }}>{inactiveProjects}</span>
                <span className="stat-split-label">Inactivos</span>
              </div>
            </div>
            <span className="stat-sub">últimos 30 días</span>
          </div>
        </div>
      </div>

      {/* Sección: Portfolio */}
      <div className="stat-section">
        <h3 className="stat-section-title">Portfolio</h3>
        <div className="statistics-grid">
          <div className="stat-card">
            <span className="stat-label">Diversidad tecnológica</span>
            <span className="stat-value">{uniqueTechs}</span>
            <span className="stat-sub">tecnologías únicas</span>
          </div>

          <div className="stat-card stat-wide">
            <span className="stat-label">Tecnologías más usadas</span>
            <div className="stat-bars">
              {topTechs.map(([tech, count]) => (
                <div key={tech} className="stat-bar-row">
                  <span className="stat-bar-label">{tech}</span>
                  <div className="stat-bar-track">
                    <div
                      className="stat-bar-fill"
                      style={{
                        width: `${(count / topTechs[0][1]) * 100}%`,
                        background: "var(--accent)",
                      }}
                    />
                  </div>
                  <span className="stat-bar-count">{count}</span>
                </div>
              ))}
              {topTechs.length === 0 && <span className="stat-sub">Sin datos</span>}
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-label">Lenguaje principal</span>
            {mainTech ? (
              <>
                <span className="stat-value stat-value-name">{mainTech}</span>
                <span className="stat-sub">tecnología más usada</span>
              </>
            ) : (
              <span className="stat-sub">—</span>
            )}
          </div>

          <div className="stat-card">
            <span className="stat-label">Publicados vs Portfolio</span>
            <span className="stat-value">{publishedVsPortfolio}%</span>
            <span className="stat-sub">{publishedCount} publicados / {portfolioCount} en portfolio</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Tareas pendientes en portfolio</span>
            <span className="stat-value">{pendingInPortfolio}</span>
            <span className="stat-sub">en {portfolioCount} proyectos</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Nuevos este mes</span>
            <span className="stat-value">{newThisMonth}</span>
            <span className="stat-sub">añadidos al portfolio</span>
          </div>
        </div>
      </div>

      {/* Sección: Salud */}
      <div className="stat-section">
        <h3 className="stat-section-title">Salud</h3>
        <div className="statistics-grid">
          <div className="stat-card">
            <span className="stat-label">Tareas pendientes totales</span>
            <span className="stat-value">{totalPendingAbs}</span>
            <span className="stat-sub">en {totalProjects} proyectos</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Tareas pendientes media</span>
            <span className="stat-value">{avgPending}</span>
            <span className="stat-sub">por proyecto</span>
          </div>

          <div className="stat-card">
            <span className="stat-label">Proyecto con más tareas pendientes</span>
            {mostTasks ? (
              <>
                <span className="stat-value stat-value-name">{mostTasks.name}</span>
                <span className="stat-sub">{getIncompleteTasks(mostTasks)} tareas</span>
              </>
            ) : (
              <span className="stat-sub">—</span>
            )}
          </div>
        </div>
      </div>

      {/* Sección: Productividad */}
      <div className="stat-section">
        <h3 className="stat-section-title">Productividad</h3>
        <div className="statistics-grid">
          <div className="stat-card">
            <span className="stat-label">Último publicado</span>
            {lastPublished ? (
              <>
                <span className="stat-value stat-value-name">{lastPublished.name}</span>
                <span className="stat-sub">{lastPublished.description?.slice(0, 60) ?? "Sin descripción"}</span>
              </>
            ) : (
              <span className="stat-sub">—</span>
            )}
          </div>

          <div className="stat-card">
            <span className="stat-label">Último añadido al portfolio</span>
            {lastPortfolio ? (
              <>
                <span className="stat-value stat-value-name">{lastPortfolio.name}</span>
                <span className="stat-sub">{lastPortfolio.description?.slice(0, 60) ?? "Sin descripción"}</span>
              </>
            ) : (
              <span className="stat-sub">—</span>
            )}
          </div>

          <div className="stat-card stat-wide">
            <span className="stat-label">Proyectos estancados</span>
            {staleProjects.length > 0 ? (
              <div className="stat-stale-list">
                {staleProjects.slice(0, 5).map((p) => (
                  <div key={p.id} className="stat-stale-item">
                    <span className="stat-stale-name">{p.name}</span>
                    <span className="stat-stale-category" style={{ color: CATEGORY_COLORS[p.category] }}>
                      {CATEGORY_LABELS[p.category]}
                    </span>
                  </div>
                ))}
                {staleProjects.length > 5 && (
                  <span className="stat-sub">+{staleProjects.length - 5} más</span>
                )}
              </div>
            ) : (
              <span className="stat-sub">No hay proyectos estancados</span>
            )}
            <span className="stat-sub">sin actualizar en 60+ días</span>
          </div>
        </div>
      </div>
    </div>
  )
}