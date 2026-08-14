/**
 * Emplacement des modules pas encore livrés. Les halos suivent la
 * palette SOLIDA au lieu du trio cyan/rose/violet du gabarit d'origine.
 */
const ComingSoonMockup = ({ label = "Module en cours" }: { label?: string }) => (
  <div className="w-full h-full rounded-xl bg-ink-800 border border-ink-500 overflow-hidden relative">
    {/* Halos volontairement statiques. Animer l'opacité d'un élément
        flouté force le navigateur à recalculer le flou à chaque frame,
        et deux de ces cartes cohabitent sur la page. Le rendu est le
        même à l'œil, sans le coût au défilement. */}
    <div className="absolute w-40 h-40 rounded-full bg-brand-500/20 blur-3xl top-4 left-4" />
    <div className="absolute w-32 h-32 rounded-full bg-clay-500/20 blur-3xl bottom-4 right-4" />
    <div className="absolute w-24 h-24 rounded-full bg-brand-300/15 blur-2xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

    <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-brand-300 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-clay-400 to-transparent" />

    <div className="relative z-10 flex flex-col items-center justify-center gap-4 h-full">
      <div className="size-14 rounded-2xl bg-ink-700 border border-ink-500 flex items-center justify-center backdrop-blur-sm">
        <img src="/brand/logo-mark.svg" alt="" className="size-7 opacity-70" />
      </div>

      <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-ink-500 bg-ink-700/70 backdrop-blur-sm">
        <span className="size-1.5 rounded-full bg-brand-500 animate-pulse" />
        <span className="text-brand-500 text-xs font-medium tracking-[0.2em] uppercase">
          Bientôt
        </span>
      </div>

      <p className="text-paper-faint text-xs text-center px-6 leading-relaxed">{label}</p>
    </div>
  </div>
);

export default ComingSoonMockup;
