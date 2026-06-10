import { useState, useMemo } from "react"
import type { LucideIcon } from "lucide-react"
import {
  ArrowUpDown,
  Banknote,
  Download,
  Eye,
  Loader2,
  RotateCcw,
  TrendingUp,
  Wallet,
} from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"

import type { Transaction, StatutPaiement, Passerelle, MotifPaiement } from "@/types"
import { mockTransactions } from "@/data/mock"
import { cn, formatCurrency, formatDateShort } from "@/lib/utils"
import { PageHeader } from "@/components/shared/PageHeader"
import { StatCard } from "@/components/shared/StatCard"
import DataTable from "@/components/shared/DataTable"
import type { ColumnDef } from "@/components/shared/DataTable"
import { EmptyState } from "@/components/shared/EmptyState"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"

const PASSERELLE_LABELS: Record<Passerelle, string> = {
  fedapay: "Fedapay",
  stripe: "Stripe",
  paypal: "PayPal",
}

const PASSERELLE_COLORS: Record<Passerelle, string> = {
  fedapay: "bg-emerald-100 text-emerald-700 border-emerald-200",
  stripe: "bg-purple-100 text-purple-700 border-purple-200",
  paypal: "bg-blue-100 text-blue-700 border-blue-200",
}

const STATUT_LABELS: Record<StatutPaiement, string> = {
  succes: "Succès",
  echoue: "Échoué",
  rembourse: "Remboursé",
}

const STATUT_COLORS: Record<StatutPaiement, string> = {
  succes: "bg-emerald-100 text-emerald-700 border-emerald-200",
  echoue: "bg-red-100 text-red-700 border-red-200",
  rembourse: "bg-amber-100 text-amber-700 border-amber-200",
}

const MOTIF_LABELS: Record<MotifPaiement, string> = {
  culte: "Culte",
  soutien_mission: "Soutien mission",
  aide_sociale: "Aide sociale",
  offrande: "Offrande",
}

const barChartData = [
  { mois: "Déc", fedapay: 450000, stripe: 280000, paypal: 120000 },
  { mois: "Jan", fedapay: 520000, stripe: 310000, paypal: 140000 },
  { mois: "Fév", fedapay: 480000, stripe: 290000, paypal: 130000 },
  { mois: "Mar", fedapay: 610000, stripe: 350000, paypal: 160000 },
  { mois: "Avr", fedapay: 580000, stripe: 330000, paypal: 150000 },
  { mois: "Mai", fedapay: 720000, stripe: 410000, paypal: 190000 },
]

export default function PaymentsPage() {
  const [loading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState({
    passerelle: "" as string,
    statut: "" as string,
    motif: "" as string,
    dateFrom: "",
    dateTo: "",
  })
  const [receiptTx, setReceiptTx] = useState<Transaction | null>(null)
  const [refundTx, setRefundTx] = useState<Transaction | null>(null)

  const filtered = useMemo(() => {
    return mockTransactions.filter((tx) => {
      if (filters.passerelle && tx.passerelle !== filters.passerelle) return false
      if (filters.statut && tx.statut !== filters.statut) return false
      if (filters.motif && tx.motif !== filters.motif) return false
      if (filters.dateFrom && new Date(tx.date) < new Date(filters.dateFrom)) return false
      if (filters.dateTo) {
        const end = new Date(filters.dateTo)
        end.setHours(23, 59, 59, 999)
        if (new Date(tx.date) > end) return false
      }
      return true
    })
  }, [filters])

  const kpis = useMemo(() => {
    const total = filtered.reduce((s, t) => s + t.montant, 0)
    const count = filtered.length
    const moyenne = count > 0 ? Math.round(total / count) : 0
    const succes = filtered.filter((t) => t.statut === "succes").length
    const taux = count > 0 ? Math.round((succes / count) * 100) : 0
    return { total, count, moyenne, taux }
  }, [filtered])

  const resetFilters = () => {
    setFilters({ passerelle: "", statut: "", motif: "", dateFrom: "", dateTo: "" })
  }

  const handleExportCsv = () => {
    const header = "ID Court;Donateur;Motif;Montant;Devise;Passerelle;Statut;Date"
    const rows = filtered.map((t) =>
      [
        t.idCourt,
        t.donateur || "Anonyme",
        MOTIF_LABELS[t.motif],
        t.montant,
        t.devise,
        PASSERELLE_LABELS[t.passerelle],
        STATUT_LABELS[t.statut],
        t.date,
      ].join(";"),
    )
    const csv = [header, ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `paiements-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success("CSV exporté avec succès")
  }

  const handleRefund = (tx: Transaction) => {
    toast.success(`Remboursement initié pour ${tx.idCourt}`)
    setRefundTx(null)
  }

  const columns: ColumnDef<Transaction>[] = [
    {
      key: "idCourt",
      header: "ID",
      render: (t) => <span className="font-mono text-xs">{t.idCourt}</span>,
    },
    {
      key: "donateur",
      header: "Donateur",
      render: (t) => <span className="font-medium">{t.donateur || "Anonyme"}</span>,
    },
    {
      key: "motif",
      header: "Motif",
      render: (t) => MOTIF_LABELS[t.motif],
    },
    {
      key: "montant",
      header: "Montant",
      render: (t) => (
        <span className="font-semibold tabular-nums">
          {formatCurrency(t.montant, t.devise)}
        </span>
      ),
    },
    {
      key: "passerelle",
      header: "Passerelle",
      render: (t) => (
        <Badge
          variant="outline"
          className={cn("font-medium", PASSERELLE_COLORS[t.passerelle])}
        >
          {PASSERELLE_LABELS[t.passerelle]}
        </Badge>
      ),
    },
    {
      key: "statut",
      header: "Statut",
      render: (t) => (
        <Badge
          variant="outline"
          className={cn("font-medium", STATUT_COLORS[t.statut])}
        >
          {STATUT_LABELS[t.statut]}
        </Badge>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (t) => <span className="text-muted-foreground">{formatDateShort(t.date)}</span>,
    },
    {
      key: "actions",
      header: "Actions",
      render: (t) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            title="Voir reçu"
            onClick={(e) => {
              e.stopPropagation()
              setReceiptTx(t)
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>
          {t.statut === "succes" && (
            <Button
              variant="ghost"
              size="icon"
              title="Rembourser"
              onClick={(e) => {
                e.stopPropagation()
                setRefundTx(t)
              }}
            >
              <RotateCcw className="h-4 w-4 text-amber-600" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  if (error) {
    return (
      <div>
        <PageHeader title="Paiements & Dons" />
        <EmptyState
          icon={Loader2}
          title="Erreur de chargement"
          description={error}
          action={{ label: "Réessayer", onClick: () => setError(null) }}
        />
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title="Paiements & Dons"
        actions={
          <Button onClick={handleExportCsv}>
            <Download className="mr-2 h-4 w-4" />
            Exporter CSV
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Wallet as LucideIcon}
          label="Total collecté"
          value={formatCurrency(kpis.total)}
          loading={loading}
        />
        <StatCard
          icon={ArrowUpDown as LucideIcon}
          label="Nb transactions"
          value={kpis.count}
          loading={loading}
        />
        <StatCard
          icon={Banknote as LucideIcon}
          label="Montant moyen"
          value={formatCurrency(kpis.moyenne)}
          loading={loading}
        />
        <StatCard
          icon={TrendingUp as LucideIcon}
          label="Taux succès"
          value={`${kpis.taux}%`}
          loading={loading}
        />
      </div>

      <div className="mb-6 rounded-xl border bg-card p-4 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-muted-foreground">
          Revenus par passerelle (6 mois)
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barChartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="mois" className="text-xs" />
              <YAxis className="text-xs" tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value) || 0)}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid hsl(var(--border))",
                  background: "hsl(var(--card))",
                }}
              />
              <Legend />
              <Bar dataKey="fedapay" name="Fedapay" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="stripe" name="Stripe" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="paypal" name="PayPal" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mb-6 rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Passerelle</Label>
            <Select
              value={filters.passerelle}
              onValueChange={(v) => setFilters({ ...filters, passerelle: v })}
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Toutes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes</SelectItem>
                <SelectItem value="fedapay">Fedapay</SelectItem>
                <SelectItem value="stripe">Stripe</SelectItem>
                <SelectItem value="paypal">PayPal</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Statut</Label>
            <Select
              value={filters.statut}
              onValueChange={(v) => setFilters({ ...filters, statut: v })}
            >
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Tous" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="succes">Succès</SelectItem>
                <SelectItem value="echoue">Échoué</SelectItem>
                <SelectItem value="rembourse">Remboursé</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Motif</Label>
            <Select
              value={filters.motif}
              onValueChange={(v) => setFilters({ ...filters, motif: v })}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Tous" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="culte">Culte</SelectItem>
                <SelectItem value="soutien_mission">Soutien mission</SelectItem>
                <SelectItem value="aide_sociale">Aide sociale</SelectItem>
                <SelectItem value="offrande">Offrande</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Du</Label>
            <Input
              type="date"
              className="h-9 w-40"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Au</Label>
            <Input
              type="date"
              className="h-9 w-40"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
            />
          </div>
          <Button variant="outline" size="sm" className="mb-0" onClick={resetFilters}>
            Réinitialiser
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        getRowId={(t) => t.trackingId}
      />

      <Dialog open={!!receiptTx} onOpenChange={(o) => !o && setReceiptTx(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reçu de paiement</DialogTitle>
            <DialogDescription>Détails de la transaction</DialogDescription>
          </DialogHeader>
          {receiptTx && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">ID transaction</span>
                <span className="font-mono font-medium">{receiptTx.idCourt}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Donateur</span>
                <span className="font-medium">{receiptTx.donateur || "Anonyme"}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Motif</span>
                <span>{MOTIF_LABELS[receiptTx.motif]}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Montant</span>
                <span className="text-lg font-bold">
                  {formatCurrency(receiptTx.montant, receiptTx.devise)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Passerelle</span>
                <Badge
                  variant="outline"
                  className={cn("font-medium", PASSERELLE_COLORS[receiptTx.passerelle])}
                >
                  {PASSERELLE_LABELS[receiptTx.passerelle]}
                </Badge>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Statut</span>
                <Badge
                  variant="outline"
                  className={cn("font-medium", STATUT_COLORS[receiptTx.statut])}
                >
                  {STATUT_LABELS[receiptTx.statut]}
                </Badge>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span>{formatDateShort(receiptTx.date)}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReceiptTx(null)}>
              Fermer
            </Button>
            <Button onClick={() => toast.success("Reçu téléchargé")}>
              <Download className="mr-2 h-4 w-4" />
              Télécharger PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!refundTx} onOpenChange={(o) => !o && setRefundTx(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer le remboursement</DialogTitle>
            <DialogDescription>
              Cette action est irréversible. Le montant sera retourné au donateur.
            </DialogDescription>
          </DialogHeader>
          {refundTx && (
            <div className="space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">Transaction :</span>{" "}
                <span className="font-mono font-medium">{refundTx.idCourt}</span>
              </p>
              <p>
                <span className="text-muted-foreground">Donateur :</span>{" "}
                {refundTx.donateur || "Anonyme"}
              </p>
              <p>
                <span className="text-muted-foreground">Montant à rembourser :</span>{" "}
                <span className="font-bold">
                  {formatCurrency(refundTx.montant, refundTx.devise)}
                </span>
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefundTx(null)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={() => refundTx && handleRefund(refundTx)}
            >
              Confirmer le remboursement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
