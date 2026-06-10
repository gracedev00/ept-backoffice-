import api from "./api"
import { mockContenus } from "@/data/mock"
import type { Contenu, PageResponse } from "@/types"

export async function getContents(params?: Record<string, string>): Promise<PageResponse<Contenu>> {
  try {
    const res = await api.get("/admin/contents", { params })
    return res.data
  } catch {
    let filtered = [...mockContenus]
    const search = params?.search?.toLowerCase()
    if (search) {
      filtered = filtered.filter(
        (c) =>
          c.titre.toLowerCase().includes(search) ||
          c.orateur.toLowerCase().includes(search) ||
          c.description.toLowerCase().includes(search)
      )
    }
    if (params?.type) {
      filtered = filtered.filter((c) => c.type === params.type)
    }
    if (params?.statut) {
      filtered = filtered.filter((c) => c.statut === params.statut)
    }
    if (params?.langue) {
      filtered = filtered.filter((c) => c.langue === params.langue)
    }
    const sort = params?.sort
    if (sort) {
      const [field, dir] = sort.split(",")
      filtered.sort((a, b) => {
        const aVal = String((a as unknown as Record<string, string>)[field] ?? "")
        const bVal = String((b as unknown as Record<string, string>)[field] ?? "")
        const cmp = aVal.localeCompare(bVal)
        return dir === "desc" ? -cmp : cmp
      })
    }
    const page = Number(params?.page) || 0
    const size = Number(params?.size) || 10
    const start = page * size
    const content = filtered.slice(start, start + size)
    return {
      content,
      totalPages: Math.ceil(filtered.length / size),
      totalElements: filtered.length,
      number: page,
      size,
      first: page === 0,
      last: start + size >= filtered.length,
    }
  }
}

export async function createContent(data: Partial<Contenu>): Promise<Contenu> {
  const res = await api.post("/admin/contents", data)
  return res.data
}

export async function updateContent(id: string, data: Partial<Contenu>): Promise<Contenu> {
  const res = await api.put(`/admin/contents/${id}`, data)
  return res.data
}

export async function deleteContent(id: string): Promise<void> {
  await api.delete(`/admin/contents/${id}`)
}

export async function publishContent(id: string): Promise<Contenu> {
  const res = await api.post(`/admin/contents/${id}/publish`)
  return res.data
}

export async function unpublishContent(id: string): Promise<Contenu> {
  const res = await api.post(`/admin/contents/${id}/unpublish`)
  return res.data
}
