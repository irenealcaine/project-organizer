import { useState, useEffect, useCallback } from "react"
import { supabase } from "../services/supabase"

export function useProjects(user) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchProjects = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data } = await supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
    setProjects(data ?? [])
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const createProject = async (project) => {
    const now = new Date().toISOString()
    const { data, error } = await supabase
      .from("projects")
      .insert({ ...project, user_id: user.id, updated_at: now })
      .select()
      .single()
    if (!error) setProjects((prev) => [data, ...prev])
    return { data, error }
  }

  const updateProject = async (id, updates) => {
    const now = new Date().toISOString()
    const { data, error } = await supabase
      .from("projects")
      .update({ ...updates, updated_at: now })
      .eq("id", id)
      .select()
      .single()
    if (!error) setProjects((prev) => prev.map((p) => (p.id === id ? data : p)))
    return { data, error }
  }

  const deleteProject = async (id) => {
    const { error } = await supabase.from("projects").delete().eq("id", id)
    if (!error) setProjects((prev) => prev.filter((p) => p.id !== id))
    return { error }
  }

  const moveProject = async (projectId, newCategory) => {
    return updateProject(projectId, { category: newCategory })
  }

  const uploadScreenshot = async (file, projectId, type) => {
    const ext = file.name.split(".").pop()
    const path = `${user.id}/${projectId}_${type}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from("screenshots")
      .upload(path, file, { upsert: true })

    if (uploadError) return { error: uploadError }

    const { data: urlData } = supabase.storage.from("screenshots").getPublicUrl(path)
    return { url: `${urlData.publicUrl}?t=${Date.now()}` }
  }

  const removeScreenshot = async (projectId, currentUrl) => {
    if (!currentUrl) return { error: null }

    const { data: files } = await supabase.storage
      .from("screenshots")
      .list(`${user.id}/`, { search: `${projectId}_web` })

    if (files?.length) {
      const paths = files.map((f) => `${user.id}/${f.name}`)
      await supabase.storage.from("screenshots").remove(paths)
    }

    return updateProject(projectId, { web_screenshot: "" })
  }

  return {
    projects,
    loading,
    createProject,
    updateProject,
    deleteProject,
    moveProject,
    uploadScreenshot,
    removeScreenshot,
    refetch: fetchProjects,
  }
}
