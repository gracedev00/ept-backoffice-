import api from "./api"
import { mockUsers } from "@/data/mock"
import type { User, PageResponse } from "@/types"

export async function getUsers(params?: Record<string, string>): Promise<PageResponse<User>> {
  try {
    const res = await api.get("/admin/users", { params })
    return res.data
  } catch {
    let filtered = [...mockUsers]
    const search = params?.search?.toLowerCase()
    if (search) {
      filtered = filtered.filter(
        (u) =>
          u.nom.toLowerCase().includes(search) ||
          u.prenom.toLowerCase().includes(search) ||
          u.email.toLowerCase().includes(search)
      )
    }
    if (params?.role) {
      filtered = filtered.filter((u) => u.role === params.role)
    }
    if (params?.statut) {
      filtered = filtered.filter((u) => u.statut === params.statut)
    }
    if (params?.pays) {
      filtered = filtered.filter((u) => u.pays.toLowerCase().includes(params.pays!.toLowerCase()))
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

export async function getUser(id: string): Promise<User> {
  try {
    const res = await api.get(`/admin/users/${id}`)
    return res.data
  } catch {
    const user = mockUsers.find((u) => u.trackingId === id)
    if (!user) throw new Error("Utilisateur introuvable")
    return user
  }
}

export async function createUser(data: Partial<User>): Promise<User> {
  const res = await api.post("/admin/users", data)
  return res.data
}

export async function updateUser(id: string, data: Partial<User>): Promise<User> {
  const res = await api.put(`/admin/users/${id}`, data)
  return res.data
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/admin/users/${id}`)
}

export async function suspendUser(id: string): Promise<User> {
  const res = await api.post(`/admin/users/${id}/suspend`)
  return res.data
}

export async function activateUser(id: string): Promise<User> {
  const res = await api.post(`/admin/users/${id}/activate`)
  return res.data
}
