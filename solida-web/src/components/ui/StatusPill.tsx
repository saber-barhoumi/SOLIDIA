export type Ton = "neutre" | "succes" | "attention" | "alerte" | "info";

const TONS: Record<Ton, string> = {
  neutre: "border-ink-500 bg-ink-600 text-paper-muted",
  succes: "border-sage-400/40 bg-sage-400/12 text-sage-400",
  attention: "border-amber-400/40 bg-amber-400/12 text-amber-400",
  alerte: "border-clay-500/40 bg-clay-500/12 text-clay-400",
  info: "border-brand-500/40 bg-brand-500/12 text-brand-500",
};

/**
 * Étiquette d'état.
 *
 * La pastille colorée n'est pas décorative : elle double l'information
 * portée par le texte pour qu'un état se repère au survol de l'œil,
 * sans lecture. La couleur seule ne suffirait pas — le libellé reste
 * toujours présent, pour les daltonismes comme pour les lecteurs d'écran.
 */
const StatusPill = ({
  ton = "neutre",
  children,
  point = true,
}: {
  ton?: Ton;
  children: React.ReactNode;
  point?: boolean;
}) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5
      text-[11px] font-medium whitespace-nowrap ${TONS[ton]}`}
  >
    {point && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
    {children}
  </span>
);

export default StatusPill;
