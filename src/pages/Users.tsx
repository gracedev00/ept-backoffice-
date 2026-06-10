import { useState, useMemo, useCallback, useRef } from "react"
import { Search, Plus, Download, MoreHorizontal, Shield, UserX, UserCheck as UserCheckIcon, Trash2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { mockUsers } from "@/data/mock"
import { formatDate, formatDateShort, getInitials, getCountryFlag, cn } from "@/lib/utils"
import { PageHeader } from "@/components/shared/PageHeader"
import DataTable, { type ColumnDef } from "@/components/shared/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { EmptyState } from "@/components/shared/EmptyState"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { User, Role } from "@/types"

const ROLE_STYLES: Record<Role, string> = {
  young: "bg-gray-100 text-gray-700 border-gray-200",
  animator: "bg-sky-100 text-sky-700 border-sky-200",
  pastor: "bg-violet-100 text-violet-700 border-violet-200",
  moderator: "bg-orange-100 text-orange-700 border-orange-200",
  admin: "bg-red-100 text-red-700 border-red-200",
}

const ROLE_LABELS: Record<Role, string> = {
  young: "Jeune",
  animator: "Animateur",
  pastor: "Pasteur",
  moderator: "Modérateur",
  admin: "Administrateur",
}

const ALL_ROLES: Role[] = ["young", "animator", "pastor", "moderator", "admin"]

const userFormSchema = z.object({
  nom: z.string().min(1, "Le nom est requis"),
  prenom: z.string().min(1, "Le prénom est requis"),
  email: z.string().email("Email invalide"),
  telephone: z.string().min(1, "Le téléphone est requis"),
  pays: z.string().min(1, "Le pays est requis"),
  role: z.enum(["young", "animator", "pastor", "moderator", "admin"]),
  statut: z.enum(["actif", "suspendu"]),
  langue: z.enum(["FR", "EN", "EWE", "KABIYE"]),
  dateNaissance: z.string().min(1, "La date de naissance est requise"),
})

type UserFormValues = z.infer<typeof userFormSchema>

const ITEMS_PER_PAGE = 50

const PAYS_LIST = Array.from(new Set(mockUsers.map((u) => u.pays))).sort()

export default function UsersPage() {
  const [users] = useState<User[]>(mockUsers)
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [filterRole, setFilterRole] = useState<Role | "all">("all")
  const [filterPays, setFilterPays] = useState<string>("all")
  const [filterStatut, setFilterStatut] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(0)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)
  const [deleteMultiple, setDeleteMultiple] = useState(false)
  const [bulkAction, setBulkAction] = useState<"suspendre" | "role" | null>(null)
  const [bulkRole, setBulkRole] = useState<Role>("young")

  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value)
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value)
      setCurrentPage(0)
    }, 300)
  }, [])

  const filteredUsers = useMemo(() => {
    let result = [...users]

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase()
      result = result.filter(
        (u) =>
          u.nom.toLowerCase().includes(q) ||
          u.prenom.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          `${u.prenom} ${u.nom}`.toLowerCase().includes(q),
      )
    }

    if (filterRole !== "all") {
      result = result.filter((u) => u.role === filterRole)
    }

    if (filterPays !== "all") {
      result = result.filter((u) => u.pays === filterPays)
    }

    if (filterStatut !== "all") {
      result = result.filter((u) => u.statut === filterStatut)
    }

    return result
  }, [users, debouncedSearch, filterRole, filterPays, filterStatut])

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ITEMS_PER_PAGE))
  const paginatedUsers = useMemo(() => {
    const start = currentPage * ITEMS_PER_PAGE
    return filteredUsers.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredUsers, currentPage])

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      nom: "",
      prenom: "",
      email: "",
      telephone: "",
      pays: "",
      role: "young",
      statut: "actif",
      langue: "FR",
      dateNaissance: "",
    },
  })

  const resetFilters = useCallback(() => {
    setSearch("")
    setDebouncedSearch("")
    setFilterRole("all")
    setFilterPays("all")
    setFilterStatut("all")
    setCurrentPage(0)
    setSelectedIds([])
  }, [])

  const handleRowClick = useCallback((user: User) => {
    setSelectedUser(user)
    setSheetOpen(true)
  }, [])

  const handleSubmitUser = (values: UserFormValues) => {
    toast.success(`Utilisateur ${values.prenom} ${values.nom} créé avec succès`)
    setDialogOpen(false)
    form.reset()
  }

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user)
    setDeleteMultiple(false)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (deleteMultiple) {
      toast.success(`${selectedIds.length} utilisateur(s) supprimé(s)`)
      setSelectedIds([])
    } else if (userToDelete) {
      toast.success(`Utilisateur ${userToDelete.prenom} ${userToDelete.nom} supprimé`)
      setUserToDelete(null)
    }
    setDeleteDialogOpen(false)
    setDeleteMultiple(false)
  }

  const handleBulkSuspendre = () => {
    setBulkAction("suspendre")
    setDeleteMultiple(false)
  }

  const handleBulkRole = () => {
    setBulkAction("role")
  }

  const confirmBulkSuspendre = () => {
    toast.success(`${selectedIds.length} utilisateur(s) suspendu(s)`)
    setBulkAction(null)
    setSelectedIds([])
  }

  const confirmBulkRole = () => {
    toast.success(`Rôle changé pour ${selectedIds.length} utilisateur(s)`)
    setBulkAction(null)
    setSelectedIds([])
  }

  const handleBulkDelete = () => {
    setDeleteMultiple(true)
    setDeleteDialogOpen(true)
  }

  const handleExportCsv = () => {
    toast.success("Export CSV démarré")
  }

  const columns: ColumnDef<User>[] = [
    {
      key: "nom",
      header: "Nom complet",
      render: (user) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{getInitials(user.prenom, user.nom)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{user.prenom} {user.nom}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Email",
      className: "hidden md:table-cell",
      render: (user) => <span className="text-sm">{user.email}</span>,
    },
    {
      key: "pays",
      header: "Pays",
      className: "hidden lg:table-cell",
      render: (user) => (
        <span>{getCountryFlag(user.pays)} {user.pays}</span>
      ),
    },
    {
      key: "role",
      header: "Rôle",
      render: (user) => (
        <Badge className={cn("font-medium", ROLE_STYLES[user.role])} variant="outline">
          {ROLE_LABELS[user.role]}
        </Badge>
      ),
    },
    {
      key: "statut",
      header: "Statut",
      render: (user) => <StatusBadge type="status" value={user.statut} />,
    },
    {
      key: "dateInscription",
      header: "Inscription",
      className: "hidden lg:table-cell",
      render: (user) => <span className="text-sm text-muted-foreground">{formatDateShort(user.dateInscription)}</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-12",
      render: (user) => (
        <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRowClick(user)}>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const renderEmptyState = () => {
    if (debouncedSearch || filterRole !== "all" || filterPays !== "all" || filterStatut !== "all") {
      return (
        <EmptyState
          icon={Search}
          title="Aucun résultat"
          description="Aucun utilisateur ne correspond à vos critères de recherche."
          action={{ label: "Réinitialiser les filtres", onClick: resetFilters }}
        />
      )
    }
    return (
      <EmptyState
        icon={UserCheckIcon}
        title="Aucun utilisateur"
        description="Commencez par ajouter un nouvel utilisateur."
        action={{ label: "Nouvel utilisateur", onClick: () => setDialogOpen(true) }}
      />
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestion des Utilisateurs"
        subtitle={`${filteredUsers.length} utilisateur${filteredUsers.length > 1 ? "s" : ""}`}
        actions={
          <>
            <Button variant="outline" onClick={handleExportCsv}>
              <Download className="mr-2 h-4 w-4" />
              Exporter CSV
            </Button>
            <Button onClick={() => { form.reset(); setDialogOpen(true) }}>
              <Plus className="mr-2 h-4 w-4" />
              Nouvel utilisateur
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, prénom ou email..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={filterRole} onValueChange={(v) => { setFilterRole(v as Role | "all"); setCurrentPage(0) }}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Rôle" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les rôles</SelectItem>
              {ALL_ROLES.map((role) => (
                <SelectItem key={role} value={role}>{ROLE_LABELS[role]}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterPays} onValueChange={(v) => { setFilterPays(v); setCurrentPage(0) }}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Pays" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les pays</SelectItem>
              {PAYS_LIST.map((pays) => (
                <SelectItem key={pays} value={pays}>{getCountryFlag(pays)} {pays}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterStatut} onValueChange={(v) => { setFilterStatut(v); setCurrentPage(0) }}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="actif">Actif</SelectItem>
              <SelectItem value="suspendu">Suspendu</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex items-center gap-2 rounded-lg border bg-muted/50 px-4 py-2">
          <span className="text-sm text-muted-foreground">
            {selectedIds.length} sélectionné{selectedIds.length > 1 ? "s" : ""}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleBulkSuspendre}>
              <UserX className="mr-1 h-4 w-4" />
              Suspendre
            </Button>
            <Button variant="outline" size="sm" onClick={handleBulkRole}>
              <Shield className="mr-1 h-4 w-4" />
              Changer rôle
            </Button>
            <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
              <Trash2 className="mr-1 h-4 w-4" />
              Supprimer
            </Button>
          </div>
        </div>
      )}

      <DataTable
        columns={columns}
        data={paginatedUsers}
        totalPages={totalPages}
        currentPage={Math.min(currentPage, totalPages - 1)}
        onPageChange={setCurrentPage}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        getRowId={(user) => user.trackingId}
        onRowClick={handleRowClick}
      />

      {filteredUsers.length === 0 && renderEmptyState()}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          {selectedUser && (
            <>
              <SheetHeader className="mb-6">
                <SheetTitle>Profil utilisateur</SheetTitle>
                <SheetDescription>Détails complets de l'utilisateur</SheetDescription>
              </SheetHeader>

              <ScrollArea className="h-[calc(100vh-8rem)] pr-4">
                <div className="flex flex-col items-center mb-6">
                  <Avatar className="h-20 w-20 mb-3">
                    <AvatarFallback className="text-xl">{getInitials(selectedUser.prenom, selectedUser.nom)}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-lg font-semibold">{selectedUser.prenom} {selectedUser.nom}</h3>
                  <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                  <p className="text-sm text-muted-foreground">{selectedUser.telephone}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge className={cn("font-medium", ROLE_STYLES[selectedUser.role])} variant="outline">
                      {ROLE_LABELS[selectedUser.role]}
                    </Badge>
                    <StatusBadge type="status" value={selectedUser.statut} />
                  </div>
                </div>

                <Separator className="mb-4" />

                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-muted-foreground">Informations</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <span className="text-muted-foreground">Pays</span>
                    <span>{getCountryFlag(selectedUser.pays)} {selectedUser.pays}</span>
                    <span className="text-muted-foreground">Langue</span>
                    <span>{selectedUser.langue}</span>
                    <span className="text-muted-foreground">Date naissance</span>
                    <span>{formatDate(selectedUser.dateNaissance)}</span>
                    <span className="text-muted-foreground">Date inscription</span>
                    <span>{formatDate(selectedUser.dateInscription)}</span>
                    <span className="text-muted-foreground">Dernière connexion</span>
                    <span>{formatDate(selectedUser.derniereConnexion)}</span>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-muted-foreground">Dernières connexions</h4>
                  {selectedUser.historiqueConnexions.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucune connexion enregistrée</p>
                  ) : (
                    <div className="space-y-2">
                      {[...selectedUser.historiqueConnexions].reverse().slice(0, 5).map((conn, i) => (
                        <div key={i} className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2 text-sm">
                          <span>{formatDateShort(conn.date)}</span>
                          <span className="text-muted-foreground font-mono text-xs">{conn.ip}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Separator className="my-4" />

                <div className="flex flex-col gap-2">
                  <Button variant="outline" className="w-full justify-start">
                    <Shield className="mr-2 h-4 w-4" />
                    Changer rôle
                  </Button>
                  <Button
                    variant={selectedUser.statut === "actif" ? "outline" : "default"}
                    className="w-full justify-start"
                  >
                    {selectedUser.statut === "actif" ? (
                      <><UserX className="mr-2 h-4 w-4" /> Suspendre</>
                    ) : (
                      <><UserCheckIcon className="mr-2 h-4 w-4" /> Réactiver</>
                    )}
                  </Button>
                  <Button
                    variant="destructive"
                    className="w-full justify-start"
                    onClick={() => { setSheetOpen(false); handleDeleteUser(selectedUser) }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Supprimer
                  </Button>
                </div>
              </ScrollArea>
            </>
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvel utilisateur</DialogTitle>
            <DialogDescription>
              Remplissez les informations pour créer un nouveau compte utilisateur.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(handleSubmitUser)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prenom">Prénom</Label>
                <Input id="prenom" {...form.register("prenom")} />
                {form.formState.errors.prenom && (
                  <p className="text-xs text-destructive">{form.formState.errors.prenom.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="nom">Nom</Label>
                <Input id="nom" {...form.register("nom")} />
                {form.formState.errors.nom && (
                  <p className="text-xs text-destructive">{form.formState.errors.nom.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register("email")} />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="telephone">Téléphone</Label>
              <Input id="telephone" {...form.register("telephone")} />
              {form.formState.errors.telephone && (
                <p className="text-xs text-destructive">{form.formState.errors.telephone.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pays">Pays</Label>
                <Select value={form.watch("pays")} onValueChange={(v) => form.setValue("pays", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYS_LIST.map((pays) => (
                      <SelectItem key={pays} value={pays}>{pays}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.pays && (
                  <p className="text-xs text-destructive">{form.formState.errors.pays.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="langue">Langue</Label>
                <Select value={form.watch("langue")} onValueChange={(v) => form.setValue("langue", v as UserFormValues["langue"])}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FR">Français</SelectItem>
                    <SelectItem value="EN">Anglais</SelectItem>
                    <SelectItem value="EWE">Ewe</SelectItem>
                    <SelectItem value="KABIYE">Kabiye</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="role">Rôle</Label>
                <Select value={form.watch("role")} onValueChange={(v) => form.setValue("role", v as Role)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>{ROLE_LABELS[role]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="statut">Statut</Label>
                <Select value={form.watch("statut")} onValueChange={(v) => form.setValue("statut", v as "actif" | "suspendu")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="actif">Actif</SelectItem>
                    <SelectItem value="suspendu">Suspendu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateNaissance">Date de naissance</Label>
              <Input id="dateNaissance" type="date" {...form.register("dateNaissance")} />
              {form.formState.errors.dateNaissance && (
                <p className="text-xs text-destructive">{form.formState.errors.dateNaissance.message}</p>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">Créer l'utilisateur</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              {deleteMultiple
                ? `Êtes-vous sûr de vouloir supprimer ${selectedIds.length} utilisateur(s) ? Cette action est irréversible.`
                : `Êtes-vous sûr de vouloir supprimer l'utilisateur ${userToDelete?.prenom} ${userToDelete?.nom} ? Cette action est irréversible.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={confirmDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkAction === "suspendre"} onOpenChange={(open) => { if (!open) setBulkAction(null) }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmer la suspension</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir suspendre {selectedIds.length} utilisateur(s) ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkAction(null)}>Annuler</Button>
            <Button variant="destructive" onClick={confirmBulkSuspendre}>Suspendre</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={bulkAction === "role"} onOpenChange={(open) => { if (!open) setBulkAction(null) }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Changer le rôle</DialogTitle>
            <DialogDescription>
              Sélectionnez le nouveau rôle pour {selectedIds.length} utilisateur(s).
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Select value={bulkRole} onValueChange={(v) => setBulkRole(v as Role)}>
              <SelectTrigger>
                <SelectValue placeholder="Nouveau rôle" />
              </SelectTrigger>
              <SelectContent>
                {ALL_ROLES.map((role) => (
                  <SelectItem key={role} value={role}>{ROLE_LABELS[role]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkAction(null)}>Annuler</Button>
            <Button onClick={confirmBulkRole}>Confirmer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
