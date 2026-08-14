export interface LienEspace {
  path: string;
  label: string;
  icon: string;
  /** Regroupement dans la navigation latérale. */
  groupe: "dossiers" | "compte";
  /** Microservice qui portera la donnée, ou null si déjà branché. */
  service: string | null;
}

/**
 * Navigation de l'espace client, ordonnée par les trois raisons qui
 * poussent réellement quelqu'un à se connecter : un accident, une
 * échéance, un papier à récupérer.
 */
export const liensEspace: LienEspace[] = [
  { path: "/espace-client", label: "Accueil", icon: "/icons/garanties/assistance.svg", groupe: "dossiers", service: null },
  { path: "/espace-client/contrats", label: "Mes contrats", icon: "/icons/garanties/responsabilite-civile.svg", groupe: "dossiers", service: "Insurance" },
  { path: "/espace-client/attestation", label: "Mon attestation", icon: "/icons/souscrire.svg", groupe: "dossiers", service: "Insurance" },
  { path: "/espace-client/sinistres", label: "Mes sinistres", icon: "/icons/declarer.svg", groupe: "dossiers", service: "Claims" },
  { path: "/espace-client/documents", label: "Mes documents", icon: "/icons/garanties/bris-de-glace.svg", groupe: "dossiers", service: "Documents" },
  { path: "/espace-client/paiements", label: "Paiements", icon: "/icons/indemniser.svg", groupe: "dossiers", service: "Insurance" },

  { path: "/espace-client/profil", label: "Mon profil", icon: "/icons/garanties/tous-risques.svg", groupe: "compte", service: null },
  { path: "/espace-client/notifications", label: "Notifications", icon: "/icons/expertiser.svg", groupe: "compte", service: "Notifications" },
  { path: "/espace-client/securite", label: "Sécurité", icon: "/icons/garanties/vol-incendie.svg", groupe: "compte", service: null },
  { path: "/espace-client/aide", label: "Aide & contact", icon: "/icons/garanties/assistance.svg", groupe: "compte", service: null },
];

export const groupes = [
  { cle: "dossiers" as const, titre: "Mes dossiers" },
  { cle: "compte" as const, titre: "Mon compte" },
];
