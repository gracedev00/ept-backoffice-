import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import * as notificationService from "@/services/notificationService"
import type { Notification } from "@/types"

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationService.getHistory(),
  })
}

export function useSendNotification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Notification>) => notificationService.sendNotification(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  })
}
