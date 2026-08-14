import { useState } from "react";
import StatusPill from "@/components/ui/StatusPill";
import DemoNotice from "@/components/ui/DemoNotice";
import { AttestationMockup } from "@/components/mockups";
import { contratsDemo, dateFr } from "@/data/demo/espaceClient";

/**
 * Attestation d'assurance.
 *
 * Le document le plus demandé de tout l'espace client : un contrôle
 * routier ou un garagiste le réclame sans prévenir. Deux conséquences
 * de conception :
 *
 *  — il est atteignable en deux gestes depuis l'accueil ;
 *  — le téléchargement est mis en avant autant que l'affichage, parce
 *    qu'un contrôle n'attend pas la 4G. Une attestation qui exige du
 *    réseau échoue exactement au moment où elle sert.
 */
const AccountAttestation = () => {
  const [contratId, setContratId] = useState(contratsDemo[0]?.id ?? "");
  const contrat = contratsDemo.find((c) => c.id === contratId) ?? contratsDemo[0];

  if (!contrat) return null;

  return (
    <div className="max-w-5xl mx-auto">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Mon attestation</h1>
        <p className="text-paper-muted max-w-2xl">
          À présenter en cas de contrôle. Téléchargez-la sur votre téléphone :
          elle reste consultable même sans réseau.
        </p>
      </header>

      <DemoNotice service="Insurance" />

      {contratsDemo.length > 1 && (
        <div className="mb-6 max-w-sm">
          <label htmlFor="choix-contrat">Véhicule</label>
          <select
            id="choix-contrat"
            value={contratId}
            onChange={(e) => setContratId(e.target.value)}
          >
            {contratsDemo.map((c) => (
              <option key={c.id} value={c.id}>
                {c.vehicule.immatriculation} — {c.vehicule.marque} {c.vehicule.modele}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid lg:grid-cols-[auto_1fr] gap-8 items-start">
        {/* Aperçu tel qu'il apparaît sur le téléphone */}
        <div className="card-border rounded-3xl p-6 h-[30rem] flex items-center justify-center mx-auto lg:mx-0">
          <AttestationMockup />
        </div>

        {/* Détails et actions */}
        <div className="flex flex-col gap-5">
          <div className="card-border rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 mb-5">
              <h2 className="font-display text-lg font-semibold">Attestation en cours</h2>
              <StatusPill ton={contrat.etat === "actif" ? "succes" : "attention"}>
                {contrat.etat === "actif" ? "Valide" : "À renouveler"}
              </StatusPill>
            </div>

            <dl className="grid sm:grid-cols-2 gap-5">
              {[
                ["Véhicule", contrat.vehicule.immatriculation],
                ["Formule", contrat.formule],
                ["Valable du", dateFr(contrat.debut)],
                ["Jusqu'au", dateFr(contrat.echeance)],
                ["N° de police", contrat.numero],
                ["Émetteur", "SOLIDA Assurances"],
              ].map(([libelle, valeur]) => (
                <div key={libelle}>
                  <dt className="text-paper-faint text-[11px] uppercase tracking-wider mb-1">
                    {libelle}
                  </dt>
                  <dd className="text-paper text-sm tabular">{valeur}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="px-5 py-3 rounded-lg bg-clay-500 text-white text-sm font-medium
                shadow-card hover:bg-clay-600 hover:shadow-card-hover active:translate-y-px
                transition-all duration-300"
            >
              Télécharger le PDF
            </button>
            <button
              type="button"
              className="px-5 py-3 rounded-lg border border-ink-500 text-sm text-paper-muted
                hover:text-paper hover:border-brand-500 transition-colors duration-200"
            >
              Envoyer par e-mail
            </button>
            <button
              type="button"
              className="px-5 py-3 rounded-lg border border-ink-500 text-sm text-paper-muted
                hover:text-paper hover:border-brand-500 transition-colors duration-200"
            >
              Ajouter au portefeuille
            </button>
          </div>

          <div className="rounded-2xl border border-brand-500/30 bg-brand-500/8 p-5">
            <h3 className="text-paper font-semibold text-sm mb-2">
              Vérification par les forces de l'ordre
            </h3>
            <p className="text-paper-muted text-sm leading-relaxed">
              Le code figurant sur l'attestation renvoie à{" "}
              <code className="text-xs bg-ink-600 px-1.5 py-0.5 rounded">solida.tn/verif</code>,
              qui confirme la validité sans exposer vos données personnelles —
              seuls l'immatriculation, la période de couverture et l'assureur
              sont affichés.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountAttestation;
