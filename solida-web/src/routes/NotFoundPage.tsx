import { Link, useLocation } from "react-router-dom";
import BrandLogo from "@/components/ui/BrandLogo";
import { useAuth } from "@/auth/AuthContext";
import { landingFor } from "@/auth/AuthContext";

/**
 * Page 404.
 *
 * Auparavant toute URL inconnue redirigeait silencieusement vers
 * l'accueil : l'utilisateur ne comprenait pas pourquoi son lien
 * n'aboutissait pas, et une faute de frappe dans une route passait
 * inaperçue en développement.
 */
const NotFoundPage = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();

  return (
    <main className="min-h-dvh flex-col-center px-5 text-center gap-6">
      <Link to="/" className="text-paper text-xl" aria-label="Accueil SOLIDA">
        <BrandLogo />
      </Link>

      <div className="max-w-md">
        <p className="font-display text-6xl md:text-7xl font-bold text-clay-400 mb-4 tabular">
          404
        </p>
        <h1 className="font-display text-2xl md:text-3xl font-bold mb-3">Page introuvable</h1>
        <p className="text-paper-muted">
          Aucune page ne correspond à{" "}
          <code className="text-sm bg-ink-600 px-1.5 py-0.5 rounded break-all">{pathname}</code>.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        <Link
          to="/"
          className="px-5 py-3 rounded-lg bg-clay-500 text-white font-medium shadow-card
            hover:bg-clay-600 hover:shadow-card-hover transition-all duration-300"
        >
          Retour à l'accueil
        </Link>

        {user && (
          <Link
            to={landingFor(user)}
            className="px-5 py-3 rounded-lg border border-ink-500 text-paper-muted
              hover:text-paper hover:border-brand-500 transition-colors duration-200"
          >
            Mon espace
          </Link>
        )}
      </div>
    </main>
  );
};

export default NotFoundPage;
