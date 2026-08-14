import MockupFrame from "./MockupFrame";

const conversation = [
  {
    from: "ai" as const,
    text: "Personne n'est blessé ? Si oui, appelez le 190 avant de continuer.",
  },
  { from: "user" as const, text: "Non, personne. Juste de la tôle froissée." },
  {
    from: "ai" as const,
    text: "Bien. Où l'accident a-t-il eu lieu, et à quelle heure ?",
  },
  {
    from: "user" as const,
    text: "Avenue Habib Bourguiba, à hauteur du théâtre. Vers 17h30.",
  },
  {
    from: "ai" as const,
    text: "Merci. Photographiez la carte grise de l'autre véhicule — je remplis la case 6 du constat.",
  },
];

/** Assistant IA qui remplit le constat amiable. */
const ConstatMockup = () => (
  <MockupFrame url="solida.tn/sinistre/constat-assiste">
    <div className="w-full h-full flex text-[11px] leading-tight">
      {/* Dialogue */}
      <div className="flex-1 min-w-0 flex flex-col border-r border-ink-500">
        <div className="px-3 py-2 border-b border-ink-500 flex items-center gap-2 flex-none">
          <span className="size-1.5 rounded-full bg-sage-400 animate-pulse" />
          <span className="text-paper font-medium">Assistant constat</span>
          <span className="text-paper-faint ml-auto">FR · voix activée</span>
        </div>

        <div className="flex-1 min-h-0 p-3 flex flex-col gap-2 overflow-hidden">
          {conversation.map((msg, i) => (
            <div
              key={i}
              className={`max-w-[85%] px-2.5 py-1.5 rounded-lg ${
                msg.from === "ai"
                  ? "bg-ink-600 text-paper self-start rounded-bl-sm"
                  : // Bulle du client : fond bleu soutenu, donc texte blanc
                    // explicite — la couleur de texte héritée est sombre.
                    "bg-brand-500 text-white self-end rounded-br-sm"
              }`}
            >
              {msg.text}
            </div>
          ))}

          {/* Photo envoyée par le client, jointe au dossier */}
          <div className="self-end max-w-[75%] rounded-lg overflow-hidden border border-brand-500">
            <img
              src="/images/damage-collision.jpg"
              alt="Photo du sinistre envoyée par le client"
              className="w-full h-16 object-cover"
            />
            <p className="px-2 py-1 bg-brand-500 text-white text-[9px]">
              IMG_2418.jpg · jointe au dossier
            </p>
          </div>

          <div className="self-start flex gap-1 px-2.5 py-2 rounded-lg bg-ink-600">
            <span className="size-1.5 rounded-full bg-paper-faint animate-bounce" />
            <span
              className="size-1.5 rounded-full bg-paper-faint animate-bounce"
              style={{ animationDelay: "0.15s" }}
            />
            <span
              className="size-1.5 rounded-full bg-paper-faint animate-bounce"
              style={{ animationDelay: "0.3s" }}
            />
          </div>
        </div>

        <div className="px-3 py-2 border-t border-ink-500 flex items-center gap-2 flex-none">
          <div className="flex-1 px-2.5 py-1.5 rounded-md bg-ink-700 border border-ink-500 text-paper-faint">
            Votre réponse…
          </div>
          <div className="size-7 rounded-md bg-clay-500 flex-none flex items-center justify-center text-white">
            ↑
          </div>
        </div>
      </div>

      {/* Constat en cours de remplissage */}
      <div className="hidden md:flex flex-col w-[42%] flex-none bg-ink-800">
        <div className="px-3 py-2 border-b border-ink-500 flex items-center justify-between flex-none">
          <span className="text-paper font-medium">Constat amiable</span>
          <span className="px-1.5 py-0.5 rounded-full border border-sage-400/30 bg-sage-400/12 text-sage-400 text-[9px]">
            Rempli par l'IA
          </span>
        </div>

        <div className="flex-1 min-h-0 p-3 flex flex-col gap-2 overflow-hidden">
          {[
            ["1. Date", "12/03/2026 — 17h30", true],
            ["2. Lieu", "Av. H. Bourguiba, Tunis", true],
            ["3. Blessés", "Non", true],
            ["4. Dégâts matériels", "Oui — véhicules A et B", true],
            ["5. Témoins", "—", true],
            ["6. Véhicule B", "en attente de la carte grise", false],
            ["12. Circonstances", "à confirmer", false],
          ].map(([label, value, done]) => (
            <div key={label as string} className="flex items-start gap-2">
              <span
                className={`mt-0.5 size-3.5 rounded-full flex-none flex items-center justify-center text-[8px] ${
                  done
                    ? "bg-sage-400/20 text-sage-400 border border-sage-400/40"
                    : "border border-ink-500 text-paper-faint"
                }`}
              >
                {done ? "✓" : ""}
              </span>
              <div className="min-w-0">
                <p className="text-paper-faint text-[9px]">{label}</p>
                <p className={done ? "text-paper truncate" : "text-paper-faint italic truncate"}>
                  {value}
                </p>
              </div>
            </div>
          ))}

          <div className="mt-auto flex items-center gap-2 pt-2 border-t border-ink-500">
            <div className="flex-1 h-1 rounded-full bg-ink-600 overflow-hidden">
              <div className="h-full w-[71%] bg-clay-500 rounded-full" />
            </div>
            <span className="text-paper-faint tabular flex-none">71 %</span>
          </div>
        </div>
      </div>
    </div>
  </MockupFrame>
);

export default ConstatMockup;
