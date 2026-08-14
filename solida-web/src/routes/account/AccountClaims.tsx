import { useState } from "react";
import StatusPill, { type Ton } from "@/components/ui/StatusPill";
import DemoNotice from "@/components/ui/DemoNotice";
import EmptyState from "@/components/ui/EmptyState";
import Badge from "@/components/ui/Badge";
import { sinistresDemo, dinars, dateFr, type EtatSinistre } from "@/data/demo/espaceClient";

const ETATS: Record<EtatSinistre, { libelle: string; ton: Ton }> = {
  declare: { libelle: "Déclaré", ton: "info" },
  "constat-en-cours": { libelle: "Constat en cours", ton: "info" },
  "expertise-en-cours": { libelle: "Expertise en cours", ton: "info" },
  "validation-humaine": { libelle: "En validation", ton: "attention" },
  approuve: { libelle: "Approuvé", ton: "succes" },
  clos: { libelle: "Clos", ton: "neutre" },
};

const ACTEURS: Record<string, string> = {
  vous: "Vous",
  solida: "SOLIDA",
  expert: "Un expert",
};

/**
 * Suivi des sinistres.
 *
 * La frise est le cœur de l'écran, pas un ornement : le premier grief
 * des assurés est de ne pas savoir où en est leur dossier. Chaque étape
 * non franchie indique explicitement **qui doit agir** — sans quoi
 * l'utilisateur attend sans savoir si la balle est dans son camp.
 */
const AccountClaims = () => {
  const [ouvert, setOuvert] = useState<string | null>(sinistresDemo[0]?.id ?? null);

  if (sinistresDemo.length === 0) {
    return (
      <div className="max-w-5xl mx-auto">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-8">Mes sinistres</h1>
        <div className="card-border rounded-2xl">
          <EmptyState
            illustration="/illustrations/vide-sinistres.svg"
            titre="Aucun sinistre déclaré"
            description="Bonne nouvelle. En cas d'accident, l'assistant remplit le constat avec vous, en français ou en arabe."
            action={{ libelle: "Déclarer un sinistre", to: "/espace-client/sinistres" }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Mes sinistres</h1>
        <p className="text-paper-muted max-w-2xl">
          Suivi de vos dossiers, étape par étape.
        </p>
      </header>

      {/* Déclaration : mis en avant, c'est le geste urgent */}
      <section className="rounded-2xl border border-clay-500/35 bg-clay-500/8 p-6 mb-8
        flex items-center gap-5 flex-wrap">
        <span className="size-14 flex-none rounded-2xl bg-clay-500/15 flex items-center justify-center">
          <img src="/icons/declarer.svg" alt="" aria-hidden="true" className="size-8" />
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-semibold mb-1">Vous venez d'avoir un accident ?</h2>
          <p className="text-paper-muted text-sm">
            L'assistant vous pose les questions du constat amiable tunisien et
            remplit le document à votre place. Comptez une quinzaine de minutes.
          </p>
        </div>

        <button
          type="button"
          className="px-5 py-3 rounded-lg bg-clay-500 text-white text-sm font-semibold
            shadow-card hover:bg-clay-600 hover:shadow-card-hover active:translate-y-px
            transition-all duration-300 flex-none"
        >
          Déclarer un sinistre
        </button>
      </section>

      <DemoNotice service="Claims" />

      <div className="flex flex-col gap-4">
        {sinistresDemo.map((s) => {
          const deploye = ouvert === s.id;
          const etat = ETATS[s.etat];
          const prochaine = s.etapes.find((e) => !e.fait);
          const franchies = s.etapes.filter((e) => e.fait).length;
          const progression = Math.round((franchies / s.etapes.length) * 100);

          return (
            <article key={s.id} className="card-border rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOuvert(deploye ? null : s.id)}
                aria-expanded={deploye}
                className="w-full text-left p-5 md:p-6 hover:bg-ink-600/40 transition-colors duration-200"
              >
                <div className="flex items-start gap-4 flex-wrap">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap mb-1">
                      <span className="font-display text-lg font-bold">{s.reference}</span>
                      <StatusPill ton={etat.ton}>{etat.libelle}</StatusPill>
                      {s.evaluationParIA && <Badge tone="ai">Évalué par l'IA</Badge>}
                    </div>

                    <p className="text-paper-muted text-sm">{s.resume}</p>
                    <p className="text-paper-faint text-xs mt-1 tabular">
                      {dateFr(s.dateIncident)} · {s.lieu} · {s.immatriculation}
                    </p>
                  </div>

                  {s.montantEstime !== null && (
                    <div className="text-right flex-none">
                      <p className="text-paper-faint text-[11px] uppercase tracking-wider">
                        Estimation
                      </p>
                      <p className="text-paper font-semibold tabular">{dinars(s.montantEstime)}</p>
                    </div>
                  )}
                </div>

                {/* Progression */}
                <div className="flex items-center gap-3 mt-4">
                  <div className="flex-1 h-1.5 rounded-full bg-ink-600 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s.etat === "clos" ? "bg-sage-400" : "bg-brand-500"}`}
                      style={{ width: `${progression}%` }}
                    />
                  </div>
                  <span className="text-paper-faint text-xs tabular flex-none">
                    {franchies}/{s.etapes.length} étapes
                  </span>
                </div>

                {prochaine?.acteur && (
                  <p className="text-paper-faint text-xs mt-2">
                    Prochaine étape : {prochaine.libelle} —{" "}
                    <span className={prochaine.acteur === "vous" ? "text-clay-400 font-medium" : ""}>
                      {ACTEURS[prochaine.acteur]} {prochaine.acteur === "vous" ? "devez agir" : "traite le dossier"}
                    </span>
                  </p>
                )}
              </button>

              {deploye && (
                <div className="px-5 md:px-6 pb-6 border-t border-ink-500 pt-6">
                  <h3 className="text-paper-faint text-[11px] uppercase tracking-wider mb-5">
                    Suivi du dossier
                  </h3>

                  <ol className="relative ms-3">
                    {s.etapes.map((etape, i) => {
                      const dernier = i === s.etapes.length - 1;

                      return (
                        <li key={etape.libelle} className="relative ps-8 pb-6 last:pb-0">
                          {/* Trait vertical reliant les jalons */}
                          {!dernier && (
                            <span
                              aria-hidden="true"
                              className={`absolute left-[5px] top-4 bottom-0 w-0.5
                                ${etape.fait ? "bg-sage-400/50" : "bg-ink-500"}`}
                            />
                          )}

                          <span
                            aria-hidden="true"
                            className={`absolute left-0 top-1.5 size-3 rounded-full border-2
                              ${etape.fait
                                ? "bg-sage-400 border-sage-400"
                                : etape.acteur === "vous"
                                  ? "bg-ink-700 border-clay-500"
                                  : "bg-ink-700 border-ink-500"}`}
                          />

                          <p className={etape.fait ? "text-paper text-sm" : "text-paper-muted text-sm"}>
                            {etape.libelle}
                          </p>

                          <p className="text-paper-faint text-xs mt-0.5 tabular">
                            {etape.date
                              ? dateFr(etape.date)
                              : etape.acteur
                                ? `En attente — ${ACTEURS[etape.acteur]}`
                                : "À venir"}
                          </p>
                        </li>
                      );
                    })}
                  </ol>

                  {s.evaluationParIA && (
                    <p className="mt-5 text-xs text-paper-muted leading-relaxed rounded-xl
                      border border-sage-400/30 bg-sage-400/8 px-4 py-3">
                      L'estimation a été produite par le modèle de vision à partir
                      de vos photos. Elle n'est <strong>pas définitive</strong> tant
                      qu'un expert ne l'a pas validée.
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default AccountClaims;
