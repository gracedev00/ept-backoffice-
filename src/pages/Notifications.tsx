import { useState } from "react"
import type { LucideIcon } from "lucide-react"
import {
  Bell,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  Users,
  Globe,
  UserCheck,
  Layers,
  Loader2,
} from "lucide-react"

import type { Notification, CanalNotification } from "@/types"
import { mockNotifications } from "@/data/mock"
import { cn, formatDateShort } from "@/lib/utils"
import { PageHeader } from "@/components/shared/PageHeader"
import DataTable from "@/components/shared/DataTable"
import type { ColumnDef } from "@/components/shared/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"

const CANAL_LABELS: Record<CanalNotification, string> = {
  push: "Push Firebase",
  email: "Email",
  whatsapp: "WhatsApp",
  sms: "SMS",
}

const CANAL_ICONS: Record<CanalNotification, LucideIcon> = {
  push: Bell,
  email: Mail,
  whatsapp: MessageCircle,
  sms: MessageSquare,
}

const STATUT_LABELS: Record<string, string> = {
  envoye: "Envoyé",
  echec: "Échec",
  planifie: "Planifié",
}

const STATUT_COLORS: Record<string, string> = {
  envoye: "bg-emerald-100 text-emerald-700 border-emerald-200",
  echec: "bg-red-100 text-red-700 border-red-200",
  planifie: "bg-amber-100 text-amber-700 border-amber-200",
}

type CiblageType = "tous" | "pays" | "role" | "groupe"

const PAYS = ["Togo", "Bénin", "Côte d'Ivoire", "Sénégal", "France", "Canada", "Allemagne", "Belgique", "États-Unis"]
const ROLES = ["young", "animator", "pastor", "moderator", "admin"]
const GROUPES = ["Jeunes Guerriers de Lomé", "Prière et Louange Paris", "Montréal Adoration", "Berliner Gebetskreis", "Bruxelles Espoir", "New York Prayer Warriors", "Abidjan Louange", "Jeunes Foi Vivante", "Groupe des Animateurs", "Dakar Prière"]

function CanalIcons({ canaux }: { canaux: CanalNotification[] }) {
  return (
    <div className="flex items-center gap-1.5">
      {canaux.map((c) => {
        const Icon = CANAL_ICONS[c]
        return <span key={c} title={CANAL_LABELS[c]}><Icon className="h-4 w-4 text-muted-foreground" /></span>
      })}
    </div>
  )
}

export default function NotificationsPage() {
  const [titre, setTitre] = useState("")
  const [corps, setCorps] = useState("")
  const [canaux, setCanaux] = useState<CanalNotification[]>([])
  const [ciblageType, setCiblageType] = useState<CiblageType>("tous")
  const [ciblageValue, setCiblageValue] = useState("")
  const [sendNow, setSendNow] = useState(true)
  const [planDate, setPlanDate] = useState("")
  const [planTime, setPlanTime] = useState("")
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const canalLabels: { value: CanalNotification; label: string }[] = [
    { value: "push", label: "Push Firebase" },
    { value: "email", label: "Email" },
    { value: "whatsapp", label: "WhatsApp" },
    { value: "sms", label: "SMS" },
  ]

  const toggleCanal = (c: CanalNotification) => {
    setCanaux((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    )
  }

  const resetForm = () => {
    setTitre("")
    setCorps("")
    setCanaux([])
    setCiblageType("tous")
    setCiblageValue("")
    setSendNow(true)
    setPlanDate("")
    setPlanTime("")
  }

  const handleSend = () => {
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      setConfirmOpen(false)
      toast.success("Notification envoyée avec succès")
      resetForm()
    }, 800)
  }

  const isFormValid =
    titre.trim().length > 0 &&
    corps.trim().length > 0 &&
    canaux.length > 0 &&
    (sendNow || (planDate && planTime)) &&
    (ciblageType === "tous" || ciblageValue)

  const columns: ColumnDef<Notification>[] = [
    {
      key: "titre",
      header: "Titre",
      render: (n) => <span className="font-medium">{n.titre}</span>,
    },
    {
      key: "canaux",
      header: "Canaux",
      render: (n) => <CanalIcons canaux={n.canaux} />,
    },
    {
      key: "cible",
      header: "Cible",
      render: (n) => <span className="capitalize">{n.cible.replace(/_/g, " ")}</span>,
    },
    {
      key: "nbDestinataires",
      header: "Destinataires",
      render: (n) => (
        <span className="tabular-nums font-medium">{n.nbDestinataires}</span>
      ),
    },
    {
      key: "tauxOuverture",
      header: "Taux ouverture",
      render: (n) => (
        <div className="flex items-center gap-2">
          <Progress value={n.tauxOuverture} className="h-2 w-20" />
          <span className="tablular-nums text-xs text-muted-foreground">
            {n.tauxOuverture}%
          </span>
        </div>
      ),
    },
    {
      key: "dateEnvoi",
      header: "Date envoi",
      render: (n) => (
        <span className="text-muted-foreground">{formatDateShort(n.dateEnvoi)}</span>
      ),
    },
    {
      key: "statut",
      header: "Statut",
      render: (n) => (
        <Badge
          variant="outline"
          className={cn("font-medium", STATUT_COLORS[n.statut])}
        >
          {STATUT_LABELS[n.statut]}
        </Badge>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Notifications" />

      {/* Section 1 - Composer */}
      <div className="mb-8 rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="mb-6 text-lg font-semibold">Composer une notification</h2>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="titre">Titre</Label>
              <Input
                id="titre"
                placeholder="Titre de la notification"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="corps">Corps</Label>
              <Textarea
                id="corps"
                placeholder="Contenu de la notification..."
                className="min-h-[120px] resize-y"
                value={corps}
                onChange={(e) => setCorps(e.target.value)}
              />
              <p className="text-right text-xs text-muted-foreground">
                {corps.length} / 500 caractères
              </p>
            </div>

            <div className="space-y-3">
              <Label>Canaux</Label>
              <div className="flex flex-wrap gap-4">
                {canalLabels.map((c) => (
                  <label
                    key={c.value}
                    className="flex items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={canaux.includes(c.value)}
                      onCheckedChange={() => toggleCanal(c.value)}
                    />
                    {c.label}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-3">
              <Label>Ciblage</Label>
              <div className="flex flex-wrap gap-4">
                {[
                  { value: "tous" as CiblageType, label: "Tous", icon: Users },
                  { value: "pays" as CiblageType, label: "Par pays", icon: Globe },
                  { value: "role" as CiblageType, label: "Par rôle", icon: UserCheck },
                  { value: "groupe" as CiblageType, label: "Par groupe", icon: Layers },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="radio"
                      name="ciblage"
                      className="h-4 w-4 accent-primary"
                      checked={ciblageType === opt.value}
                      onChange={() => {
                        setCiblageType(opt.value)
                        setCiblageValue("")
                      }}
                    />
                    <opt.icon className="h-4 w-4 text-muted-foreground" />
                    {opt.label}
                  </label>
                ))}
              </div>

              {ciblageType !== "tous" && (
                <div className="pt-2">
                  {ciblageType === "pays" && (
                    <Select value={ciblageValue} onValueChange={setCiblageValue}>
                      <SelectTrigger className="w-full max-w-xs">
                        <SelectValue placeholder="Sélectionner un pays" />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYS.map((p) => (
                          <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  {ciblageType === "role" && (
                    <Select value={ciblageValue} onValueChange={setCiblageValue}>
                      <SelectTrigger className="w-full max-w-xs">
                        <SelectValue placeholder="Sélectionner un rôle" />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLES.map((r) => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  {ciblageType === "groupe" && (
                    <Select value={ciblageValue} onValueChange={setCiblageValue}>
                      <SelectTrigger className="w-full max-w-xs">
                        <SelectValue placeholder="Sélectionner un groupe" />
                      </SelectTrigger>
                      <SelectContent>
                        {GROUPES.map((g) => (
                          <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Switch
                  id="send-now"
                  checked={sendNow}
                  onCheckedChange={setSendNow}
                />
                <Label htmlFor="send-now">Envoyer maintenant</Label>
              </div>

              {!sendNow && (
                <div className="flex flex-wrap gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Date</Label>
                    <Input
                      type="date"
                      className="h-9 w-44"
                      value={planDate}
                      onChange={(e) => setPlanDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Heure</Label>
                    <Input
                      type="time"
                      className="h-9 w-36"
                      value={planTime}
                      onChange={(e) => setPlanTime(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
              <DialogTrigger asChild>
                <Button disabled={!isFormValid}>
                  <Send className="mr-2 h-4 w-4" />
                  Envoyer
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Confirmer l'envoi</DialogTitle>
                  <DialogDescription>
                    Vérifiez les informations avant d'envoyer la notification.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Titre</span>
                    <span className="font-medium">{titre}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Corps</span>
                    <span className="max-w-[200px] text-right">{corps}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Canaux</span>
                    <span>{canaux.map((c) => CANAL_LABELS[c]).join(", ")}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Cible</span>
                    <span className="capitalize">
                      {ciblageType === "tous" ? "Tous" : `${ciblageValue}`}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Planification</span>
                    <span>
                      {sendNow
                        ? "Envoi immédiat"
                        : `${planDate} à ${planTime}`}
                    </span>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setConfirmOpen(false)}>
                    Annuler
                  </Button>
                  <Button onClick={handleSend} disabled={submitting}>
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {submitting ? "Envoi..." : "Confirmer l'envoi"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Section 2 - Historique */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Historique des notifications</h2>
        <DataTable
          columns={columns}
          data={mockNotifications}
          getRowId={(n) => n.trackingId}
        />
      </div>
    </div>
  )
}
