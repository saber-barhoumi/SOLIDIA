import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import BrandLogo from "@/components/ui/BrandLogo";
import type { RoleName } from "@/types/auth";

/**
 * Garde de route.
 *
 * ⚠️ Purement cosmétique. Elle empêche d'afficher une interface, pas
 * d'appeler l'API : n'importe qui peut modifier l'état du navigateur.
 * La véritable autorisation est côté .NET, sur
 * `[Authorize(Policy = Policies.AdminOnly)]`. Ne jamais s'appuyer
 * sur ce composant pour protéger une donnée.
 */
export function RequireRole({
  roles,
  children,
}: {
  /** Vide = simplement authentifié, quel que soit le rôle. */
  roles?: RoleName[];
  children: React.ReactNode;
}) {
  const { user, loading, hasRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-dvh flex-col-center gap-4 bg-ink-800">
        <div className="animate-pulse">
          <BrandLogo size={44} />
        </div>
        <p className="text-paper-faint text-sm">Vérification de votre session…</p>
      </div>
    );
  }

  if (!user) {
    // `state.from` permet de renvoyer l'utilisateur là où il allait
    // une fois connecté, au lieu de le déposer sur l'accueil.
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  }

  if (roles && roles.length > 0 && !hasRole(...roles)) {
    return <Navigate to="/acces-refuse" replace />;
  }

  return <>{children}</>;
}

export default RequireRole;
