import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import * as paymentService from "@/services/paymentService"

export function usePayments(params?: Record<string, string>) {
  return useQuery({
    queryKey: ["payments", params],
    queryFn: () => paymentService.getPayments(params),
  })
}

export function useRefundPayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => paymentService.refundPayment(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["payments"] }),
  })
}
