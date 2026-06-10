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
export function formatCurrency(amount: number, currency = "FCFA"): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ` ${currency}`
}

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

/* ── Formatage date court ── */
export function formatDateShort(date: string | Date): string {
  return format(new Date(date), 'dd/MM/yyyy', { locale: fr })
}

/* ── Drapeaux par nom de pays (compatibilité) ── */
const COUNTRY_FLAGS: Record<string, string> = {
  Togo: "🇹🇬",
  France: "🇫🇷",
  Canada: "🇨🇦",
  Allemagne: "🇩🇪",
  Belgique: "🇧🇪",
  "États-Unis": "🇺🇸",
  "Côte d'Ivoire": "🇨🇮",
  Sénégal: "🇸🇳",
  Bénin: "🇧🇯",
}

export function getCountryFlag(country: string): string {
  return COUNTRY_FLAGS[country] || ""
}

/* ── Initiales avatar ── */
export function getInitials(name: string, nom?: string): string {
  if (nom) return (name.charAt(0) + nom.charAt(0)).toUpperCase()
  return name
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
    actif:     'badge-active',
    inactive:  'badge-archived',
    inactif:   'badge-archived',
    suspended: 'badge-suspended',
    suspendu:  'badge-suspended',
    pending:   'badge-pending',
    en_attente:'badge-pending',
    published: 'badge-published',
    publie:    'badge-published',
    draft:     'badge-draft',
    brouillon: 'badge-draft',
    archived:  'badge-archived',
    archive:   'badge-archived',
  }
  return map[status] ?? 'badge-archived'
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    active:    'Actif',
    actif:     'Actif',
    inactive:  'Inactif',
    inactif:   'Inactif',
    suspended: 'Suspendu',
    suspendu:  'Suspendu',
    pending:   'En attente',
    en_attente:'En attente',
    published: 'Publié',
    publie:    'Publié',
    draft:     'Brouillon',
    brouillon: 'Brouillon',
    archived:  'Archivé',
    archive:   'Archivé',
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
