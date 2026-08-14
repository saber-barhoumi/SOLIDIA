import { useState } from "react";
import { Link } from "react-router-dom";
import StatusPill from "@/components/ui/StatusPill";
import DemoNotice from "@/components/ui/DemoNotice";
import EmptyState from "@/components/ui/EmptyState";
import { contratsDemo, dinars, dateFr } from "@/data/demo/espaceClient";

const AccountContracts = () => {
  const [ouvert, setOuvert] = useState<string | null>(contratsDemo[0]?.id ?? null);

  if (contratsDemo.length === 0) {
    return (
      <div className="max-w-5xl mx-auto">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-8">Mes contrats</h1>
        <div className="card-border rounded-2xl">
          <EmptyState
            illustration="/illustrations/vide-vehicules.svg"
            titre="Aucun véhicule assuré"
            description="Dès qu'un véhicule sera couvert, son contrat, ses garanties et son échéance apparaîtront ici."
            action={{ libelle: "Assurer un véhicule", to: "/#contact" }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <header className="mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Mes contrats</h1>
          <p className="text-paper-muted">
            Vos véhicules assurés, leurs garanties et leurs échéances.
          </p>
        </div>

        <Link
          to="/#contact"
          className="px-4 py-2.5 rounded-lg bg-clay-500 text-white text-sm font-medium
            shadow-card hover:bg-clay-600 transition-all duration-300 flex-none"
        >
          + Assurer un véhicule
        </Link>
      </header>

      <DemoNotice service="Insurance" />

      <div className="flex flex-col gap-4">
        {contratsDemo.map((c) => {
          const deploye = ouvert === c.id;

          return (
            <article key={c.id} className="card-border rounded-2xl overflow-hidden">
              {/* En-tête cliquable */}
              <button
                type="button"
                onClick={() => setOuvert(deploye ? null : c.id)}
                aria-expanded={deploye}
                className="w-full text-left p-5 md:p-6 flex items-center gap-5 flex-wrap
                  hover:bg-ink-600/40 transition-colors duration-200"
              >
                <span className="size-14 flex-none rounded-2xl bg-brand-100 flex items-center justify-center">
                  <img
                    src="/icons/garanties/tous-risques.svg"
                    alt=""
                    aria-hidden="true"
                    className="size-8"
                  />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-display text-xl font-bold tabular">
                      {c.vehicule.immatriculation}
                    </span>
                    <StatusPill ton={c.etat === "actif" ? "succes" : "attention"}>
                      {c.etat === "actif"
                        ? `Actif · ${c.joursRestants} j restants`
                        : `Expire dans ${c.joursRestants} j`}
                    </StatusPill>
                  </span>
                  <span className="block text-paper-faint text-sm mt-0.5">
                    {c.vehicule.marque} {c.vehicule.modele} · {c.vehicule.annee} ·{" "}
                    {c.vehicule.energie} · {c.formule}
                  </span>
                </span>

                <span className="text-right flex-none hidden sm:block">
                  <span className="block text-paper-faint text-[11px] uppercase tracking-wider">
                    Prime annuelle
                  </span>
                  <span className="block text-paper font-semibold tabular">
                    {dinars(c.primeAnnuelle)}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={`text-paper-faint flex-none transition-transform duration-300
                    ${deploye ? "rotate-180" : ""}`}
                >
                  ▾
                </span>
              </button>

              {/* Détail */}
              {deploye && (
                <div className="px-5 md:px-6 pb-6 border-t border-ink-500 pt-5">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
                    {[
                      ["Numéro de police", c.numero],
                      ["Prise d'effet", dateFr(c.debut)],
                      ["Échéance", dateFr(c.echeance)],
                      ["Franchise", dinars(c.franchise)],
                    ].map(([libelle, valeur]) => (
                      <div key={libelle}>
                        <p className="text-paper-faint text-[11px] uppercase tracking-wider mb-1">
                          {libelle}
                        </p>
                        <p className="text-paper text-sm tabular">{valeur}</p>
                      </div>
                    ))}
                  </div>

                  <p className="text-paper-faint text-[11px] uppercase tracking-wider mb-2.5">
                    Garanties incluses
                  </p>
                  <ul className="flex flex-wrap gap-2 mb-6">
                    {c.garanties.map((g) => (
                      <li key={g}>
                        <StatusPill ton="succes" point={false}>
                          ✓ {g}
                        </StatusPill>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-3">
                    <Link
                      to="/espace-client/attestation"
                      className="px-4 py-2.5 rounded-lg bg-clay-500 text-white text-sm font-medium
                        shadow-card hover:bg-clay-600 transition-all duration-300"
                    >
                      Voir l'attestation
                    </Link>
                    <Link
                      to="/espace-client/documents"
                      className="px-4 py-2.5 rounded-lg border border-ink-500 text-sm text-paper-muted
                        hover:text-paper hover:border-brand-500 transition-colors duration-200"
                    >
                      Documents du contrat
                    </Link>
                    {c.etat !== "actif" && (
                      <Link
                        to="/espace-client/paiements"
                        className="px-4 py-2.5 rounded-lg border border-amber-400/40 bg-amber-400/10
                          text-sm text-amber-400 hover:bg-amber-400/15 transition-colors duration-200"
                      >
                        Renouveler maintenant
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default AccountContracts;
