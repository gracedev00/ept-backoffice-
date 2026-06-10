Tu es un expert frontend React/TypeScript/Tailwind CSS/shadcn-ui.
Tu vas construire le backoffice admin complet de la plateforme
"Jeunesse EPT Koinonia" en utilisant le skill /web-artifacts-builder.

═══════════════════════════════════════════════
CONTEXTE DU PROJET
═══════════════════════════════════════════════

Plateforme numérique de la jeunesse de l'Église de Pentecôte du Togo
(EPT), destinée aux jeunes au Togo et dans la diaspora mondiale.

Backend : Node.js + Adonis.js | DB : PostgreSQL | Hébergement : Contabo
Le backoffice est consommé via une API REST (base URL : http://localhost:3333/api)
Les tokens JWT sont stockés dans localStorage sous la clé "ept_token".

Rôles RBAC (du plus faible au plus fort) :
  young | animator | pastor | moderator | admin
Le backoffice est réservé aux rôles : moderator et admin.

═══════════════════════════════════════════════
PAGES ET MODULES À CONSTRUIRE
═══════════════════════════════════════════════

────────────────────────────────────────
0. AUTH — /login
────────────────────────────────────────
- Formulaire email + password
- Appel POST /api/auth/login → stocker access_token + refresh_token
- Redirection vers /dashboard si succès
- Afficher message d'erreur si échec
- Design sobre, logo "EPT Koinonia" en texte, fond blanc

────────────────────────────────────────
1. LAYOUT GLOBAL
────────────────────────────────────────
- Sidebar fixe à gauche (240px) avec :
    Logo + nom plateforme en haut
    Navigation principale (icônes + labels) :
      Dashboard, Utilisateurs, Contenus, Groupes de prière,
      Suivi pastoral, Formation, Forum, Paiements, Notifications,
      Paramètres
    Badge de rôle de l'utilisateur connecté en bas
    Bouton Déconnexion
- Header top avec : fil d'ariane, cloche de notifs, avatar
- Zone de contenu principale (flex-1, scrollable)
- React Router v6 pour la navigation SPA
- Protected routes : rediriger /login si pas de token

────────────────────────────────────────
2. DASHBOARD — /dashboard
────────────────────────────────────────
KPI cards (appel GET /api/admin/stats) :
  - Utilisateurs totaux / actifs / nouveaux ce mois
  - Contenus publiés / en attente
  - Groupes de prière actifs
  - Dons collectés ce mois (FCFA + devise diaspora)
  - Demandes pastorales ouvertes

Graphiques (recharts) :
  - Inscriptions sur 12 mois (LineChart)
  - Répartition par pays (BarChart top 10)
  - Répartition par rôle (PieChart)
  - Dons par semaine (AreaChart)

Activité récente :
  - Liste des 10 derniers utilisateurs inscrits
  - 5 derniers témoignages en attente de modération
  - 5 dernières demandes pastorales

────────────────────────────────────────
3. GESTION UTILISATEURS — /users
────────────────────────────────────────
Table avec colonnes :
  Avatar initiales, Nom complet, Email, WhatsApp, Pays,
  Rôle (badge coloré), Statut (Actif/Inactif), Date inscription, Actions

Fonctionnalités :
  - Pagination (50 par page)
  - Recherche full-text (nom, email)
  - Filtres : rôle, pays, statut, tranche d'âge, langue
  - Exporter CSV
  - Clic sur une ligne → Drawer latéral avec profil complet :
      Infos perso, historique connexions (audit_logs),
      boutons Changer rôle / Suspendre / Réactiver / Supprimer
  - Modal "Créer un utilisateur" (formulaire complet)
  - Bulk actions (sélection multiple) : Suspendre, Changer rôle, Supprimer

Endpoints :
  GET    /api/admin/users?page=&search=&role=&country=
  GET    /api/admin/users/:id
  POST   /api/admin/users
  PUT    /api/admin/users/:id
  DELETE /api/admin/users/:id
  POST   /api/admin/users/:id/suspend
  POST   /api/admin/users/:id/activate

────────────────────────────────────────
4. GESTION CONTENUS SPIRITUELS — /contents
────────────────────────────────────────
Onglets : Tous | Sermons | Témoignages | Chants | Documents PDF

Table :
  Miniature, Titre, Type, Orateur/Auteur, Durée, Vues, Statut, Date, Actions

Actions par ligne :
  Publier / Dépublier, Modifier, Supprimer, Voir stats

Modal "Ajouter un contenu" :
  - Titre, Type (enum), Orateur, Langue, Thème (tags)
  - URL vidéo (YouTube/Vimeo) OU upload fichier audio/PDF
  - Description, Miniature URL
  - Statut (brouillon / publié / archivé)

Endpoints :
  GET    /api/admin/contents?type=&status=&page=
  POST   /api/admin/contents
  PUT    /api/admin/contents/:id
  DELETE /api/admin/contents/:id
  POST   /api/admin/contents/:id/publish
  POST   /api/admin/contents/:id/unpublish

────────────────────────────────────────
5. GROUPES DE PRIÈRE — /groups
────────────────────────────────────────
Table :
  Nom groupe, Zone géographique, Animateur, Nb membres,
  Prochaine réunion, Statut, Actions

Détail groupe (Drawer) :
  - Liste des membres avec avatars
  - Historique des réunions
  - Boutons : Modifier, Archiver, Envoyer message au groupe

Modal "Créer un groupe" :
  - Nom, Zone (pays/région), Langue, Animateur (select utilisateur),
    Description, Fréquence de réunion

Endpoints :
  GET  /api/admin/groups
  POST /api/admin/groups
  PUT  /api/admin/groups/:id
  GET  /api/admin/groups/:id/members

────────────────────────────────────────
6. SUIVI PASTORAL — /pastoral
────────────────────────────────────────
Vue Kanban avec colonnes :
  Nouvelles demandes | Assignées | En cours | Résolues | Archivées

Chaque card :
  Nom demandeur, Pays, Date, Extrait anonymisé, Pasteur assigné (avatar)
  Clic → Modal détail avec conversation complète

Actions :
  - Assigner un pasteur (select avec recherche)
  - Changer de statut
  - Ajouter une note interne (non visible par le demandeur)

Filtres : Pays, Langue, Pasteur, Statut, Période

Endpoints :
  GET  /api/admin/pastoral?status=&pastor_id=&country=
  PUT  /api/admin/pastoral/:id
  POST /api/admin/pastoral/:id/assign

────────────────────────────────────────
7. FORMATION — /courses
────────────────────────────────────────
Table des modules Moodle synchronisés :
  Titre, Nb inscrits, Nb completions, Taux complétion (%),
  Durée estimée, Statut, Dernière sync, Actions

Actions :
  - Forcer synchronisation Moodle (POST /api/admin/courses/sync)
  - Voir la liste des apprenants avec progression (barre de progression)
  - Exporter rapport CSV par cours

Statistiques globales (cards) :
  Total inscrits, Certificats délivrés ce mois, Taux complétion moyen

────────────────────────────────────────
8. FORUM & MODÉRATION — /forum
────────────────────────────────────────
Onglets : En attente (badge count) | Publiés | Signalés | Supprimés

Table :
  Auteur, Extrait du post, Type (témoignage/encouragement),
  Date soumission, Signalements, Actions

Actions :
  - Approuver (→ publié)
  - Refuser avec motif (modal textarea)
  - Supprimer définitivement
  - Voir profil auteur

Vue "Signalements" :
  - Post signalé + raison + nombre de signalements
  - Boutons : Ignorer le signal / Supprimer le post / Suspendre l'auteur

Endpoints :
  GET  /api/admin/posts?status=pending|published|flagged
  POST /api/admin/posts/:id/approve
  POST /api/admin/posts/:id/reject
  DELETE /api/admin/posts/:id

────────────────────────────────────────
9. PAIEMENTS & DONS — /payments
────────────────────────────────────────
KPI : Total collecté (FCFA), Nb transactions, Montant moyen, Taux succès

Table transactions :
  ID, Donateur (nom ou anonyme), Motif, Montant, Devise,
  Passerelle (Fedapay/Stripe/PayPal), Statut, Date, Actions

Actions :
  - Voir reçu PDF
  - Rembourser (si supporté par la passerelle)
  - Exporter CSV avec filtres (période, passerelle, statut)

Filtres : Passerelle, Statut, Période (date picker range), Motif

Graphique : revenus par passerelle sur 6 mois (BarChart groupé)

Endpoints :
  GET  /api/admin/payments?page=&gateway=&status=&from=&to=
  GET  /api/admin/payments/:id/receipt
  POST /api/admin/payments/:id/refund

────────────────────────────────────────
10. NOTIFICATIONS — /notifications
────────────────────────────────────────
Composer une notification ciblée :
  - Titre + Corps du message
  - Canaux : Push Firebase / Email / WhatsApp / SMS (checkboxes)
  - Ciblage : Tous | Par pays | Par rôle | Par groupe | Utilisateurs spécifiques
  - Planifier (date/heure) ou Envoyer maintenant

Historique des notifications envoyées :
  Table : Titre, Canal, Cible, Nb destinataires, Taux d'ouverture, Date, Statut

Endpoint :
  POST /api/admin/notifications/send
  GET  /api/admin/notifications/history

────────────────────────────────────────
11. PARAMÈTRES — /settings
────────────────────────────────────────
Onglets :
  Général | Sécurité | Intégrations | Rôles & Permissions

Général :
  - Nom plateforme, logo URL, email de contact
  - Langues supportées (multi-select)
  - Maintenance mode (toggle)

Sécurité :
  - Durée du JWT (ex: 15m)
  - Forcer MFA pour les admins (toggle)
  - Réinitialiser tous les tokens actifs (bouton rouge avec confirmation)

Intégrations :
  - Status de connexion : Fedapay / Stripe / PayPal / Moodle / Firebase
    (badge vert/rouge + bouton "Tester la connexion")
  - WhatsApp Business : numéro configuré, statut

Rôles & Permissions :
  - Tableau des rôles avec leurs permissions
  - Modifier les permissions par rôle (checkboxes par module)

═══════════════════════════════════════════════
EXIGENCES TECHNIQUES
═══════════════════════════════════════════════

Stack :
  React 18 + TypeScript + Vite
  Tailwind CSS + shadcn/ui (utiliser les composants shadcn au maximum)
  React Router v6 (SPA routing)
  Recharts (graphiques)
  TanStack Query v5 (data fetching + cache)
  React Hook Form + Zod (formulaires + validation)
  date-fns (formatage des dates)

Style :
  Palette neutre professionnelle (pas de violet/gradient AI générique)
  Sidebar : fond slate-900, texte blanc
  Contenu : fond gray-50
  Accents : couleur principale #1a56db (bleu EPT sobre)
  Typographie : système natif (sans-serif stack), PAS de Inter forcé
  Tous les textes de l'interface en FRANÇAIS

Qualité :
  - Données mockées réalistes (noms togolais/africains, pays africains
    + diaspora : France, Canada, Belgique, USA, Allemagne)
  - États de chargement (Skeleton) sur chaque table/card
  - États vides avec illustration et CTA
  - Gestion d'erreur avec toast (shadcn/ui Sonner)
  - Responsive : sidebar collapsible sur < 1024px
  - Toutes les modales/drawers avec Escape pour fermer

═══════════════════════════════════════════════
ORDRE DE CONSTRUCTION
═══════════════════════════════════════════════

1. Initialise le projet avec init-artifact.sh
2. Structure : routes, layout, sidebar, header
3. Login page + auth context (token JWT)
4. Dashboard (KPIs + graphiques mockés)
5. Utilisateurs (table + drawer + modal)
6. Contenus (table + modal)
7. Groupes de prière
8. Suivi pastoral (Kanban)
9. Forum & modération
10. Paiements
11. Notifications
12. Paramètres
13. Bundle avec bundle-artifact.sh
14. Présenter le fichier bundle.html

Commence immédiatement par l'étape 1.