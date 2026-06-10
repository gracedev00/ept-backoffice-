import { useState } from "react"
import { Plus, Pencil, Trash2, Shield, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { PageHeader, EmptyState } from "@/components/shared"
import DataTable, { type ColumnDef } from "@/components/shared/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import type { Role } from "@/types"

interface UserType {
  trackingId: string
  code: Role
  libelle: string
  description: string
  nbUtilisateurs: number
  accesBackoffice: boolean
  ordre: number
}

const mockTypes: UserType[] = [
  { trackingId: "TYP-001", code: "admin", libelle: "Administrateur", description: "Accès total au backoffice", nbUtilisateurs: 2, accesBackoffice: true, ordre: 5 },
  { trackingId: "TYP-002", code: "moderator", libelle: "Modérateur", description: "Accès partiel : forum, contenus", nbUtilisateurs: 2, accesBackoffice: true, ordre: 4 },
  { trackingId: "TYP-003", code: "pastor", libelle: "Pasteur", description: "Accès suivi pastoral uniquement", nbUtilisateurs: 5, accesBackoffice: false, ordre: 3 },
  { trackingId: "TYP-004", code: "animator", libelle: "Animateur", description: "Gestion des groupes de prière", nbUtilisateurs: 8, accesBackoffice: false, ordre: 2 },
  { trackingId: "TYP-005", code: "young", libelle: "Jeune", description: "Membre standard", nbUtilisateurs: 28, accesBackoffice: false, ordre: 1 },
]

const ALL_ROLES: Role[] = ["young", "animator", "pastor", "moderator", "admin"]

const ROLE_LABELS: Record<Role, string> = {
  young: "Jeune",
  animator: "Animateur",
  pastor: "Pasteur",
  moderator: "Modérateur",
  admin: "Administrateur",
}

export default function TypeUsersPage() {
  const [types, setTypes] = useState<UserType[]>(mockTypes)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editItem, setEditItem] = useState<UserType | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteItem, setDeleteItem] = useState<UserType | null>(null)
  const [loading] = useState(false)

  const [formCode, setFormCode] = useState<Role>("young")
  const [formLibelle, setFormLibelle] = useState("")
  const [formDescription, setFormDescription] = useState("")
  const [formAccesBackoffice, setFormAccesBackoffice] = useState(false)
  const [formOrdre, setFormOrdre] = useState(1)

  const isEditing = editItem !== null

  const openCreate = () => {
    setEditItem(null)
    setFormCode("young")
    setFormLibelle("")
    setFormDescription("")
    setFormAccesBackoffice(false)
    setFormOrdre(1)
    setDialogOpen(true)
  }

  const openEdit = (item: UserType) => {
    setEditItem(item)
    setFormCode(item.code)
    setFormLibelle(item.libelle)
    setFormDescription(item.description)
    setFormAccesBackoffice(item.accesBackoffice)
    setFormOrdre(item.ordre)
    setDialogOpen(true)
  }

  const openDelete = (item: UserType) => {
    setDeleteItem(item)
    setDeleteDialogOpen(true)
  }

  const handleSubmit = () => {
    if (!formLibelle.trim() || !formDescription.trim()) {
      toast.error("Veuillez remplir tous les champs obligatoires")
      return
    }

    if (isEditing && editItem) {
      setTypes((prev) =>
        prev.map((t) =>
          t.trackingId === editItem.trackingId
            ? { ...t, code: formCode, libelle: formLibelle, description: formDescription, accesBackoffice: formAccesBackoffice, ordre: formOrdre }
            : t,
        ),
      )
      toast.success(`Type "${formLibelle}" mis à jour`)
    } else {
      const newType: UserType = {
        trackingId: `TYP-${String(types.length + 1).padStart(3, "0")}`,
        code: formCode,
        libelle: formLibelle,
        description: formDescription,
        nbUtilisateurs: 0,
        accesBackoffice: formAccesBackoffice,
        ordre: formOrdre,
      }
      setTypes((prev) => [...prev, newType])
      toast.success(`Type "${formLibelle}" créé`)
    }

    setDialogOpen(false)
    setEditItem(null)
  }

  const confirmDelete = () => {
    if (!deleteItem) return
    setTypes((prev) => prev.filter((t) => t.trackingId !== deleteItem.trackingId))
    toast.success(`Type "${deleteItem.libelle}" supprimé`)
    setDeleteDialogOpen(false)
    setDeleteItem(null)
  }

  const columns: ColumnDef<UserType>[] = [
    {
      key: "code",
      header: "Code",
      render: (item) => <StatusBadge type="role" value={item.code} />,
    },
    {
      key: "libelle",
      header: "Libellé",
      render: (item) => <span className="font-medium">{item.libelle}</span>,
    },
    {
      key: "description",
      header: "Description",
      className: "hidden md:table-cell",
      render: (item) => <span className="text-muted-foreground">{item.description}</span>,
    },
    {
      key: "nbUtilisateurs",
      header: "Utilisateurs",
      render: (item) => (
        <Badge variant="secondary" className="font-mono">
          {item.nbUtilisateurs}
        </Badge>
      ),
    },
    {
      key: "accesBackoffice",
      header: "Accès backoffice",
      render: (item) =>
        item.accesBackoffice ? (
          <Badge className="bg-green-100 text-green-700 border-green-200" variant="outline">
            Oui
          </Badge>
        ) : (
          <Badge className="bg-gray-100 text-gray-500 border-gray-200" variant="outline">
            Non
          </Badge>
        ),
    },
    {
      key: "ordre",
      header: "Ordre",
      render: (item) => <span className="font-mono text-sm">{item.ordre}</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-24",
      render: (item) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(item)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => openDelete(item)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Types d'utilisateurs"
        subtitle={`${types.length} type${types.length > 1 ? "s" : ""}`}
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau type
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={types}
        loading={loading}
        getRowId={(item) => item.trackingId}
      />

      {!loading && types.length === 0 && (
        <EmptyState
          icon={Shield}
          title="Aucun type d'utilisateur"
          description="Commencez par créer un nouveau type d'utilisateur."
          action={{ label: "Nouveau type", onClick: openCreate }}
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Modifier le type" : "Nouveau type d'utilisateur"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Modifiez les informations du type d'utilisateur." : "Définissez un nouveau rôle ou type d'utilisateur."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Code</Label>
              <Select value={formCode} onValueChange={(v) => setFormCode(v as Role)}>
                <SelectTrigger id="code">
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  {ALL_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="libelle">Libellé</Label>
              <Input id="libelle" value={formLibelle} onChange={(e) => setFormLibelle(e.target.value)} placeholder="Administrateur" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" value={formDescription} onChange={(e) => setFormDescription(e.target.value)} placeholder="Accès total au backoffice" />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox id="accesBackoffice" checked={formAccesBackoffice} onCheckedChange={(v) => setFormAccesBackoffice(v === true)} />
              <Label htmlFor="accesBackoffice" className="cursor-pointer">Accès backoffice</Label>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ordre">Ordre</Label>
              <Input id="ordre" type="number" min={1} value={formOrdre} onChange={(e) => setFormOrdre(Number(e.target.value))} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); setEditItem(null) }}>
              Annuler
            </Button>
            <Button onClick={handleSubmit}>
              {isEditing ? "Enregistrer" : "Créer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer le type "{deleteItem?.libelle}" ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{deleteItem?.nbUtilisateurs} utilisateur{deleteItem?.nbUtilisateurs !== 1 ? "s" : ""}{" "}
              {deleteItem?.nbUtilisateurs !== 1 ? "sont" : "est"} associé{deleteItem?.nbUtilisateurs !== 1 ? "s" : ""} à ce type.</span>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={confirmDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
