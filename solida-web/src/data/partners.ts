import type { PartnerItem } from "@/types";

/**
 * Bandeau défilant des moyens de paiement acceptés.
 *
 * Volontairement rendu en typographie plutôt qu'avec les logos
 * officiels : reproduire une marque déposée sur un projet de
 * démonstration engage inutilement. Remplacez par les logos fournis
 * par chaque partenaire une fois les conventions signées.
 */
export const partners: PartnerItem[] = [
  { name: "D17", kind: "paiement" },
  { name: "Flouci", kind: "paiement" },
  { name: "Paymee", kind: "paiement" },
  { name: "Konnect", kind: "paiement" },
  { name: "Visa", kind: "paiement" },
  { name: "Mastercard", kind: "paiement" },
  { name: "e-DINAR", kind: "paiement" },
  { name: "Monétique Tunisie", kind: "institution" },
  { name: "La Poste Tunisienne", kind: "institution" },
  { name: "Code des Assurances", kind: "institution" },
  { name: "INPDP", kind: "institution" },
];
