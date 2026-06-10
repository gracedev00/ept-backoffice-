import { useState } from "react"
import { Plus, Users, Edit3, Archive, MessageSquare, MapPin, Calendar, Globe, Clock } from "lucide-react"
import { toast } from "sonner"

import type { Groupe, FrequenceReunion } from "@/types"
import { mockGroupes } from "@/data/mock"
import { formatDate, formatDateShort, getCountryFlag, getInitials } from "@/lib/utils"

import { PageHeader } from "@/components/shared/PageHeader"
import DataTable from "@/components/shared/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"

const frequenceLabels: Record<FrequenceReunion, string> = {
  hebdo: "Hebdomadaire",
  biweekly: "Bimensuelle",
  mensuel: "Mensuelle",
}

const animateurOptions = [
  { trackingId: "USR-003", nom: "Kafui Sossou" },
  { trackingId: "USR-007", nom: "Komi Akakpo" },
  { trackingId: "USR-014", nom: "Fatou Ndiaye" },
  { trackingId: "USR-026", nom: "Sophie Gagnon" },
  { trackingId: "USR-033", nom: "Delali Apeti" },
  { trackingId: "USR-038", nom: "Yannick Konan" },
  { trackingId: "USR-042", nom: "Pierre Martin" },
  { trackingId: "USR-047", nom: "Michael Brown" },
]

interface CreateGroupForm {
  nom: string
  zone: string
  pays: string
  langue: "FR" | "EN" | "EWE" | "KABIYE"
  animateurId: string
  description: string
  frequence: FrequenceReunion
}

const initialForm: CreateGroupForm = {
  nom: "",
  zone: "",
  pays: "",
  langue: "FR",
  animateurId: "",
  description: "",
  frequence: "hebdo",
}

export default function Groups() {
  const [groups] = useState<Groupe[]>(mockGroupes)
  const [selectedGroup, setSelectedGroup] = useState<Groupe | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<CreateGroupForm>(initialForm)

  const handleRowClick = (group: Groupe) => {
    setSelectedGroup(group)
    setSheetOpen(true)
  }

  const handleCreate = () => {
    toast.success(`Groupe « ${form.nom} » créé avec succès`)
    setDialogOpen(false)
    setForm(initialForm)
  }

  return (
    <div>
      <PageHeader
        title="Groupes de Prière"
        subtitle={`${groups.length} groupes actifs`}
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Créer un groupe
          </Button>
        }
      />

      <DataTable<Groupe>
        columns={[
          {
            key: "nom",
            header: "Nom",
            render: (g) => (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium">{g.nom}</p>
                  <p className="text-xs text-muted-foreground">{g.trackingId}</p>
                </div>
              </div>
            ),
          },
          {
            key: "zone",
            header: "Zone",
            render: (g) => (
              <div className="flex items-center gap-1.5">
                <span className="text-base leading-none">{getCountryFlag(g.pays)}</span>
                <span>{g.zone}</span>
                <span className="text-xs text-muted-foreground">{g.pays}</span>
              </div>
            ),
          },
          {
            key: "animateur",
            header: "Animateur",
            render: (g) => (
              <div className="flex items-center gap-2">
                <Avatar className="h-7 w-7">
                  <AvatarFallback className="text-xs">
                    {getInitials(g.animateur.prenom, g.animateur.nom)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">{g.animateur.prenom} {g.animateur.nom}</span>
              </div>
            ),
          },
          {
            key: "nbMembres",
            header: "Membres",
            className: "text-center",
            render: (g) => <Badge variant="secondary">{g.nbMembres}</Badge>,
          },
          {
            key: "prochaineReunion",
            header: "Prochaine réunion",
            render: (g) => (
              <div className="flex items-center gap-1.5 text-sm">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                {formatDateShort(g.prochaineReunion)}
              </div>
            ),
          },
          {
            key: "statut",
            header: "Statut",
            render: (g) => <StatusBadge type="status" value={g.statut} />,
          },
          {
            key: "actions",
            header: "",
            className: "w-24",
            render: () => (
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-600">
                  <Archive className="h-3.5 w-3.5" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MessageSquare className="h-3.5 w-3.5" />
                </Button>
              </div>
            ),
          },
        ]}
        data={groups}
        getRowId={(g) => g.trackingId}
        onRowClick={handleRowClick}
      />

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedGroup && (
            <>
              <SheetHeader className="mb-6">
                <SheetTitle className="text-xl">{selectedGroup.nom}</SheetTitle>
                <SheetDescription>
                  {selectedGroup.trackingId} · {frequenceLabels[selectedGroup.frequence]}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Zone</p>
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                      {selectedGroup.zone}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Pays</p>
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      <span className="text-base">{getCountryFlag(selectedGroup.pays)}</span>
                      {selectedGroup.pays}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Langue</p>
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                      {selectedGroup.langue}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Fréquence</p>
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      {frequenceLabels[selectedGroup.frequence]}
                    </div>
                  </div>
                </div>

                {selectedGroup.description && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Description</p>
                    <p className="text-sm">{selectedGroup.description}</p>
                  </div>
                )}

                <Separator />

                <div>
                  <p className="text-sm font-medium mb-3">
                    Membres ({selectedGroup.membres.length})
                  </p>
                  <div className="space-y-2">
                    {selectedGroup.membres.map((m) => (
                      <div key={m.trackingId} className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(m.prenom, m.nom)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{m.prenom} {m.nom}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="text-sm font-medium mb-3">
                    Dernières réunions ({selectedGroup.historiqueReunions.length})
                  </p>
                  <div className="space-y-2">
                    {selectedGroup.historiqueReunions.toReversed().slice(0, 5).map((r, i) => (
                      <div key={i} className="flex items-start gap-3 rounded-lg border p-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                          <Calendar className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{r.theme}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(r.date)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                <Button variant="outline" size="sm">
                  <Edit3 className="h-3.5 w-3.5" />
                  Modifier
                </Button>
                <Button variant="outline" size="sm" className="text-amber-600">
                  <Archive className="h-3.5 w-3.5" />
                  Archiver
                </Button>
                <Button variant="outline" size="sm">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Envoyer message
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Créer un groupe</DialogTitle>
            <DialogDescription>
              Remplissez les informations pour créer un nouveau groupe de prière.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="nom">Nom du groupe</Label>
              <Input
                id="nom"
                placeholder="Ex: Jeunes Guerriers de Lomé"
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="zone">Zone</Label>
                <Input
                  id="zone"
                  placeholder="Ex: Lomé"
                  value={form.zone}
                  onChange={(e) => setForm({ ...form, zone: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pays">Pays</Label>
                <Input
                  id="pays"
                  placeholder="Ex: Togo"
                  value={form.pays}
                  onChange={(e) => setForm({ ...form, pays: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="langue">Langue</Label>
                <Select
                  value={form.langue}
                  onValueChange={(v: "FR" | "EN" | "EWE" | "KABIYE") => setForm({ ...form, langue: v })}
                >
                  <SelectTrigger id="langue">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FR">Français</SelectItem>
                    <SelectItem value="EN">Anglais</SelectItem>
                    <SelectItem value="EWE">Ewe</SelectItem>
                    <SelectItem value="KABIYE">Kabiye</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="frequence">Fréquence</Label>
                <Select
                  value={form.frequence}
                  onValueChange={(v: FrequenceReunion) => setForm({ ...form, frequence: v })}
                >
                  <SelectTrigger id="frequence">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hebdo">Hebdomadaire</SelectItem>
                    <SelectItem value="biweekly">Bimensuelle</SelectItem>
                    <SelectItem value="mensuel">Mensuelle</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="animateur">Animateur</Label>
              <Select
                value={form.animateurId}
                onValueChange={(v) => setForm({ ...form, animateurId: v })}
              >
                <SelectTrigger id="animateur">
                  <SelectValue placeholder="Sélectionner un animateur" />
                </SelectTrigger>
                <SelectContent>
                  {animateurOptions.map((a) => (
                    <SelectItem key={a.trackingId} value={a.trackingId}>
                      {a.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Description du groupe..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Annuler
            </Button>
            <Button onClick={handleCreate} disabled={!form.nom || !form.zone || !form.pays || !form.animateurId}>
              Créer le groupe
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
