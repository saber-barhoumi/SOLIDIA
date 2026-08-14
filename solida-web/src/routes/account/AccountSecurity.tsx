import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import StatusPill from "@/components/ui/StatusPill";
import { useAuth } from "@/auth/AuthContext";
import { api, ApiError, tokenStore } from "@/lib/apiClient";
import type { Session } from "@/types/auth";

const dateHeure = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

const AccountSecurity = () => {
  const { changePassword, logout } = useAuth();
  const navigate = useNavigate();

  const [mdp, setMdp] = useState({ currentPassword: "", newPassword: "", confirmation: "" });
  const [message, setMessage] = useState<{ type: "ok" | "ko"; texte: string } | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [sessions, setSessions] = useState<Session[] | null>(null);

  const chargerSessions = async () => {
    try {
      const refresh = tokenStore.refresh;
      setSessions(
        await api.get<Session[]>("/auth/me/sessions", {
          headers: refresh ? { "X-Refresh-Token": refresh } : undefined,
        }),
      );
    } catch {
      setSessions([]);
    }
  };

  useEffect(() => {
    void chargerSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();

    if (mdp.newPassword !== mdp.confirmation) {
      setMessage({ type: "ko", texte: "Les deux mots de passe ne correspondent pas." });
      return;
    }

    setMessage(null);
    setEnvoi(true);

    try {
      await changePassword({
        currentPassword: mdp.currentPassword,
        newPassword: mdp.newPassword,
      });
      setMdp({ currentPassword: "", newPassword: "", confirmation: "" });
      setMessage({ type: "ok", texte: "Mot de passe changé. Vos autres sessions ont été fermées." });
      void chargerSessions();
    } catch (err) {
      setMessage({
        type: "ko",
        texte: err instanceof ApiError ? err.message : "Changement impossible.",
      });
    } finally {
      setEnvoi(false);
    }
  };

  const fermerSession = async (id: string) => {
    try {
      await api.delete(`/auth/me/sessions/${id}`);
      void chargerSessions();
    } catch {
      /* la liste se rafraîchira au prochain chargement */
    }
  };

  const seDeconnecter = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">Sécurité</h1>
        <p className="text-paper-muted">
          Mot de passe et appareils connectés à votre compte.
        </p>
      </header>

      {/* Mot de passe */}
      <section className="card-border rounded-2xl p-6 md:p-8 mb-6" aria-label="Mot de passe">
        <h2 className="font-display text-lg font-semibold mb-5">Changer le mot de passe</h2>

        <form onSubmit={soumettre} className="flex flex-col gap-5" noValidate>
          <div>
            <label htmlFor="m-actuel">Mot de passe actuel</label>
            <input
              id="m-actuel"
              type="password"
              autoComplete="current-password"
              required
              value={mdp.currentPassword}
              onChange={(e) => setMdp((m) => ({ ...m, currentPassword: e.target.value }))}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="m-nouveau">Nouveau mot de passe</label>
              <input
                id="m-nouveau"
                type="password"
                autoComplete="new-password"
                required
                value={mdp.newPassword}
                onChange={(e) => setMdp((m) => ({ ...m, newPassword: e.target.value }))}
                placeholder="8 caractères minimum"
              />
            </div>

            <div>
              <label htmlFor="m-confirm">Confirmation</label>
              <input
                id="m-confirm"
                type="password"
                autoComplete="new-password"
                required
                value={mdp.confirmation}
                onChange={(e) => setMdp((m) => ({ ...m, confirmation: e.target.value }))}
              />
            </div>
          </div>

          <p className="text-paper-faint text-xs">
            Au moins 8 caractères mêlant lettres et chiffres. Le changement ferme
            toutes vos autres sessions.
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
              shadow-card hover:bg-clay-600 disabled:opacity-60 transition-all duration-300"
          >
            {envoi ? "Changement…" : "Changer le mot de passe"}
          </button>
        </form>
      </section>

      {/* Sessions */}
      <section className="card-border rounded-2xl p-6 md:p-8" aria-label="Sessions ouvertes">
        <h2 className="font-display text-lg font-semibold mb-2">Appareils connectés</h2>
        <p className="text-paper-muted text-sm mb-5">
          Fermez toute session que vous ne reconnaissez pas.
        </p>

        {sessions === null && <p className="text-paper-faint text-sm">Chargement…</p>}
        {sessions?.length === 0 && (
          <p className="text-paper-faint text-sm">Aucune session enregistrée.</p>
        )}

        <ul className="flex flex-col gap-3">
          {sessions?.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between gap-4 flex-wrap
                border border-ink-500 rounded-xl px-4 py-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-paper text-sm tabular">Ouverte le {dateHeure(s.createdAt)}</p>
                  {s.isCurrent && <StatusPill ton="succes">session actuelle</StatusPill>}
                </div>
                <p className="text-paper-faint text-xs tabular mt-0.5">
                  {s.createdByIp ?? "origine inconnue"} · expire le {dateHeure(s.expiresAt)}
                </p>
              </div>

              {!s.isCurrent && (
                <button
                  type="button"
                  onClick={() => fermerSession(s.id)}
                  className="px-3 py-1.5 rounded-lg border border-ink-500 text-xs text-paper-muted
                    hover:text-clay-400 hover:border-clay-500 transition-colors duration-200"
                >
                  Fermer
                </button>
              )}
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={seDeconnecter}
          className="mt-6 px-5 py-3 rounded-lg border border-ink-500 text-sm text-paper-muted
            hover:text-clay-400 hover:border-clay-500 transition-colors duration-200"
        >
          Se déconnecter de cet appareil
        </button>
      </section>
    </div>
  );
};

export default AccountSecurity;
