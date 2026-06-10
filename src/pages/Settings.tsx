import { useState } from "react"
import { Save, RefreshCw, AlertTriangle, Shield, Globe, Lock, Key, Plug, Users, Eye, Edit, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog"

type Permission = "read" | "write" | "delete"
type ModuleKey = "Contenus" | "Groupes" | "Pastoral" | "Forum" | "Paiements" | "Admin"
type RoleKey = "moderator" | "admin"

const ROLES: RoleKey[] = ["moderator", "admin"]
const MODULES: ModuleKey[] = ["Contenus", "Groupes", "Pastoral", "Forum", "Paiements", "Admin"]
const PERMISSION_ICONS: Record<Permission, typeof Eye> = { read: Eye, write: Edit, delete: Trash2 }
const PERMISSION_LABELS: Record<Permission, string> = { read: "Lecture", write: "Écriture", delete: "Suppression" }
const ROLE_LABELS: Record<RoleKey, string> = { moderator: "Modérateur", admin: "Administrateur" }

const JWT_OPTIONS = [
  { value: "15", label: "15 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "60", label: "1 heure" },
  { value: "120", label: "2 heures" },
]

const LANGUES = [
  { value: "FR", label: "Français" },
  { value: "EN", label: "Anglais" },
  { value: "EWE", label: "Ewe" },
  { value: "KABIYE", label: "Kabiye" },
] as const

interface IntegrationService {
  id: string
  name: string
  icon: typeof Plug
  status: "connected" | "error"
  lastCheck: string
}

const INTEGRATION_SERVICES: IntegrationService[] = [
  { id: "fedapay", name: "Fedapay", icon: Plug, status: "connected", lastCheck: "2026-05-31 08:15" },
  { id: "stripe", name: "Stripe", icon: Plug, status: "connected", lastCheck: "2026-05-31 08:14" },
  { id: "paypal", name: "PayPal", icon: Plug, status: "error", lastCheck: "2026-05-30 16:42" },
  { id: "moodle", name: "Moodle", icon: Plug, status: "connected", lastCheck: "2026-05-31 07:55" },
  { id: "firebase", name: "Firebase", icon: Plug, status: "connected", lastCheck: "2026-05-31 08:10" },
  { id: "whatsapp", name: "WhatsApp", icon: Plug, status: "error", lastCheck: "2026-05-29 22:30" },
]

interface AdminConnection {
  admin: string
  email: string
  ip: string
  date: string
  statut: "succes" | "echoue"
}

const MOCK_ADMIN_CONNECTIONS: AdminConnection[] = [
  { admin: "Kofi Amegashie", email: "kofi@eptkoinonia.org", ip: "197.149.23.45", date: "2026-05-31 09:15:23", statut: "succes" },
  { admin: "Sarah Mensah", email: "sarah@eptkoinonia.org", ip: "154.120.67.89", date: "2026-05-31 08:42:10", statut: "succes" },
  { admin: "Jean-Baptiste Togo", email: "jb@eptkoinonia.org", ip: "197.149.10.22", date: "2026-05-31 07:30:55", statut: "echoue" },
  { admin: "Grace Lawson", email: "grace@eptkoinonia.org", ip: "102.176.34.78", date: "2026-05-30 22:10:05", statut: "succes" },
  { admin: "Paul Dossou", email: "paul@eptkoinonia.org", ip: "41.215.88.112", date: "2026-05-30 18:05:33", statut: "succes" },
  { admin: "Estelle Codjo", email: "estelle@eptkoinonia.org", ip: "197.148.56.99", date: "2026-05-30 14:30:18", statut: "succes" },
  { admin: "Emmanuel Soglo", email: "emmanuel@eptkoinonia.org", ip: "41.215.77.44", date: "2026-05-30 11:22:47", statut: "echoue" },
]

const defaultPermissions: Record<RoleKey, Record<ModuleKey, Permission[]>> = {
  moderator: {
    Contenus: ["read", "write"],
    Groupes: ["read", "write"],
    Pastoral: ["read"],
    Forum: ["read", "write"],
    Paiements: ["read"],
    Admin: [],
  },
  admin: {
    Contenus: ["read", "write", "delete"],
    Groupes: ["read", "write", "delete"],
    Pastoral: ["read", "write", "delete"],
    Forum: ["read", "write", "delete"],
    Paiements: ["read", "write", "delete"],
    Admin: ["read", "write", "delete"],
  },
}

export default function SettingsPage() {
  const [tab, setTab] = useState("general")

  const [platformName, setPlatformName] = useState("MJEPT")
  const [contactEmail, setContactEmail] = useState("contact@mjept.org")
  const [logoUrl, setLogoUrl] = useState("")
  const [selectedLangues, setSelectedLangues] = useState<string[]>(["FR", "EN"])
  const [maintenanceMode, setMaintenanceMode] = useState(false)
  const [maintenanceDialogOpen, setMaintenanceDialogOpen] = useState(false)

  const [jwtDuration, setJwtDuration] = useState("60")
  const [mfaRequired, setMfaRequired] = useState(false)
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false)

  const [permissions, setPermissions] = useState<Record<RoleKey, Record<ModuleKey, Permission[]>>>(defaultPermissions)
  const [testingService, setTestingService] = useState<string | null>(null)

  const toggleLangue = (langue: string) => {
    setSelectedLangues((prev) =>
      prev.includes(langue) ? prev.filter((l) => l !== langue) : [...prev, langue],
    )
  }

  const togglePermission = (role: RoleKey, module: ModuleKey, perm: Permission) => {
    setPermissions((prev) => {
      const current = prev[role][module]
      const updated = current.includes(perm)
        ? current.filter((p) => p !== perm)
        : [...current, perm]
      return {
        ...prev,
        [role]: { ...prev[role], [module]: updated },
      }
    })
  }

  const handleMaintenanceToggle = () => {
    if (!maintenanceMode) {
      setMaintenanceDialogOpen(true)
    } else {
      setMaintenanceMode(false)
      toast.success("Mode maintenance désactivé")
    }
  }

  const confirmMaintenance = () => {
    setMaintenanceMode(true)
    setMaintenanceDialogOpen(false)
    toast.success("Mode maintenance activé — tous les utilisateurs seront déconnectés")
  }

  const handleSaveGeneral = () => {
    toast.success("Paramètres généraux enregistrés")
  }

  const handleSaveSecurity = () => {
    toast.success("Paramètres de sécurité enregistrés")
  }

  const handleRevokeTokens = () => {
    setRevokeDialogOpen(false)
    toast.success("Tous les tokens actifs ont été révoqués")
  }

  const handleTestConnection = (serviceId: string) => {
    setTestingService(serviceId)
    setTimeout(() => {
      setTestingService(null)
      toast.success(`Connexion à ${INTEGRATION_SERVICES.find((s) => s.id === serviceId)?.name} réussie`)
    }, 1500)
  }

  const handleSavePermissions = () => {
    toast.success("Permissions enregistrées avec succès")
  }

  const hasPermission = (role: RoleKey, module: ModuleKey, perm: Permission) =>
    permissions[role][module].includes(perm)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paramètres"
        subtitle="Configuration générale de la plateforme MJEPT"
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="general">
            <Globe className="mr-2 h-4 w-4" />
            Général
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="mr-2 h-4 w-4" />
            Sécurité
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <Plug className="mr-2 h-4 w-4" />
            Intégrations
          </TabsTrigger>
          <TabsTrigger value="permissions">
            <Users className="mr-2 h-4 w-4" />
            Rôles & Permissions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations générales</CardTitle>
              <CardDescription>
                Configurez les informations de base de votre plateforme
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="platformName">Nom de la plateforme</Label>
                <Input
                  id="platformName"
                  value={platformName}
                  onChange={(e) => setPlatformName(e.target.value)}
                  placeholder="MJEPT"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactEmail">Email de contact</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="contact@eptkoinonia.org"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="logoUrl">URL du logo</Label>
                <Input
                  id="logoUrl"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://..."
                />
                {logoUrl && (
                  <div className="mt-2 flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
                    <img
                      src={logoUrl}
                      alt="Aperçu du logo"
                      className="h-14 w-14 rounded-lg border object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none"
                      }}
                    />
                    <span className="text-sm text-muted-foreground">Aperçu du logo</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Langues supportées</CardTitle>
              <CardDescription>
                Sélectionnez les langues disponibles sur la plateforme
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                {LANGUES.map((l) => (
                  <label
                    key={l.value}
                    className="flex items-center gap-2 rounded-lg border bg-card px-4 py-3 text-sm font-medium has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5 cursor-pointer transition-colors"
                  >
                    <Checkbox
                      checked={selectedLangues.includes(l.value)}
                      onCheckedChange={() => toggleLangue(l.value)}
                    />
                    {l.label}
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Mode maintenance</CardTitle>
              <CardDescription>
                Activer le mode maintenance déconnecte tous les utilisateurs et empêche les nouvelles connexions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between rounded-lg border bg-amber-50/50 p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-amber-800">Mode maintenance</p>
                    <p className="text-xs text-amber-600">
                      {maintenanceMode
                        ? "La plateforme est actuellement en maintenance"
                        : "Aucune maintenance en cours"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={maintenanceMode}
                  onCheckedChange={handleMaintenanceToggle}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSaveGeneral}>
              <Save className="mr-2 h-4 w-4" />
              Sauvegarder
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Authentification & Sessions</CardTitle>
              <CardDescription>
                Gérez les paramètres de sécurité et d'authentification
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="jwtDuration">Durée de validité du token JWT</Label>
                <Select value={jwtDuration} onValueChange={setJwtDuration}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    {JWT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">MFA obligatoire pour les administrateurs</p>
                    <p className="text-xs text-muted-foreground">
                      Les administrateurs devront utiliser une authentification à deux facteurs
                    </p>
                  </div>
                </div>
                <Switch
                  checked={mfaRequired}
                  onCheckedChange={setMfaRequired}
                />
              </div>

              <Separator />

              <div className="space-y-2">
                <Label className="text-destructive">Actions dangereuses</Label>
                <Button
                  variant="destructive"
                  onClick={() => setRevokeDialogOpen(true)}
                >
                  <Key className="mr-2 h-4 w-4" />
                  Révoquer tous les tokens actifs
                </Button>
                <p className="text-xs text-muted-foreground">
                  Tous les utilisateurs seront déconnectés et devront se reconnecter
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dernières connexions administrateur</CardTitle>
              <CardDescription>
                Historique des connexions au backoffice
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Admin</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Email</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">IP</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_ADMIN_CONNECTIONS.map((conn, i) => (
                      <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 font-medium">{conn.admin}</td>
                        <td className="px-4 py-3 text-muted-foreground">{conn.email}</td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{conn.ip}</td>
                        <td className="px-4 py-3 text-muted-foreground">{conn.date}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-medium",
                              conn.statut === "succes"
                                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                                : "bg-red-100 text-red-700 border-red-200",
                            )}
                          >
                            {conn.statut === "succes" ? "Succès" : "Échoué"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSaveSecurity}>
              <Save className="mr-2 h-4 w-4" />
              Sauvegarder
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INTEGRATION_SERVICES.map((service) => {
              const Icon = service.icon
              const isTesting = testingService === service.id
              return (
                <Card key={service.id} className="flex flex-col">
                  <CardHeader className="flex-row items-center gap-3 space-y-0 pb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{service.name}</CardTitle>
                      <CardDescription>
                        Dernière vérification : {service.lastCheck}
                      </CardDescription>
                    </div>
                    <div className="ml-auto">
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-medium",
                          service.status === "connected"
                            ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                            : "bg-red-100 text-red-700 border-red-200",
                        )}
                      >
                        <span
                          className={cn(
                            "mr-1.5 inline-block h-2 w-2 rounded-full",
                            service.status === "connected" ? "bg-emerald-500" : "bg-red-500",
                          )}
                        />
                        {service.status === "connected" ? "Connecté" : "Erreur"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="mt-auto pt-3">
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={isTesting}
                      onClick={() => handleTestConnection(service.id)}
                    >
                      {isTesting ? (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                          Test en cours...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4" />
                          Tester la connexion
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Permissions par rôle</CardTitle>
              <CardDescription>
                Définissez les accès (lecture, écriture, suppression) pour chaque module
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Rôle</th>
                      {MODULES.map((mod) => (
                        <th
                          key={mod}
                          colSpan={3}
                          className="px-2 py-3 text-center text-xs font-medium text-muted-foreground"
                        >
                          {mod}
                        </th>
                      ))}
                    </tr>
                    <tr className="border-b">
                      <th className="px-4 py-2" />
                      {MODULES.map((mod) => (
                        <th key={mod} colSpan={3} className="px-2 py-2">
                          <div className="flex items-center justify-center gap-2">
                            {(["read", "write", "delete"] as Permission[]).map((p) => {
                              const PIcon = PERMISSION_ICONS[p]
                              return (
                                <span
                                  key={p}
                                  className="flex h-7 w-7 items-center justify-center rounded text-xs text-muted-foreground"
                                  title={PERMISSION_LABELS[p]}
                                >
                                  <PIcon className="h-3.5 w-3.5" />
                                </span>
                              )
                            })}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ROLES.map((role) => (
                      <tr key={role} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-4 font-medium">{ROLE_LABELS[role]}</td>
                        {MODULES.map((mod) => (
                          <td key={mod} colSpan={3} className="px-2 py-4">
                            <div className="flex items-center justify-center gap-2">
                              {(["read", "write", "delete"] as Permission[]).map((perm) => (
                                <label
                                  key={perm}
                                  className={cn(
                                    "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border transition-colors",
                                    hasPermission(role, mod, perm)
                                      ? "border-primary bg-primary/10 text-primary"
                                      : "border-transparent text-muted-foreground hover:border-muted-foreground/30",
                                  )}
                                  title={PERMISSION_LABELS[perm]}
                                >
                                  <Checkbox
                                    checked={hasPermission(role, mod, perm)}
                                    onCheckedChange={() => togglePermission(role, mod, perm)}
                                    className="sr-only"
                                  />
                                  {(() => {
                                    const PI = PERMISSION_ICONS[perm]
                                    return <PI className="h-3.5 w-3.5" />
                                  })()}
                                </label>
                              ))}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={handleSavePermissions}>
              <Save className="mr-2 h-4 w-4" />
              Sauvegarder les permissions
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={maintenanceDialogOpen} onOpenChange={setMaintenanceDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Activer le mode maintenance
            </DialogTitle>
            <DialogDescription>
              Cela déconnectera tous les utilisateurs et empêchera toute nouvelle connexion.
              Êtes-vous sûr de vouloir continuer ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMaintenanceDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={confirmMaintenance}>
              Activer la maintenance
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={revokeDialogOpen} onOpenChange={setRevokeDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Révoquer tous les tokens
            </DialogTitle>
            <DialogDescription>
              Cette action déconnectera immédiatement tous les utilisateurs (administrateurs,
              modérateurs, etc.). Ils devront se reconnecter avec leurs identifiants.
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevokeDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleRevokeTokens}>
              <Key className="mr-2 h-4 w-4" />
              Révoquer tout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
