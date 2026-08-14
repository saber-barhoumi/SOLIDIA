import { useState } from "react";
import { Link } from "react-router-dom";
import { siteMeta } from "@/data/navigation";

const QUESTIONS = [
  {
    q: "Que faire immédiatement après un accident ?",
    r: "Mettez-vous en sécurité et vérifiez qu'il n'y a pas de blessé — en cas de doute, appelez le 190 avant toute chose. Ensuite seulement, ouvrez « Déclarer un sinistre » : l'assistant vous pose les questions du constat amiable et remplit le document à votre place, en français ou en arabe.",
  },
  {
    q: "Mon attestation fonctionne-t-elle sans réseau ?",
    r: "Oui, à condition de l'avoir téléchargée au préalable. Rendez-vous dans « Mon attestation » et enregistrez le PDF sur votre téléphone : il reste consultable lors d'un contrôle, même sans connexion.",
  },
  {
    q: "Combien de temps prend une expertise ?",
    r: "Comptez moins de 48 heures pour les cas courants. Le modèle de vision analyse vos photos, identifie les pièces touchées et chiffre la réparation ; un expert valide ensuite le rapport avant qu'il ne vous soit transmis. Aucune évaluation automatique ne devient définitive sans cette validation humaine.",
  },
  {
    q: "Puis-je contester une estimation de dégâts ?",
    r: "Oui. Depuis le détail du sinistre, l'estimation reste marquée « proposée » tant qu'un expert ne l'a pas validée, et vous pouvez demander une contre-expertise après validation. Le dossier repasse alors entre des mains humaines.",
  },
  {
    q: "Que se passe-t-il si je ne paie pas à l'échéance ?",
    r: "La garantie est suspendue à la date d'échéance. L'attestation temporaire s'invalide automatiquement si le règlement n'aboutit pas dans le délai de 10 à 15 jours. Vous recevez des rappels à 30, 15 et 3 jours.",
  },
  {
    q: "Comment changer mon adresse e-mail ?",
    r: "Elle sert d'identifiant de connexion : son changement passe par un conseiller, pour éviter qu'une prise de contrôle du compte ne verrouille l'accès. Contactez-nous depuis cette page.",
  },
];

const AccountHelp = () => {
  const [ouverte, setOuverte] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Aide &amp; contact</h1>
        <p className="text-paper-muted">
          Les réponses aux questions les plus fréquentes, et comment nous joindre.
        </p>
      </header>

      {/* Urgence en tête : c'est le moment où l'on cherche cette page */}
      <section className="rounded-2xl border border-clay-500/35 bg-clay-500/8 p-6 mb-8">
        <h2 className="font-display text-lg font-semibold mb-2">Urgence sinistre</h2>
        <p className="text-paper-muted text-sm mb-4">
          Assistance joignable en continu, y compris le week-end et les jours
          fériés. En cas de blessé, appelez d'abord le <strong>190</strong>.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href={`tel:${siteMeta.phone.replace(/\s/g, "")}`}
            className="px-5 py-3 rounded-lg bg-clay-500 text-white text-sm font-semibold
              shadow-card hover:bg-clay-600 transition-all duration-300"
          >
            {siteMeta.phone}
          </a>
          <Link
            to="/espace-client/sinistres"
            className="px-5 py-3 rounded-lg border border-ink-500 text-sm text-paper-muted
              hover:text-paper hover:border-brand-500 transition-colors duration-200"
          >
            Déclarer en ligne
          </Link>
        </div>
      </section>

      {/* Questions fréquentes */}
      <section aria-label="Questions fréquentes" className="mb-8">
        <h2 className="font-display text-xl font-semibold mb-4">Questions fréquentes</h2>

        <div className="card-border rounded-2xl overflow-hidden">
          {QUESTIONS.map((item, i) => {
            const deployee = ouverte === i;

            return (
              <div key={item.q} className="border-t border-ink-500 first:border-t-0">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOuverte(deployee ? null : i)}
                    aria-expanded={deployee}
                    className="w-full text-left px-5 md:px-6 py-4 flex items-center gap-4
                      hover:bg-ink-600/40 transition-colors duration-200"
                  >
                    <span className="flex-1 text-paper font-medium text-sm">{item.q}</span>
                    <span
                      aria-hidden="true"
                      className={`text-paper-faint flex-none transition-transform duration-300
                        ${deployee ? "rotate-180" : ""}`}
                    >
                      ▾
                    </span>
                  </button>
                </h3>

                {deployee && (
                  <p className="px-5 md:px-6 pb-5 text-paper-muted text-sm leading-relaxed">
                    {item.r}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Coordonnées */}
      <section aria-label="Nous joindre" className="grid sm:grid-cols-3 gap-4">
        {[
          ["Téléphone", siteMeta.phone, `tel:${siteMeta.phone.replace(/\s/g, "")}`],
          ["E-mail", siteMeta.email, `mailto:${siteMeta.email}`],
          ["Agence", siteMeta.address, null],
        ].map(([libelle, valeur, lien]) => (
          <div key={libelle as string} className="card-border rounded-2xl p-5">
            <p className="text-paper-faint text-[11px] uppercase tracking-wider mb-1.5">
              {libelle}
            </p>
            {lien ? (
              <a href={lien as string} className="text-paper text-sm hover:text-clay-500 transition-colors">
                {valeur}
              </a>
            ) : (
              <p className="text-paper text-sm">{valeur}</p>
            )}
          </div>
        ))}
      </section>

      <p className="text-paper-faint text-xs mt-6">{siteMeta.hours}</p>
    </div>
  );
};

export default AccountHelp;
