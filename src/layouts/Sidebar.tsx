import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import {
  LayoutDashboard, Users, BookOpen, Heart, UserCheck, GraduationCap,
  MessageSquare, CreditCard, Bell, Settings, LogOut, Building2, Shield,
  ChevronLeft, ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/context/AuthContext"

interface NavItem {
  label: string
  icon: typeof LayoutDashboard
  path: string
  adminOnly?: boolean
}

const navItems: NavItem[] = [
  { label: "Tableau de bord", icon: LayoutDashboard, path: "/admin/dashboard" },
  { label: "Utilisateurs", icon: Users, path: "/admin/users", adminOnly: true },
  { label: "Types d'utilisateurs", icon: Shield, path: "/admin/type-users", adminOnly: true },
  { label: "Contenus", icon: BookOpen, path: "/admin/contents" },
  { label: "Groupes de prière", icon: Heart, path: "/admin/groups" },
  { label: "Suivi pastoral", icon: UserCheck, path: "/admin/pastoral" },
  { label: "Formation", icon: GraduationCap, path: "/admin/courses" },
  { label: "Forum", icon: MessageSquare, path: "/admin/forum" },
  { label: "Organigramme", icon: Building2, path: "/admin/organigramme", adminOnly: true },
  { label: "Paiements", icon: CreditCard, path: "/admin/payments" },
  { label: "Notifications", icon: Bell, path: "/admin/notifications" },
  { label: "Paramètres", icon: Settings, path: "/admin/settings", adminOnly: true },
]

const roleLabels: Record<string, string> = {
  admin: "Administrateur",
  moderator: "Modérateur",
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, isAdmin, isModerator, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const filteredItems = navItems.filter(
    (item) => !item.adminOnly || isAdmin,
  )

  if (!user || (!isAdmin && !isModerator)) return null

  return (
    <aside
      className={cn(
        "ept-sidebar flex flex-col transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex items-center gap-3 border-b px-4 py-5",
          collapsed && "justify-center px-2",
        )}
        style={{ borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <img src="/logo-icon.jpeg" alt="MJEPT" className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-[#E8B800]" />
        {!collapsed && (
          <div>
            <div className="text-base font-bold whitespace-nowrap tracking-tight" style={{ color: '#F8FAFC' }}>MJEPT</div>
            <div className="text-[11px] whitespace-nowrap" style={{ color: '#E8B800' }}>Jeune sentinelle, vigilance</div>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {filteredItems.map((item) => {
          const active = location.pathname === item.path ||
            (item.path !== "/admin" && location.pathname.startsWith(item.path))
          const Icon = item.icon
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "ept-sidebar-item w-full",
                active && "active",
                collapsed && "justify-center px-2",
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn("h-5 w-5 shrink-0", active && "text-[#E8B800]")} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      {/* User role badge */}
      {!collapsed && user && (
        <div className="border-t px-4 py-3" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <div className="truncate text-sm font-medium">{user.prenom} {user.nom}</div>
          <div className="text-xs" style={{ color: 'rgba(248,250,252,0.65)' }}>
            {roleLabels[user.role] || user.role}
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <div className="border-t p-2" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="w-full"
          style={{ color: 'rgba(248,250,252,0.65)' }}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Logout */}
      <div className="border-t p-2" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "default"}
          onClick={logout}
          className={cn(
            "w-full gap-2",
            collapsed && "justify-center",
          )}
          style={{ color: 'rgba(248,250,252,0.65)' }}
          title={collapsed ? "Déconnexion" : undefined}
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && <span>Déconnexion</span>}
        </Button>
      </div>
    </aside>
  )
}
