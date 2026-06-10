import api from "./api"
import { mockDashboardStats } from "@/data/mock"
import type { DashboardStats } from "@/types"

export async function getStats(): Promise<DashboardStats> {
  try {
    const res = await api.get("/admin/stats")
    return res.data
  } catch {
    return mockDashboardStats
  }
}
