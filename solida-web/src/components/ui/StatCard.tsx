import CountUp from "react-countup";

export type StatTon = "neutre" | "succes" | "attention" | "alerte" | "info";

const ACCENTS: Record<StatTon, string> = {
  neutre: "from-brand-500/0 via-brand-500/60 to-brand-500/0",
  succes: "from-sage-400/0 via-sage-400/70 to-sage-400/0",
  attention: "from-amber-400/0 via-amber-400/70 to-amber-400/0",
  alerte: "from-clay-500/0 via-clay-500/70 to-clay-500/0",
  info: "from-brand-500/0 via-brand-500/70 to-brand-500/0",
};

const TEXTES: Record<StatTon, string> = {
  neutre: "text-paper",
  succes: "text-sage-400",
  attention: "text-amber-400",
  alerte: "text-clay-400",
  info: "text-brand-500",
};

interface StatCardProps {
  libelle: string;
  valeur: number | string;
  precision?: string;
  ton?: StatTon;
  icon?: string;
  suffix?: string;
}

/**
 * Carte d'indicateur pour les tableaux de bord admin.
 *
 * Le filet dégradé en tête de carte porte la couleur du signal — c'est
 * la seule touche colorée, le reste de la carte reste sobre pour que
 * l'accent garde son poids. Le chiffre s'anime à l'entrée en vue
 * (uniquement si numérique) : un compteur qui se pose de zéro capte
 * l'œil sans nécessiter de justification supplémentaire.
 */
const StatCard = ({ libelle, valeur, precision, ton = "neutre", icon, suffix = "" }: StatCardProps) => (
  <div className="relative card-border card-lift rounded-2xl p-6 overflow-hidden">
    <span
      aria-hidden="true"
      className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${ACCENTS[ton]}`}
    />

    <div className="flex items-start justify-between gap-3 mb-3">
      <p className="text-paper-faint text-xs uppercase tracking-[0.12em] font-medium">{libelle}</p>
      {icon && (
        <span className="size-9 flex-none rounded-xl bg-ink-600 flex items-center justify-center">
          <img src={icon} alt="" aria-hidden="true" className="size-5 opacity-80" />
        </span>
      )}
    </div>

    <p className={`font-display text-4xl font-bold tabular tracking-tight ${TEXTES[ton]}`}>
      {typeof valeur === "number" ? (
        <CountUp end={valeur} suffix={suffix} duration={1.1} enableScrollSpy scrollSpyOnce />
      ) : (
        valeur
      )}
    </p>

    {precision && <p className="text-paper-faint text-sm mt-1.5 leading-snug">{precision}</p>}
  </div>
);

export default StatCard;
