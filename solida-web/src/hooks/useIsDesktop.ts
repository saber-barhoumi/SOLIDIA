import { useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Vrai au-delà du point de rupture `md` de Tailwind.
 *
 * À utiliser pour **ne pas monter** les scènes 3D sur mobile. Les
 * masquer en CSS (`hidden md:block`) ne suffit pas : React monte quand
 * même le composant, react-three-fiber crée son contexte WebGL, et le
 * téléphone paie sept contextes qu'il n'affichera jamais.
 */
export const useIsDesktop = () => {
  const isDesktop = useMediaQuery({ query: "(min-width: 768px)" });

  useEffect(() => {
    // Monter / démonter les canvas change la hauteur des sections.
    ScrollTrigger.refresh();
  }, [isDesktop]);

  return isDesktop;
};

export default useIsDesktop;
