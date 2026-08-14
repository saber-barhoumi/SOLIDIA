interface MockupFrameProps {
  /** Ce qu'affiche la barre d'adresse simulée. */
  url: string;
  children: React.ReactNode;
}

/**
 * Chrome de navigateur autour des maquettes.
 *
 * Les maquettes remplacent les captures d'écran PNG du gabarit
 * d'origine : rendues en HTML, elles restent nettes à toute taille,
 * suivent les jetons de couleur et se corrigent en une ligne quand
 * l'interface réelle change.
 */
const MockupFrame = ({ url, children }: MockupFrameProps) => (
  <div className="w-full h-full flex flex-col bg-ink-900 rounded-xl overflow-hidden border border-ink-500">
    <div className="flex items-center gap-3 px-4 py-2.5 bg-ink-700 border-b border-ink-500 flex-none">
      <div className="flex gap-1.5">
        <span className="size-2.5 rounded-full bg-clay-500/70" />
        <span className="size-2.5 rounded-full bg-amber-400/60" />
        <span className="size-2.5 rounded-full bg-sage-400/60" />
      </div>
      <div className="flex-1 text-center">
        <span className="inline-block px-3 py-0.5 rounded bg-ink-800 text-[10px] text-paper-faint truncate max-w-full">
          {url}
        </span>
      </div>
      <div className="w-10" />
    </div>

    <div className="flex-1 min-h-0 overflow-hidden">{children}</div>
  </div>
);

export default MockupFrame;
