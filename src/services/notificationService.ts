import api from "./api"
import { mockNotifications } from "@/data/mock"
import type { Notification } from "@/types"

export async function sendNotification(
  data: Partial<Notification>
): Promise<Notification> {
  const res = await api.post("/admin/notifications/send", data)
  return res.data
}

export async function getHistory(): Promise<Notification[]> {
  try {
    const res = await api.get("/admin/notifications/history")
    return res.data
  } catch {
    return [...mockNotifications]
  }
}
