import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "@/components/ui/BrandLogo";
import { useAuth } from "@/auth/AuthContext";
import { adminModules } from "@/data/adminModules";

/** Deux lettres tirées du nom, pour la pastille du compte. */
const initiales = (nom: string) =>
  nom
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOuvert, setMenuOuvert] = useState(false);

  const deconnexion = async () => {
    await logout();
    navigate("/connexion", { replace: true });
  };

  return (
    <div className="min-h-dvh bg-ink-800 flex">
      {/* Voile de fermeture du tiroir mobile */}
      {menuOuvert && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setMenuOuvert(false)}
          className="fixed inset-0 z-30 bg-paper/20 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Navigation latérale */}
      <aside
        className={`fixed lg:sticky top-0 z-40 h-dvh w-72 flex-none flex flex-col
          bg-ink-700 border-r border-ink-500 transition-transform duration-300
          ${menuOuvert ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="px-6 py-5 border-b border-ink-500">
          <Link to="/" className="inline-flex text-paper text-lg" aria-label="Retour au site">
            <BrandLogo />
          </Link>
          <p className="text-paper-faint text-xs uppercase tracking-[0.14em] mt-2">
            Back office
          </p>
        </div>

        <nav aria-label="Modules d'administration" className="flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-0.5">
            {adminModules.map((module) => (
              <li key={module.id}>
                <NavLink
                  to={module.path}
                  end={module.path === "/admin"}
                  onClick={() => setMenuOuvert(false)}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors duration-200 ${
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
                      <img src={module.icon} alt="" aria-hidden="true" className="size-5 flex-none" />
                      <span className="flex-1 min-w-0 truncate">{module.label}</span>

                      {/* Signale les écrans dont le microservice n'existe pas
                          encore, pour ne pas laisser croire qu'ils sont branchés. */}
                      {module.status === "a-venir" && (
                        <span
                          className="text-[9px] uppercase tracking-wider text-paper-faint
                            border border-ink-500 rounded px-1.5 py-0.5 flex-none"
                          title="Microservice non encore implémenté"
                        >
                          à venir
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-3 border-t border-ink-500">
          <div className="flex items-center gap-3 px-3 py-2">
            <span
              aria-hidden="true"
              className="size-9 flex-none rounded-full bg-brand-700 text-white
                flex items-center justify-center font-display font-bold text-sm"
            >
              {initiales(user?.fullName ?? "?")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-paper text-sm font-medium truncate">
                {user?.fullName}
              </span>
              <span className="block text-paper-faint text-xs truncate">{user?.email}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={deconnexion}
            className="w-full mt-2 px-3 py-2.5 rounded-lg text-sm text-paper-muted
              border border-ink-500 hover:border-clay-500 hover:text-clay-400
              transition-colors duration-200"
          >
            Se déconnecter
          </button>
        </div>
      </aside>

      {/* Zone de contenu */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between gap-4
          px-5 py-3 bg-ink-700 border-b border-ink-500">
          <button
            type="button"
            onClick={() => setMenuOuvert(true)}
            aria-label="Ouvrir le menu"
            className="size-10 rounded-lg border border-ink-500 flex flex-col items-center justify-center gap-1.5"
          >
            <span className="block h-0.5 w-5 bg-paper" />
            <span className="block h-0.5 w-5 bg-paper" />
          </button>

          <span className="text-paper">
            <BrandLogo size={26} />
          </span>
        </header>

        <main key={pathname} className="page-enter flex-1 p-5 md:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
