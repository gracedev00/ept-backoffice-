import { useState } from "react"
import { toast } from "sonner"

import type { Post } from "@/types"
import { mockPosts } from "@/data/mock"
import { PageHeader } from "@/components/shared/PageHeader"
import DataTable from "@/components/shared/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs"

import {
  MessageSquare,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  EyeOff,
  Flag,
  Clock,
  AlertTriangle,
  UserX,
  MessageCircle,
  ThumbsUp,
  HelpCircle,
  Heart,
} from "lucide-react"

import { getInitials, formatDateShort } from "@/lib/utils"

const typeLabels: Record<string, string> = {
  temoignage: "T\xe9moignage",
  encouragement: "Encouragement",
  question: "Question",
  priere: "Pri\xe8re",
}

const typeIcons: Record<string, typeof MessageCircle> = {
  temoignage: ThumbsUp,
  encouragement: Heart,
  question: HelpCircle,
  priere: MessageCircle,
}

const typeStyles: Record<string, string> = {
  temoignage: "border-blue-200 bg-blue-50 text-blue-700",
  encouragement: "border-emerald-200 bg-emerald-50 text-emerald-700",
  question: "border-amber-200 bg-amber-50 text-amber-700",
  priere: "border-purple-200 bg-purple-50 text-purple-700",
}

export default function ForumPage() {
  const [posts, setPosts] = useState<Post[]>(mockPosts)
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [rejectDialog, setRejectDialog] = useState<Post | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [confirmDialog, setConfirmDialog] = useState<{
    post: Post
    action: string
    message: string
  } | null>(null)
  const [tab, setTab] = useState("en_attente")

  const enAttente = posts.filter((p) => p.statut === "en_attente")
  const publies = posts.filter((p) => p.statut === "publie")
  const signales = posts.filter((p) => p.statut === "signale")
  const supprimes = posts.filter((p) => p.statut === "supprime")

  const handleApprove = (post: Post) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.trackingId === post.trackingId
          ? { ...p, statut: "publie" as const }
          : p
      )
    )
    setSelectedPost(null)
    toast.success("Publication approuv\xe9e")
  }

  const handleReject = () => {
    if (!rejectDialog || !rejectReason.trim()) return
    setPosts((prev) =>
      prev.map((p) =>
        p.trackingId === rejectDialog.trackingId
          ? { ...p, statut: "supprime" as const, motifRejet: rejectReason }
          : p
      )
    )
    setRejectDialog(null)
    setRejectReason("")
    setSelectedPost(null)
    toast.success("Publication refus\xe9e et supprim\xe9e")
  }

  const handleUnpublish = (post: Post) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.trackingId === post.trackingId
          ? { ...p, statut: "en_attente" as const }
          : p
      )
    )
    setSelectedPost(null)
    toast.success("Publication d\xe9publi\xe9e")
  }

  const handleDelete = (post: Post) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.trackingId === post.trackingId
          ? { ...p, statut: "supprime" as const }
          : p
      )
    )
    setSelectedPost(null)
    setConfirmDialog(null)
    toast.success("Publication supprim\xe9e")
  }

  const handleIgnore = (post: Post) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.trackingId === post.trackingId
          ? { ...p, statut: "publie" as const, nbSignalements: 0 }
          : p
      )
    )
    setSelectedPost(null)
    setConfirmDialog(null)
    toast.success("Signalement ignor\xe9")
  }

  const handleSuspendAuthor = (post: Post) => {
    toast.success(`Auteur ${post.auteur.nom} a \xe9t\xe9 suspendu`)
    setSelectedPost(null)
    setConfirmDialog(null)
  }

  const extractText = (contenu: string, max = 70): string => {
    const cleaned = contenu.replace(/\s+/g, " ").trim()
    if (cleaned.length <= max) return cleaned
    return cleaned.slice(0, max) + "..."
  }

  const currentData = (() => {
    switch (tab) {
      case "en_attente": return enAttente
      case "publies": return publies
      case "signales": return signales
      case "supprimes": return supprimes
      default: return []
    }
  })()

  const columns = [
    {
      key: "auteur",
      header: "Auteur",
      render: (p: Post) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">
              {getInitials(p.auteur.prenom, p.auteur.nom)}
            </AvatarFallback>
          </Avatar>
          <span className="font-medium">{p.auteur.prenom} {p.auteur.nom}</span>
        </div>
      ),
    },
    {
      key: "extrait",
      header: "Contenu",
      render: (p: Post) => (
        <p className="text-sm text-muted-foreground max-w-xs truncate">
          {extractText(p.contenu)}
        </p>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (p: Post) => {
        const Icon = typeIcons[p.type] || MessageCircle
        return (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${typeStyles[p.type] || ""}`}
          >
            <Icon className="h-3 w-3" />
            {typeLabels[p.type] || p.type}
          </span>
        )
      },
    },
    {
      key: "dateSoumission",
      header: "Date",
      render: (p: Post) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatDateShort(p.dateSoumission)}
        </span>
      ),
    },
    {
      key: "nbSignalements",
      header: "Signalements",
      render: (p: Post) =>
        p.nbSignalements > 0 ? (
          <Badge variant="destructive" className="gap-1">
            <Flag className="h-3 w-3" />
            {p.nbSignalements}
          </Badge>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (p: Post) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {tab === "en_attente" && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                title="Approuver"
                onClick={() => handleApprove(p)}
              >
                <CheckCircle2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                title="Refuser"
                onClick={() => setRejectDialog(p)}
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </>
          )}

          {tab === "signales" && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                title="Ignorer"
                onClick={() =>
                  setConfirmDialog({
                    post: p,
                    action: "ignorer",
                    message: "Ignorer ce signalement et republier le message ?",
                  })
                }
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                title="Supprimer"
                onClick={() =>
                  setConfirmDialog({
                    post: p,
                    action: "supprimer",
                    message: "Supprimer d\xe9finitivement cette publication ?",
                  })
                }
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                title="Suspendre l'auteur"
                onClick={() =>
                  setConfirmDialog({
                    post: p,
                    action: "suspendre",
                    message: `Suspendre d\xe9finitivement ${p.auteur.prenom} ${p.auteur.nom} ?`,
                  })
                }
              >
                <UserX className="h-4 w-4" />
              </Button>
            </>
          )}

          {tab === "publies" && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                title="Voir"
                onClick={() => setSelectedPost(p)}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                title="D\xe9publier"
                onClick={() =>
                  setConfirmDialog({
                    post: p,
                    action: "depublier",
                    message: "D\xe9publier cette publication ? Elle repassera en attente de mod\xe9ration.",
                  })
                }
              >
                <EyeOff className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                title="Supprimer"
                onClick={() =>
                  setConfirmDialog({
                    post: p,
                    action: "supprimer",
                    message: "Supprimer d\xe9finitivement cette publication ?",
                  })
                }
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}

          {tab === "supprimes" && (
            <span className="text-xs text-muted-foreground italic">
              Aucune action disponible
            </span>
          )}
        </div>
      ),
    },
  ]

  const handleConfirmAction = () => {
    if (!confirmDialog) return
    const { post, action } = confirmDialog
    switch (action) {
      case "supprimer":
        handleDelete(post)
        break
      case "ignorer":
        handleIgnore(post)
        break
      case "suspendre":
        handleSuspendAuthor(post)
        break
      case "depublier":
        handleUnpublish(post)
        break
      default:
        setConfirmDialog(null)
    }
  }

  const handleRowClick = (post: Post) => {
    setSelectedPost(post)
  }

  return (
    <div>
      <PageHeader
        title="Forum &amp; Mod\xe9ration"
        subtitle="Mod\xe9ration des publications et t\xe9moignages de la communaut\xe9"
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="en_attente" className="gap-2">
            <Clock className="h-4 w-4" />
            En attente
            {enAttente.length > 0 && (
              <Badge variant="destructive" className="ml-1 h-5 px-1.5 text-xs">
                {enAttente.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="publies" className="gap-2">
            <MessageSquare className="h-4 w-4" />
            Publi\xe9s
          </TabsTrigger>
          <TabsTrigger value="signales" className="gap-2">
            <AlertTriangle className="h-4 w-4" />
            Signal\xe9s
            {signales.length > 0 && (
              <Badge variant="destructive" className="ml-1 h-5 px-1.5 text-xs">
                {signales.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="supprimes" className="gap-2">
            <Trash2 className="h-4 w-4" />
            Supprim\xe9s
          </TabsTrigger>
        </TabsList>

        <TabsContent value={tab}>
          <DataTable
            columns={columns}
            data={currentData}
            getRowId={(p) => p.trackingId}
            onRowClick={handleRowClick}
          />
        </TabsContent>
      </Tabs>

      <Dialog
        open={!!selectedPost}
        onOpenChange={(open) => {
          if (!open) setSelectedPost(null)
        }}
      >
        <DialogContent className="max-w-xl">
          {selectedPost && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3 mb-2">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      {getInitials(selectedPost.auteur.prenom, selectedPost.auteur.nom)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <DialogTitle className="text-base">
                      {selectedPost.auteur.prenom} {selectedPost.auteur.nom}
                    </DialogTitle>
                    <DialogDescription>
                      {formatDateShort(selectedPost.dateSoumission)}
                      {selectedPost.nbSignalements > 0 && (
                        <span className="ml-2 inline-flex items-center gap-1 text-destructive">
                          <Flag className="h-3 w-3" />
                          {selectedPost.nbSignalements} signalement(s)
                        </span>
                      )}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {selectedPost.motifRejet && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <strong>Motif de rejet :</strong> {selectedPost.motifRejet}
                </div>
              )}

              <div className="rounded-lg border bg-muted/30 p-4">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedPost.contenu}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-medium ${typeStyles[selectedPost.type] || ""}`}
                >
                  {typeLabels[selectedPost.type] || selectedPost.type}
                </span>
                <span>·</span>
                <span className="capitalize">
                  Statut :{" "}
                  {selectedPost.statut === "en_attente"
                    ? "En attente"
                    : selectedPost.statut === "publie"
                      ? "Publi\xe9"
                      : selectedPost.statut === "signale"
                        ? "Signal\xe9"
                        : "Supprim\xe9"}
                </span>
              </div>

              <DialogFooter className="gap-2 sm:gap-0">
                {selectedPost.statut === "en_attente" && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setRejectDialog(selectedPost)
                        setSelectedPost(null)
                      }}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Refuser
                    </Button>
                    <Button onClick={() => handleApprove(selectedPost)}>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Approuver
                    </Button>
                  </>
                )}

                {selectedPost.statut === "signale" && (
                  <>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        setConfirmDialog({
                          post: selectedPost,
                          action: "supprimer",
                          message: "Supprimer d\xe9finitivement cette publication ?",
                        })
                        setSelectedPost(null)
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Supprimer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setConfirmDialog({
                          post: selectedPost,
                          action: "suspendre",
                          message: `Suspendre ${selectedPost.auteur.prenom} ${selectedPost.auteur.nom} ?`,
                        })
                        setSelectedPost(null)
                      }}
                    >
                      <UserX className="mr-2 h-4 w-4" />
                      Suspendre l'auteur
                    </Button>
                    <Button
                      onClick={() => {
                        handleIgnore(selectedPost)
                        setSelectedPost(null)
                      }}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Ignorer
                    </Button>
                  </>
                )}

                {selectedPost.statut === "publie" && (
                  <>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        setConfirmDialog({
                          post: selectedPost,
                          action: "supprimer",
                          message: "Supprimer d\xe9finitivement cette publication ?",
                        })
                        setSelectedPost(null)
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Supprimer
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        handleUnpublish(selectedPost)
                        setSelectedPost(null)
                      }}
                    >
                      <EyeOff className="mr-2 h-4 w-4" />
                      D\xe9publier
                    </Button>
                  </>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!rejectDialog}
        onOpenChange={(open) => {
          if (!open) {
            setRejectDialog(null)
            setRejectReason("")
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Refuser la publication</DialogTitle>
            <DialogDescription>
              Veuillez indiquer la raison du refus. L'auteur sera notifi\xe9.
            </DialogDescription>
          </DialogHeader>

          <Textarea
            placeholder="Motif du refus..."
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="min-h-[100px]"
          />

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialog(null)
                setRejectReason("")
              }}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={!rejectReason.trim()}
              onClick={handleReject}
            >
              <XCircle className="mr-2 h-4 w-4" />
              Confirmer le refus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!confirmDialog}
        onOpenChange={(open) => {
          if (!open) setConfirmDialog(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmation</DialogTitle>
            <DialogDescription>
              {confirmDialog?.message}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmDialog(null)}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmAction}
            >
              {confirmDialog?.action === "ignorer" ? "Ignorer" : "Confirmer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
