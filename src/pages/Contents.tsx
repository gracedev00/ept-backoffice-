import { useState, useMemo } from "react"
import { Plus, Video, FileText, Music, File, Trash2, AlertCircle } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { mockContenus } from "@/data/mock"
import { formatDate } from "@/lib/utils"
import { PageHeader } from "@/components/shared/PageHeader"
import DataTable, { type ColumnDef } from "@/components/shared/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { EmptyState } from "@/components/shared/EmptyState"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { Contenu, ContenuType } from "@/types"

const typeIcons: Record<ContenuType, typeof Video> = {
  sermon: Video,
  temoignage: FileText,
  chant: Music,
  document: File,
}

const typeLabels: Record<ContenuType, string> = {
  sermon: "Sermon",
  temoignage: "Témoignage",
  chant: "Chant",
  document: "Document",
}

const tabs = [
  { value: "all", label: "Tous" },
  { value: "sermon", label: "Sermons" },
  { value: "temoignage", label: "Témoignages" },
  { value: "chant", label: "Chants" },
  { value: "document", label: "Documents" },
] as const

const contenuSchema = z.object({
  titre: z.string().min(1, "Le titre est requis"),
  type: z.enum(["sermon", "temoignage", "chant", "document"]),
  orateur: z.string().min(1, "L'orateur est requis"),
  langue: z.enum(["FR", "EN", "EWE", "KABIYE"]),
  themes: z.string(),
  urlVideo: z.string().optional(),
  description: z.string().min(1, "La description est requise"),
  miniatureUrl: z.string().optional(),
  statut: z.enum(["brouillon", "publie", "archive"]),
})

type ContenuForm = z.infer<typeof contenuSchema>

const defaultFormValues: ContenuForm = {
  titre: "",
  type: "sermon",
  orateur: "",
  langue: "FR",
  themes: "",
  urlVideo: "",
  description: "",
  miniatureUrl: "",
  statut: "brouillon",
}

let nextId = mockContenus.length + 1

export default function ContentsPage() {
  const [contenus, setContenus] = useState<Contenu[]>(mockContenus)
  const [tab, setTab] = useState("all")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingContent, setEditingContent] = useState<Contenu | null>(null)

  const form = useForm<ContenuForm>({
    resolver: zodResolver(contenuSchema),
    defaultValues: defaultFormValues,
  })

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = form

  const filteredContenus = useMemo(() => {
    if (tab === "all") return contenus
    return contenus.filter((c) => c.type === tab)
  }, [contenus, tab])

  const openAddDialog = () => {
    setEditingContent(null)
    reset(defaultFormValues)
    setDialogOpen(true)
  }

  const openEditDialog = (content: Contenu) => {
    setEditingContent(content)
    reset({
      titre: content.titre,
      type: content.type,
      orateur: content.orateur,
      langue: content.langue,
      themes: content.themes.join(", "),
      urlVideo: content.urlVideo ?? "",
      description: content.description,
      miniatureUrl: content.miniatureUrl ?? "",
      statut: content.statut,
    })
    setDialogOpen(true)
  }

  const onSubmit = (data: ContenuForm) => {
    const themes = data.themes
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)

    if (editingContent) {
      setContenus((prev) =>
        prev.map((c) =>
          c.trackingId === editingContent.trackingId
            ? { ...c, ...data, themes, trackingId: c.trackingId }
            : c,
        ),
      )
      toast.success("Contenu modifié avec succès")
    } else {
      const nouveau: Contenu = {
        trackingId: `CTN-${String(nextId++).padStart(3, "0")}`,
        ...data,
        themes,
        vues: 0,
        dateCreation: new Date().toISOString(),
      }
      setContenus((prev) => [nouveau, ...prev])
      toast.success("Contenu ajouté avec succès")
    }

    setDialogOpen(false)
  }

  const toggleStatut = (content: Contenu) => {
    const newStatut = content.statut === "publie" ? "brouillon" : "publie"
    setContenus((prev) =>
      prev.map((c) =>
        c.trackingId === content.trackingId ? { ...c, statut: newStatut } : c,
      ),
    )
    toast.success(newStatut === "publie" ? "Contenu publié" : "Contenu dépublié")
  }

  const supprimer = (content: Contenu) => {
    if (!window.confirm(`Supprimer "${content.titre}" ? Cette action est irréversible.`)) return
    setContenus((prev) => prev.filter((c) => c.trackingId !== content.trackingId))
    toast.success("Contenu supprimé")
  }

  const columns: ColumnDef<Contenu>[] = [
    {
      key: "type",
      header: "",
      className: "w-10",
      render: (item) => {
        const Icon = typeIcons[item.type]
        return <Icon className="h-4 w-4 text-muted-foreground" />
      },
    },
    {
      key: "titre",
      header: "Titre",
      render: (item) => (
        <div className="flex flex-col">
          <span className="font-medium">{item.titre}</span>
          <span className="text-xs text-muted-foreground">{typeLabels[item.type]}</span>
        </div>
      ),
    },
    {
      key: "orateur",
      header: "Orateur",
      render: (item) => <span className="text-muted-foreground">{item.orateur}</span>,
    },
    {
      key: "langue",
      header: "Langue",
      className: "w-20",
      render: (item) => <Badge variant="outline" className="text-xs">{item.langue}</Badge>,
    },
    {
      key: "vues",
      header: "Vues",
      className: "w-20 text-right",
      render: (item) => (
        <span className="tabular-nums text-muted-foreground">{item.vues.toLocaleString("fr-FR")}</span>
      ),
    },
    {
      key: "statut",
      header: "Statut",
      className: "w-28",
      render: (item) => <StatusBadge type="status" value={item.statut} />,
    },
    {
      key: "dateCreation",
      header: "Date",
      className: "w-32",
      render: (item) => <span className="text-muted-foreground">{formatDate(item.dateCreation)}</span>,
    },
    {
      key: "actions",
      header: "",
      className: "w-32 text-right",
      render: (item) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => toggleStatut(item)}
            title={item.statut === "publie" ? "Dépublier" : "Publier"}
          >
            {item.statut === "publie" ? "Dépublier" : "Publier"}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => openEditDialog(item)}
          >
            <FileText className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive"
            onClick={() => supprimer(item)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const isEmpty = filteredContenus.length === 0

  return (
    <div>
      <PageHeader
        title="Contenus Spirituels"
        subtitle="Gérez les sermons, témoignages, chants et documents"
        actions={
          <Button onClick={openAddDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un contenu
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabs.map((t) => (
          <TabsContent key={t.value} value={t.value}>
            {isEmpty ? (
              <EmptyState
                icon={AlertCircle}
                title="Aucun contenu"
                description={
                  tab === "all"
                    ? "Aucun contenu spirituel pour le moment. Ajoutez-en un."
                    : `Aucun contenu de type "${typeLabels[tab as ContenuType] ?? tab}".`
                }
                action={{ label: "Ajouter un contenu", onClick: openAddDialog }}
              />
            ) : (
              <DataTable
                columns={columns}
                data={filteredContenus}
                getRowId={(item) => item.trackingId}
              />
            )}
          </TabsContent>
        ))}
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingContent ? "Modifier le contenu" : "Ajouter un contenu"}</DialogTitle>
            <DialogDescription>
              {editingContent ? "Modifiez les informations du contenu spirituel." : "Remplissez les informations pour ajouter un nouveau contenu spirituel."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="titre">Titre</Label>
                <Input id="titre" placeholder="Titre du contenu" {...register("titre")} />
                {errors.titre && <p className="text-xs text-destructive">{errors.titre.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select
                  value={watch("type")}
                  onValueChange={(v) => setValue("type", v as ContenuType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sermon">Sermon</SelectItem>
                    <SelectItem value="temoignage">Témoignage</SelectItem>
                    <SelectItem value="chant">Chant</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && <p className="text-xs text-destructive">{errors.type.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="orateur">Orateur / Auteur</Label>
                <Input id="orateur" placeholder="Nom de l'orateur" {...register("orateur")} />
                {errors.orateur && <p className="text-xs text-destructive">{errors.orateur.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="langue">Langue</Label>
                <Select
                  value={watch("langue")}
                  onValueChange={(v: string) => setValue("langue", v as "FR" | "EN" | "EWE" | "KABIYE")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FR">Français</SelectItem>
                    <SelectItem value="EN">Anglais</SelectItem>
                    <SelectItem value="EWE">Éwé</SelectItem>
                    <SelectItem value="KABIYE">Kabiyè</SelectItem>
                  </SelectContent>
                </Select>
                {errors.langue && <p className="text-xs text-destructive">{errors.langue.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="themes">Thèmes (séparés par des virgules)</Label>
              <Input id="themes" placeholder="foi, prière, amour" {...register("themes")} />
              {errors.themes && <p className="text-xs text-destructive">{errors.themes.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="urlVideo">URL Vidéo</Label>
              <Input id="urlVideo" placeholder="https://..." {...register("urlVideo")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Description du contenu..."
                className="min-h-[100px]"
                {...register("description")}
              />
              {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="miniatureUrl">URL Miniature</Label>
                <Input id="miniatureUrl" placeholder="https://..." {...register("miniatureUrl")} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="statut">Statut</Label>
                <Select
                  value={watch("statut")}
                  onValueChange={(v) => setValue("statut", v as Contenu["statut"])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="brouillon">Brouillon</SelectItem>
                    <SelectItem value="publie">Publié</SelectItem>
                    <SelectItem value="archive">Archivé</SelectItem>
                  </SelectContent>
                </Select>
                {errors.statut && <p className="text-xs text-destructive">{errors.statut.message}</p>}
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit">
                {editingContent ? "Enregistrer" : "Ajouter"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
