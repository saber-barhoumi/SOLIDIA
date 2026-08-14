import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Recalcule les positions ScrollTrigger après les changements de layout
 * tardifs (polices, images, montages 3D) qui décalent sinon les animations.
 */
export function useScrollTriggerRefresh() {
  useEffect(() => {
    let cancelled = false;

    const refresh = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    void fontsReady.then(() => {
      refresh();
      requestAnimationFrame(() => requestAnimationFrame(refresh));
    });

    const onLoad = () => refresh();
    window.addEventListener("load", onLoad);

    document.querySelectorAll("img").forEach((img) => {
      if (!img.complete) img.addEventListener("load", refresh, { once: true });
    });

    const timers = [300, 800, 1600].map((ms) => window.setTimeout(refresh, ms));

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      timers.forEach(clearTimeout);
    };
  }, []);
}

export default useScrollTriggerRefresh;
