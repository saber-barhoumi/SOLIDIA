/**
 * Modules du Back Office, repris du cahier des charges (§3.2).
 *
 * `service` indique quel microservice porte la donnée, et `status` si
 * ce service existe déjà. Cette colonne n'est pas décorative : elle
 * évite de laisser croire qu'un écran est branché alors qu'il affiche
 * des valeurs d'illustration.
 */

export type ModuleStatus = "actif" | "a-venir";

export interface AdminModule {
  id: string;
  path: string;
  label: string;
  description: string;
  /** Microservice propriétaire de la donnée. */
  service: string;
  status: ModuleStatus;
  /** Chemin du SVG d'icône, dans public/. */
  icon: string;
}

export const adminModules: AdminModule[] = [
  {
    id: "dashboard",
    path: "/admin",
    label: "Tableau de bord",
    description: "Statistiques, indicateurs et activité récente.",
    service: "Agrégation",
    status: "actif",
    icon: "/icons/garanties/assistance.svg",
  },
  {
    id: "utilisateurs",
    path: "/admin/utilisateurs",
    label: "Utilisateurs & rôles",
    description:
      "Comptes d'accès, attribution des rôles Client, Agent, Expert et Admin, activation et révocation des sessions.",
    service: "Auth",
    status: "actif",
    icon: "/icons/garanties/vol-incendie.svg",
  },
  {
    id: "clients",
    path: "/admin/clients",
    label: "Clients & véhicules",
    description:
      "Fiches clients, cartes grises et véhicules assurés. CRUD complet.",
    service: "Clients",
    status: "a-venir",
    icon: "/icons/souscrire.svg",
  },
  {
    id: "contrats",
    path: "/admin/contrats",
    label: "Contrats",
    description:
      "Création, validation, renouvellement et résiliation des polices. Attestations temporaires.",
    service: "Insurance",
    status: "a-venir",
    icon: "/icons/garanties/responsabilite-civile.svg",
  },
  {
    id: "sinistres",
    path: "/admin/sinistres",
    label: "Sinistres & constats",
    description:
      "Cycle de vie des sinistres, constats amiables et pièces jointes.",
    service: "Claims",
    status: "a-venir",
    icon: "/icons/declarer.svg",
  },
  {
    id: "validation-ia",
    path: "/admin/validation-ia",
    label: "Validation IA",
    description:
      "Revue humaine des constats pré-remplis et des évaluations de dégâts avant qu'ils ne deviennent opposables.",
    service: "Claims + AI",
    status: "a-venir",
    icon: "/icons/expertiser.svg",
  },
  {
    id: "experts",
    path: "/admin/experts",
    label: "Experts",
    description:
      "Affectation des experts sur les sinistres hors périmètre du modèle de vision.",
    service: "Claims",
    status: "a-venir",
    icon: "/icons/garanties/bris-de-glace.svg",
  },
  {
    id: "paiements",
    path: "/admin/paiements",
    label: "Paiements",
    description:
      "Transactions D17, Flouci et cartes, relances et remboursements.",
    service: "Insurance",
    status: "a-venir",
    icon: "/icons/indemniser.svg",
  },
  {
    id: "configuration",
    path: "/admin/configuration",
    label: "Configuration",
    description:
      "Tarifs, barème des pièces de rechange, seuil de remplacement et paramètres système.",
    service: "Insurance + Auth",
    status: "a-venir",
    icon: "/icons/garanties/tous-risques.svg",
  },
];

export const moduleByPath = (path: string) =>
  adminModules.find((m) => m.path === path);
