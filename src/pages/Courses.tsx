import { useState, useCallback } from "react"
import { toast } from "sonner"

import type { ModuleFormation } from "@/types"
import { mockModules } from "@/data/mock"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatCard } from "@/components/shared/StatCard"
import DataTable from "@/components/shared/DataTable"
import { StatusBadge } from "@/components/shared/StatusBadge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  BookOpen,
  Users,
  Award,
  TrendingUp,
  RefreshCw,
  Download,
  ExternalLink,
  Eye,
  GraduationCap,
  Clock,
  Calendar,
  XCircle,
  Loader2,
} from "lucide-react"

import { getInitials, formatDateShort } from "@/lib/utils"

export default function CoursesPage() {
  const [modules] = useState<ModuleFormation[]>(mockModules)
  const [selectedModule, setSelectedModule] = useState<ModuleFormation | null>(null)
  const [syncing, setSyncing] = useState(false)

  const totalInscrits = modules.reduce((sum, m) => sum + m.nbInscrits, 0)
  const totalCompletions = modules.reduce((sum, m) => sum + m.nbCompletions, 0)
  const tauxCompletion = Math.round(
    totalInscrits > 0 ? (totalCompletions / totalInscrits) * 100 : 0
  )

  const handleSync = useCallback(async () => {
    setSyncing(true)
    const loading = toast.loading("Synchronisation avec Moodle en cours...")
    await new Promise((resolve) => setTimeout(resolve, 2000))
    toast.dismiss(loading)
    toast.success("Synchronisation terminée avec succès !")
    setSyncing(false)
  }, [])

  const handleExportCSV = useCallback((module: ModuleFormation) => {
    const headers = "Nom,Email,Progression,Date derni\xe8re activit\xe9,Certificat"
    const rows = module.apprenants.map(
      (a) => `${a.nom},${a.email},${a.progression}%,${formatDateShort(a.dateDerniereActivite)},${a.certificat ? "Oui" : "Non"}`
    )
    const csv = [headers, ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${module.titre.replace(/\s+/g, "_")}_rapport.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Rapport CSV export\xe9")
  }, [])

  const columns = [
    {
      key: "titre",
      header: "Titre",
      render: (m: ModuleFormation) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium">{m.titre}</p>
            <p className="text-xs text-muted-foreground line-clamp-1">{m.description}</p>
          </div>
        </div>
      ),
    },
    {
      key: "nbInscrits",
      header: "Inscrits",
      render: (m: ModuleFormation) => (
        <div className="flex items-center gap-1.5">
          <Users className="h-4 w-4 text-muted-foreground" />
          <span>{m.nbInscrits}</span>
        </div>
      ),
    },
    {
      key: "nbCompletions",
      header: "Compl\xe9tions",
      render: (m: ModuleFormation) => (
        <div className="flex items-center gap-1.5">
          <Award className="h-4 w-4 text-muted-foreground" />
          <span>{m.nbCompletions}</span>
        </div>
      ),
    },
    {
      key: "progression",
      header: "Progression",
      render: (m: ModuleFormation) => (
        <div className="flex items-center gap-2 min-w-[140px]">
          <Progress value={m.progression} className="h-2 w-20" />
          <span className="text-xs font-medium tabular-nums">{m.progression}%</span>
        </div>
      ),
    },
    {
      key: "dureeEstimee",
      header: "Dur\xe9e",
      render: (m: ModuleFormation) => (
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{m.dureeEstimee}</span>
        </div>
      ),
    },
    {
      key: "statut",
      header: "Statut",
      render: (m: ModuleFormation) => (
        <StatusBadge type="status" value={m.statut} />
      ),
    },
    {
      key: "derniereSync",
      header: "Derni\xe8re sync",
      render: (m: ModuleFormation) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {formatDateShort(m.derniereSync)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (m: ModuleFormation) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="Voir les apprenants"
            onClick={() => setSelectedModule(m)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="Exporter CSV"
            onClick={() => handleExportCSV(m)}
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="Voir sur Moodle"
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Formation"
        subtitle="Gestion des formations et modules LMS"
        actions={
          <Button onClick={handleSync} disabled={syncing}>
            {syncing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Synchroniser Moodle
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={Users}
          label="Total inscrits"
          value={totalInscrits}
        />
        <StatCard
          icon={Award}
          label="Certificats ce mois"
          value={totalCompletions}
        />
        <StatCard
          icon={TrendingUp}
          label="Taux compl\xe9tion moyen"
          value={`${tauxCompletion}%`}
        />
      </div>

      <DataTable
        columns={columns}
        data={modules}
        getRowId={(m) => m.trackingId}
        onRowClick={(m) => setSelectedModule(m)}
      />

      <Sheet
        open={!!selectedModule}
        onOpenChange={(open) => {
          if (!open) setSelectedModule(null)
        }}
      >
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          {selectedModule && (
            <>
              <SheetHeader className="mb-6">
                <SheetTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  {selectedModule.titre}
                </SheetTitle>
                <SheetDescription>
                  {selectedModule.apprenants.length} apprenant(s) inscrits
                </SheetDescription>
              </SheetHeader>

              <div className="mb-4 flex items-center gap-4 rounded-lg bg-muted/50 p-3 text-sm">
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedModule.nbInscrits} inscrits</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedModule.nbCompletions} compl\xe9tions</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedModule.dureeEstimee}</span>
                </div>
              </div>

              <div className="space-y-3">
                {selectedModule.apprenants.map((apprenant) => (
                  <div
                    key={apprenant.trackingId}
                    className="rounded-lg border p-4 transition-colors hover:bg-muted/50"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="text-xs">
                            {getInitials(apprenant.nom.split(" ")[1] || "", apprenant.nom.split(" ")[0] || apprenant.nom)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{apprenant.nom}</p>
                          <p className="text-xs text-muted-foreground">{apprenant.email}</p>
                        </div>
                      </div>
                      {apprenant.certificat ? (
                        <Badge variant="default" className="gap-1 bg-emerald-600 hover:bg-emerald-600">
                          <GraduationCap className="h-3 w-3" />
                          Certifi\xe9
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <XCircle className="h-3 w-3" />
                          En cours
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Progression</span>
                        <span className="font-medium tabular-nums">{apprenant.progression}%</span>
                      </div>
                      <Progress value={apprenant.progression} className="h-2" />
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      Derni\xe8re activit\xe9 : {formatDateShort(apprenant.dateDerniereActivite)}
                    </div>
                  </div>
                ))}
              </div>

              {selectedModule.apprenants.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 text-sm text-muted-foreground">
                  <Users className="mb-2 h-8 w-8" />
                  <p>Aucun apprenant inscrit \xe0 ce module.</p>
                </div>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
