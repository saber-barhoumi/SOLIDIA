import type { ServiceItem } from "@/types";

/**
 * Les cartes de la vitrine. `featured: true` occupe la grande colonne
 * de gauche, les autres se rangent dans la colonne de droite —
 * même disposition que le gabarit d'origine.
 */
export const services: ServiceItem[] = [
  {
    id: "souscription",
    title: "Souscrire son contrat sans quitter son salon",
    tagline: "Souscription & renouvellement",
    description:
      "Renseignez votre véhicule, comparez les formules, payez en dinars avec D17, Flouci ou votre carte bancaire. Votre attestation temporaire est générée dans la foulée, valable le temps que le contrat définitif soit édité.",
    badges: ["Paiement TND", "Attestation immédiate", "Rappel avant échéance"],
    mockup: "dashboard",
    featured: true,
    href: "/service/souscription",
  },
  {
    id: "attestation",
    title: "Attestation numérique temporaire",
    tagline: "Couverture immédiate",
    description:
      "Valable 10 à 15 jours, présentable depuis le téléphone. Elle s'invalide toute seule si le paiement n'aboutit pas dans le délai.",
    badges: ["10–15 jours", "QR vérifiable"],
    mockup: "attestation",
    href: "/service/attestation",
  },
  {
    id: "espace-client",
    title: "Espace client & documents",
    tagline: "Tout au même endroit",
    description:
      "Contrats, quittances, constats et rapports d'expertise regroupés, avec notifications e-mail et SMS à chaque étape.",
    badges: ["Multi-véhicules", "Notifications"],
    mockup: "soon",
    href: "/service/espace-client",
  },
  {
    id: "constat",
    title: "Le constat amiable rempli par l'assistant IA",
    tagline: "Déclaration de sinistre",
    description:
      "Juste après l'accident, l'assistant vous pose les questions du constat amiable tunisien — à l'écrit ou à la voix. Il en tire un JSON structuré, remplit le PDF officiel bilingue et vous le renvoie signé électroniquement. Fini le formulaire papier rempli sur le capot.",
    badges: ["Chat & voix", "PDF officiel", "Bilingue AR/FR"],
    mockup: "constat",
    featured: true,
    href: "/service/constat",
  },
  {
    id: "expertise",
    title: "Expertise des dégâts à partir de photos",
    tagline: "Vision par ordinateur",
    description:
      "Vous photographiez le véhicule, le modèle détecte les pièces touchées, estime un pourcentage de dégât par pièce et tranche entre réparation et remplacement.",
    badges: ["YOLOv8", "Coûts en TND"],
    mockup: "expertise",
    href: "/service/expertise",
  },
  {
    id: "suivi",
    title: "Suivi du dossier jusqu'au règlement",
    tagline: "Transparence",
    description:
      "Chaque changement d'état du sinistre est horodaté et notifié. Vous savez toujours qui a la main sur votre dossier.",
    badges: ["Temps réel"],
    mockup: "soon",
    href: "/service/suivi",
  },
];

export const featuredServices = services.filter((s) => s.featured);
export const secondaryServices = services.filter((s) => !s.featured);
