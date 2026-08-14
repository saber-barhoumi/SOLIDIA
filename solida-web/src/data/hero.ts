import type { HeroWord, StatItem } from "@/types";

/**
 * Le défileur reprend les 4 moments du parcours client.
 * La liste est doublée : l'animation CSS `wordSlider` avance par
 * paliers de 12,5 % et a donc besoin de 8 entrées pour boucler
 * sans saut visible.
 */
const cycle: HeroWord[] = [
  { text: "Souscrire", iconPath: "/icons/souscrire.svg" },
  { text: "Déclarer", iconPath: "/icons/declarer.svg" },
  { text: "Expertiser", iconPath: "/icons/expertiser.svg" },
  { text: "Indemniser", iconPath: "/icons/indemniser.svg" },
];

export const heroWords: HeroWord[] = [...cycle, ...cycle];

export const stats: StatItem[] = [
  {
    value: 100,
    suffix: "%",
    label: "du parcours en ligne",
    hint: "Souscription, paiement et attestation sans passer en agence",
  },
  {
    value: 15,
    suffix: " min",
    label: "pour déclarer un sinistre",
    hint: "L'assistant IA remplit le constat à votre place",
  },
  {
    value: 48,
    suffix: "h",
    label: "pour un rapport d'expertise",
    hint: "À partir de photos, sans déplacement d'expert",
  },
  {
    value: 3,
    suffix: "",
    label: "langues disponibles",
    hint: "Français, arabe et anglais — RTL compris",
  },
];
