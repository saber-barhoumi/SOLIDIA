import BrandLogo from "@/components/ui/BrandLogo";

/**
 * Attestation temporaire, présentée dans un téléphone plutôt que dans
 * un navigateur : c'est sur mobile qu'on la montre lors d'un contrôle.
 */
const AttestationMockup = () => (
  <div className="w-full h-full flex items-center justify-center p-4">
    <div className="h-full aspect-[9/16] max-h-full rounded-[1.6rem] border-4 border-ink-600 bg-ink-900 overflow-hidden flex flex-col shadow-2xl">
      {/* Encoche */}
      <div className="flex-none flex justify-center pt-1.5 pb-1">
        <div className="w-14 h-1 rounded-full bg-ink-600" />
      </div>

      <div className="flex-1 min-h-0 p-3 flex flex-col gap-2.5 text-[10px] leading-tight">
        <div className="flex items-center justify-between">
          <div className="scale-90 origin-left">
            <BrandLogo size={18} />
          </div>
          <span className="px-1.5 py-0.5 rounded-full border border-sage-400/30 bg-sage-400/12 text-sage-400 text-[8px]">
            Valide
          </span>
        </div>

        <div className="rounded-lg border border-ink-500 bg-ink-700 p-2.5 flex flex-col gap-2">
          <p className="text-paper-faint text-[8px] uppercase tracking-widest">
            Attestation provisoire
          </p>

          <div>
            <p className="text-paper font-semibold text-sm tabular">215 TU 4471</p>
            <p className="text-paper-faint">Peugeot 208 — 2021</p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-ink-500">
            <div>
              <p className="text-paper-faint text-[8px]">Souscripteur</p>
              <p className="text-paper">Amine Ben Salah</p>
            </div>
            <div>
              <p className="text-paper-faint text-[8px]">Formule</p>
              <p className="text-paper">Tous risques</p>
            </div>
            <div>
              <p className="text-paper-faint text-[8px]">Émise le</p>
              <p className="text-paper tabular">03/08/2026</p>
            </div>
            <div>
              <p className="text-paper-faint text-[8px]">Expire le</p>
              <p className="text-clay-400 tabular">17/08/2026</p>
            </div>
          </div>
        </div>

        {/* Code de vérification — motif décoratif, pas un vrai QR */}
        <div className="flex-1 min-h-0 flex items-center justify-center">
          {/* Blanc en dur, pas le jeton de texte : un code de vérification
              doit rester sombre sur clair pour être lisible par un
              téléphone, quel que soit le thème du site. */}
          <div className="bg-white p-2 rounded-lg">
            <svg viewBox="0 0 21 21" className="size-20" shapeRendering="crispEdges" role="img" aria-label="Code de vérification">
              <rect width="21" height="21" fill="#E8EDF2" />
              {[
                [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [8, 0], [10, 0], [11, 0], [14, 0], [15, 0], [16, 0], [17, 0], [18, 0], [19, 0], [20, 0],
                [0, 1], [6, 1], [9, 1], [12, 1], [14, 1], [20, 1],
                [0, 2], [2, 2], [3, 2], [4, 2], [6, 2], [8, 2], [10, 2], [11, 2], [14, 2], [16, 2], [17, 2], [18, 2], [20, 2],
                [0, 3], [2, 3], [3, 3], [4, 3], [6, 3], [9, 3], [11, 3], [14, 3], [16, 3], [17, 3], [18, 3], [20, 3],
                [0, 4], [2, 4], [3, 4], [4, 4], [6, 4], [8, 4], [12, 4], [14, 4], [16, 4], [17, 4], [18, 4], [20, 4],
                [0, 5], [6, 5], [10, 5], [11, 5], [14, 5], [20, 5],
                [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6], [8, 6], [10, 6], [12, 6], [14, 6], [15, 6], [16, 6], [17, 6], [18, 6], [19, 6], [20, 6],
                [9, 7], [11, 7],
                [1, 8], [3, 8], [5, 8], [8, 8], [9, 8], [12, 8], [14, 8], [16, 8], [19, 8],
                [0, 9], [2, 9], [4, 9], [7, 9], [10, 9], [13, 9], [15, 9], [18, 9], [20, 9],
                [1, 10], [3, 10], [6, 10], [9, 10], [11, 10], [14, 10], [17, 10], [19, 10],
                [0, 11], [4, 11], [8, 11], [10, 11], [12, 11], [16, 11], [18, 11], [20, 11],
                [2, 12], [5, 12], [7, 12], [9, 12], [13, 12], [15, 12], [19, 12],
                [9, 13], [11, 13], [14, 13],
                [0, 14], [1, 14], [2, 14], [3, 14], [4, 14], [5, 14], [6, 14], [8, 14], [10, 14], [13, 14], [16, 14], [18, 14], [20, 14],
                [0, 15], [6, 15], [9, 15], [12, 15], [15, 15], [17, 15], [19, 15],
                [0, 16], [2, 16], [3, 16], [4, 16], [6, 16], [8, 16], [11, 16], [14, 16], [16, 16], [20, 16],
                [0, 17], [2, 17], [3, 17], [4, 17], [6, 17], [10, 17], [12, 17], [15, 17], [18, 17], [19, 17],
                [0, 18], [2, 18], [3, 18], [4, 18], [6, 18], [9, 18], [11, 18], [14, 18], [17, 18], [20, 18],
                [0, 19], [6, 19], [8, 19], [12, 19], [16, 19], [18, 19],
                [0, 20], [1, 20], [2, 20], [3, 20], [4, 20], [5, 20], [6, 20], [10, 20], [13, 20], [15, 20], [17, 20], [19, 20], [20, 20],
              ].map(([x, y]) => (
                <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0B1622" />
              ))}
            </svg>
          </div>
        </div>

        <p className="text-paper-faint text-center text-[8px] leading-snug flex-none">
          Vérifiable sur solida.tn/verif · s'invalide automatiquement
          <br />
          si le paiement n'est pas finalisé
        </p>
      </div>
    </div>
  </div>
);

export default AttestationMockup;
