import { useState, type FormEvent } from "react";
import { useAuth } from "@/auth/AuthContext";
import Badge from "@/components/ui/Badge";
import { ApiError } from "@/lib/apiClient";

const LANGUES = { fr: "Français", ar: "العربية", en: "English" };

const AccountProfile = () => {
  const { user, updateProfile } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.fullName ?? "",
    phoneNumber: user?.phoneNumber ?? "",
    preferredLanguage: user?.preferredLanguage ?? "fr",
  });
  const [message, setMessage] = useState<{ type: "ok" | "ko"; texte: string } | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setEnvoi(true);

    try {
      await updateProfile(form);
      setMessage({ type: "ok", texte: "Profil mis à jour." });
    } catch (err) {
      setMessage({
        type: "ko",
        texte: err instanceof ApiError ? err.message : "Enregistrement impossible.",
      });
    } finally {
      setEnvoi(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Mon profil</h1>
        <p className="text-paper-muted">
          Ces informations figurent sur vos contrats et vos attestations.
        </p>
      </header>

      {/* Identité */}
      <section className="card-border rounded-2xl p-6 md:p-8 mb-6">
        <div className="flex items-center gap-4 pb-6 mb-6 border-b border-ink-500 flex-wrap">
          <span
            aria-hidden="true"
            className="size-16 flex-none rounded-full bg-brand-700 text-white
              flex items-center justify-center font-display font-bold text-xl"
          >
            {user.fullName.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
          </span>

          <div className="min-w-0">
            <p className="font-display text-xl font-bold truncate">{user.fullName}</p>
            <p className="text-paper-muted text-sm truncate">{user.email}</p>
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {user.roles.map((r) => (
                <Badge key={r}>{r}</Badge>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={soumettre} className="flex flex-col gap-5" noValidate>
          <div>
            <label htmlFor="p-nom">Nom et prénom</label>
            <input
              id="p-nom"
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="p-tel">Téléphone</label>
              <input
                id="p-tel"
                type="tel"
                required
                value={form.phoneNumber}
                onChange={(e) => setForm((f) => ({ ...f, phoneNumber: e.target.value }))}
              />
            </div>

            <div>
              <label htmlFor="p-langue">Langue des documents</label>
              <select
                id="p-langue"
                value={form.preferredLanguage}
                onChange={(e) => setForm((f) => ({ ...f, preferredLanguage: e.target.value }))}
              >
                {Object.entries(LANGUES).map(([code, nom]) => (
                  <option key={code} value={code}>{nom}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-paper-faint text-xs leading-relaxed">
            L'adresse e-mail sert d'identifiant de connexion : son changement
            passe par votre conseiller. Vos données sont traitées conformément à
            la loi n° 2004-63 sur la protection des données personnelles.
          </p>

          {message && (
            <p
              role={message.type === "ko" ? "alert" : "status"}
              className={`text-sm rounded-lg px-4 py-3 border ${
                message.type === "ok"
                  ? "text-sage-400 bg-sage-400/10 border-sage-400/30"
                  : "text-clay-400 bg-clay-500/10 border-clay-500/30"
              }`}
            >
              {message.texte}
            </p>
          )}

          <button
            type="submit"
            disabled={envoi}
            className="self-start px-5 py-3 rounded-lg bg-clay-500 text-white text-sm font-medium
              shadow-card hover:bg-clay-600 hover:shadow-card-hover active:translate-y-px
              disabled:opacity-60 transition-all duration-300"
          >
            {envoi ? "Enregistrement…" : "Enregistrer"}
          </button>
        </form>
      </section>
    </div>
  );
};

export default AccountProfile;
