import { useRef } from "react";
import type { ProcessStep } from "@/types";
import "@/styles/glow-card.css";

interface GlowCardProps {
  step: ProcessStep;
  children?: React.ReactNode;
}

/**
 * Carte de la frise. Le curseur pilote l'angle du dégradé conique de
 * la bordure : on convertit la position de la souris relative au
 * centre en degrés (atan2), et on l'écrit dans la variable CSS --start.
 */
const GlowCard = ({ step, children }: GlowCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const mouseX = e.clientX - rect.left - rect.width / 2;
    const mouseY = e.clientY - rect.top - rect.height / 2;

    let angle = Math.atan2(mouseY, mouseX) * (180 / Math.PI);
    angle = (angle + 360) % 360;

    card.style.setProperty("--start", String(angle + 60));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className="card card-border timeline-card rounded-2xl p-8 md:p-10"
    >
      <div className="glow" />

      <div className="flex items-baseline gap-3 mb-5">
        <span className="font-display text-clay-400 text-5xl font-bold tabular leading-none">
          {String(step.step).padStart(2, "0")}
        </span>
        <span className="text-paper-faint text-sm uppercase tracking-widest">
          {step.duration}
        </span>
      </div>

      <p className="text-paper-muted text-lg">{step.summary}</p>

      {children}
    </div>
  );
};

export default GlowCard;
