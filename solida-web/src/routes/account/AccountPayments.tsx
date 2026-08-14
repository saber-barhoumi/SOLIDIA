import StatusPill, { type Ton } from "@/components/ui/StatusPill";
import DemoNotice from "@/components/ui/DemoNotice";
import EmptyState from "@/components/ui/EmptyState";
import {
  paiementsDemo,
  echeancesDemo,
  dinars,
  dateFr,
  type Paiement,
} from "@/data/demo/espaceClient";

const ETATS: Record<Paiement["etat"], { libelle: string; ton: Ton }> = {
  regle: { libelle: "Réglé", ton: "succes" },
  "en-attente": { libelle: "En attente", ton: "attention" },
  echoue: { libelle: "Échoué", ton: "alerte" },
};

const MOYENS = ["D17", "Flouci", "Paymee", "Konnect", "Carte bancaire"];

const AccountPayments = () => {
  const total = paiementsDemo
    .filter((p) => p.etat === "regle")
    .reduce((s, p) => s + p.montant, 0);

  return (
    <div className="max-w-5xl mx-auto">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Paiements</h1>
        <p className="text-paper-muted max-w-2xl">
          Vos échéances à venir et l'historique de vos règlements, en dinars.
        </p>
      </header>

      <DemoNotice service="Insurance" />

      {/* Échéances : ce qui demande une action passe en premier */}
      {echeancesDemo.length > 0 && (
        <section aria-label="Échéances à venir" className="mb-10">
          <h2 className="font-display text-xl font-semibold mb-4">À régler</h2>

          {echeancesDemo.map((e) => (
            <article
              key={e.id}
              className="rounded-2xl border border-amber-400/35 bg-amber-400/8 p-6
                flex items-start gap-5 flex-wrap"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                  <h3 className="text-paper font-semibold">{e.libelle}</h3>
                  <StatusPill ton="attention">dans {e.joursRestants} jours</StatusPill>
                </div>
                <p className="text-paper-muted text-sm">
                  Échéance le {dateFr(e.dateLimite)}. Passé ce délai, la garantie
                  est suspendue.
                </p>
                <p className="font-display text-2xl font-bold tabular mt-3">
                  {dinars(e.montant)}
                </p>
              </div>

              <button
                type="button"
                className="px-5 py-3 rounded-lg bg-clay-500 text-white text-sm font-semibold
                  shadow-card hover:bg-clay-600 hover:shadow-card-hover active:translate-y-px
                  transition-all duration-300 flex-none"
              >
                Payer maintenant
              </button>
            </article>
          ))}

          <div className="mt-4 flex items-center gap-3 flex-wrap">
            <span className="text-paper-faint text-xs">Moyens acceptés :</span>
            {MOYENS.map((m) => (
              <span
                key={m}
                className="px-2.5 py-1 rounded-lg border border-ink-500 bg-ink-700
                  text-xs text-paper-muted font-display font-medium"
              >
                {m}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Historique */}
      <section aria-label="Historique des paiements">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2 className="font-display text-xl font-semibold">Historique</h2>
          <p className="text-paper-faint text-sm">
            Total réglé : <span className="text-paper tabular font-medium">{dinars(total)}</span>
          </p>
        </div>

        {paiementsDemo.length === 0 ? (
          <div className="card-border rounded-2xl">
            <EmptyState
              illustration="/illustrations/vide-paiements.svg"
              titre="Aucun paiement"
              description="Vos règlements apparaîtront ici avec leur reçu téléchargeable."
            />
          </div>
        ) : (
          <div className="card-border rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">Historique de vos paiements</caption>
                <thead>
                  <tr className="bg-ink-600 text-paper-muted text-xs uppercase tracking-wider">
                    <th scope="col" className="text-left font-medium px-4 py-3">Objet</th>
                    <th scope="col" className="text-left font-medium px-4 py-3 whitespace-nowrap">Date</th>
                    <th scope="col" className="text-left font-medium px-4 py-3">Moyen</th>
                    <th scope="col" className="text-right font-medium px-4 py-3">Montant</th>
                    <th scope="col" className="text-right font-medium px-4 py-3">État</th>
                  </tr>
                </thead>

                <tbody>
                  {paiementsDemo.map((p) => (
                    <tr key={p.id} className="border-t border-ink-500">
                      <td className="px-4 py-3">
                        <span className="block text-paper">{p.libelle}</span>
                        <span className="block text-paper-faint text-xs tabular">{p.reference}</span>
                      </td>
                      <td className="px-4 py-3 text-paper-muted whitespace-nowrap tabular">
                        {dateFr(p.date)}
                      </td>
                      <td className="px-4 py-3 text-paper-muted">{p.moyen}</td>
                      <td className="px-4 py-3 text-right text-paper tabular font-medium whitespace-nowrap">
                        {dinars(p.montant)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <StatusPill ton={ETATS[p.etat].ton}>{ETATS[p.etat].libelle}</StatusPill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default AccountPayments;
