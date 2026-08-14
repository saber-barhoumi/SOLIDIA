import { Link } from "react-router-dom";
import BrandLogo from "@/components/ui/BrandLogo";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

const arguments_ = [
  ["8 min", "pour souscrire en ligne"],
  ["15 min", "pour déclarer un sinistre"],
  ["48 h", "pour un rapport d'expertise"],
];

/**
 * Gabarit commun aux écrans de connexion et d'inscription.
 *
 * Le panneau de droite disparaît sous `lg` : sur mobile, seul le
 * formulaire compte, et un visuel décoratif ne ferait que repousser
 * les champs sous la ligne de flottaison.
 */
const AuthLayout = ({ title, subtitle, children, footer }: AuthLayoutProps) => (
  <main className="min-h-dvh grid lg:grid-cols-[1fr_1.1fr]">
    {/* Formulaire */}
    <div className="flex flex-col justify-center px-5 sm:px-10 lg:px-16 py-10">
      <div className="w-full max-w-md mx-auto">
        <Link
          to="/"
          className="inline-flex text-paper text-xl mb-10 hover:opacity-80 transition-opacity"
          aria-label="Retour à l'accueil SOLIDA"
        >
          <BrandLogo />
        </Link>

        <h1 className="font-display font-bold text-3xl md:text-4xl mb-3">{title}</h1>
        <p className="text-paper-muted mb-8">{subtitle}</p>

        {children}

        <div className="mt-8 pt-6 border-t border-ink-500 text-sm text-paper-muted">
          {footer}
        </div>
      </div>
    </div>

    {/* Panneau de marque */}
    <aside className="hidden lg:flex relative overflow-hidden border-l border-ink-500 bg-ink-700">
      <img
        src="/illustrations/hero-bg.svg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
      />

      <div className="relative z-10 flex flex-col justify-between p-14 xl:p-20 w-full">
        <p className="hero-badge text-paper-muted text-xs uppercase tracking-[0.14em]">
          Assurance auto · Tunisie
        </p>

        <div className="max-w-lg">
          <p className="font-display text-3xl xl:text-4xl font-bold leading-tight mb-5">
            Souscrire, déclarer, être indemnisé — sans passer en agence.
          </p>
          <p className="text-paper-muted text-lg">
            Constat rempli par un assistant IA, expertise des dégâts à partir de
            photos, paiement en dinars.
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-6 pt-8 border-t border-ink-500">
          {arguments_.map(([valeur, libelle]) => (
            <div key={libelle}>
              <dt className="font-display text-2xl font-bold tabular">{valeur}</dt>
              <dd className="text-paper-faint text-sm leading-snug mt-1">{libelle}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  </main>
);

export default AuthLayout;
