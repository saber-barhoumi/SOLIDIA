import { useEffect, useRef } from "react";

interface ModalProps {
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Boîte de dialogue modale.
 *
 * S'appuie sur `<dialog showModal()>` du navigateur plutôt que sur une
 * surcouche maison : on hérite ainsi du piégeage du focus, de la
 * fermeture par Échap et de l'inertie de l'arrière-plan, trois choses
 * pénibles à réimplémenter correctement.
 */
const Modal = ({ title, description, onClose, children, footer }: ModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) dialog.showModal();

    // `cancel` couvre la touche Échap, que showModal() gère seul.
    const annuler = (e: Event) => {
      e.preventDefault();
      onClose();
    };

    dialog.addEventListener("cancel", annuler);
    return () => dialog.removeEventListener("cancel", annuler);
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-titre"
      className="w-[min(38rem,calc(100vw-2rem))] max-h-[85dvh] rounded-2xl border border-ink-500
        bg-ink-700 text-paper shadow-float p-0 backdrop:bg-paper/30 backdrop:backdrop-blur-sm"
      // Un clic sur le fond ferme, un clic dans la carte non : sans ce
      // test, le moindre clic dans le formulaire refermerait la boîte.
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="flex flex-col max-h-[85dvh]">
        <header className="flex items-start justify-between gap-4 px-6 py-5 border-b border-ink-500 flex-none">
          <div className="min-w-0">
            <h2 id="modal-titre" className="font-display text-xl font-bold">
              {title}
            </h2>
            {description && (
              <p className="text-paper-muted text-sm mt-1">{description}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="size-8 flex-none rounded-lg border border-ink-500 text-paper-muted
              hover:text-paper hover:border-clay-500 transition-colors duration-200"
          >
            ×
          </button>
        </header>

        <div className="px-6 py-5 overflow-y-auto flex-1 min-h-0">{children}</div>

        {footer && (
          <footer className="px-6 py-4 border-t border-ink-500 flex justify-end gap-3 flex-none">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
};

export default Modal;
