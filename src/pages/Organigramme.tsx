import { useState, useMemo } from "react"
import { Plus, Search, MapPin, Phone, Mail, Calendar, Users, Pencil, Trash2, AlertCircle, Building2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"

import { mockCongregations } from "@/data/mock"
import { formatDate, getFlagEmoji } from "@/lib/utils"
import { PageHeader, EmptyState } from "@/components/shared"
import DataTable from "@/components/shared/DataTable"
import type { ColumnDef } from "@/components/shared/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import type { Congregation } from "@/types"

const congregationSchema = z.object({
  nom: z.string().min(1, "Le nom est requis"),
  ville: z.string().min(1, "La ville est requise"),
  pays: z.string().min(1, "Le pays est requis"),
  pasteurPrincipal: z.string().min(1, "Le pasteur principal est requis"),
  pasteurAdjacent: z.string().optional(),
  adresse: z.string().min(1, "L'adresse est requise"),
  telephone: z.string().min(1, "Le téléphone est requis"),
  email: z.string().email("Email invalide"),
  dateFondation: z.string().min(1, "La date est requise"),
  nbMembres: z.number().int().min(0, "Nombre invalide"),
  statut: z.enum(["actif", "inactif"]),
})

type CongregationFormValues = z.infer<typeof congregationSchema>

const emptyForm: CongregationFormValues = {
  nom: "",
  ville: "",
  pays: "",
  pasteurPrincipal: "",
  pasteurAdjacent: "",
  adresse: "",
  telephone: "",
  email: "",
  dateFondation: "",
  nbMembres: 0,
  statut: "actif",
}

export default function Organigramme() {
  const [congregations] = useState<Congregation[]>(mockCongregations)
  const [loading] = useState(false)
  const [search, setSearch] = useState("")
  const [selected, setSelected] = useState<Congregation | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [editing, setEditing] = useState<Congregation | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<Congregation | null>(null)

  const form = useForm<CongregationFormValues>({
    resolver: zodResolver(congregationSchema),
    defaultValues: emptyForm,
  })

  const filtered = useMemo(() => {
    if (!search.trim()) return congregations
    const q = search.toLowerCase()
    return congregations.filter(
      (c) => c.nom.toLowerCase().includes(q) || c.ville.toLowerCase().includes(q)
    )
  }, [search, congregations])

  const handleRowClick = (c: Congregation) => {
    setSelected(c)
    setDetailOpen(true)
  }

  const openCreate = () => {
    setEditing(null)
    form.reset(emptyForm)
    setFormOpen(true)
  }

  const openEdit = (c: Congregation) => {
    setEditing(c)
    form.reset({
      nom: c.nom,
      ville: c.ville,
      pays: c.pays,
      pasteurPrincipal: c.pasteurPrincipal,
      pasteurAdjacent: c.pasteurAdjacent ?? "",
      adresse: c.adresse,
      telephone: c.telephone,
      email: c.email,
      dateFondation: c.dateFondation,
      nbMembres: c.nbMembres,
      statut: c.statut,
    })
    setFormOpen(true)
  }

  const handleSubmit = form.handleSubmit((values) => {
    if (editing) {
      toast.success(`Assemblée « ${values.nom} » modifiée avec succès`)
    } else {
      toast.success(`Assemblée « ${values.nom} » créée avec succès`)
    }
    setFormOpen(false)
    form.reset(emptyForm)
  })

  const handleDelete = (c: Congregation) => {
    toast.success(`Assemblée « ${c.nom} » supprimée avec succès`)
    setDeleteConfirm(null)
  }

  const columns: ColumnDef<Congregation>[] = [
    {
      key: "nom",
      header: "Nom",
      render: (c) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium">{c.nom}</p>
            <p className="text-xs text-muted-foreground">{c.trackingId}</p>
          </div>
        </div>
      ),
    },
    {
      key: "ville",
      header: "Ville",
      render: (c) => (
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
          <span>{c.ville}</span>
          <span className="text-base leading-none ml-1">{getFlagEmoji(c.pays)}</span>
        </div>
      ),
    },
    {
      key: "pasteurPrincipal",
      header: "Pasteur principal",
      render: (c) => <span className="text-sm">{c.pasteurPrincipal}</span>,
    },
    {
      key: "nbMembres",
      header: "Membres",
      className: "text-center",
      render: (c) => <Badge variant="secondary">{c.nbMembres}</Badge>,
    },
    {
      key: "statut",
      header: "Statut",
      render: (c) => <StatusBadge type="status" value={c.statut} />,
    },
    {
      key: "dateFondation",
      header: "Fondation",
      render: (c) => (
        <div className="flex items-center gap-1.5 text-sm">
          <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
          {formatDate(c.dateFondation)}
        </div>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "w-20",
      render: (c) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => openEdit(c)}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-red-600 hover:text-red-700"
            onClick={() => setDeleteConfirm(c)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Organigramme"
        subtitle="Gestion des assemblées locales"
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Nouvelle assemblée
          </Button>
        }
      />

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Rechercher par nom ou ville…"
          className="pl-9 max-w-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <DataTable<Congregation>
          columns={columns}
          data={[]}
          loading
          getRowId={(c) => c.trackingId}
        />
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border">
          <EmptyState
            icon={Building2}
            title="Aucune assemblée trouvée"
            description={
              search
                ? "Essayez de modifier votre recherche."
                : "Commencez par créer une nouvelle assemblée."
            }
            action={
              !search
                ? { label: "Nouvelle assemblée", onClick: openCreate }
                : undefined
            }
          />
        </div>
      ) : (
        <DataTable<Congregation>
          columns={columns}
          data={filtered}
          getRowId={(c) => c.trackingId}
          onRowClick={handleRowClick}
        />
      )}

      {/* Detail dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between pr-8">
                  <DialogTitle className="text-xl">{selected.nom}</DialogTitle>
                  <StatusBadge type="status" value={selected.statut} />
                </div>
                <DialogDescription>{selected.trackingId}</DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-4 py-2">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Pasteur principal</p>
                  <p className="text-sm font-medium">{selected.pasteurPrincipal}</p>
                </div>
                {selected.pasteurAdjacent && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Pasteur adjacent</p>
                    <p className="text-sm font-medium">{selected.pasteurAdjacent}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Ville / Pays</p>
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                    {selected.ville}
                    <span className="text-base leading-none ml-0.5">{getFlagEmoji(selected.pays)}</span>
                    <span className="text-muted-foreground ml-0.5">{selected.pays}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Adresse</p>
                  <p className="text-sm font-medium">{selected.adresse}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Téléphone</p>
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                    {selected.telephone}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Email</p>
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                    {selected.email}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Date de fondation</p>
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                    {formatDate(selected.dateFondation)}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Nombre de membres</p>
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    <Users className="h-3.5 w-3.5 text-muted-foreground" />
                    {selected.nbMembres.toLocaleString("fr-FR")}
                  </div>
                </div>
              </div>

              <DialogFooter className="gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDetailOpen(false)
                    openEdit(selected)
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Modifier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => {
                    setDetailOpen(false)
                    setDeleteConfirm(selected)
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Supprimer
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create / Edit dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Modifier l'assemblée" : "Nouvelle assemblée"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Modifiez les informations de l'assemblée."
                : "Remplissez les informations pour créer une nouvelle assemblée locale."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div className="grid gap-2">
              <Label htmlFor="nom">Nom de l'assemblée</Label>
              <Input id="nom" placeholder="Ex: Assemblée de Lomé (siège)" {...form.register("nom")} />
              {form.formState.errors.nom && (
                <p className="text-xs text-red-500">{form.formState.errors.nom.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="ville">Ville</Label>
                <Input id="ville" placeholder="Ex: Lomé" {...form.register("ville")} />
                {form.formState.errors.ville && (
                  <p className="text-xs text-red-500">{form.formState.errors.ville.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pays">Pays</Label>
                <Input id="pays" placeholder="Ex: Togo" {...form.register("pays")} />
                {form.formState.errors.pays && (
                  <p className="text-xs text-red-500">{form.formState.errors.pays.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="pasteurPrincipal">Pasteur principal</Label>
                <Input id="pasteurPrincipal" placeholder="Ex: Pasteur LAWSON Obouibé Samuel" {...form.register("pasteurPrincipal")} />
                {form.formState.errors.pasteurPrincipal && (
                  <p className="text-xs text-red-500">{form.formState.errors.pasteurPrincipal.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pasteurAdjacent">Pasteur adjacent (optionnel)</Label>
                <Input id="pasteurAdjacent" placeholder="Ex: Pasteur AKPOTO Koami" {...form.register("pasteurAdjacent")} />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="adresse">Adresse</Label>
              <Input id="adresse" placeholder="Ex: 123 Rue des Apôtres, Tokoin" {...form.register("adresse")} />
              {form.formState.errors.adresse && (
                <p className="text-xs text-red-500">{form.formState.errors.adresse.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="telephone">Téléphone</Label>
                <Input id="telephone" placeholder="Ex: +228 22 21 45 67" {...form.register("telephone")} />
                {form.formState.errors.telephone && (
                  <p className="text-xs text-red-500">{form.formState.errors.telephone.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="Ex: lome@egliseept.tg" {...form.register("email")} />
                {form.formState.errors.email && (
                  <p className="text-xs text-red-500">{form.formState.errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="dateFondation">Date de fondation</Label>
                <Input id="dateFondation" type="date" {...form.register("dateFondation")} />
                {form.formState.errors.dateFondation && (
                  <p className="text-xs text-red-500">{form.formState.errors.dateFondation.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="nbMembres">Nombre de membres</Label>
                <Input id="nbMembres" type="number" min={0} {...form.register("nbMembres", { valueAsNumber: true })} />
                {form.formState.errors.nbMembres && (
                  <p className="text-xs text-red-500">{form.formState.errors.nbMembres.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="statut">Statut</Label>
                <Select
                  value={form.watch("statut")}
                  onValueChange={(v: "actif" | "inactif") => form.setValue("statut", v)}
                >
                  <SelectTrigger id="statut">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="actif">Actif</SelectItem>
                    <SelectItem value="inactif">Inactif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={!form.formState.isValid && form.formState.isSubmitted}>
                {editing ? "Enregistrer" : "Créer l'assemblée"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer l'assemblée « {deleteConfirm?.nom} » ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Cette action supprimera définitivement l'assemblée et ses données associées.</span>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
            >
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
