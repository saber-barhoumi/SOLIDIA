import { useState, type FormEvent } from "react";
import Modal from "@/components/ui/Modal";
import { api, ApiError } from "@/lib/apiClient";
import type { AuthUser, CreateUserPayload, RoleName, UpdateUserPayload } from "@/types/auth";

const TOUS_ROLES: RoleName[] = ["Client", "Agent", "Expert", "Admin"];

interface UserFormDialogProps {
  /** `null` pour une création, le compte existant pour une modification. */
  compte: AuthUser | null;
  onClose: () => void;
  onSaved: (compte: AuthUser) => void;
}

/**
 * Création et modification d'un compte.
 *
 * Un seul composant pour les deux, parce que les champs sont
 * identiques à deux exceptions près : le mot de passe et les rôles
 * n'apparaissent qu'à la création. En modification, ils ont leurs
 * propres routes — réinitialisation d'un côté, bascule de rôles dans
 * le tableau de l'autre.
 */
const UserFormDialog = ({ compte, onClose, onSaved }: UserFormDialogProps) => {
  const creation = compte === null;

  const [email, setEmail] = useState(compte?.email ?? "");
  const [fullName, setFullName] = useState(compte?.fullName ?? "");
  const [phoneNumber, setPhoneNumber] = useState(compte?.phoneNumber ?? "");
  const [langue, setLangue] = useState(compte?.preferredLanguage ?? "fr");
  const [motDePasse, setMotDePasse] = useState("");
  const [roles, setRoles] = useState<RoleName[]>(compte?.roles ?? ["Client"]);

  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const basculerRole = (role: RoleName) =>
    setRoles((actuels) =>
      actuels.includes(role) ? actuels.filter((r) => r !== role) : [...actuels, role],
    );

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();
    setErreur(null);

    if (creation && roles.length === 0) {
      setErreur("Attribuez au moins un rôle.");
      return;
    }

    setEnvoi(true);

    try {
      const enregistre = creation
        ? await api.post<AuthUser>("/admin/users", {
            email,
            password: motDePasse,
            fullName,
            phoneNumber,
            preferredLanguage: langue,
            roles,
          } satisfies CreateUserPayload)
        : await api.put<AuthUser>(`/admin/users/${compte.id}`, {
            email,
            fullName,
            phoneNumber,
            preferredLanguage: langue,
          } satisfies UpdateUserPayload);

      onSaved(enregistre);
      onClose();
    } catch (err) {
      setErreur(err instanceof ApiError ? err.message : "Enregistrement impossible.");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Modal
      title={creation ? "Nouveau compte" : "Modifier le compte"}
      description={
        creation
          ? "L'utilisateur pourra se connecter immédiatement avec ces identifiants."
          : compte.email
      }
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-ink-500 text-sm text-paper-muted
              hover:text-paper hover:border-brand-500 transition-colors duration-200"
          >
            Annuler
          </button>
          <button
            type="submit"
            form="formulaire-compte"
            disabled={envoi}
            className="px-4 py-2.5 rounded-lg bg-clay-500 text-white text-sm font-medium shadow-card
              hover:bg-clay-600 disabled:opacity-60 disabled:cursor-not-allowed
              transition-all duration-300"
          >
            {envoi ? "Enregistrement…" : creation ? "Créer le compte" : "Enregistrer"}
          </button>
        </>
      }
    >
      <form id="formulaire-compte" onSubmit={soumettre} className="flex flex-col gap-5" noValidate>
        <div>
          <label htmlFor="f-nom">Nom et prénom</label>
          <input
            id="f-nom"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Amine Ben Salah"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="f-email">Adresse e-mail</label>
            <input
              id="f-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.tn"
            />
          </div>

          <div>
            <label htmlFor="f-tel">Téléphone</label>
            <input
              id="f-tel"
              type="tel"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+216 20 000 000"
            />
          </div>
        </div>

        <div>
          <label htmlFor="f-langue">Langue des documents</label>
          <select id="f-langue" value={langue} onChange={(e) => setLangue(e.target.value)}>
            <option value="fr">Français</option>
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </div>

        {creation && (
          <>
            <div>
              <label htmlFor="f-mdp">Mot de passe initial</label>
              <input
                id="f-mdp"
                type="text"
                required
                value={motDePasse}
                onChange={(e) => setMotDePasse(e.target.value)}
                placeholder="8 caractères minimum, lettres et chiffres"
              />
              <p className="text-paper-faint text-xs mt-1.5">
                Affiché en clair pour que vous puissiez le transmettre. Invitez
                l'utilisateur à le changer à sa première connexion.
              </p>
            </div>

            <fieldset>
              <legend className="block text-paper-muted mb-2 text-sm font-medium">Rôles</legend>
              <div className="flex flex-wrap gap-2">
                {TOUS_ROLES.map((role) => {
                  const actif = roles.includes(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => basculerRole(role)}
                      aria-pressed={actif}
                      className={`px-3 py-1.5 rounded-full border text-sm font-medium
                        transition-colors duration-200 ${
                          actif
                            ? "border-brand-500 bg-brand-500/12 text-brand-500"
                            : "border-ink-500 text-paper-faint hover:border-brand-500 hover:text-brand-500"
                        }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </>
        )}

        {!creation && (
          <p className="text-paper-faint text-xs leading-relaxed border-t border-ink-500 pt-4">
            Les rôles se modifient depuis le tableau, et le mot de passe via
            l'action « Réinitialiser ».
          </p>
        )}

        {erreur && (
          <p
            role="alert"
            className="text-sm text-clay-400 bg-clay-500/10 border border-clay-500/30 rounded-lg px-4 py-3"
          >
            {erreur}
          </p>
        )}
      </form>
    </Modal>
  );
};

export default UserFormDialog;
