import { useEffect, useRef, useState } from "react";

export interface DropdownItem {
  label: string;
  onClick: () => void;
  tone?: "default" | "danger";
  disabled?: boolean;
}

interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  /** Bord de la déclencheuse auquel le menu s'aligne. */
  align?: "start" | "end";
  triggerLabel: string;
}

/**
 * Menu contextuel minimal (kebab menu).
 *
 * Ferme sur clic extérieur et sur Échap ; ni portail ni librairie —
 * juste assez pour trois actions par carte. La liste `items` plutôt que
 * des enfants libres garde l'API resserrée pour ce seul usage.
 */
const DropdownMenu = ({ trigger, items, align = "end", triggerLabel }: DropdownMenuProps) => {
  const [ouvert, setOuvert] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;

    const surClicExterieur = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOuvert(false);
    };
    const surEchap = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOuvert(false);
    };

    document.addEventListener("mousedown", surClicExterieur);
    document.addEventListener("keydown", surEchap);
    return () => {
      document.removeEventListener("mousedown", surClicExterieur);
      document.removeEventListener("keydown", surEchap);
    };
  }, [ouvert]);

  return (
    <div ref={ref} className="relative flex-none">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={ouvert}
        aria-label={triggerLabel}
        className="size-8 rounded-lg flex items-center justify-center text-paper-faint
          hover:bg-ink-600 hover:text-paper transition-colors duration-200"
      >
        {trigger}
      </button>

      {ouvert && (
        <div
          role="menu"
          className={`absolute z-30 top-full mt-1.5 min-w-[11rem] rounded-xl border border-ink-500
            bg-ink-700 shadow-float py-1.5 ${align === "end" ? "right-0" : "left-0"}`}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOuvert(false);
                item.onClick();
              }}
              className={`w-full text-left px-3.5 py-2 text-sm transition-colors duration-150
                disabled:opacity-40 disabled:cursor-not-allowed
                ${item.tone === "danger"
                  ? "text-clay-400 hover:bg-clay-500/10"
                  : "text-paper-muted hover:bg-ink-600 hover:text-paper"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default DropdownMenu;
