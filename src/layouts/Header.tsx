import { useLocation } from "react-router-dom"
import { Bell, Search, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuth } from "@/context/AuthContext"
import { getInitials } from "@/lib/utils"

const breadcrumbLabels: Record<string, string> = {
  "admin": "Administration",
  "utilisateurs": "Utilisateurs",
  "contenus": "Contenus",
  "groupes": "Groupes de prière",
  "suivi-pastoral": "Suivi pastoral",
  "formation": "Formation",
  "forum": "Forum",
  "paiements": "Paiements",
  "notifications": "Notifications",
  "parametres": "Paramètres",
}

export default function Header() {
  const { pathname } = useLocation()
  const { user, isAdmin } = useAuth()

  const segments = pathname.split("/").filter(Boolean)
  const breadcrumbs = segments.map((seg, i) => ({
    label: breadcrumbLabels[seg] || seg.charAt(0).toUpperCase() + seg.slice(1),
    path: "/" + segments.slice(0, i + 1).join("/"),
  }))

  const roleLabel = isAdmin ? "Administrateur" : "Modérateur"

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        {breadcrumbs.map((crumb, i) => (
          <span key={crumb.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-4 w-4" />}
            <span className={i === breadcrumbs.length - 1 ? "font-medium text-foreground" : ""}>
              {crumb.label}
            </span>
          </span>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Rechercher..."
            className="h-9 w-60 rounded-md border bg-muted/50 pl-9 pr-3 text-sm outline-none focus:border-primary focus:bg-white"
          />
        </div>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
            3
          </span>
        </Button>

        {/* User avatar */}
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
              {user ? getInitials(user.prenom, user.nom) : "?"}
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:block">
            <div className="text-sm font-medium leading-tight">{user?.prenom} {user?.nom}</div>
            <div className="text-xs text-muted-foreground">{roleLabel}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
