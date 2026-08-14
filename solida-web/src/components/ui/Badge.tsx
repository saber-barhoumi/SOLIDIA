interface BadgeProps {
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "ai";
}

/**
 * `tone="ai"` sert exclusivement à signaler un contenu produit par
 * l'IA et non encore validé par un humain. Ne pas le détourner pour
 * de la décoration : c'est un signal, pas un style.
 */
const Badge = ({ children, tone = "neutral" }: BadgeProps) => {
  const tones = {
    neutral: "border-ink-500 bg-ink-600 text-paper-muted",
    accent: "border-clay-500/40 bg-clay-500/12 text-clay-400",
    ai: "border-sage-400/40 bg-sage-400/12 text-sage-400",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide ${tones[tone]}`}
    >
      {tone === "ai" && <span className="size-1.5 rounded-full bg-sage-400" />}
      {children}
    </span>
  );
};

export default Badge;
