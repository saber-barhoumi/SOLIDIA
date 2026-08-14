import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

interface SectionTitleProps {
  title: string;
  eyebrow?: string;
}

/**
 * Titre de section : le badge descend, puis les mots du titre se
 * relèvent un à un avec une rotation sur l'axe X.
 */
const SectionTitle = ({ title, eyebrow }: SectionTitleProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      if (eyebrow) {
        gsap.fromTo(
          container.querySelector(".title-eyebrow"),
          { y: -50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: container.querySelector(".title-eyebrow"),
              start: "top 80%",
              once: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      gsap.fromTo(
        container.querySelectorAll(".title-word"),
        { y: 30, opacity: 0, rotateX: 90 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: container.querySelector(".title-word"),
            start: "top 80%",
            once: true,
            invalidateOnRefresh: true,
          },
        },
      );
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="flex flex-col items-center pb-16 md:pb-20 gap-5">
      {eyebrow && (
        <div className="hero-badge title-eyebrow text-paper-muted">
          <p className="text-xs md:text-sm uppercase tracking-[0.14em] font-medium">
            {eyebrow}
          </p>
        </div>
      )}

      {/* Le titre est découpé en mots pour l'animation. Les fragments sont
          masqués aux lecteurs d'écran et la phrase complète est portée par
          aria-label, sinon elle serait lue d'un seul tenant, sans espaces. */}
      <h2
        className="font-semibold text-center max-w-4xl text-[length:var(--text-title)]"
        aria-label={title}
      >
        {title.split(" ").map((word, index) => (
          <span
            key={`${word}-${index}`}
            aria-hidden="true"
            className="title-word inline-block mr-3"
          >
            {word}
          </span>
        ))}
      </h2>
    </div>
  );
};

export default SectionTitle;
