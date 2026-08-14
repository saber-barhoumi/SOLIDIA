import { useEffect, useRef, useState } from "react";

/**
 * Signale si un élément est visible (ou sur le point de l'être).
 *
 * Sert à geler les scènes 3D hors écran. Sans cela, les sept canvas de
 * la page continuent de rendre en boucle pendant tout le défilement,
 * même ceux situés à des milliers de pixels sous le viewport — c'est
 * la cause principale des à-coups au scroll.
 *
 * `rootMargin` déclenche un peu avant l'entrée réelle, pour que la
 * scène ait déjà une image prête quand elle arrive à l'écran.
 */
export function useInViewport<T extends HTMLElement>(rootMargin = "300px") {
  const ref = useRef<T>(null);

  // Volontairement `true` au départ : si l'observateur ne répond jamais
  // (navigateur trop ancien, onglet non composé, extension qui bride
  // l'API), on retombe sur le comportement d'avant — une scène qui
  // tourne en continu — et jamais sur un canvas vide. Un défaut à
  // `false` transformerait la moindre défaillance en page cassée.
  const [inViewport, setInViewport] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, inViewport };
}

export default useInViewport;
