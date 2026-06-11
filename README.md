# EPT Koinonia — Backoffice

**MJEPT — Ministère des Jeunes de l'Église de Pentecôte du Togo**

Backoffice de gestion de la plateforme jeunesse de l'EPT. Interface d'administration pour la gestion des utilisateurs, contenus, groupes, formations, finances et plus encore.

## Stack

- **React 19** + **TypeScript 6** + **Vite 8**
- **Tailwind CSS 3.4** + **shadcn/ui**
- **React Router DOM v7**, **TanStack Query v5**, **Axios**
- **React Hook Form** + **Zod**
- **Recharts**, **date-fns**, **Sonner**, **Lucide**

## Prérequis

- Node.js >= 20
- pnpm

## Installation

```bash
pnpm install
```

## Développement

```bash
pnpm dev        # Serveur Vite sur http://localhost:5173
```

## Build

```bash
pnpm build      # tsc -b && vite build
pnpm preview    # Prévisualisation du build
```

## Lint

```bash
pnpm lint       # ESLint
```

## Connexion

| Rôle | Email | Mot de passe |
|------|-------|-------------|
| Admin | `admin@mjept.org` | `password123` |
| Admin | `david.lawson@example.com` | `password123` |
| Admin | `kossiwa.gbekou@example.com` | `password123` |
| Modérateur | `sena.mensah@example.com` | `password123` |
| Modérateur | `mawena.ayite@example.com` | `password123` |

## Architecture

```
src/
├── components/   # Composants partagés et UI
├── context/      # Contextes React (Auth, etc.)
├── data/         # Données mock
├── hooks/        # Hooks personnalisés
├── layouts/      # Layouts (Auth, Main)
├── lib/          # Utilitaires (cn, formatDate, etc.)
├── pages/        # Pages de l'application
├── services/     # Services API
└── types/        # Types TypeScript
```
