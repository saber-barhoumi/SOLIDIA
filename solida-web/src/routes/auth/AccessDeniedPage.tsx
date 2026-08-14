import { Link } from "react-router-dom";
import BrandLogo from "@/components/ui/BrandLogo";
import { useAuth } from "@/auth/AuthContext";

/** Compte authentifié mais sans le rôle requis. */
const AccessDeniedPage = () => {
  const { user } = useAuth();

  return (
    <main className="min-h-dvh flex-col-center px-5 text-center gap-6">
      <Link to="/" className="text-paper text-xl" aria-label="Accueil SOLIDA">
        <BrandLogo />
      </Link>

      <div className="max-w-md">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">Accès refusé</h1>
        <p className="text-paper-muted">
          Votre compte ne dispose pas des droits nécessaires pour ouvrir cette
          page. L'accès au back office est réservé aux comptes portant le rôle{" "}
          <strong className="text-paper font-semibold">Admin</strong>.
        </p>

        {user && (
          <p className="text-paper-faint text-sm mt-4">
            Connecté en tant que {user.email} — rôle
            {user.roles.length > 1 ? "s" : ""} : {user.roles.join(", ")}.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        <Link
          to="/"
          className="px-5 py-3 rounded-lg bg-clay-500 text-white font-medium shadow-card
            hover:bg-clay-600 hover:shadow-card-hover transition-all duration-300"
        >
          Retour à l'accueil
        </Link>
        <Link
          to="/connexion"
          className="px-5 py-3 rounded-lg border border-ink-500 text-paper-muted
            hover:text-paper hover:border-brand-500 transition-colors duration-200"
        >
          Changer de compte
        </Link>
      </div>
    </main>
  );
};

export default AccessDeniedPage;
