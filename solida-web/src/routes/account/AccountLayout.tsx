import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "@/components/ui/BrandLogo";
import { useAuth } from "@/auth/AuthContext";
import { groupes, liensEspace } from "@/data/accountNav";

const initiales = (nom: string) =>
  nom.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

/**
 * Charpente de l'espace client : navigation latérale persistante à
 * gauche, contenu à droite.
 *
 * Persistante et non repliée dans un menu : l'utilisateur doit voir en
 * permanence qu'il peut atteindre son attestation ou déclarer un
 * sinistre. Ce sont précisément les deux gestes qu'il vient faire, et
 * les enfouir derrière un menu hamburger sur grand écran reviendrait à
 * les cacher.
 */
const AccountLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [tiroirOuvert, setTiroirOuvert] = useState(false);

  // Le tiroir mobile se referme à chaque navigation, sinon il masque la
  // page qu'on vient d'ouvrir.
  useEffect(() => setTiroirOuvert(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = tiroirOuvert ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [tiroirOuvert]);

  const seDeconnecter = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  if (!user) return null;

  return (
    <div className="min-h-dvh bg-ink-800 flex">
      {tiroirOuvert && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setTiroirOuvert(false)}
          className="fixed inset-0 z-30 bg-paper/25 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 z-40 h-dvh w-72 flex-none flex flex-col
          bg-ink-700 border-r border-ink-500 transition-transform duration-300
          ${tiroirOuvert ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="px-6 py-5 border-b border-ink-500">
          <Link to="/" className="inline-flex text-paper text-lg" aria-label="Retour au site SOLIDA">
            <BrandLogo />
          </Link>
          <p className="text-paper-faint text-xs uppercase tracking-[0.14em] mt-2">
            Espace client
          </p>
        </div>

        <nav aria-label="Navigation de l'espace client" className="flex-1 overflow-y-auto p-3">
          {groupes.map((groupe) => (
            <div key={groupe.cle} className="mb-5 last:mb-0">
              <p className="px-3 mb-2 text-[10px] uppercase tracking-[0.14em] text-paper-faint font-semibold">
                {groupe.titre}
              </p>

              <ul className="flex flex-col gap-0.5">
                {liensEspace
                  .filter((l) => l.groupe === groupe.cle)
                  .map((lien) => (
                    <li key={lien.path}>
                      <NavLink
                        to={lien.path}
                        end={lien.path === "/espace-client"}
                        className={({ isActive }) =>
                          `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                           transition-colors duration-200 ${
                             isActive
                               ? "bg-brand-100 text-brand-700 font-medium"
                               : "text-paper-muted hover:bg-ink-600 hover:text-paper"
                           }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-full bg-clay-500"
                              />
                            )}
                            <img src={lien.icon} alt="" aria-hidden="true" className="size-5 flex-none" />
                            <span className="flex-1 min-w-0 truncate">{lien.label}</span>
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-ink-500">
          <Link
            to="/espace-client/profil"
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-ink-600 transition-colors"
          >
            <span
              aria-hidden="true"
              className="size-9 flex-none rounded-full bg-brand-700 text-white
                flex items-center justify-center font-display font-bold text-sm"
            >
              {initiales(user.fullName)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-paper text-sm font-medium truncate">{user.fullName}</span>
              <span className="block text-paper-faint text-xs truncate">{user.email}</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={seDeconnecter}
            className="w-full mt-2 px-3 py-2.5 rounded-lg text-sm text-paper-muted
              border border-ink-500 hover:border-clay-500 hover:text-clay-400
              transition-colors duration-200"
          >
            Se déconnecter
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between gap-4
          px-5 py-3 bg-ink-700 border-b border-ink-500">
          <button
            type="button"
            onClick={() => setTiroirOuvert(true)}
            aria-label="Ouvrir le menu"
            className="size-10 rounded-lg border border-ink-500 flex flex-col items-center justify-center gap-1.5"
          >
            <span className="block h-0.5 w-5 bg-paper" />
            <span className="block h-0.5 w-5 bg-paper" />
          </button>

          <span className="text-paper"><BrandLogo size={26} /></span>
        </header>

        {/* La clé force le remontage à chaque changement d'onglet, ce
            qui rejoue l'animation d'entrée. */}
        <main key={pathname} className="page-enter flex-1 p-5 md:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AccountLayout;
