/**
 * Types partagés du Front Office SOLIDA.
 * Les noms d'états reprennent ceux des entités du back .NET
 * (Claims.Domain / Insurance.Domain) pour éviter les traductions
 * hasardeuses lors du branchement sur l'API Gateway.
 */

export type Locale = "fr" | "ar" | "en";

export interface NavLink {
  label: string;
  href: string;
}

export interface HeroWord {
  text: string;
  iconPath: string;
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
  hint: string;
}

/** Une carte de la vitrine « Nos services ». */
export interface ServiceItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  badges: string[];
  /** Composant maquette rendu à la place d'une capture d'écran. */
  mockup: "dashboard" | "constat" | "expertise" | "attestation" | "soon";
  featured?: boolean;
  href?: string;
}

/** Moyen de paiement ou partenaire du bandeau défilant. */
export interface PartnerItem {
  name: string;
  kind: "paiement" | "institution";
}

export interface AdvantageItem {
  iconPath: string;
  title: string;
  description: string;
}

/** Une étape de la frise « Comment ça marche ». */
export interface ProcessStep {
  step: number;
  title: string;
  duration: string;
  summary: string;
  details: string[];
  iconPath: string;
}

/** Une garantie affichée avec son icône extrudée en 3D. */
export interface GuaranteeItem {
  name: string;
  svgPath: string;
  /** Facteur d'échelle appliqué à la géométrie extrudée. */
  scale: number;
  rotation: [number, number, number];
}

export interface ContactFormData {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export type SubmitState = "idle" | "sending" | "sent" | "error";
