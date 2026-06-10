# AGENTS.md — ept-koinonia-backoffice

## Stack
- React 19 + TypeScript 6.0 + Vite 8
- Tailwind CSS 3.4.1 (not v4) + shadcn/ui (base-nova style)
- React Router DOM v7, TanStack Query v5, Axios, React Hook Form + Zod, Recharts
- Geist Variable font, Lucide icons, Sonner toasts, date-fns

## Commands (pnpm, not npm)
| Command | Purpose |
|---------|---------|
| `pnpm dev` | Start Vite dev server (port 5173) |
| `pnpm build` | `tsc -b && vite build` |
| `pnpm lint` | `eslint .` |
| `pnpm preview` | Vite preview |

No test framework configured.

## Architecture
- **Path alias:** `@/` → `src/` (configured in Vite + both tsconfigs)
- **Components:** `src/components/ui/` (shadcn, do not edit) + `src/components/shared/`
- **Pages:** `src/pages/` — routed under `/admin/*` in `MainLayout`
- **Services:** `src/services/api.ts` (Axios instance, base URL `:3333/api`) + per-domain services
- **Auth:** `src/context/AuthContext.tsx` — token stored as `ept_token`, user as `ept_user` in localStorage
- **Types:** All in `src/types/index.ts` — primary key convention is `trackingId`
- **Mock data:** `src/data/mock.ts` — 51 users, 20 contents, 10 groups, 15 pastoral requests, 5 courses, 30 forum posts, 40 transactions, 12 congregations

## Domain
MJEPT — Ministère des Jeunes de l'Église de Pentecôte du Togo.
Church youth platform backoffice (Togo + diaspora). Slogan: « Jeune sentinelle, vigilance ».
Roles: young → animator → pastor → **moderator** → **admin** (only moderator/admin access backoffice).
UI is in French, uses Togolese/African names in mock data.

## Brand (EPT Charte Graphique)
- **Primary (Bleu EPT):** `#1A3A8F` — buttons, links, sidebar active bg
- **Secondary (Or EPT):** `#E8B800` — logo accent, active icon, warning highlights
- **Rouge EPT:** `#CC1F1F` — destructive actions, alerts
- **Flamme orange:** `#E85D10`, **jaune:** `#F5C842`
- **Sidebar:** `#0A1628` (`.ept-sidebar` class)
- **Content bg:** `#F8FAFC`
- **Shared components barrel:** `@/components/shared` exports `StatusBadge`, `EptAvatar`, `StatCard`, `PageHeader`, `EmptyState`
- **Utils barrel:** `@/lib/utils` exports `cn`, `formatDate`, `formatCFA`, `getFlagEmoji`, `getRoleBadgeClass`, `getStatusBadgeClass`, `getInitials`, `getAvatarColor`, `truncate`
- CSS uses HSL variables, not OKLCH (switched during charte integration)

## Login
- `admin@mjept.org` / `password123` (hardcoded mock fallback in authService)
- Token key: `ept_token`, user key: `ept_user` in localStorage

## TypeScript quirks (v6.0)
- `verbatimModuleSyntax: true` — must use `import type` for type-only imports
- `erasableSyntaxOnly: true` — no enums, no namespaces, no parameter properties
- `ignoreDeprecations: "6.0"` enabled

## Pages (14 total)
| Route | File | Description |
|-------|------|-------------|
| `/login` | Login | Email/password form, Zod validation |
| `/admin/dashboard` | Dashboard | 6 KPI cards, 4 Recharts charts, recent users |
| `/admin/users` | Users | Paginated table, filters, Sheet detail, CRUD Dialog |
| `/admin/contents` | Contents | Tabbed (sermons/testimonies/songs/documents), CRUD |
| `/admin/groups` | Groups | Table, Sheet detail, create dialog |
| `/admin/pastoral` | Pastoral | 5-column Kanban with drag-and-drop |
| `/admin/courses` | Courses | KPI cards, table, learner Sheet, Moodle sync |
| `/admin/forum` | Forum | Tabbed moderation (pending/published/flagged/deleted) |
| `/admin/organigramme` | Organigramme | Congregations CRUD table + dialog |
| `/admin/payments` | Payments | KPI cards, bar chart, filters, receipt dialog |
| `/admin/notifications` | Notifications | Compose form + history table |
| `/admin/type-users` | TypeUsers | User roles/types CRUD |
| `/admin/settings` | Settings | 4 tabs: General, Security, Integrations, Permissions |
| `/forgot-password` | ForgotPassword | Email → reset code |
| `/reset-password` | ResetPassword | Verify code + new password |
