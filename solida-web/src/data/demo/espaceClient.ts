/**
 * Données de démonstration de l'espace client.
 *
 * ⚠️ Aucune de ces valeurs ne vient d'une base. Les microservices
 * Insurance, Claims, Documents et Notifications n'existent pas encore :
 * ce fichier permet de concevoir et d'éprouver les écrans en attendant.
 *
 * Chaque page affichant ces données porte un bandeau visible qui le
 * dit. Le jour où un service arrive, on remplace l'import par un appel
 * API et on retire le bandeau — rien d'autre ne bouge.
 *
 * Contexte tunisien assumé : immatriculations au format « 215 TU 4471 »,
 * montants en dinars, moyens de paiement locaux.
 */

export type EtatContrat = "actif" | "expire-bientot" | "expire";
export type EtatSinistre =
  | "declare"
  | "constat-en-cours"
  | "expertise-en-cours"
  | "validation-humaine"
  | "approuve"
  | "clos";

export interface Vehicule {
  id: string;
  immatriculation: string;
  marque: string;
  modele: string;
  annee: number;
  energie: string;
}

export interface Contrat {
  id: string;
  numero: string;
  vehicule: Vehicule;
  formule: string;
  garanties: string[];
  primeAnnuelle: number;
  franchise: number;
  debut: string;
  echeance: string;
  etat: EtatContrat;
  /** Jours restants avant échéance ; négatif si dépassée. */
  joursRestants: number;
}

export interface EtapeSinistre {
  libelle: string;
  date: string | null;
  /** Qui doit agir maintenant. Rend visible « qui a la main ». */
  acteur: "vous" | "solida" | "expert" | null;
  fait: boolean;
}

export interface Sinistre {
  id: string;
  reference: string;
  contratId: string;
  immatriculation: string;
  dateIncident: string;
  lieu: string;
  etat: EtatSinistre;
  resume: string;
  montantEstime: number | null;
  /** Vrai si l'évaluation vient du modèle de vision, pas d'un humain. */
  evaluationParIA: boolean;
  etapes: EtapeSinistre[];
}

export interface Document {
  id: string;
  nom: string;
  type: "attestation" | "contrat" | "quittance" | "constat" | "expertise";
  date: string;
  tailleKo: number;
  rattacheA: string;
}

export interface Paiement {
  id: string;
  libelle: string;
  montant: number;
  date: string;
  moyen: "D17" | "Flouci" | "Carte bancaire" | "Paymee";
  etat: "regle" | "en-attente" | "echoue";
  reference: string;
}

export interface Echeance {
  id: string;
  libelle: string;
  montant: number;
  dateLimite: string;
  joursRestants: number;
}

// ---------------------------------------------------------------

const peugeot: Vehicule = {
  id: "veh-1",
  immatriculation: "215 TU 4471",
  marque: "Peugeot",
  modele: "208",
  annee: 2021,
  energie: "Essence",
};

const clio: Vehicule = {
  id: "veh-2",
  immatriculation: "184 TU 9032",
  marque: "Renault",
  modele: "Clio",
  annee: 2018,
  energie: "Diesel",
};

export const contratsDemo: Contrat[] = [
  {
    id: "ctr-1",
    numero: "POL-2026-004471",
    vehicule: peugeot,
    formule: "Tous risques",
    garanties: [
      "Responsabilité civile",
      "Dommages tous accidents",
      "Bris de glace",
      "Vol & incendie",
      "Assistance 24/7",
    ],
    primeAnnuelle: 1240,
    franchise: 250,
    debut: "2026-03-15",
    echeance: "2027-03-14",
    etat: "actif",
    joursRestants: 214,
  },
  {
    id: "ctr-2",
    numero: "POL-2025-009032",
    vehicule: clio,
    formule: "Tiers étendu",
    garanties: ["Responsabilité civile", "Bris de glace", "Vol & incendie"],
    primeAnnuelle: 640,
    franchise: 400,
    debut: "2025-09-03",
    echeance: "2026-09-02",
    etat: "expire-bientot",
    joursRestants: 21,
  },
];

export const sinistresDemo: Sinistre[] = [
  {
    id: "sin-1",
    reference: "SIN-2026-0417",
    contratId: "ctr-1",
    immatriculation: "215 TU 4471",
    dateIncident: "2026-07-28",
    lieu: "Avenue Habib Bourguiba, Tunis",
    etat: "validation-humaine",
    resume: "Collision par l'avant droit avec un second véhicule, à l'arrêt.",
    montantEstime: 1005,
    evaluationParIA: true,
    etapes: [
      { libelle: "Sinistre déclaré", date: "2026-07-28", acteur: null, fait: true },
      { libelle: "Constat rempli et signé", date: "2026-07-28", acteur: null, fait: true },
      { libelle: "Photos transmises", date: "2026-07-29", acteur: null, fait: true },
      { libelle: "Évaluation des dégâts", date: "2026-07-30", acteur: null, fait: true },
      { libelle: "Validation par un expert", date: null, acteur: "expert", fait: false },
      { libelle: "Proposition d'indemnisation", date: null, acteur: "solida", fait: false },
      { libelle: "Règlement", date: null, acteur: "solida", fait: false },
    ],
  },
  {
    id: "sin-2",
    reference: "SIN-2025-0288",
    contratId: "ctr-2",
    immatriculation: "184 TU 9032",
    dateIncident: "2025-11-12",
    lieu: "Route de Sousse, Hammamet",
    etat: "clos",
    resume: "Bris de pare-brise par projection de gravillons.",
    montantEstime: 310,
    evaluationParIA: false,
    etapes: [
      { libelle: "Sinistre déclaré", date: "2025-11-12", acteur: null, fait: true },
      { libelle: "Devis du réparateur", date: "2025-11-14", acteur: null, fait: true },
      { libelle: "Accord de prise en charge", date: "2025-11-16", acteur: null, fait: true },
      { libelle: "Réparation effectuée", date: "2025-11-21", acteur: null, fait: true },
      { libelle: "Dossier clos", date: "2025-11-25", acteur: null, fait: true },
    ],
  },
];

export const documentsDemo: Document[] = [
  { id: "doc-1", nom: "Attestation d'assurance — 215 TU 4471", type: "attestation", date: "2026-03-15", tailleKo: 84, rattacheA: "POL-2026-004471" },
  { id: "doc-2", nom: "Contrat tous risques — 215 TU 4471", type: "contrat", date: "2026-03-15", tailleKo: 412, rattacheA: "POL-2026-004471" },
  { id: "doc-3", nom: "Quittance de prime 2026", type: "quittance", date: "2026-03-16", tailleKo: 96, rattacheA: "POL-2026-004471" },
  { id: "doc-4", nom: "Constat amiable — SIN-2026-0417", type: "constat", date: "2026-07-28", tailleKo: 248, rattacheA: "SIN-2026-0417" },
  { id: "doc-5", nom: "Rapport d'expertise — SIN-2026-0417", type: "expertise", date: "2026-07-30", tailleKo: 1180, rattacheA: "SIN-2026-0417" },
  { id: "doc-6", nom: "Attestation d'assurance — 184 TU 9032", type: "attestation", date: "2025-09-03", tailleKo: 82, rattacheA: "POL-2025-009032" },
];

export const paiementsDemo: Paiement[] = [
  { id: "pay-1", libelle: "Prime annuelle — 215 TU 4471", montant: 1240, date: "2026-03-15", moyen: "D17", etat: "regle", reference: "D17-8829104" },
  { id: "pay-2", libelle: "Prime annuelle — 184 TU 9032", montant: 640, date: "2025-09-03", moyen: "Flouci", etat: "regle", reference: "FLC-4471902" },
  { id: "pay-3", libelle: "Franchise — SIN-2025-0288", montant: 400, date: "2025-11-16", moyen: "Carte bancaire", etat: "regle", reference: "CB-9920481" },
];

export const echeancesDemo: Echeance[] = [
  { id: "ech-1", libelle: "Renouvellement — 184 TU 9032", montant: 665, dateLimite: "2026-09-02", joursRestants: 21 },
];

/** Formatage monétaire tunisien : le dinar se note à trois décimales. */
export const dinars = (montant: number) =>
  `${montant.toLocaleString("fr-TN", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} TND`;

export const dateFr = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });

export const dateCourte = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
