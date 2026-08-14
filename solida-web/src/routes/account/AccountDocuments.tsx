import { useState } from "react";
import StatusPill, { type Ton } from "@/components/ui/StatusPill";
import DemoNotice from "@/components/ui/DemoNotice";
import EmptyState from "@/components/ui/EmptyState";
import { documentsDemo, dateCourte, type Document } from "@/data/demo/espaceClient";

const TYPES: Record<Document["type"], { libelle: string; ton: Ton }> = {
  attestation: { libelle: "Attestation", ton: "succes" },
  contrat: { libelle: "Contrat", ton: "info" },
  quittance: { libelle: "Quittance", ton: "neutre" },
  constat: { libelle: "Constat", ton: "attention" },
  expertise: { libelle: "Expertise", ton: "alerte" },
};

const poids = (ko: number) =>
  ko >= 1024 ? `${(ko / 1024).toFixed(1)} Mo` : `${ko} Ko`;

const AccountDocuments = () => {
  const [filtre, setFiltre] = useState<Document["type"] | "">("");
  const [recherche, setRecherche] = useState("");

  const visibles = documentsDemo.filter(
    (d) =>
      (!filtre || d.type === filtre) &&
      (!recherche.trim() ||
        d.nom.toLowerCase().includes(recherche.trim().toLowerCase()) ||
        d.rattacheA.toLowerCase().includes(recherche.trim().toLowerCase())),
  );

  return (
    <div className="max-w-5xl mx-auto">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Mes documents</h1>
        <p className="text-paper-muted max-w-2xl">
          Contrats, attestations, quittances, constats et rapports d'expertise —
          tout au même endroit.
        </p>
      </header>

      <DemoNotice service="Documents" />

      {/* Filtres */}
      <div className="card-border rounded-2xl p-4 mb-6 grid gap-3 sm:grid-cols-[1fr_auto]">
        <div>
          <label htmlFor="rech-doc" className="sr-only">Rechercher un document</label>
          <input
            id="rech-doc"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Nom du document ou numéro de dossier…"
          />
        </div>

        <div>
          <label htmlFor="type-doc" className="sr-only">Filtrer par type</label>
          <select
            id="type-doc"
            value={filtre}
            onChange={(e) => setFiltre(e.target.value as Document["type"] | "")}
          >
            <option value="">Tous les types</option>
            {Object.entries(TYPES).map(([cle, t]) => (
              <option key={cle} value={cle}>{t.libelle}</option>
            ))}
          </select>
        </div>
      </div>

      {visibles.length === 0 ? (
        <div className="card-border rounded-2xl">
          <EmptyState
            illustration="/illustrations/vide-documents.svg"
            titre={documentsDemo.length === 0 ? "Aucun document" : "Aucun résultat"}
            description={
              documentsDemo.length === 0
                ? "Vos contrats, attestations et rapports apparaîtront ici au fur et à mesure."
                : "Aucun document ne correspond à cette recherche. Essayez d'élargir les critères."
            }
          />
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {visibles.map((d) => {
            const type = TYPES[d.type];

            return (
              <li key={d.id}>
                <article className="card-border card-lift rounded-2xl p-4 md:p-5
                  flex items-center gap-4 flex-wrap">
                  <span className="size-11 flex-none rounded-xl bg-ink-600 flex items-center justify-center">
                    <img
                      src="/icons/garanties/bris-de-glace.svg"
                      alt=""
                      aria-hidden="true"
                      className="size-6 opacity-70"
                    />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap mb-0.5">
                      <h2 className="text-paper font-medium truncate">{d.nom}</h2>
                      <StatusPill ton={type.ton} point={false}>{type.libelle}</StatusPill>
                    </div>
                    <p className="text-paper-faint text-xs tabular">
                      {dateCourte(d.date)} · {poids(d.tailleKo)} · {d.rattacheA}
                    </p>
                  </div>

                  <div className="flex gap-2 flex-none">
                    <button
                      type="button"
                      className="px-3 py-2 rounded-lg border border-ink-500 text-xs text-paper-muted
                        hover:text-paper hover:border-brand-500 transition-colors duration-200"
                    >
                      Aperçu
                    </button>
                    <button
                      type="button"
                      className="px-3 py-2 rounded-lg bg-clay-500 text-white text-xs font-medium
                        hover:bg-clay-600 transition-colors duration-200"
                    >
                      Télécharger
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default AccountDocuments;
