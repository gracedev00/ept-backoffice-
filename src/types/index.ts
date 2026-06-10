import type { ReactNode } from "react"

export type Role = "young" | "animator" | "pastor" | "moderator" | "admin"

export type ContenuType = "sermon" | "temoignage" | "chant" | "document"

export type ContenuStatut = "brouillon" | "publie" | "archive"

export type GroupeStatut = "actif" | "archive"

export type FrequenceReunion = "hebdo" | "biweekly" | "mensuel"

export type StatutPastoral = "nouvelle" | "assignee" | "en_cours" | "resolue" | "archivee"

export type StatutPost = "en_attente" | "publie" | "signale" | "supprime"

export type TypePost = "temoignage" | "encouragement" | "question" | "priere"

export type StatutPaiement = "succes" | "echoue" | "rembourse"

export type Passerelle = "fedapay" | "stripe" | "paypal"

export type MotifPaiement = "culte" | "soutien_mission" | "aide_sociale" | "offrande"

export type CanalNotification = "push" | "email" | "whatsapp" | "sms"

export type Langue = "FR" | "EN" | "EWE" | "KABIYE"

export interface User {
  trackingId: string
  nom: string
  prenom: string
  email: string
  telephone: string
  pays: string
  role: Role
  statut: "actif" | "suspendu"
  dateInscription: string
  derniereConnexion: string
  langue: Langue
  dateNaissance: string
  historiqueConnexions: { date: string; ip: string }[]
}

export interface Contenu {
  trackingId: string
  titre: string
  type: ContenuType
  orateur: string
  langue: Langue
  themes: string[]
  urlVideo?: string
  description: string
  miniatureUrl?: string
  duree?: string
  vues: number
  statut: ContenuStatut
  dateCreation: string
}

export interface Groupe {
  trackingId: string
  nom: string
  zone: string
  pays: string
  animateur: { trackingId: string; nom: string; prenom: string }
  nbMembres: number
  prochaineReunion: string
  langue: Langue
  frequence: FrequenceReunion
  description: string
  statut: GroupeStatut
  membres: { trackingId: string; nom: string; prenom: string }[]
  historiqueReunions: { date: string; theme: string }[]
}

export interface DemandePastorale {
  trackingId: string
  nomDemandeur: string
  pays: string
  date: string
  extrait: string
  conversation: { auteur: string; message: string; date: string }[]
  statut: StatutPastoral
  urgent: boolean
  pasteurAssigne?: { trackingId: string; nom: string; prenom: string }
  noteInterne: string
  historiqueStatuts: { statut: string; date: string; par: string }[]
}

export interface ModuleFormation {
  trackingId: string
  titre: string
  description: string
  nbInscrits: number
  nbCompletions: number
  progression: number
  dureeEstimee: string
  statut: "actif" | "archive"
  derniereSync: string
  apprenants: { trackingId: string; nom: string; email: string; progression: number; dateDerniereActivite: string; certificat: boolean }[]
}

export interface Post {
  trackingId: string
  auteur: { trackingId: string; nom: string; prenom: string }
  contenu: string
  type: TypePost
  dateSoumission: string
  nbSignalements: number
  statut: StatutPost
  motifRejet?: string
}

export interface Transaction {
  trackingId: string
  donateur: string | null
  motif: MotifPaiement
  montant: number
  devise: string
  passerelle: Passerelle
  statut: StatutPaiement
  date: string
  idCourt: string
}

export interface Notification {
  trackingId: string
  titre: string
  corps: string
  canaux: CanalNotification[]
  cible: string
  nbDestinataires: number
  tauxOuverture: number
  dateEnvoi: string
  statut: "envoye" | "echec" | "planifie"
}

export interface DashboardStats {
  totalUtilisateurs: number
  actifsCeMois: number
  contenusPublies: number
  groupesActifs: number
  donsCeMois: number
  demandesOuvertes: number
  inscriptionsParMois: { mois: string; count: number }[]
  topPays: { pays: string; count: number }[]
  repartitionRoles: { role: string; pourcentage: number }[]
  donsParSemaine: { semaine: string; montant: number }[]
  derniersInscrits: User[]
  temoignagesEnAttente: { id: string; auteur: string; extrait: string }[]
}

export interface Congregation {
  trackingId: string
  nom: string
  ville: string
  pays: string
  pasteurPrincipal: string
  pasteurAdjacent?: string
  adresse: string
  telephone: string
  email: string
  dateFondation: string
  nbMembres: number
  statut: "actif" | "inactif"
}

export interface NavigationItem {
  label: string
  icon: ReactNode
  path: string
  badge?: number
}

export interface PageResponse<T> {
  content: T[]
  totalPages: number
  totalElements: number
  number: number
  size: number
  first: boolean
  last: boolean
}
