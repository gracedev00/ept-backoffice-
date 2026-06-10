import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import * as contentService from "@/services/contentService"
import type { Contenu } from "@/types"

export function useContents(params?: Record<string, string>) {
  return useQuery({
    queryKey: ["contents", params],
    queryFn: () => contentService.getContents(params),
  })
}

export function useCreateContent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Contenu>) => contentService.createContent(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["contents"] }),
  })
}

export function useUpdateContent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Contenu> }) => contentService.updateContent(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["contents"] }),
  })
}

export function useDeleteContent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => contentService.deleteContent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["contents"] }),
  })
}

export function usePublishContent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => contentService.publishContent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["contents"] }),
  })
}

export function useUnpublishContent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => contentService.unpublishContent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["contents"] }),
  })
}
