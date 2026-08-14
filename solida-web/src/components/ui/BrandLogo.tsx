interface BrandLogoProps {
  /** Taille du bouclier en pixels. */
  size?: number;
  withWordmark?: boolean;
}

/**
 * Bouclier + coche. Le bouclier porte le vocabulaire de l'assurance,
 * la coche terracotta rappelle qu'un humain valide toujours ce que
 * l'IA propose. Inliné plutôt que chargé en <img> pour hériter de la
 * couleur du contexte et éviter une requête réseau au premier rendu.
 */
const BrandLogo = ({ size = 34, withWordmark = true }: BrandLogoProps) => (
  <span className="flex items-center gap-2.5">
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="flex-none"
    >
      <path
        d="M24 3 L43 11 V23 C43 35 35 42.5 24 46 C13 42.5 5 35 5 23 V11 Z"
        fill="#2F6EA8"
      />
      <path d="M24 3 L43 11 V23 C43 35 35 42.5 24 46 Z" fill="#1B3A5C" />
      <path
        d="M15.5 24.5 L21 30 L33 17"
        stroke="#E2825D"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>

    {withWordmark && (
      <span className="font-display font-bold tracking-tight leading-none">
        SOLIDA
      </span>
    )}
  </span>
);

export default BrandLogo;
