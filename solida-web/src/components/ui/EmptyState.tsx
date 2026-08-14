import { Link } from "react-router-dom";

interface EmptyStateProps {
  illustration: string;
  titre: string;
  description: string;
  action?: { libelle: string; to: string };
}

/**
 * État vide.
 *
 * Trois choses obligatoires : dire ce qui est vide, pourquoi ce n'est
 * pas une anomalie, et proposer la seule action qui a du sens. Un écran
 * vide sans issue laisse l'utilisateur croire à une panne.
 */
const EmptyState = ({ illustration, titre, description, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center text-center py-14 px-6">
    <img
      src={illustration}
      alt=""
      aria-hidden="true"
      className="w-64 max-w-full h-auto mb-7 select-none"
      draggable={false}
    />

    <h3 className="font-display text-xl font-semibold mb-2">{titre}</h3>
    <p className="text-paper-muted max-w-sm leading-relaxed">{description}</p>

    {action && (
      <Link
        to={action.to}
        className="mt-7 px-5 py-3 rounded-lg bg-clay-500 text-white text-sm font-medium
          shadow-card hover:bg-clay-600 hover:shadow-card-hover active:translate-y-px
          transition-all duration-300"
      >
        {action.libelle}
      </Link>
    )}
  </div>
);

export default EmptyState;
