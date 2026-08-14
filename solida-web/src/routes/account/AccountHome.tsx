import { Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext";
import StatusPill from "@/components/ui/StatusPill";
import DemoNotice from "@/components/ui/DemoNotice";
import {
  contratsDemo,
  sinistresDemo,
  echeancesDemo,
  dinars,
  dateFr,
} from "@/data/demo/espaceClient";

const RACCOURCIS = [
  {
    to: "/espace-client/sinistres",
    titre: "Déclarer un sinistre",
    detail: "L'assistant remplit le constat avec vous",
    icon: "/icons/declarer.svg",
    principal: true,
  },
  {
    to: "/espace-client/attestation",
    titre: "Mon attestation",
    detail: "À présenter en cas de contrôle",
    icon: "/icons/souscrire.svg",
    principal: false,
  },
  {
    to: "/espace-client/documents",
    titre: "Mes documents",
    detail: "Contrats, quittances, rapports",
    icon: "/icons/garanties/bris-de-glace.svg",
    principal: false,
  },
];

/**
 * Accueil de l'espace client.
 *
 * Ordonné par urgence et non par thème : ce qui réclame une action
 * passe avant l'inventaire. Un tableau de bord qui ouvre sur des
 * statistiques oblige l'utilisateur à chercher lui-même ce qui le
 * concerne.
 */
const AccountHome = () => {
  const { user } = useAuth();

  const enCours = sinistresDemo.filter((s) => s.etat !== "clos");
  const aSurveiller = contratsDemo.filter((c) => c.etat !== "actif");
  const alertes = enCours.length + aSurveiller.length + echeancesDemo.length;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Bandeau d'accueil */}
      <section className="relative rounded-3xl overflow-hidden border border-ink-500 shadow-card mb-8">
        <img
          src="/illustrations/client-hero.svg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="relative z-10 p-7 md:p-10 lg:p-12">
          {/* Opacités pleines et non atténuées : sur ce bandeau, les
              petites tailles perdaient tout contraste dès qu'on les
              rendait translucides. */}
          <p className="text-brand-200 text-xs uppercase tracking-[0.16em] font-semibold mb-3">
            Espace personnel
          </p>

          <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
            Bonjour, {user?.fullName.split(" ")[0]}
          </h1>

          <p className="text-brand-100 md:text-lg max-w-xl">
            {alertes === 0
              ? "Tout est à jour. Rien ne demande votre attention aujourd'hui."
              : `${alertes} élément${alertes > 1 ? "s" : ""} demande${alertes > 1 ? "nt" : ""} votre attention.`}
          </p>

          <dl className="grid grid-cols-3 gap-6 mt-8 pt-6 border-t border-white/20 max-w-lg">
            {[
              ["Véhicules assurés", String(contratsDemo.length)],
              ["Sinistres en cours", String(enCours.length)],
              ["Documents", "6"],
            ].map(([libelle, valeur]) => (
              <div key={libelle}>
                <dt className="text-brand-200 text-[11px] uppercase tracking-wider">{libelle}</dt>
                <dd className="font-display text-2xl md:text-3xl font-bold text-white tabular mt-0.5">
                  {valeur}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Raccourcis */}
      <section aria-label="Actions rapides" className="grid md:grid-cols-3 gap-4 mb-10">
        {RACCOURCIS.map((r) => (
          <Link
            key={r.to}
            to={r.to}
            // min-w-0 sur l'élément de grille lui-même : sa valeur par
            // défaut (auto) l'empêche de descendre sous la largeur
            // min-content de son contenu, et il déborde de sa cellule.
            className={`card-border card-lift rounded-2xl p-5 flex items-center gap-4 group min-w-0
              ${r.principal ? "border-clay-500/40" : ""}`}
          >
            <span
              className={`size-12 flex-none rounded-xl flex items-center justify-center
                ${r.principal ? "bg-clay-500/12" : "bg-brand-100"}`}
            >
              <img src={r.icon} alt="" aria-hidden="true" className="size-6" />
            </span>

            {/* flex-1 en plus de min-w-0 : sans lui, le bloc se
                dimensionne sur son contenu et pousse la flèche hors
                de la carte sur écran étroit. */}
            <span className="min-w-0 flex-1">
              <span className="block text-paper font-semibold">{r.titre}</span>
              <span className="block text-paper-faint text-sm truncate">{r.detail}</span>
            </span>

            <span
              aria-hidden="true"
              className="ms-auto text-paper-faint group-hover:text-clay-500
                group-hover:translate-x-0.5 transition-all duration-300"
            >
              →
            </span>
          </Link>
        ))}
      </section>

      <DemoNotice service="Insurance + Claims" />

      {/* Ce qui demande une action */}
      <section aria-label="À traiter" className="mb-10">
        <h2 className="font-display text-xl font-semibold mb-4">À traiter</h2>

        <div className="flex flex-col gap-3">
          {echeancesDemo.map((e) => (
            <article
              key={e.id}
              className="card-border rounded-2xl p-5 flex items-start gap-4 flex-wrap
                border-l-4 border-l-amber-400"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                  <h3 className="text-paper font-semibold">{e.libelle}</h3>
                  <StatusPill ton="attention">
                    dans {e.joursRestants} jours
                  </StatusPill>
                </div>
                <p className="text-paper-muted text-sm">
                  À régler avant le {dateFr(e.dateLimite)} pour éviter une
                  interruption de garantie · <span className="tabular">{dinars(e.montant)}</span>
                </p>
              </div>

              <Link
                to="/espace-client/paiements"
                className="px-4 py-2.5 rounded-lg bg-clay-500 text-white text-sm font-medium
                  shadow-card hover:bg-clay-600 transition-all duration-300 flex-none"
              >
                Renouveler
              </Link>
            </article>
          ))}

          {enCours.map((s) => (
            <article
              key={s.id}
              className="card-border rounded-2xl p-5 flex items-start gap-4 flex-wrap
                border-l-4 border-l-brand-500"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                  <h3 className="text-paper font-semibold">Sinistre {s.reference}</h3>
                  <StatusPill ton="info">en cours d'examen</StatusPill>
                </div>
                <p className="text-paper-muted text-sm">
                  {s.resume} — la main est actuellement à{" "}
                  {s.etapes.find((e) => !e.fait)?.acteur === "vous"
                    ? "vous"
                    : "nos équipes"}
                  .
                </p>
              </div>

              <Link
                to="/espace-client/sinistres"
                className="px-4 py-2.5 rounded-lg border border-ink-500 text-sm text-paper-muted
                  hover:text-paper hover:border-brand-500 transition-colors duration-200 flex-none"
              >
                Suivre
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Contrats en un coup d'œil */}
      <section aria-label="Mes contrats">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="font-display text-xl font-semibold">Mes contrats</h2>
          <Link to="/espace-client/contrats" className="text-brand-500 text-sm hover:underline">
            Tout voir
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {contratsDemo.map((c) => (
            <Link
              key={c.id}
              to="/espace-client/contrats"
              className="card-border card-lift rounded-2xl p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold tabular">
                    {c.vehicule.immatriculation}
                  </p>
                  <p className="text-paper-faint text-sm">
                    {c.vehicule.marque} {c.vehicule.modele} · {c.vehicule.annee}
                  </p>
                </div>

                <StatusPill ton={c.etat === "actif" ? "succes" : "attention"}>
                  {c.etat === "actif" ? "Actif" : "Expire bientôt"}
                </StatusPill>
              </div>

              <div className="flex items-end justify-between gap-3 pt-3 border-t border-ink-500">
                <div>
                  <p className="text-paper-faint text-[11px] uppercase tracking-wider">Formule</p>
                  <p className="text-paper text-sm">{c.formule}</p>
                </div>
                <div className="text-right">
                  <p className="text-paper-faint text-[11px] uppercase tracking-wider">Échéance</p>
                  <p className="text-paper text-sm tabular">{dateFr(c.echeance)}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AccountHome;
