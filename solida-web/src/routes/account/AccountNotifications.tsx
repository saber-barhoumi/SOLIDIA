import { useState } from "react";
import DemoNotice from "@/components/ui/DemoNotice";

interface Preference {
  id: string;
  libelle: string;
  detail: string;
  email: boolean;
  sms: boolean;
  /** Certaines notifications sont contractuelles et non désactivables. */
  obligatoire?: boolean;
}

const INITIALES: Preference[] = [
  {
    id: "echeance",
    libelle: "Échéance de contrat",
    detail: "Rappels à 30, 15 et 3 jours de l'expiration.",
    email: true,
    sms: true,
    obligatoire: true,
  },
  {
    id: "paiement",
    libelle: "Confirmation de paiement",
    detail: "Reçu envoyé après chaque règlement.",
    email: true,
    sms: false,
    obligatoire: true,
  },
  {
    id: "sinistre",
    libelle: "Suivi de sinistre",
    detail: "À chaque changement d'état de votre dossier.",
    email: true,
    sms: true,
  },
  {
    id: "expertise",
    libelle: "Rapport d'expertise disponible",
    detail: "Dès qu'un expert a validé l'évaluation.",
    email: true,
    sms: false,
  },
  {
    id: "attestation",
    libelle: "Attestation temporaire",
    detail: "Émission et rappel avant invalidation.",
    email: true,
    sms: true,
  },
  {
    id: "offres",
    libelle: "Offres et actualités",
    detail: "Nouvelles garanties et évolutions tarifaires.",
    email: false,
    sms: false,
  },
];

const Bascule = ({
  actif,
  onChange,
  disabled,
  label,
}: {
  actif: boolean;
  onChange: () => void;
  disabled?: boolean;
  label: string;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={actif}
    aria-label={label}
    disabled={disabled}
    onClick={onChange}
    className={`relative w-11 h-6 rounded-full flex-none transition-colors duration-300
      disabled:opacity-40 disabled:cursor-not-allowed
      ${actif ? "bg-sage-400" : "bg-ink-500"}`}
  >
    <span
      aria-hidden="true"
      className={`absolute top-0.5 size-5 rounded-full bg-white shadow-card
        transition-transform duration-300 ${actif ? "translate-x-5.5" : "translate-x-0.5"}`}
    />
  </button>
);

const AccountNotifications = () => {
  const [prefs, setPrefs] = useState(INITIALES);

  const basculer = (id: string, canal: "email" | "sms") =>
    setPrefs((p) =>
      p.map((pref) => (pref.id === id ? { ...pref, [canal]: !pref[canal] } : pref)),
    );

  return (
    <div className="max-w-3xl mx-auto">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Notifications</h1>
        <p className="text-paper-muted max-w-2xl">
          Choisissez comment vous souhaitez être prévenu. Les rappels d'échéance
          et les confirmations de paiement restent activés : ils vous engagent
          contractuellement.
        </p>
      </header>

      <DemoNotice service="Notifications" />

      <section className="card-border rounded-2xl overflow-hidden">
        <div className="grid grid-cols-[1fr_auto_auto] gap-4 px-5 md:px-6 py-3
          bg-ink-600 text-paper-muted text-xs uppercase tracking-wider">
          <span>Type de notification</span>
          <span className="w-14 text-center">E-mail</span>
          <span className="w-14 text-center">SMS</span>
        </div>

        <ul>
          {prefs.map((p) => (
            <li
              key={p.id}
              className="grid grid-cols-[1fr_auto_auto] gap-4 items-center
                px-5 md:px-6 py-4 border-t border-ink-500"
            >
              <div className="min-w-0">
                <p className="text-paper font-medium text-sm">
                  {p.libelle}
                  {p.obligatoire && (
                    <span className="ms-2 text-[10px] uppercase tracking-wider text-paper-faint">
                      obligatoire
                    </span>
                  )}
                </p>
                <p className="text-paper-faint text-xs mt-0.5">{p.detail}</p>
              </div>

              <div className="w-14 flex justify-center">
                <Bascule
                  actif={p.email}
                  disabled={p.obligatoire}
                  onChange={() => basculer(p.id, "email")}
                  label={`Notifications e-mail pour ${p.libelle}`}
                />
              </div>

              <div className="w-14 flex justify-center">
                <Bascule
                  actif={p.sms}
                  disabled={p.obligatoire && p.sms}
                  onChange={() => basculer(p.id, "sms")}
                  label={`Notifications SMS pour ${p.libelle}`}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-paper-faint text-xs mt-5 leading-relaxed">
        Les SMS sont acheminés par un opérateur tunisien. Un envoi peut prendre
        quelques minutes en cas de forte affluence sur le réseau.
      </p>
    </div>
  );
};

export default AccountNotifications;
