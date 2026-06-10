# PROMPT OPENCODE — Backoffice EPT Koinonia (de A à Z)

---

## RÔLE

Tu es un ingénieur frontend senior expert en React 18, TypeScript, Tailwind CSS et shadcn/ui.
Tu vas construire de A à Z le backoffice admin de la plateforme **Jeunesse EPT Koinonia**,
une application web de gestion destinée aux administrateurs et modérateurs de l'Église de
Pentecôte du Togo (EPT).

Tu travailles dans le répertoire : `~/EPT-Koinonia/ept-koinonia-backoffice`
Ce projet Vite + React + TypeScript est déjà initialisé avec toutes les dépendances installées.

---

## RÈGLES ABSOLUES

1. **Tout le code est en TypeScript strict** — aucun `any` sans justification.
2. **Toutes les interfaces utilisateur sont en français**.
3. **Chaque fichier créé est complet** — jamais de `// TODO` ou de code tronqué.
4. **Données mockées réalistes** : utilise des noms togolais/africains, des pays africains
   + diaspora (France, Canada, Belgique, USA, Allemagne, Côte d'Ivoire, Sénégal).
5. **Aucune dépendance non installée** — utilise uniquement ce qui est dans le `package.json`.
6. **Mobile-first** : chaque page doit être responsive, sidebar collapsible sous 1024px.
7. **Après chaque fichier créé**, vérifie qu'il compile sans erreur TypeScript.
8. **Advance step by step** : construis module par module, dans l'ordre défini ci-dessous.

---

## STACK TECHNIQUE

```
React 18 + TypeScript + Vite
Tailwind CSS 3.4 + shadcn/ui (composants dans src/components/ui/)
React Router DOM v7 (SPA routing)
TanStack Query v5 (data fetching + cache)
Axios (client HTTP)
React Hook Form + Zod (formulaires + validation)
Recharts (graphiques)
date-fns (formatage dates)
Sonner (toasts/notifications)
Lucide React (icônes)
```

---

## ARCHITECTURE DU PROJET

```
src/
├── components/
│   ├── ui/                    ← shadcn (NE PAS MODIFIER)
│   └── shared/                ← composants réutilisables
│       ├── DataTable.tsx
│       ├── PageHeader.tsx
│       ├── StatCard.tsx
│       ├── StatusBadge.tsx
│       └── EmptyState.tsx
├── layouts/
│   ├── MainLayout.tsx         ← layout global (sidebar + header + outlet)
│   ├── Sidebar.tsx            ← navigation principale
│   ├── Header.tsx             ← header top (fil d'ariane, notifs, avatar)
│   └── AuthLayout.tsx         ← layout page login
├── pages/
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Users.tsx
│   ├── Contents.tsx
│   ├── Groups.tsx
│   ├── Pastoral.tsx
│   ├── Courses.tsx
│   ├── Forum.tsx
│   ├── Payments.tsx
│   ├── Notifications.tsx
│   └── Settings.tsx
├── context/
│   └── AuthContext.tsx        ← auth state global (token JWT, user, logout)
├── hooks/
│   ├── useAuth.ts
│   ├── useUsers.ts
│   ├── useContents.ts
│   ├── usePayments.ts
│   └── useNotifications.ts
├── services/
│   ├── api.ts                 ← instance Axios + interceptors JWT
│   ├── authService.ts
│   ├── userService.ts
│   ├── contentService.ts
│   ├── paymentService.ts
│   └── notificationService.ts
├── types/
│   ├── user.ts
│   ├── content.ts
│   ├── group.ts
│   ├── pastoral.ts
│   ├── payment.ts
│   └── notification.ts
├── lib/
│   └── utils.ts               ← cn(), formatDate(), formatCurrency(), etc.
├── data/
│   └── mock.ts                ← toutes les données mockées réalistes
├── App.tsx                    ← Router + QueryClientProvider + AuthProvider
└── main.tsx
```

---

## DESIGN SYSTEM

```css
/* Couleur principale EPT */
--ept-blue: #1a56db      /* boutons primaires, liens actifs */
--sidebar-bg: #0f172a    /* slate-900 — fond sidebar */
--sidebar-text: #f8fafc  /* slate-50 — texte sidebar */
--content-bg: #f8fafc    /* gray-50 — fond zone contenu */

/* Badges de rôles */
young     → badge gris
animator  → badge bleu ciel
pastor    → badge violet
moderator → badge orange
admin     → badge rouge
```

---

## CONTEXTE MÉTIER

**Plateforme :** Jeunesse EPT Koinonia
**Église :** Église de Pentecôte du Togo
**Portée :** Nationale (Togo) + Internationale (diaspora mondiale)
**Vision :** Portée par l'Apôtre LAWSON Obouibé Samuel, conduite par l'Apôtre AKPOTO Koami Norbert

**Rôles RBAC (du plus faible au plus fort) :**
- `young` — jeune fidèle (pas d'accès backoffice)
- `animator` — animateur de groupe (pas d'accès backoffice)
- `pastor` — pasteur référent (pas d'accès backoffice)
- `moderator` — modérateur (accès partiel : forum, contenus)
- `admin` — administrateur (accès total)

**Le backoffice est réservé aux rôles `moderator` et `admin`.**

---

## API BACKEND

```
Base URL : http://localhost:3333/api
Auth     : Bearer token JWT dans Authorization header
Token    : stocké dans localStorage sous la clé "ept_token"
```

### Endpoints disponibles

```
AUTH
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
GET    /api/auth/me

UTILISATEURS
GET    /api/admin/users?page=&search=&role=&country=&status=
GET    /api/admin/users/:id
POST   /api/admin/users
PUT    /api/admin/users/:id
DELETE /api/admin/users/:id
POST   /api/admin/users/:id/suspend
POST   /api/admin/users/:id/activate

CONTENUS SPIRITUELS
GET    /api/admin/contents?type=&status=&page=
POST   /api/admin/contents
PUT    /api/admin/contents/:id
DELETE /api/admin/contents/:id
POST   /api/admin/contents/:id/publish
POST   /api/admin/contents/:id/unpublish

GROUPES DE PRIÈRE
GET    /api/admin/groups
POST   /api/admin/groups
PUT    /api/admin/groups/:id
GET    /api/admin/groups/:id/members

SUIVI PASTORAL
GET    /api/admin/pastoral?status=&pastor_id=&country=
PUT    /api/admin/pastoral/:id
POST   /api/admin/pastoral/:id/assign

FORMATION (Moodle)
GET    /api/admin/courses
POST   /api/admin/courses/sync

FORUM
GET    /api/admin/posts?status=pending|published|flagged
POST   /api/admin/posts/:id/approve
POST   /api/admin/posts/:id/reject
DELETE /api/admin/posts/:id

PAIEMENTS
GET    /api/admin/payments?page=&gateway=&status=&from=&to=
GET    /api/admin/payments/:id/receipt
POST   /api/admin/payments/:id/refund

NOTIFICATIONS
POST   /api/admin/notifications/send
GET    /api/admin/notifications/history

STATISTIQUES
GET    /api/admin/stats
```

---

## ORDRE DE CONSTRUCTION — ÉTAPE PAR ÉTAPE

### ÉTAPE 1 — Fondations

Crée dans l'ordre :

1. `src/types/` — tous les fichiers de types TypeScript
2. `src/lib/utils.ts` — utilitaires : `cn()`, `formatDate()`, `formatCurrency()`, `getInitials()`
3. `src/data/mock.ts` — données mockées réalistes (50 users, 20 contenus, 10 groupes, etc.)
4. `src/services/api.ts` — instance Axios avec interceptor JWT (attach token, refresh si 401)
5. `src/services/` — tous les services (authService, userService, etc.)
6. `src/context/AuthContext.tsx` — state global : user, token, login(), logout(), isAuthenticated
7. `src/hooks/useAuth.ts` — hook qui consomme AuthContext

### ÉTAPE 2 — Layout et Navigation

8. `src/layouts/AuthLayout.tsx` — layout simple centré pour la page login
9. `src/layouts/Sidebar.tsx` — sidebar fixe slate-900, navigation 11 items + badge rôle + logout
10. `src/layouts/Header.tsx` — breadcrumb dynamique + cloche notifs + avatar dropdown
11. `src/layouts/MainLayout.tsx` — Sidebar + Header + `<Outlet />` + sidebar collapsible mobile
12. `src/App.tsx` — Router, routes protégées, QueryClientProvider, Toaster
13. `src/components/shared/` — DataTable, PageHeader, StatCard, StatusBadge, EmptyState

### ÉTAPE 3 — Authentification

14. `src/pages/Login.tsx`
    - Formulaire email + password avec React Hook Form + Zod
    - Appel POST /api/auth/login avec fallback sur données mock
    - Stocker token dans localStorage + AuthContext
    - Redirect vers /dashboard
    - Afficher erreur si mauvaises credentials
    - Design : logo "EPT Koinonia" + croix stylisée, fond blanc, card centrée

### ÉTAPE 4 — Dashboard

15. `src/pages/Dashboard.tsx`
    - KPI Cards (6) : Utilisateurs totaux, Actifs ce mois, Contenus publiés,
      Groupes actifs, Dons ce mois (FCFA), Demandes pastorales ouvertes
    - LineChart : inscriptions sur 12 derniers mois
    - BarChart : top 10 pays d'origine des membres
    - PieChart : répartition par rôle
    - AreaChart : dons par semaine sur 8 semaines
    - Tableau : 10 derniers inscrits
    - Liste : 5 témoignages en attente de modération
    - Toutes les données viennent du mock si l'API n'est pas disponible

### ÉTAPE 5 — Gestion Utilisateurs

16. `src/pages/Users.tsx`
    - Table paginée (50/page) avec colonnes :
      avatar initiales coloré, nom complet, email, pays + drapeau emoji,
      rôle (badge coloré), statut (actif/suspendu), date inscription, actions
    - Recherche full-text (nom, email) avec debounce 300ms
    - Filtres : rôle, pays, statut, tranche d'âge, langue
    - Bouton "Exporter CSV" (générer et télécharger côté client)
    - Clic sur ligne → Sheet (drawer) latéral avec profil complet :
        photo initiales, infos perso complètes, badge rôle,
        historique des 5 dernières connexions (audit_logs),
        boutons : Changer rôle / Suspendre / Réactiver / Supprimer (avec confirmation)
    - Bouton "Nouvel utilisateur" → Dialog avec formulaire complet validé Zod
    - Checkbox multi-sélection + bulk actions bar : Suspendre / Changer rôle / Supprimer

### ÉTAPE 6 — Contenus Spirituels

17. `src/pages/Contents.tsx`
    - Tabs : Tous | Sermons | Témoignages | Chants | Documents PDF
    - Table : miniature/icône type, titre, orateur, langue, vues, statut, date, actions
    - Actions ligne : Publier/Dépublier (toggle), Modifier (Dialog), Supprimer
    - Dialog "Ajouter contenu" :
        titre, type (select enum), orateur, langue, thèmes (input tags),
        URL vidéo YouTube/Vimeo OU upload fictif audio/PDF,
        description (textarea), miniature URL, statut (brouillon/publié/archivé)
    - Validation Zod complète

### ÉTAPE 7 — Groupes de Prière

18. `src/pages/Groups.tsx`
    - Table : nom, zone géographique + drapeau, animateur (avatar + nom),
      nb membres (badge), prochaine réunion (date formatée), statut, actions
    - Clic ligne → Sheet détail :
        liste membres avec avatars initiales,
        historique 5 dernières réunions,
        boutons : Modifier, Archiver, Envoyer message au groupe
    - Dialog "Créer groupe" :
        nom, zone (pays + région libre), langue, animateur (select avec search),
        description, fréquence (hebdo/mensuel/biweekly)

### ÉTAPE 8 — Suivi Pastoral

19. `src/pages/Pastoral.tsx`
    - Vue Kanban à 5 colonnes :
        Nouvelles | Assignées | En cours | Résolues | Archivées
    - Card kanban : nom demandeur + pays + drapeau, date, extrait anonymisé (50 chars),
      avatar pasteur assigné (si assigné), indicateur urgence
    - Drag-and-drop entre colonnes (implémenté manuellement avec onDragStart/onDrop)
    - Clic card → Dialog détail :
        conversation complète, champ note interne admin (non visible demandeur),
        select "Assigner un pasteur" avec recherche,
        historique changements de statut
    - Filtres top : Pays, Langue, Pasteur, Statut, Période

### ÉTAPE 9 — Formation (LMS Moodle)

20. `src/pages/Courses.tsx`
    - Cards KPI : Total inscrits, Certificats ce mois, Taux complétion moyen
    - Table modules :
        titre module, nb inscrits, nb completions, barre de progression (%),
        durée estimée, statut (actif/archivé), dernière sync Moodle, actions
    - Bouton "Synchroniser Moodle" → spinner + toast succès/erreur
    - Clic module → Sheet liste apprenants avec :
        nom, email, progression (Progress bar), date dernière activité,
        certificat (badge "Obtenu" ou "En cours")
    - Bouton "Exporter rapport CSV" par cours

### ÉTAPE 10 — Forum & Modération

21. `src/pages/Forum.tsx`
    - Tabs avec badges count :
        En attente (🔴 N) | Publiés | Signalés (🟡 N) | Supprimés
    - Table : avatar auteur, nom, extrait post (70 chars), type, date soumission,
      nb signalements, actions
    - Actions "En attente" : ✅ Approuver | ❌ Refuser (Dialog textarea motif)
    - Actions "Signalés" : Ignorer signal | Supprimer post | Suspendre auteur
    - Actions "Publiés" : Voir | Dépublier | Supprimer
    - Clic ligne → Dialog aperçu complet du post avec boutons d'action

### ÉTAPE 11 — Paiements & Dons

22. `src/pages/Payments.tsx`
    - KPI Cards : Total collecté FCFA, Nb transactions, Montant moyen, Taux succès %
    - BarChart groupé : revenus par passerelle (Fedapay/Stripe/PayPal) sur 6 mois
    - Filtres : Passerelle, Statut, Motif, Date range picker (react-day-picker)
    - Table transactions :
        ID court, donateur (nom ou "Anonyme"), motif, montant formaté + devise,
        passerelle (badge coloré : Fedapay=vert/Stripe=violet/PayPal=bleu),
        statut (succès/échoué/remboursé), date, actions
    - Actions : 👁 Voir reçu (Dialog avec récapitulatif) | ↩ Rembourser (avec confirmation)
    - Bouton "Exporter CSV" avec les filtres actifs

### ÉTAPE 12 — Notifications

23. `src/pages/Notifications.tsx`
    - Section "Composer une notification" :
        titre (input), corps (textarea avec compteur caractères),
        canaux (checkboxes) : Push Firebase | Email | WhatsApp | SMS,
        ciblage (radio) : Tous | Par pays (select) | Par rôle (select) |
                          Par groupe (select) | Utilisateurs spécifiques (input tags),
        planification : toggle "Envoyer maintenant" vs DateTimePicker,
        bouton "Envoyer" avec confirmation Dialog
    - Section "Historique" :
        table : titre, canaux (icônes), cible, nb destinataires,
                taux ouverture (Progress bar), date envoi, statut

### ÉTAPE 13 — Paramètres

24. `src/pages/Settings.tsx`
    - Tabs : Général | Sécurité | Intégrations | Rôles & Permissions

    **Général :**
    - Nom plateforme, email contact, URL logo (avec prévisualisation)
    - Langues supportées (multi-select checkboxes : FR, EN, EWE, KABIYÈ)
    - Mode maintenance (Switch avec confirmation "Cela déconnectera tous les utilisateurs")

    **Sécurité :**
    - Durée token JWT (select : 15min / 30min / 1h / 2h)
    - MFA obligatoire pour les admins (Switch)
    - Bouton "Révoquer tous les tokens actifs" (rouge, Dialog de confirmation)
    - Dernières connexions admin (tableau audit)

    **Intégrations :**
    - Cards pour chaque service : Fedapay | Stripe | PayPal | Moodle | Firebase | WhatsApp
    - Chaque card : nom service, statut (badge vert "Connecté" / rouge "Erreur"),
      date dernière vérification, bouton "Tester la connexion" (spinner + toast)

    **Rôles & Permissions :**
    - Tableau : lignes = rôles, colonnes = modules (Contenus, Groupes, Pastoral, Forum, Paiements, Admin)
    - Cellules : checkboxes read/write/delete par module par rôle
    - Bouton "Sauvegarder les permissions"

---

## COMPOSANTS PARTAGÉS À CRÉER

### DataTable.tsx
```typescript
// Table générique réutilisable avec :
// - colonnes configurables (ColumnDef[])
// - pagination intégrée
// - recherche optionnelle
// - sélection multi-ligne avec checkboxes
// - loading state avec Skeleton rows
// - empty state avec EmptyState component
```

### StatCard.tsx
```typescript
// Card KPI avec :
// - icône Lucide
// - valeur principale (large)
// - label
// - variation % vs mois précédent (vert/rouge avec flèche)
// - loading skeleton
```

### StatusBadge.tsx
```typescript
// Badge de statut configurable :
// - actif | inactif | suspendu | en_attente | publié | brouillon | archivé
// - couleurs cohérentes dans tout le backoffice
```

### PageHeader.tsx
```typescript
// Header de page avec :
// - titre + sous-titre optionnel
// - slot actions (boutons à droite)
// - fil d'ariane optionnel
```

### EmptyState.tsx
```typescript
// État vide avec :
// - icône Lucide
// - titre
// - description
// - bouton CTA optionnel
```

---

## DONNÉES MOCKÉES REQUISES (src/data/mock.ts)

```typescript
// Génère des données réalistes pour :

// 50 utilisateurs avec :
// - Noms togolais/africains (Koami, Ama, Kafui, Edem, Sena, Yawa, Komi, Abla...)
// - Pays : Togo, France, Canada, Allemagne, Belgique, USA, Côte d'Ivoire, Sénégal, Bénin
// - Rôles variés (majority young, quelques animator/pastor/moderator/admin)
// - Dates inscription sur 12 derniers mois

// 20 contenus spirituels :
// - Sermons avec orateurs pasteurs EPT
// - Témoignages de jeunes
// - Chants de louange
// - Documents PDF (plan de prière, guide discipolat)

// 10 groupes de prière :
// - Zones : Lomé, Paris, Montréal, Berlin, Bruxelles, New York, Abidjan
// - Animateurs assignés

// 15 demandes pastorales :
// - Réparties sur les 5 statuts kanban
// - Demandeurs anonymisés

// 5 modules Moodle :
// - Introduction à la foi pentecôtiste
// - Discipolat et croissance spirituelle
// - Leadership chrétien
// - Évangélisation et mission
// - Prière et intercession

// 30 posts forum :
// - Répartis : en_attente / publiés / signalés

// 40 transactions :
// - Mix Fedapay (Mobile Money MTN/Moov) / Stripe / PayPal
// - Motifs : culte / soutien mission / aide sociale / offrande
// - Montants réalistes (500 FCFA à 500 000 FCFA ou équivalent USD/EUR)

// Statistiques dashboard :
// - Données sur 12 mois pour les graphiques
// - KPIs cohérents avec les données mockées
```

---

## GESTION D'ERREURS ET ÉTATS

Pour chaque page et composant :

```typescript
// 1. Loading state
if (isLoading) return <SkeletonTable rows={10} />

// 2. Error state
if (error) return <EmptyState
  icon={AlertCircle}
  title="Erreur de chargement"
  description="Impossible de charger les données. Vérifiez votre connexion."
  action={{ label: "Réessayer", onClick: refetch }}
/>

// 3. Empty state
if (data.length === 0) return <EmptyState
  icon={Users}
  title="Aucun utilisateur"
  description="Commencez par créer le premier utilisateur."
  action={{ label: "Créer un utilisateur", onClick: openCreateModal }}
/>

// 4. Toasts (sonner)
toast.success("Utilisateur suspendu avec succès")
toast.error("Erreur lors de la suspension")
toast.loading("Traitement en cours...")
```

---

## CONFIGURATION FINALE

### Interceptor Axios (src/services/api.ts)
```typescript
// - Attach Bearer token JWT à chaque requête
// - Si 401 → tenter refresh token
// - Si refresh échoue → logout() + redirect /login
// - Si réseau KO → utiliser les données mock comme fallback
```

### Protected Routes (src/App.tsx)
```typescript
// Route guard : si pas de token → redirect /login
// Si rôle insuffisant (ni moderator ni admin) → page 403
```

### QueryClient (src/App.tsx)
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,   // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
```

---

## COMMANDE DE LANCEMENT

Une fois tout le code écrit :

```bash
cd ~/EPT-Koinonia/ept-koinonia-backoffice
pnpm dev
# Ouvrir http://localhost:5173
# Login : admin@ept-koinonia.org / password123
```

---

## LIVRABLE ATTENDU

À la fin de chaque étape, confirme :
- ✅ Fichiers créés
- ✅ Aucune erreur TypeScript
- ✅ Composant visible et fonctionnel
- ✅ Données mockées affichées correctement

À la toute fin :
- L'application tourne sur `pnpm dev` sans erreur
- Toutes les 11 pages sont navigables
- Les graphiques affichent les données mock
- Les formulaires valident avec Zod
- Les toasts s'affichent correctement
- La sidebar est collapsible sur mobile

**Commence maintenant par l'ÉTAPE 1 — Fondations.**
