import type { GuaranteeItem } from "@/types";

/**
 * Icônes affichées en 3D. Les SVG sont extrudés à la volée par
 * GuaranteeIcon3D — pas de fichier .glb à maintenir, et la couleur
 * suit le remplissage déclaré dans le SVG.
 */
export const guarantees: GuaranteeItem[] = [
  {
    name: "Responsabilité civile",
    svgPath: "/icons/garanties/responsabilite-civile.svg",
    scale: 1,
    rotation: [0, 0, 0],
  },
  {
    name: "Tous risques",
    svgPath: "/icons/garanties/tous-risques.svg",
    scale: 1,
    rotation: [0, 0, 0],
  },
  {
    name: "Bris de glace",
    svgPath: "/icons/garanties/bris-de-glace.svg",
    scale: 1,
    rotation: [0, 0, 0],
  },
  {
    name: "Vol & incendie",
    svgPath: "/icons/garanties/vol-incendie.svg",
    scale: 1,
    rotation: [0, 0, 0],
  },
  {
    name: "Assistance 24/7",
    svgPath: "/icons/garanties/assistance.svg",
    scale: 1,
    rotation: [0, 0, 0],
  },
];
