import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "./hooks/useAuth"
import { useProjects } from "./hooks/useProjects"
import Layout from "./components/Layout/Layout"
import LoginForm from "./components/Auth/LoginForm"
import HomePage from "./pages/HomePage"
import ProjectPage from "./pages/ProjectPage"
import EditProjectPage from "./pages/EditProjectPage"

export default function App() {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth()
  const {
    projects,
    loading: projectsLoading,
    createProject,
    updateProject,
    deleteProject,
    moveProject,
    uploadScreenshot,
    removeScreenshot,
  } = useProjects(user)

  const handleLogin = async (email, password, isSignUp) => {
    return isSignUp ? signUp(email, password) : signIn(email, password)
  }

  const handleSaveProject = async (formData, isNew, existingId) => {
    if (isNew) {
      return createProject(formData)
    }
    return updateProject(existingId, formData)
  }

  if (authLoading) {
    return (
      <Layout>
        <div className="board-empty">Cargando...</div>
      </Layout>
    )
  }

  if (!user) {
    return <LoginForm onLogin={handleLogin} />
  }

  return (
    <BrowserRouter>
      <Layout user={user} onSignOut={signOut}>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                projects={projects}
                onMoveProject={moveProject}
              />
            }
          />
          <Route
            path="/project/:slug"
            element={
              <ProjectPage
                projects={projects}
                onDeleteProject={deleteProject}
                onUpdateProject={updateProject}
              />
            }
          />
          <Route
            path="/edit/:slug"
            element={
              <EditProjectPage
                projects={projects}
                onSaveProject={handleSaveProject}
                onDeleteProject={deleteProject}
                onUploadScreenshot={uploadScreenshot}
                onRemoveScreenshot={removeScreenshot}
                isNew={false}
              />
            }
          />
          <Route
            path="/new"
            element={
              <EditProjectPage
                projects={projects}
                onSaveProject={handleSaveProject}
                onDeleteProject={deleteProject}
                onUploadScreenshot={uploadScreenshot}
                onRemoveScreenshot={removeScreenshot}
                isNew={true}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
