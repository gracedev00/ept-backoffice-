# PROMPT — Intégration charte graphique EPT Koinonia

## CONTEXTE

Tu travailles sur le backoffice de la plateforme **Jeunesse EPT Koinonia**
(Église de Pentecôte du Togo), situé dans :
`~/EPT-Koinonia/ept-koinonia-backoffice`

Le logo officiel de l'EPT (EPT TV) contient les couleurs suivantes extraites
de la charte graphique réelle :

| Nom              | Hex       | Rôle dans le logo              |
|------------------|-----------|-------------------------------|
| Bleu EPT         | #1A3A8F   | Lettres "EP" — couleur principale |
| Or EPT           | #E8B800   | Lettres "tv" — couleur secondaire |
| Rouge EPT        | #CC1F1F   | Titres (ex: "NOUVELLE POSITION") |
| Flamme orange    | #E85D10   | Flamme du Saint-Esprit (base)  |
| Flamme jaune     | #F5C842   | Flamme du Saint-Esprit (pointe)|

---

## MISSION

Applique la charte graphique officielle EPT dans tout le projet.
Voici exactement ce que tu dois faire, fichier par fichier.

---

## ÉTAPE 1 — tailwind.config.js

Ouvre `tailwind.config.js` et remplace la section `theme.extend.colors`
par ce contenu exact :

```js
colors: {
  border: "hsl(var(--border))",
  input: "hsl(var(--input))",
  ring: "hsl(var(--ring))",
  background: "hsl(var(--background))",
  foreground: "hsl(var(--foreground))",
  primary: {
    DEFAULT: "hsl(var(--primary))",
    foreground: "hsl(var(--primary-foreground))",
  },
  secondary: {
    DEFAULT: "hsl(var(--secondary))",
    foreground: "hsl(var(--secondary-foreground))",
  },
  destructive: {
    DEFAULT: "hsl(var(--destructive))",
    foreground: "hsl(var(--destructive-foreground))",
  },
  muted: {
    DEFAULT: "hsl(var(--muted))",
    foreground: "hsl(var(--muted-foreground))",
  },
  accent: {
    DEFAULT: "hsl(var(--accent))",
    foreground: "hsl(var(--accent-foreground))",
  },
  card: {
    DEFAULT: "hsl(var(--card))",
    foreground: "hsl(var(--card-foreground))",
  },

  /* ─── Charte graphique officielle EPT ─── */
  ept: {
    sidebar:       '#0A1628',   // fond sidebar (plus sombre que le bleu logo)
    blue: {
      50:  '#EEF3FC',           // fond très clair (hover sidebar item)
      100: '#D4E0FA',           // fond nav item actif
      200: '#A8C0F5',           // bordures douces
      500: '#2752C9',           // hover boutons
      700: '#1A3A8F',           // couleur principale (logo EP)
      900: '#0D2260',           // texte sur fond clair
    },
    gold: {
      DEFAULT: '#E8B800',       // couleur secondaire (logo tv)
      light:   '#FEF3C7',       // fond badge gold
      dark:    '#92600A',       // texte sur fond gold light
    },
    red: {
      DEFAULT: '#CC1F1F',       // alertes, actions destructives
      light:   '#FEE2E2',       // fond badge erreur
      dark:    '#991B1B',       // texte sur fond rouge clair
    },
    flame: {
      orange: '#E85D10',        // flamme Saint-Esprit (base)
      yellow: '#F5C842',        // flamme Saint-Esprit (pointe)
      light:  '#FDE8D8',        // fond badge flamme
      dark:   '#C04A0A',        // texte sur fond flamme
    },
    bg:      '#F8FAFC',         // fond zone contenu (slate-50)
    surface: '#FFFFFF',         // fond cards
    border:  '#E2E8F0',         // bordures générales
  },

  /* ─── Badges de rôles RBAC ─── */
  role: {
    young:     { bg: '#F1F5F9', text: '#475569' },
    animator:  { bg: '#D4E0FA', text: '#1A3A8F' },
    pastor:    { bg: '#EDE9FE', text: '#5B21B6' },
    moderator: { bg: '#FDE8D8', text: '#C04A0A' },
    admin:     { bg: '#FEE2E2', text: '#991B1B' },
  },

  /* ─── Statuts ─── */
  status: {
    active:   { bg: '#E1F5EE', text: '#0F6E56' },
    pending:  { bg: '#FEF3C7', text: '#92400E' },
    suspended:{ bg: '#FEE2E2', text: '#991B1B' },
    archived: { bg: '#F1F5F9', text: '#475569' },
  },
}
```

---

## ÉTAPE 2 — src/index.css

Remplace le fichier `src/index.css` entièrement par ce contenu :

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* ── Shadcn/ui variables (HSL) ── */
    --background:   210 40% 98%;
    --foreground:   222 47% 11%;
    --card:         0 0% 100%;
    --card-foreground: 222 47% 11%;
    --popover:      0 0% 100%;
    --popover-foreground: 222 47% 11%;

    /* Primaire = Bleu EPT #1A3A8F → HSL(225, 69%, 33%) */
    --primary:          225 69% 33%;
    --primary-foreground: 0 0% 100%;

    --secondary:        210 40% 96%;
    --secondary-foreground: 222 47% 11%;
    --muted:            210 40% 96%;
    --muted-foreground: 215 16% 47%;
    --accent:           210 40% 96%;
    --accent-foreground: 222 47% 11%;

    /* Destructive = Rouge EPT #CC1F1F → HSL(0, 73%, 46%) */
    --destructive:          0 73% 46%;
    --destructive-foreground: 0 0% 100%;

    --border: 214 32% 91%;
    --input:  214 32% 91%;

    /* Ring = Bleu EPT */
    --ring:   225 69% 33%;
    --radius: 0.5rem;
  }

  .dark {
    --background:   222 47% 6%;
    --foreground:   210 40% 98%;
    --card:         222 47% 8%;
    --card-foreground: 210 40% 98%;
    --popover:      222 47% 8%;
    --popover-foreground: 210 40% 98%;
    --primary:          225 69% 55%;
    --primary-foreground: 0 0% 100%;
    --secondary:        217 33% 17%;
    --secondary-foreground: 210 40% 98%;
    --muted:            217 33% 17%;
    --muted-foreground: 215 20% 65%;
    --accent:           217 33% 17%;
    --accent-foreground: 210 40% 98%;
    --destructive:          0 63% 40%;
    --destructive-foreground: 0 0% 100%;
    --border: 217 33% 17%;
    --input:  217 33% 17%;
    --ring:   225 69% 55%;
  }
}

@layer base {
  * { @apply border-border; }
  body { @apply bg-ept-bg text-foreground; }
}

/* ── Sidebar EPT ── */
.ept-sidebar {
  background-color: #0A1628;
  color: #F8FAFC;
}

.ept-sidebar-item {
  @apply flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors;
  color: rgba(248, 250, 252, 0.65);
}

.ept-sidebar-item:hover {
  background-color: rgba(255, 255, 255, 0.07);
  color: #F8FAFC;
}

.ept-sidebar-item.active {
  background-color: #1A3A8F;
  color: #FFFFFF;
}

.ept-sidebar-item.active svg,
.ept-sidebar-item.active i {
  color: #E8B800;
}

/* ── Bouton primaire EPT ── */
.btn-ept {
  background-color: #1A3A8F;
  color: #FFFFFF;
  @apply px-4 py-2 rounded-md text-sm font-medium transition-colors;
}

.btn-ept:hover {
  background-color: #2752C9;
}

/* ── Badges de rôles ── */
.badge-young     { background: #F1F5F9; color: #475569; }
.badge-animator  { background: #D4E0FA; color: #1A3A8F; }
.badge-pastor    { background: #EDE9FE; color: #5B21B6; }
.badge-moderator { background: #FDE8D8; color: #C04A0A; }
.badge-admin     { background: #FEE2E2; color: #991B1B; }

/* ── Badges de statuts ── */
.badge-active    { background: #E1F5EE; color: #0F6E56; }
.badge-pending   { background: #FEF3C7; color: #92400E; }
.badge-suspended { background: #FEE2E2; color: #991B1B; }
.badge-archived  { background: #F1F5F9; color: #475569; }
.badge-published { background: #E1F5EE; color: #0F6E56; }
.badge-draft     { background: #FEF3C7; color: #92400E; }

/* ── Accent cards (bordure gauche colorée) ── */
.card-accent-blue   { border-left: 3px solid #1A3A8F; }
.card-accent-gold   { border-left: 3px solid #E8B800; }
.card-accent-red    { border-left: 3px solid #CC1F1F; }
.card-accent-orange { border-left: 3px solid #E85D10; }
.card-accent-green  { border-left: 3px solid #1D9E75; }

/* ── Scrollbar discrète ── */
::-webkit-scrollbar { width: 5px; height: 5px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #D4E0FA; border-radius: 10px; }
::-webkit-scrollbar-thumb:hover { background: #1A3A8F; }
```

---

## ÉTAPE 3 — src/lib/utils.ts

Ajoute ces utilitaires à la fin du fichier `src/lib/utils.ts` :

```typescript
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/* ── Formatage dates ── */
export function formatDate(date: string | Date): string {
  return format(new Date(date), 'dd MMM yyyy', { locale: fr })
}

export function formatDatetime(date: string | Date): string {
  return format(new Date(date), 'dd MMM yyyy à HH:mm', { locale: fr })
}

export function formatRelative(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: fr })
}

/* ── Formatage monétaire ── */
export function formatCFA(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(amount) + ' FCFA'
}

export function formatEUR(amount: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

/* ── Initiales avatar ── */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

/* ── Couleur avatar générée depuis le nom (cohérente) ── */
const AVATAR_COLORS = [
  { bg: '#D4E0FA', text: '#1A3A8F' },  // bleu EPT
  { bg: '#EDE9FE', text: '#5B21B6' },  // violet
  { bg: '#E1F5EE', text: '#0F6E56' },  // vert
  { bg: '#FDE8D8', text: '#C04A0A' },  // orange flamme
  { bg: '#FEF3C7', text: '#92400E' },  // ambre
  { bg: '#FCE7F3', text: '#9D174D' },  // rose
]

export function getAvatarColor(name: string): { bg: string; text: string } {
  const index = name.charCodeAt(0) % AVATAR_COLORS.length
  return AVATAR_COLORS[index]
}

/* ── Badge de rôle ── */
export function getRoleBadgeClass(role: string): string {
  const map: Record<string, string> = {
    young:     'badge-young',
    animator:  'badge-animator',
    pastor:    'badge-pastor',
    moderator: 'badge-moderator',
    admin:     'badge-admin',
  }
  return map[role] ?? 'badge-young'
}

export function getRoleLabel(role: string): string {
  const map: Record<string, string> = {
    young:     'Jeune',
    animator:  'Animateur',
    pastor:    'Pasteur',
    moderator: 'Modérateur',
    admin:     'Administrateur',
  }
  return map[role] ?? role
}

/* ── Badge de statut ── */
export function getStatusBadgeClass(status: string): string {
  const map: Record<string, string> = {
    active:    'badge-active',
    inactive:  'badge-archived',
    suspended: 'badge-suspended',
    pending:   'badge-pending',
    published: 'badge-published',
    draft:     'badge-draft',
    archived:  'badge-archived',
  }
  return map[status] ?? 'badge-archived'
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    active:    'Actif',
    inactive:  'Inactif',
    suspended: 'Suspendu',
    pending:   'En attente',
    published: 'Publié',
    draft:     'Brouillon',
    archived:  'Archivé',
  }
  return map[status] ?? status
}

/* ── Passerelles de paiement ── */
export function getGatewayBadge(gateway: string): { label: string; bg: string; text: string } {
  const map: Record<string, { label: string; bg: string; text: string }> = {
    fedapay: { label: 'Fedapay',  bg: '#E1F5EE', text: '#0F6E56' },
    stripe:  { label: 'Stripe',   bg: '#EDE9FE', text: '#5B21B6' },
    paypal:  { label: 'PayPal',   bg: '#D4E0FA', text: '#1A3A8F' },
  }
  return map[gateway] ?? { label: gateway, bg: '#F1F5F9', text: '#475569' }
}

/* ── Tronquer un texte ── */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '…'
}

/* ── Drapeaux emoji par code pays ── */
export function getFlagEmoji(countryCode: string): string {
  const code = countryCode.toUpperCase()
  return [...code]
    .map(c => String.fromCodePoint(0x1F1E6 - 65 + c.charCodeAt(0)))
    .join('')
}
```

---

## ÉTAPE 4 — Composant StatusBadge (src/components/shared/StatusBadge.tsx)

Crée le fichier `src/components/shared/StatusBadge.tsx` :

```tsx
import { cn, getRoleBadgeClass, getRoleLabel, getStatusBadgeClass, getStatusLabel } from '@/lib/utils'

interface StatusBadgeProps {
  type: 'role' | 'status' | 'gateway'
  value: string
  className?: string
}

export function StatusBadge({ type, value, className }: StatusBadgeProps) {
  let badgeClass = ''
  let label = value

  if (type === 'role') {
    badgeClass = getRoleBadgeClass(value)
    label = getRoleLabel(value)
  } else if (type === 'status') {
    badgeClass = getStatusBadgeClass(value)
    label = getStatusLabel(value)
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium',
        badgeClass,
        className
      )}
    >
      {label}
    </span>
  )
}
```

---

## ÉTAPE 5 — Composant Avatar EPT (src/components/shared/EptAvatar.tsx)

Crée le fichier `src/components/shared/EptAvatar.tsx` :

```tsx
import { getInitials, getAvatarColor } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface EptAvatarProps {
  name: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizes = {
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-11 h-11 text-base',
}

export function EptAvatar({ name, size = 'md', className }: EptAvatarProps) {
  const { bg, text } = getAvatarColor(name)
  const initials = getInitials(name)

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-medium flex-shrink-0',
        sizes[size],
        className
      )}
      style={{ backgroundColor: bg, color: text }}
      aria-label={name}
    >
      {initials}
    </div>
  )
}
```

---

## ÉTAPE 6 — Composant StatCard (src/components/shared/StatCard.tsx)

Crée le fichier `src/components/shared/StatCard.tsx` :

```tsx
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  accent?: 'blue' | 'gold' | 'red' | 'orange' | 'green'
  trend?: { value: number; label: string }
  loading?: boolean
}

const accentColors = {
  blue:   { border: '#1A3A8F', iconBg: '#D4E0FA', iconColor: '#1A3A8F' },
  gold:   { border: '#E8B800', iconBg: '#FEF3C7', iconColor: '#92600A' },
  red:    { border: '#CC1F1F', iconBg: '#FEE2E2', iconColor: '#991B1B' },
  orange: { border: '#E85D10', iconBg: '#FDE8D8', iconColor: '#C04A0A' },
  green:  { border: '#1D9E75', iconBg: '#E1F5EE', iconColor: '#0F6E56' },
}

export function StatCard({
  label, value, icon: Icon, accent = 'blue', trend, loading
}: StatCardProps) {
  const colors = accentColors[accent]

  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-24 mb-3" />
        <div className="h-8 bg-gray-200 rounded w-16" />
      </div>
    )
  }

  return (
    <div
      className="bg-white rounded-lg border border-gray-200 p-4"
      style={{ borderLeft: `3px solid ${colors.border}` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 mb-1">{label}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {trend && (
            <div className={cn(
              'flex items-center gap-1 mt-1 text-xs',
              trend.value >= 0 ? 'text-green-600' : 'text-red-600'
            )}>
              {trend.value >= 0
                ? <TrendingUp className="w-3 h-3" />
                : <TrendingDown className="w-3 h-3" />
              }
              <span>{trend.value >= 0 ? '+' : ''}{trend.value}% {trend.label}</span>
            </div>
          )}
        </div>
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: colors.iconBg }}
        >
          <Icon className="w-5 h-5" style={{ color: colors.iconColor }} />
        </div>
      </div>
    </div>
  )
}
```

---

## ÉTAPE 7 — Composant PageHeader (src/components/shared/PageHeader.tsx)

Crée le fichier `src/components/shared/PageHeader.tsx` :

```tsx
import { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: ReactNode
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
        {subtitle && (
          <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2">{actions}</div>
      )}
    </div>
  )
}
```

---

## ÉTAPE 8 — Composant EmptyState (src/components/shared/EmptyState.tsx)

Crée le fichier `src/components/shared/EmptyState.tsx` :

```tsx
import { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
        style={{ backgroundColor: '#D4E0FA' }}
      >
        <Icon className="w-7 h-7" style={{ color: '#1A3A8F' }} />
      </div>
      <h3 className="text-base font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 max-w-xs">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 btn-ept"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
```

---

## ÉTAPE 9 — Index des composants partagés (src/components/shared/index.ts)

Crée le fichier `src/components/shared/index.ts` :

```typescript
export { StatusBadge }  from './StatusBadge'
export { EptAvatar }    from './EptAvatar'
export { StatCard }     from './StatCard'
export { PageHeader }   from './PageHeader'
export { EmptyState }   from './EmptyState'
```

---

## VÉRIFICATION FINALE

Après avoir créé tous les fichiers, exécute :

```bash
cd ~/EPT-Koinonia/ept-koinonia-backoffice
pnpm dev
```

Vérifie dans le navigateur à http://localhost:5173 :

- ✅ Le fond de page est #F8FAFC (gris très clair)
- ✅ La couleur primaire (boutons, focus rings) est bleu EPT #1A3A8F
- ✅ Les badges de rôles ont les bonnes couleurs
- ✅ Aucune erreur TypeScript dans la console
- ✅ Les utilitaires s'importent correctement avec `@/lib/utils`
- ✅ Les composants partagés s'importent avec `@/components/shared`

---

## UTILISATION DANS LES PAGES

```tsx
// Exemple d'utilisation dans n'importe quelle page
import { PageHeader, StatCard, StatusBadge, EptAvatar, EmptyState } from '@/components/shared'
import { formatDate, formatCFA, getFlagEmoji } from '@/lib/utils'
import { Users } from 'lucide-react'

// Badge de rôle
<StatusBadge type="role" value="admin" />

// Badge de statut
<StatusBadge type="status" value="active" />

// Avatar avec couleur cohérente
<EptAvatar name="Koami Akpoto" size="md" />

// KPI card
<StatCard
  label="Utilisateurs totaux"
  value="1 248"
  icon={Users}
  accent="blue"
  trend={{ value: 12, label: 'vs mois dernier' }}
/>

// Formatage
{formatDate('2025-06-15')}         // → "15 juin 2025"
{formatCFA(485000)}                // → "485 000 FCFA"
{getFlagEmoji('TG')}               // → 🇹🇬
```
