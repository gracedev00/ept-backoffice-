import api from "./api"
import { mockTransactions } from "@/data/mock"
import type { Transaction, PageResponse } from "@/types"

export async function getPayments(params?: Record<string, string>): Promise<PageResponse<Transaction>> {
  try {
    const res = await api.get("/admin/payments", { params })
    return res.data
  } catch {
    let filtered = [...mockTransactions]
    if (params?.statut) {
      filtered = filtered.filter((t) => t.statut === params.statut)
    }
    if (params?.motif) {
      filtered = filtered.filter((t) => t.motif === params.motif)
    }
    if (params?.passerelle) {
      filtered = filtered.filter((t) => t.passerelle === params.passerelle)
    }
    if (params?.search) {
      const q = params.search.toLowerCase()
      filtered = filtered.filter(
        (t) =>
          (t.donateur ?? "").toLowerCase().includes(q) ||
          t.idCourt.toLowerCase().includes(q)
      )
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

export async function getReceipt(id: string): Promise<Blob> {
  const res = await api.get(`/admin/payments/${id}/receipt`, { responseType: "blob" })
  return res.data
}

export async function refundPayment(id: string): Promise<Transaction> {
  const res = await api.post(`/admin/payments/${id}/refund`)
  return res.data
}
