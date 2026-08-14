import MockupFrame from "./MockupFrame";
import BrandLogo from "@/components/ui/BrandLogo";

const contracts = [
  {
    plate: "215 TU 4471",
    vehicle: "Peugeot 208 — 2021",
    formula: "Tous risques",
    expires: "14 mars 2027",
    premium: "1 240,000",
    state: "active" as const,
  },
  {
    plate: "184 TU 9032",
    vehicle: "Renault Clio — 2018",
    formula: "Tiers étendu",
    expires: "2 septembre 2026",
    premium: "640,000",
    state: "expiring" as const,
  },
];

const stateStyles = {
  active: { label: "Actif", cls: "bg-sage-400/15 text-sage-400 border-sage-400/30" },
  expiring: { label: "Expire bientôt", cls: "bg-amber-400/15 text-amber-400 border-amber-400/30" },
};

/** Tableau de bord de l'espace client. */
const DashboardMockup = () => (
  <MockupFrame url="solida.tn/espace-client">
    <div className="w-full h-full flex text-[11px] leading-tight">
      {/* Navigation latérale */}
      <aside className="hidden sm:flex flex-col gap-1 w-36 flex-none bg-ink-800 border-r border-ink-500 p-3">
        <div className="mb-4 scale-90 origin-left">
          <BrandLogo size={20} />
        </div>
        {[
          ["Tableau de bord", true],
          ["Mes contrats", false],
          ["Mes sinistres", false],
          ["Mes documents", false],
          ["Paiements", false],
        ].map(([label, active]) => (
          <div
            key={label as string}
            className={`px-2.5 py-1.5 rounded ${
              active ? "bg-brand-100 text-brand-700 font-medium" : "text-paper-faint"
            }`}
          >
            {label}
          </div>
        ))}
      </aside>

      {/* Contenu */}
      <div className="flex-1 min-w-0 p-4 flex flex-col gap-3 overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-paper font-semibold text-sm">Bonjour, Amine</p>
            <p className="text-paper-faint">2 véhicules assurés</p>
          </div>
          <div className="px-3 py-1.5 rounded-md bg-clay-500 text-white font-medium">
            + Assurer un véhicule
          </div>
        </div>

        {/* Indicateurs */}
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Prime annuelle", "1 880,000", "TND"],
            ["Sinistres ouverts", "1", "en cours"],
            ["Prochaine échéance", "42", "jours"],
          ].map(([label, value, unit]) => (
            <div key={label} className="bg-ink-700 border border-ink-500 rounded-lg p-2.5">
              <p className="text-paper-faint text-[9px] uppercase tracking-wide mb-1">{label}</p>
              <p className="text-paper font-semibold text-base tabular">
                {value}
                <span className="text-paper-faint text-[9px] font-normal ml-1">{unit}</span>
              </p>
            </div>
          ))}
        </div>

        {/* Contrats */}
        <div className="flex-1 min-h-0 bg-ink-700 border border-ink-500 rounded-lg overflow-hidden">
          <div className="px-3 py-2 border-b border-ink-500 flex items-center justify-between">
            <span className="text-paper font-medium">Mes contrats</span>
            <span className="text-brand-500">Tout voir</span>
          </div>

          {contracts.map((c) => (
            <div
              key={c.plate}
              className="px-3 py-2.5 border-b border-ink-500/60 flex items-center gap-3"
            >
              <div className="size-8 rounded-md bg-brand-100 border border-ink-500 flex-none flex items-center justify-center">
                <img src="/icons/garanties/tous-risques.svg" alt="" className="size-5 opacity-80" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-paper font-medium tabular">{c.plate}</p>
                <p className="text-paper-faint truncate">
                  {c.vehicle} · {c.formula}
                </p>
              </div>

              <div className="text-right flex-none hidden md:block">
                <p className="text-paper tabular">{c.premium} TND</p>
                <p className="text-paper-faint">jusqu'au {c.expires}</p>
              </div>

              <span
                className={`px-2 py-0.5 rounded-full border text-[9px] flex-none ${stateStyles[c.state].cls}`}
              >
                {stateStyles[c.state].label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </MockupFrame>
);

export default DashboardMockup;
