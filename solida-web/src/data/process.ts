import type { ProcessStep } from "@/types";

/**
 * La frise « Comment ça marche ». L'ordre est celui du parcours réel,
 * ce qui justifie la numérotation : chaque étape dépend de la précédente.
 */
export const processSteps: ProcessStep[] = [
  {
    step: 1,
    title: "Vous souscrivez",
    duration: "≈ 8 minutes",
    summary:
      "Un formulaire, une carte grise photographiée, trois formules comparées côte à côte. Aucun rendez-vous, aucun dossier papier.",
    iconPath: "/icons/souscrire.svg",
    details: [
      "Saisie du véhicule assistée par lecture de la carte grise.",
      "Comparaison des formules avec le détail des plafonds et franchises.",
      "Paiement en dinars via D17, Flouci, Paymee, Konnect ou carte bancaire.",
    ],
  },
  {
    step: 2,
    title: "Vous êtes couvert immédiatement",
    duration: "instantané",
    summary:
      "L'attestation temporaire est émise dès la demande validée, sans attendre l'édition du contrat définitif.",
    iconPath: "/icons/indemniser.svg",
    details: [
      "Attestation numérique valable 10 à 15 jours, avec QR de vérification.",
      "Invalidation automatique par tâche planifiée si le paiement n'aboutit pas.",
      "Contrat définitif et quittance déposés dans l'espace client une fois le règlement confirmé.",
    ],
  },
  {
    step: 3,
    title: "En cas d'accident, l'assistant prend le relais",
    duration: "≈ 15 minutes",
    summary:
      "Sur le lieu de l'accident, vous répondez à l'assistant en français ou en arabe, à l'écrit ou à la voix. Il rédige le constat.",
    iconPath: "/icons/declarer.svg",
    details: [
      "Questions du constat amiable tunisien posées dans l'ordre officiel.",
      "Croquis et circonstances reconstitués à partir de vos réponses.",
      "PDF bilingue généré, relu par vous, puis signé électroniquement.",
    ],
  },
  {
    step: 4,
    title: "Les dégâts sont évalués sur photos",
    duration: "< 48 heures",
    summary:
      "Plus d'expert à faire venir pour les cas courants : le modèle de vision identifie les pièces touchées et chiffre la réparation.",
    iconPath: "/icons/expertiser.svg",
    details: [
      "Détection des pièces endommagées et pourcentage de dégât par pièce.",
      "Arbitrage réparation ou remplacement selon un seuil paramétré par l'assureur.",
      "Chiffrage en dinars sur la base du barème des pièces du marché tunisien.",
      "Rapport d'expertise soumis à validation humaine avant envoi.",
    ],
  },
  {
    step: 5,
    title: "Vous êtes indemnisé",
    duration: "suivi en temps réel",
    summary:
      "Le dossier avance sous vos yeux. Un expert n'intervient que sur les cas que l'IA ne sait pas trancher seule.",
    iconPath: "/icons/indemniser.svg",
    details: [
      "Chaque changement d'état est horodaté et notifié par e-mail et SMS.",
      "Affectation d'un expert humain pour les sinistres hors périmètre du modèle.",
      "Règlement et clôture du dossier consultables dans l'espace client.",
    ],
  },
];
