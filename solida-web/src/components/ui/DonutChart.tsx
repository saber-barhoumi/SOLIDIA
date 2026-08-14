export interface DonutSegment {
  label: string;
  value: number;
  /** Jeton de couleur CSS, ex. "var(--color-brand-500)". */
  color: string;
}

interface DonutChartProps {
  data: DonutSegment[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: number | string;
}

/**
 * Anneau de répartition, dessiné à la main en SVG.
 *
 * Chaque segment est un arc de cercle découpé via strokeDasharray — pas
 * de bibliothèque de graphiques pour un seul anneau à cinq valeurs. Les
 * segments partent de midi (rotation -90°) et s'enchaînent dans l'ordre
 * de `data`, sans espace entre eux pour rester lisible à cette taille.
 */
const DonutChart = ({ data, size = 176, thickness = 24, centerLabel, centerValue }: DonutChartProps) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  const rayon = (size - thickness) / 2;
  const circonference = 2 * Math.PI * rayon;

  let cumul = 0;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-label="Graphique de répartition">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={rayon}
        fill="none"
        stroke="var(--color-ink-600)"
        strokeWidth={thickness}
      />

      {total > 0 &&
        data
          .filter((d) => d.value > 0)
          .map((d) => {
            const fraction = d.value / total;
            const longueur = fraction * circonference;
            const decalage = -cumul;
            cumul += longueur;

            return (
              <circle
                key={d.label}
                cx={size / 2}
                cy={size / 2}
                r={rayon}
                fill="none"
                stroke={d.color}
                strokeWidth={thickness}
                strokeDasharray={`${longueur} ${circonference - longueur}`}
                strokeDashoffset={decalage}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ transition: "stroke-dasharray 0.6s ease-out" }}
              />
            );
          })}

      {(centerLabel || centerValue !== undefined) && (
        <g textAnchor="middle" fill="var(--color-paper)">
          {centerValue !== undefined && (
            <text
              x={size / 2}
              y={size / 2 - (centerLabel ? 4 : -6)}
              fontSize={size * 0.19}
              fontWeight="700"
              fontFamily="var(--font-display)"
            >
              {centerValue}
            </text>
          )}
          {centerLabel && (
            <text
              x={size / 2}
              y={size / 2 + size * 0.13}
              fontSize={size * 0.065}
              fill="var(--color-paper-faint)"
              style={{ textTransform: "uppercase", letterSpacing: "0.08em" }}
            >
              {centerLabel}
            </text>
          )}
        </g>
      )}
    </svg>
  );
};

export default DonutChart;
