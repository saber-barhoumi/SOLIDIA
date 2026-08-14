import MockupFrame from "./MockupFrame";

const damagedParts = [
  { part: "Aile avant droite", percent: 78, decision: "Remplacement", cost: "420,000" },
  { part: "Pare-chocs avant", percent: 45, decision: "Réparation", cost: "180,000" },
  { part: "Optique droit", percent: 92, decision: "Remplacement", cost: "310,000" },
  { part: "Capot", percent: 22, decision: "Réparation", cost: "95,000" },
];

/**
 * Cadres de détection posés sur la photo, en pourcentages : ils suivent
 * l'image quelle que soit la taille du conteneur. Au-delà de 60 % de
 * dégât la pièce passe en remplacement, d'où le changement de couleur.
 */
const detections = [
  { label: "capot 22 %", left: "31%", top: "33%", width: "24%", height: "14%", severe: false },
  { label: "aile AVD 78 %", left: "26%", top: "45%", width: "15%", height: "24%", severe: true },
  { label: "optique 92 %", left: "36%", top: "47%", width: "9%", height: "11%", severe: true },
  { label: "pare-chocs 45 %", left: "23%", top: "63%", width: "17%", height: "22%", severe: false },
];

const ExpertiseMockup = () => (
  <MockupFrame url="solida.tn/sinistre/SIN-2026-0417/expertise">
    <div className="w-full h-full flex flex-col text-[11px] leading-tight p-3 gap-2.5">
      <div className="flex items-center justify-between gap-2 flex-none">
        <div className="min-w-0">
          <p className="text-paper font-semibold truncate">
            Rapport d'expertise · SIN-2026-0417
          </p>
          <p className="text-paper-faint truncate">
            Peugeot 208 — 215 TU 4471 · 6 photos analysées
          </p>
        </div>
        <span className="px-2 py-0.5 rounded-full border border-amber-400/30 bg-amber-400/12 text-amber-400 text-[9px] flex-none">
          En attente de validation
        </span>
      </div>

      {/* Photo annotée par le modèle de vision */}
      <div className="flex-none h-28 rounded-lg overflow-hidden relative border border-ink-500">
        <img
          src="/images/damage-front.jpg"
          alt="Véhicule accidenté, zones de dégâts détectées automatiquement"
          className="w-full h-full object-cover"
        />

        {detections.map((d) => (
          <div
            key={d.label}
            className="absolute rounded-sm"
            style={{
              left: d.left,
              top: d.top,
              width: d.width,
              height: d.height,
              border: `1.5px solid ${d.severe ? "#E2825D" : "#E0A94E"}`,
              background: d.severe ? "rgba(193,80,46,0.18)" : "rgba(224,169,78,0.14)",
            }}
          >
            {/* Texte foncé en dur : ces pastilles gardent une couleur fixe
                (elles sont posées sur une photo, pas sur une surface du
                thème), et l'ambre comme la terracotta claire sont trop
                lumineux pour porter du texte blanc. */}
            <span
              className="absolute -top-[13px] left-0 px-1 rounded-t-sm text-[8px] whitespace-nowrap font-semibold"
              style={{ background: d.severe ? "#E2825D" : "#E0A94E", color: "#16202B" }}
            >
              {d.label}
            </span>
          </div>
        ))}

        <span className="absolute bottom-1 right-1.5 text-[8px] text-paper bg-ink-900/90 px-1.5 py-0.5 rounded">
          YOLOv8 · seuil de remplacement 60 %
        </span>
      </div>

      {/* Détail par pièce */}
      <div className="flex-1 min-h-0 rounded-lg bg-ink-700 border border-ink-500 overflow-hidden flex flex-col">
        <div className="grid grid-cols-[1fr_auto_auto] gap-2 px-3 py-1.5 border-b border-ink-500 text-[9px] uppercase tracking-wide text-paper-faint flex-none">
          <span>Pièce</span>
          <span className="text-right w-20">Dégât</span>
          <span className="text-right w-16">Coût TND</span>
        </div>

        {damagedParts.map((p) => (
          <div
            key={p.part}
            className="grid grid-cols-[1fr_auto_auto] gap-2 items-center px-3 py-1.5 border-b border-ink-500/50"
          >
            <div className="min-w-0">
              <p className="text-paper truncate">{p.part}</p>
              <p
                className={
                  p.decision === "Remplacement"
                    ? "text-clay-400 text-[9px]"
                    : "text-sage-400 text-[9px]"
                }
              >
                {p.decision}
              </p>
            </div>

            <div className="flex items-center gap-1.5 w-20">
              <div className="flex-1 h-1 rounded-full bg-ink-600 overflow-hidden">
                <div
                  className={`h-full rounded-full ${p.percent >= 60 ? "bg-clay-500" : "bg-amber-400"}`}
                  style={{ width: `${p.percent}%` }}
                />
              </div>
              <span className="text-paper tabular text-[10px] w-7 text-right">{p.percent}%</span>
            </div>

            <span className="text-paper tabular text-right w-16">{p.cost}</span>
          </div>
        ))}

        <div className="mt-auto grid grid-cols-[1fr_auto] px-3 py-2 bg-ink-800 flex-none">
          <span className="text-paper-muted">Estimation totale</span>
          <span className="text-paper font-semibold tabular">1 005,000 TND</span>
        </div>
      </div>
    </div>
  </MockupFrame>
);

export default ExpertiseMockup;
