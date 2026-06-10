import { useState, useCallback } from "react"
import { Search, User, AlertTriangle, Clock, MessageSquare, UserPlus, History } from "lucide-react"
import { toast } from "sonner"

import type { DemandePastorale, StatutPastoral, Langue } from "@/types"
import { mockDemandes } from "@/data/mock"
import { cn, formatDate, formatDateShort, getCountryFlag } from "@/lib/utils"

import { PageHeader } from "@/components/shared/PageHeader"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"

const colonnes: { key: StatutPastoral; label: string; color: string }[] = [
  { key: "nouvelle", label: "Nouvelles", color: "border-t-blue-500" },
  { key: "assignee", label: "Assignées", color: "border-t-amber-500" },
  { key: "en_cours", label: "En cours", color: "border-t-violet-500" },
  { key: "resolue", label: "Résolues", color: "border-t-emerald-500" },
  { key: "archivee", label: "Archivées", color: "border-t-gray-400" },
]

const statutLabels: Record<StatutPastoral, string> = {
  nouvelle: "Nouvelle",
  assignee: "Assignée",
  en_cours: "En cours",
  resolue: "Résolue",
  archivee: "Archivée",
}

const paysList = [...new Set(mockDemandes.map((d) => d.pays))].sort()
const langueList: Langue[] = ["FR", "EN", "EWE", "KABIYE"]

const pasteurList = [
  { trackingId: "USR-004", nom: "Edem Kodjo" },
  { trackingId: "USR-009", nom: "Enyonam Tetteh" },
  { trackingId: "USR-021", nom: "Joël Hounkpati" },
  { trackingId: "USR-040", nom: "Ousmane Diop" },
  { trackingId: "USR-049", nom: "Emefa Aziagbe" },
]

export default function Pastoral() {
  const [demandes, setDemandes] = useState<DemandePastorale[]>(mockDemandes)
  const [search, setSearch] = useState("")
  const [filtrePays, setFiltrePays] = useState("")
  const [filtreLangue, setFiltreLangue] = useState("")
  const [filtreStatut, setFiltreStatut] = useState("")
  const [dragId, setDragId] = useState<string | null>(null)
  const [selectedDemande, setSelectedDemande] = useState<DemandePastorale | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [noteInterne, setNoteInterne] = useState("")
  const [assignPasteur, setAssignPasteur] = useState("")

  const filtered = demandes.filter((d) => {
    if (search && !d.nomDemandeur.toLowerCase().includes(search.toLowerCase()) && !d.extrait.toLowerCase().includes(search.toLowerCase())) return false
    if (filtrePays && d.pays !== filtrePays) return false
    if (filtreStatut && d.statut !== filtreStatut) return false
    return true
  })

  const getColumnDemandes = (statut: StatutPastoral) => filtered.filter((d) => d.statut === statut)

  const handleDragStart = (id: string) => setDragId(id)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = useCallback((newStatut: StatutPastoral) => {
    if (!dragId) return
    setDemandes((prev) =>
      prev.map((d) =>
        d.trackingId === dragId
          ? {
              ...d,
              statut: newStatut,
              historiqueStatuts: [
                ...d.historiqueStatuts,
                { statut: newStatut, date: new Date().toISOString(), par: "Admin" },
              ],
            }
          : d
      )
    )
    setDragId(null)
    toast.success(`Demande déplacée vers « ${statutLabels[newStatut]} »`)
  }, [dragId])

  const openDetail = (demande: DemandePastorale) => {
    setSelectedDemande(demande)
    setNoteInterne(demande.noteInterne)
    setAssignPasteur(demande.pasteurAssigne?.trackingId ?? "")
    setDialogOpen(true)
  }

  const handleSaveNote = () => {
    if (!selectedDemande) return
    setDemandes((prev) =>
      prev.map((d) => (d.trackingId === selectedDemande.trackingId ? { ...d, noteInterne } : d))
    )
    toast.success("Note interne enregistrée")
  }

  const handleAssign = () => {
    if (!selectedDemande || !assignPasteur) return
    const pasteur = pasteurList.find((p) => p.trackingId === assignPasteur)
    if (!pasteur) return
    setDemandes((prev) =>
      prev.map((d) =>
        d.trackingId === selectedDemande.trackingId
          ? {
              ...d,
              pasteurAssigne: { trackingId: pasteur.trackingId, nom: pasteur.nom.split(" ")[1] || pasteur.nom, prenom: pasteur.nom.split(" ")[0] },
              statut: d.statut === "nouvelle" ? "assignee" : d.statut,
              historiqueStatuts: [
                ...d.historiqueStatuts,
                { statut: "assignee", date: new Date().toISOString(), par: "Admin" },
              ],
            }
          : d
      )
    )
    toast.success(`Demande assignée à ${pasteur.nom}`)
  }

  return (
    <div>
      <PageHeader
        title="Suivi Pastoral"
        subtitle={`${filtered.length} demande${filtered.length > 1 ? "s" : ""}`}
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom ou extrait..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={filtrePays} onValueChange={setFiltrePays}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Pays" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les pays</SelectItem>
            {paysList.map((p) => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filtreLangue} onValueChange={setFiltreLangue}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Langue" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les langues</SelectItem>
            {langueList.map((l) => (
              <SelectItem key={l} value={l}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filtreStatut} onValueChange={setFiltreStatut}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            {colonnes.map((c) => (
              <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: "60vh" }}>
        {colonnes.map((col) => {
          const items = getColumnDemandes(col.key)
          return (
            <div
              key={col.key}
              className="flex shrink-0 w-72 flex-col rounded-xl border bg-muted/30"
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(col.key)}
            >
              <div className={cn("flex items-center justify-between rounded-t-xl border-b bg-card px-4 py-3 border-t-2", col.color)}>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{col.label}</span>
                  <Badge variant="secondary" className="h-5 px-1.5 text-xs">{items.length}</Badge>
                </div>
              </div>

              <ScrollArea className="flex-1 p-3">
                {items.length === 0 ? (
                  <div className="flex h-24 items-center justify-center text-xs text-muted-foreground">
                    Aucune demande
                  </div>
                ) : (
                  <div className="space-y-2">
                    {items.map((demande) => (
                      <Card
                        key={demande.trackingId}
                        draggable
                        onDragStart={() => handleDragStart(demande.trackingId)}
                        onClick={() => openDetail(demande)}
                        className={cn(
                          "cursor-grab active:cursor-grabbing transition-shadow hover:shadow-md",
                          demande.urgent && "ring-1 ring-red-300",
                        )}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-start justify-between mb-1.5">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <User className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                              <span className="text-sm font-medium truncate">{demande.nomDemandeur}</span>
                              <span className="text-xs shrink-0">{getCountryFlag(demande.pays)}</span>
                            </div>
                            {demande.urgent && (
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-500" />
                            )}
                          </div>

                          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                            {demande.extrait.length > 50
                              ? demande.extrait.slice(0, 50) + "..."
                              : demande.extrait}
                          </p>

                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDateShort(demande.date)}
                            </span>
                            {demande.pasteurAssigne && (
                              <span className="flex items-center gap-1 truncate max-w-[120px]">
                                <UserPlus className="h-3 w-3 shrink-0" />
                                <span className="truncate">{demande.pasteurAssigne.prenom}</span>
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          )
        })}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          {selectedDemande && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {selectedDemande.nomDemandeur}
                  <span className="text-base">{getCountryFlag(selectedDemande.pays)}</span>
                  {selectedDemande.urgent && (
                    <Badge variant="destructive" className="ml-auto">Urgent</Badge>
                  )}
                </DialogTitle>
                <DialogDescription>
                  <span className={cn(
                    "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                    selectedDemande.statut === "nouvelle" && "bg-blue-100 text-blue-700",
                    selectedDemande.statut === "assignee" && "bg-amber-100 text-amber-700",
                    selectedDemande.statut === "en_cours" && "bg-violet-100 text-violet-700",
                    selectedDemande.statut === "resolue" && "bg-emerald-100 text-emerald-700",
                    selectedDemande.statut === "archivee" && "bg-gray-100 text-gray-600",
                  )}>
                    {statutLabels[selectedDemande.statut]}
                  </span>
                  <span className="ml-2">{formatDate(selectedDemande.date)}</span>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {selectedDemande.conversation && selectedDemande.conversation.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
                      <MessageSquare className="h-4 w-4" />
                      Conversation
                    </p>
                    <div className="space-y-2">
                      {selectedDemande.conversation.map((msg, i) => (
                        <div key={i} className={cn(
                          "rounded-lg border p-3 text-sm",
                          msg.auteur === selectedDemande.nomDemandeur
                            ? "bg-muted/50"
                            : "bg-primary/5 border-primary/10",
                        )}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium text-xs">{msg.auteur}</span>
                            <span className="text-xs text-muted-foreground">{formatDateShort(msg.date)}</span>
                          </div>
                          <p className="text-sm">{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Separator />

                <div>
                  <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
                    <UserPlus className="h-4 w-4" />
                    Assigner un pasteur
                  </p>
                  <div className="flex gap-2">
                    <Select value={assignPasteur} onValueChange={setAssignPasteur}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Sélectionner un pasteur" />
                      </SelectTrigger>
                      <SelectContent>
                        {pasteurList.map((p) => (
                          <SelectItem key={p.trackingId} value={p.trackingId}>{p.nom}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button size="sm" onClick={handleAssign} disabled={!assignPasteur}>
                      Assigner
                    </Button>
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="text-sm font-medium mb-2">Note interne</p>
                  <Textarea
                    value={noteInterne}
                    onChange={(e) => setNoteInterne(e.target.value)}
                    rows={3}
                    placeholder="Ajouter une note interne..."
                  />
                  <Button size="sm" className="mt-2" onClick={handleSaveNote}>
                    Enregistrer
                  </Button>
                </div>

                {selectedDemande.historiqueStatuts.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
                        <History className="h-4 w-4" />
                        Historique des changements
                      </p>
                      <div className="space-y-1.5">
                        {selectedDemande.historiqueStatuts.map((h, i) => (
                          <div key={i} className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <span className={cn(
                                "inline-block h-2 w-2 rounded-full",
                                h.statut === "nouvelle" && "bg-blue-500",
                                h.statut === "assignee" && "bg-amber-500",
                                h.statut === "en_cours" && "bg-violet-500",
                                h.statut === "resolue" && "bg-emerald-500",
                                h.statut === "archivee" && "bg-gray-400",
                              )} />
                              <span className="font-medium capitalize">{statutLabels[h.statut as StatutPastoral] || h.statut}</span>
                            </span>
                            <span>
                              {formatDateShort(h.date)} par {h.par}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
