import { useMemo } from "react"
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts"
import {
  Users, UserCheck, BookOpen, Heart, CreditCard, MessageSquare, Star,
} from "lucide-react"
import { mockDashboardStats } from "@/data/mock"
import { StatCard } from "@/components/shared/StatCard"
import DataTable from "@/components/shared/DataTable"
import { PageHeader } from "@/components/shared/PageHeader"
import { EmptyState } from "@/components/shared/EmptyState"
import { Skeleton } from "@/components/ui/skeleton"
import type { User } from "@/types"

const COLORS = ["#6366f1", "#8b5cf6", "#a855f7", "#d946ef", "#ec4899"]

const ROLE_LABELS: Record<string, string> = {
  young: "Jeune",
  animator: "Animateur",
  pastor: "Pasteur",
  moderator: "Modérateur",
  admin: "Admin",
}

export default function DashboardPage() {
  const stats = mockDashboardStats
  const loading = false

  const last12Months = useMemo(
    () => stats.inscriptionsParMois.slice(-12),
    [stats.inscriptionsParMois],
  )

  const userColumns = useMemo(
    () => [
      {
        key: "nom",
        header: "Nom",
        render: (u: User) => `${u.prenom} ${u.nom}`,
      },
      { key: "email", header: "Email" },
      { key: "pays", header: "Pays" },
      {
        key: "role",
        header: "Rôle",
        render: (u: User) => ROLE_LABELS[u.role] ?? u.role,
      },
      {
        key: "dateInscription",
        header: "Inscription",
        render: (u: User) => new Date(u.dateInscription).toLocaleDateString("fr-FR"),
      },
    ],
    [],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tableau de bord"
        subtitle="Vue d'ensemble de l'activité MJEPT"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={Users} label="Total utilisateurs" value={stats.totalUtilisateurs} loading={loading} />
        <StatCard icon={UserCheck} label="Actifs ce mois" value={stats.actifsCeMois} loading={loading} />
        <StatCard icon={BookOpen} label="Contenus publiés" value={stats.contenusPublies} loading={loading} />
        <StatCard icon={Heart} label="Groupes actifs" value={stats.groupesActifs} loading={loading} />
        <StatCard icon={CreditCard} label="Dons ce mois (FCFA)" value={stats.donsCeMois.toLocaleString("fr-FR")} loading={loading} />
        <StatCard icon={MessageSquare} label="Demandes pastorales ouvertes" value={stats.demandesOuvertes} loading={loading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Inscriptions sur 12 mois</h3>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={last12Months}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="mois"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v: string) => {
                    const d = new Date(v + "-01")
                    return d.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" })
                  }}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  labelFormatter={(v) => {
                    const d = new Date((v as string) + "-01")
                    return d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
                  }}
                  formatter={(value) => [value, "Inscrits"]}
                />
                <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Top pays</h3>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.topPays} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="pays" tick={{ fontSize: 11 }} width={100} />
                <Tooltip formatter={(value) => [value, "Utilisateurs"]} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Répartition par rôle</h3>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={stats.repartitionRoles}
                  dataKey="pourcentage"
                  nameKey="role"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={(props) =>
                    `${ROLE_LABELS[props.name as string] ?? props.name} ${props.value}%`
                  }
                  labelLine
                >
                  {stats.repartitionRoles.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${value}%`, ROLE_LABELS[name as string] ?? name]} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Dons par semaine (FCFA)</h3>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={stats.donsParSemaine}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="semaine" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value) => [`${Number(value).toLocaleString("fr-FR")} FCFA`, "Dons"]} />
                <Area type="monotone" dataKey="montant" stroke="#a855f7" fill="#a855f7" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">10 derniers inscrits</h3>
          {loading ? (
            <Skeleton className="h-48 w-full" />
          ) : stats.derniersInscrits.length === 0 ? (
            <EmptyState icon={Users} title="Aucun inscrit" />
          ) : (
            <DataTable
              columns={userColumns}
              data={stats.derniersInscrits}
              getRowId={(u: User) => u.trackingId}
            />
          )}
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold">Témoignages en attente de modération</h3>
          {loading ? (
            <Skeleton className="h-48 w-full" />
          ) : stats.temoignagesEnAttente.length === 0 ? (
            <EmptyState icon={Star} title="Aucun témoignage en attente" />
          ) : (
            <ul className="divide-y">
              {stats.temoignagesEnAttente.slice(0, 5).map((t) => (
                <li key={t.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <Star className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{t.auteur}</p>
                    <p className="truncate text-sm text-muted-foreground">{t.extrait}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
