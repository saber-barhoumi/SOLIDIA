import { Link, useLocation } from "react-router-dom";
import { moduleByPath } from "@/data/adminModules";

/**
 * Écran des modules dont le microservice n'existe pas encore.
 *
 * Volontairement vide de données : afficher de faux contrats ou de
 * faux sinistres donnerait l'illusion d'un back office terminé, et le
 * jour de la soutenance la question « d'où viennent ces chiffres ? »
 * n'aurait pas de bonne réponse. On documente plutôt ce que le module
 * fera et ce qu'il faut construire pour l'ouvrir.
 */
const AdminModulePending = () => {
  const { pathname } = useLocation();
  const module = moduleByPath(pathname);

  if (!module) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="font-display text-3xl font-bold mb-3">Module introuvable</h1>
        <p className="text-paper-muted mb-6">
          Aucun module d'administration ne correspond à cette adresse.
        </p>
        <Link to="/admin" className="text-brand-500 font-medium hover:underline">
          Revenir au tableau de bord
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <header className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <img src={module.icon} alt="" aria-hidden="true" className="size-8" />
          <h1 className="font-display text-3xl md:text-4xl font-bold">{module.label}</h1>
        </div>
        <p className="text-paper-muted text-lg">{module.description}</p>
      </header>

      <div className="card-border rounded-2xl p-6 md:p-8">
        <div className="flex items-center gap-2 mb-4">
          <span className="size-2 rounded-full bg-amber-400" />
          <span className="text-amber-400 text-xs uppercase tracking-[0.14em] font-semibold">
            Microservice non implémenté
          </span>
        </div>

        <p className="text-paper mb-6">
          Ce module est prévu au cahier des charges, mais le microservice{" "}
          <strong className="font-semibold">{module.service}</strong> qui porte
          ses données n'a pas encore été développé.
        </p>

        <h2 className="text-paper font-semibold mb-3">Pour l'ouvrir</h2>
        <ol className="flex flex-col gap-2.5 text-paper-muted text-sm list-decimal ms-5 mb-6">
          <li>
            Créer les quatre projets{" "}
            <code className="text-xs bg-ink-600 px-1.5 py-0.5 rounded">
              {module.service.split(" + ")[0]}.API / .Application / .Domain / .Infrastructure
            </code>{" "}
            sur le modèle de <code className="text-xs bg-ink-600 px-1.5 py-0.5 rounded">Auth</code>.
          </li>
          <li>Déclarer son schéma PostgreSQL et générer la migration initiale.</li>
          <li>Exposer ses routes derrière l'API Gateway, protégées par une politique de rôle.</li>
          <li>Remplacer cet écran par le composant du module.</li>
        </ol>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin"
            className="px-4 py-2.5 rounded-lg bg-clay-500 text-white text-sm font-medium
              shadow-card hover:bg-clay-600 hover:shadow-card-hover transition-all duration-300"
          >
            Retour au tableau de bord
          </Link>
          <Link
            to="/admin/utilisateurs"
            className="px-4 py-2.5 rounded-lg border border-ink-500 text-sm text-paper-muted
              hover:text-paper hover:border-brand-500 transition-colors duration-200"
          >
            Voir un module opérationnel
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminModulePending;
