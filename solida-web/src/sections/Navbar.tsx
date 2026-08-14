import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { navLinks } from "@/data/navigation";
import BrandLogo from "@/components/ui/BrandLogo";
import { useAuth } from "@/auth/AuthContext";

/**
 * La barre se replie quand on descend et réapparaît dès qu'on remonte —
 * sur une page longue, ça rend la navigation accessible sans occuper
 * l'écran en permanence.
 */
const Navbar = () => {
  const { user, hasRole } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 10);
      setVisible(currentScrollY < lastScrollY || currentScrollY < 10);
      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Le menu mobile ne doit jamais rester ouvert derrière la page.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={`navbar ${scrolled ? "scrolled" : "not-scrolled"} md:translate-y-0 transition-transform duration-300 ${
        visible ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="inner">
        <a href="#hero" className="logo" aria-label="SOLIDA — accueil">
          <BrandLogo />
        </a>

        <nav className="desktop" aria-label="Navigation principale">
          <ul>
            {navLinks.map(({ href, label }) => (
              <li key={label}>
                <a href={href} className="group">
                  <span>{label}</span>
                  <span className="underline" />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* Le lien back office n'apparaît que pour un compte Admin.
                  Ce n'est qu'un confort d'affichage : la route et l'API
                  restent protégées indépendamment. */}
              {hasRole("Admin") && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex px-4 py-2.5 rounded-lg border border-ink-500
                    text-sm text-paper-muted hover:text-paper hover:border-brand-500
                    transition-colors duration-200"
                >
                  Back office
                </Link>
              )}

              <Link
                to="/espace-client"
                className="hidden sm:flex items-center gap-2.5 group"
                title={`${user.email} — mon espace`}
              >
                <span
                  aria-hidden="true"
                  className="size-9 rounded-full bg-brand-700 text-white flex items-center
                    justify-center font-display font-bold text-xs"
                >
                  {user.fullName
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
                <span className="text-sm text-paper-muted group-hover:text-paper transition-colors">
                  {user.fullName.split(" ")[0]}
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/connexion"
                className="hidden sm:inline-flex px-4 py-2.5 rounded-lg text-sm text-paper-muted
                  hover:text-paper transition-colors duration-200"
              >
                Connexion
              </Link>

              <Link to="/inscription" className="quote-btn group hidden sm:flex">
                <div className="inner">
                  <span>Créer un compte</span>
                </div>
              </Link>
            </>
          )}

          <button
            type="button"
            className="lg:hidden size-10 rounded-lg border border-ink-500 bg-ink-700 flex flex-col items-center justify-center gap-1.5"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            <span
              className={`block h-0.5 w-5 bg-paper transition-transform duration-300 ${
                menuOpen ? "translate-y-1 rotate-45" : ""
              }`}
            />
            <span
              className={`block h-0.5 w-5 bg-paper transition-transform duration-300 ${
                menuOpen ? "-translate-y-1 -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <nav
        className={`lg:hidden overflow-hidden transition-all duration-300 ${
          menuOpen ? "max-h-96 mt-4" : "max-h-0"
        }`}
        aria-label="Navigation mobile"
      >
        <ul className="flex flex-col gap-1 bg-ink-700 border border-ink-500 rounded-xl p-2">
          {navLinks.map(({ href, label }) => (
            <li key={label}>
              <a
                href={href}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-3 rounded-lg text-paper-muted hover:bg-ink-600 hover:text-paper transition-colors"
              >
                {label}
              </a>
            </li>
          ))}
          <li className="border-t border-ink-500 mt-1 pt-1">
            {user ? (
              <>
                {hasRole("Admin") && (
                  <Link
                    to="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-3 rounded-lg text-paper-muted hover:bg-ink-600 hover:text-paper transition-colors"
                  >
                    Back office
                  </Link>
                )}
                <Link
                  to="/espace-client"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-3 rounded-lg text-paper-muted hover:bg-ink-600 hover:text-paper transition-colors"
                >
                  Mon espace
                </Link>
                <span className="block px-4 py-2 text-paper-faint text-xs truncate">
                  {user.email}
                </span>
              </>
            ) : (
              <>
                <Link
                  to="/connexion"
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-3 rounded-lg text-paper-muted hover:bg-ink-600 hover:text-paper transition-colors"
                >
                  Connexion
                </Link>
                <Link
                  to="/inscription"
                  onClick={() => setMenuOpen(false)}
                  className="block mt-1 px-4 py-3 rounded-lg bg-clay-500 text-white text-center font-medium"
                >
                  Créer un compte
                </Link>
              </>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
