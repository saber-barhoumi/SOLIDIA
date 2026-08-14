import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/apiClient";
import { useAuth } from "@/auth/AuthContext";
import Modal from "@/components/ui/Modal";
import StatCard from "@/components/ui/StatCard";
import DropdownMenu from "@/components/ui/DropdownMenu";
import UserFormDialog from "./UserFormDialog";
import type { AuthStats, AuthUser, PagedResult, RoleName } from "@/types/auth";

const TOUS_ROLES: RoleName[] = ["Client", "Agent", "Expert", "Admin"];

const COULEUR_ROLE: Record<RoleName, string> = {
  Client: "border-ink-500 bg-ink-600 text-paper-muted",
  Agent: "border-brand-500/40 bg-brand-500/12 text-brand-500",
  Expert: "border-sage-400/40 bg-sage-400/12 text-sage-400",
  Admin: "border-clay-500/40 bg-clay-500/12 text-clay-400",
};

/** Fond plein de l'avatar, choisi sur le rôle le plus « élevé » du
 *  compte, pour qu'un même utilisateur garde toujours la même couleur. */
const PRIORITE_ROLE: RoleName[] = ["Admin", "Expert", "Agent", "Client"];
const AVATAR_ROLE: Record<RoleName, string> = {
  Admin: "bg-clay-500",
  Expert: "bg-amber-400",
  Agent: "bg-sage-400",
  Client: "bg-brand-500",
};

const roleDominant = (roles: RoleName[]): RoleName =>
  PRIORITE_ROLE.find((r) => roles.includes(r)) ?? "Client";

const initiales = (nom: string) =>
  nom.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

/** Chevron des <select> personnalisés (appearance-none les prive du natif). */
const ChevronSelect = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-paper-faint pointer-events-none"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5.5 8 L10 12.5 L14.5 8" />
  </svg>
);

const dateCourte = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
    : "—";

const AdminUsers = () => {
  const { user: moi } = useAuth();

  const TAILLE_PAGE = 9;

  const [donnees, setDonnees] = useState<PagedResult<AuthUser> | null>(null);
  const [chargement, setChargement] = useState(true);
  // Distingue le tout premier chargement (grille de squelettes) des
  // rechargements déclenchés par la recherche : sans cela, chaque
  // frappe fait clignoter toute la grille en squelettes, ce qui ne se
  // lit pas comme une recherche « en direct » mais comme un rechargement
  // de page.
  const [premierChargement, setPremierChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [succes, setSucces] = useState<string | null>(null);

  const [stats, setStats] = useState<AuthStats | null>(null);

  const [recherche, setRecherche] = useState("");
  const [filtreRole, setFiltreRole] = useState("");
  const [filtreActif, setFiltreActif] = useState("");
  const [page, setPage] = useState(1);
  const [enCours, setEnCours] = useState<string | null>(null);

  // Boîtes de dialogue. `formulaire` vaut "nouveau" en création, ou le
  // compte à modifier.
  const [formulaire, setFormulaire] = useState<AuthUser | "nouveau" | null>(null);
  const [aSupprimer, setASupprimer] = useState<AuthUser | null>(null);
  const [aReinitialiser, setAReinitialiser] = useState<AuthUser | null>(null);

  const charger = useCallback(async () => {
    setChargement(true);
    setErreur(null);

    const params = new URLSearchParams({ page: String(page), pageSize: String(TAILLE_PAGE) });
    if (recherche.trim()) params.set("search", recherche.trim());
    if (filtreRole) params.set("role", filtreRole);
    if (filtreActif) params.set("isActive", filtreActif);

    try {
      setDonnees(await api.get<PagedResult<AuthUser>>(`/admin/users?${params}`));
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : "Chargement impossible.");
    } finally {
      setChargement(false);
      setPremierChargement(false);
    }
  }, [page, recherche, filtreRole, filtreActif]);

  const chargerStats = useCallback(async () => {
    try {
      setStats(await api.get<AuthStats>("/admin/users/stats"));
    } catch {
      /* la bande de statistiques reste masquée si l'appel échoue */
    }
  }, []);

  // Anti-rebond : sans lui, chaque frappe déclenche une requête et les
  // réponses reviennent dans le désordre.
  useEffect(() => {
    const t = setTimeout(charger, 300);
    return () => clearTimeout(t);
  }, [charger]);

  useEffect(() => {
    void chargerStats();
  }, [chargerStats]);

  const remplacer = (maj: AuthUser) =>
    setDonnees((d) => (d ? { ...d, items: d.items.map((u) => (u.id === maj.id ? maj : u)) } : d));

  const annoncer = (message: string) => {
    setSucces(message);
    setErreur(null);
    setTimeout(() => setSucces(null), 4000);
  };

  const agir = async (compte: AuthUser, action: () => Promise<void>) => {
    setEnCours(compte.id);
    setErreur(null);
    try {
      await action();
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : "Opération impossible.");
    } finally {
      setEnCours(null);
    }
  };

  const basculerRole = (compte: AuthUser, role: RoleName) => {
    const roles = compte.roles.includes(role)
      ? compte.roles.filter((r) => r !== role)
      : [...compte.roles, role];

    if (roles.length === 0) {
      setErreur("Un compte doit conserver au moins un rôle.");
      return;
    }

    void agir(compte, async () => {
      remplacer(await api.put<AuthUser>(`/admin/users/${compte.id}/roles`, { roles }));
    });
  };

  const basculerActivation = (compte: AuthUser) =>
    void agir(compte, async () => {
      remplacer(
        await api.put<AuthUser>(`/admin/users/${compte.id}/active`, {
          isActive: !compte.isActive,
        }),
      );
      void chargerStats();
    });

  const supprimer = async () => {
    if (!aSupprimer) return;
    await agir(aSupprimer, async () => {
      await api.delete(`/admin/users/${aSupprimer.id}`);
      setASupprimer(null);
      annoncer(`Compte ${aSupprimer.email} supprimé.`);
      await charger();
      void chargerStats();
    });
  };

  const filtresActifs = Boolean(recherche.trim() || filtreRole || filtreActif);

  return (
    <div className="max-w-7xl mx-auto">
      <header className="mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            Utilisateurs &amp; rôles
          </h1>
          <p className="text-paper-muted max-w-2xl">
            Comptes d'accès à la plateforme. Retirer un rôle prend effet
            immédiatement ; désactiver un compte révoque aussi ses sessions
            ouvertes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormulaire("nouveau")}
          className="px-4 py-2.5 rounded-lg bg-clay-500 text-white text-sm font-medium shadow-card
            hover:bg-clay-600 hover:shadow-card-hover active:translate-y-px
            transition-all duration-300 flex-none"
        >
          + Nouveau compte
        </button>
      </header>

      {/* Bande d'indicateurs — mêmes données que le tableau de bord,
          pour retrouver ses repères sans changer d'écran. */}
      {stats && (
        <div className="grid-4-cols mb-8">
          <StatCard libelle="Comptes" valeur={stats.totalUsers} ton="info" />
          <StatCard libelle="Actifs" valeur={stats.activeUsers} ton="succes" />
          <StatCard
            libelle="Verrouillés"
            valeur={stats.lockedUsers}
            ton={stats.lockedUsers > 0 ? "alerte" : "neutre"}
          />
          <StatCard libelle="Nouveaux · 30j" valeur={stats.newUsersLast30Days} ton="attention" />
        </div>
      )}

      {/* Filtres — dans un <form> pour hériter du style global des
          champs (fond, bordure, anneau de focus) ; le seul enfant qui
          s'en sert vraiment est un input hors <form>, sans lui il reste
          à l'apparence brute du navigateur. */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="card-border rounded-2xl p-3 mb-6 grid gap-3 sm:grid-cols-[1fr_auto_auto]"
      >
        {/* Recherche — icône, effacement, indicateur d'activité */}
        <div className="relative">
          <label htmlFor="recherche" className="sr-only">Rechercher un compte</label>

          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4.5 text-paper-faint pointer-events-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="9" cy="9" r="6.5" />
            <path d="M18 18 L13.8 13.8" />
          </svg>

          <input
            id="recherche"
            type="search"
            value={recherche}
            onChange={(e) => {
              setPage(1);
              setRecherche(e.target.value);
            }}
            placeholder="Nom, e-mail ou téléphone…"
            autoComplete="off"
            className="!pl-10 !pr-10 !rounded-xl"
          />

          {/* Un seul indicateur à droite : la roue tourne pendant la
              requête, sinon le bouton d'effacement apparaît s'il y a du
              texte. Les deux ne se recouvrent jamais. */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
            {chargement && !premierChargement ? (
              <span
                aria-hidden="true"
                className="size-4 rounded-full border-2 border-ink-500 border-t-brand-500 animate-spin"
              />
            ) : (
              recherche && (
                <button
                  type="button"
                  onClick={() => {
                    setPage(1);
                    setRecherche("");
                  }}
                  aria-label="Effacer la recherche"
                  className="size-5 rounded-full flex items-center justify-center text-paper-faint
                    hover:bg-ink-600 hover:text-paper transition-colors duration-150"
                >
                  ×
                </button>
              )
            )}
          </div>
        </div>

        <div className="relative">
          <label htmlFor="role" className="sr-only">Filtrer par rôle</label>
          <select
            id="role"
            value={filtreRole}
            onChange={(e) => {
              setPage(1);
              setFiltreRole(e.target.value);
            }}
            className="!appearance-none !pr-9 !rounded-xl"
          >
            <option value="">Tous les rôles</option>
            {TOUS_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <ChevronSelect />
        </div>

        <div className="relative">
          <label htmlFor="actif" className="sr-only">Filtrer par état</label>
          <select
            id="actif"
            value={filtreActif}
            onChange={(e) => {
              setPage(1);
              setFiltreActif(e.target.value);
            }}
            className="!appearance-none !pr-9 !rounded-xl"
          >
            <option value="">Tous les états</option>
            <option value="true">Actifs</option>
            <option value="false">Désactivés</option>
          </select>
          <ChevronSelect />
        </div>
      </form>

      {erreur && (
        <p role="alert" className="mb-6 text-sm text-clay-400 bg-clay-500/10 border border-clay-500/30 rounded-lg px-4 py-3">
          {erreur}
        </p>
      )}

      {succes && (
        <p role="status" className="mb-6 text-sm text-sage-400 bg-sage-400/10 border border-sage-400/30 rounded-lg px-4 py-3">
          {succes}
        </p>
      )}

      {/* Compteur de résultats — reste affiché pendant un rechargement
          en arrière-plan, pour ne pas clignoter à chaque frappe. */}
      {donnees && (
        <p className="text-paper-faint text-xs mb-4 flex items-center gap-2">
          <span>
            {donnees.totalCount} compte{donnees.totalCount > 1 ? "s" : ""}
            {filtresActifs ? " correspondant" + (donnees.totalCount > 1 ? "s" : "") + " à ces critères" : ""}
          </span>
          {chargement && !premierChargement && (
            <span aria-hidden="true" className="size-1 rounded-full bg-brand-500 animate-pulse" />
          )}
        </p>
      )}

      {/* Grille de comptes. Seul le tout premier chargement affiche des
          squelettes ; une recherche qui rejoue la requête garde les
          résultats précédents visibles, légèrement atténués, plutôt que
          de vider l'écran à chaque frappe. */}
      {premierChargement ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="card-border rounded-2xl p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="size-11 rounded-full bg-ink-600" />
                <div className="flex-1 min-w-0">
                  <div className="h-3.5 w-28 bg-ink-600 rounded mb-2" />
                  <div className="h-3 w-36 bg-ink-600 rounded" />
                </div>
              </div>
              <div className="h-6 w-full bg-ink-600 rounded mb-4" />
              <div className="h-3 w-full bg-ink-600 rounded" />
            </div>
          ))}
        </div>
      ) : donnees?.items.length === 0 ? (
        <div className="card-border rounded-2xl flex flex-col items-center text-center py-16 px-6">
          <span className="size-14 rounded-2xl bg-ink-600 flex items-center justify-center mb-5">
            <img src="/icons/garanties/assistance.svg" alt="" aria-hidden="true" className="size-7 opacity-60" />
          </span>
          <h3 className="font-display text-lg font-semibold mb-1.5">Aucun compte trouvé</h3>
          <p className="text-paper-muted text-sm max-w-sm">
            {filtresActifs
              ? "Aucun compte ne correspond à ces critères. Essayez d'élargir la recherche."
              : "Aucun compte n'a encore été créé."}
          </p>
        </div>
      ) : (
        <div
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 transition-opacity duration-200
            ${chargement ? "opacity-50" : "opacity-100"}`}
        >
          {donnees?.items.map((compte) => {
            const cestMoi = compte.id === moi?.id;
            const verrouille = enCours === compte.id;
            const dominant = roleDominant(compte.roles);

            return (
              <article
                key={compte.id}
                className={`card-border card-lift rounded-2xl p-5 flex flex-col gap-4
                  ${verrouille ? "opacity-60 pointer-events-none" : ""}`}
              >
                {/* En-tête : avatar, identité, menu d'actions */}
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`size-11 flex-none rounded-full text-white flex items-center justify-center
                      font-display font-bold text-sm ${AVATAR_ROLE[dominant]}`}
                  >
                    {initiales(compte.fullName)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-paper font-semibold text-sm truncate flex items-center gap-2">
                      <span className="truncate">{compte.fullName}</span>
                      {cestMoi && (
                        <span className="text-[9px] uppercase tracking-wider text-brand-500 flex-none">
                          vous
                        </span>
                      )}
                    </p>
                    <p className="text-paper-faint text-xs truncate">{compte.email}</p>
                  </div>

                  <DropdownMenu
                    triggerLabel={`Actions pour ${compte.fullName}`}
                    trigger={<span aria-hidden="true" className="text-lg leading-none">⋯</span>}
                    items={[
                      { label: "Modifier", onClick: () => setFormulaire(compte) },
                      { label: "Réinitialiser le mot de passe", onClick: () => setAReinitialiser(compte) },
                      {
                        label: cestMoi ? "Suppression indisponible" : "Supprimer",
                        onClick: () => setASupprimer(compte),
                        tone: "danger",
                        disabled: cestMoi,
                      },
                    ]}
                  />
                </div>

                {/* Rôles */}
                <div className="flex flex-wrap gap-1.5">
                  {TOUS_ROLES.map((role) => {
                    const actif = compte.roles.includes(role);
                    return (
                      <button
                        key={role}
                        type="button"
                        disabled={verrouille}
                        onClick={() => basculerRole(compte, role)}
                        aria-pressed={actif}
                        title={actif ? `Retirer le rôle ${role}` : `Attribuer le rôle ${role}`}
                        className={`px-2 py-0.5 rounded-full border text-[11px] font-medium
                          transition-colors duration-200 disabled:opacity-50
                          ${actif ? COULEUR_ROLE[role] : "border-ink-500 text-paper-faint hover:border-brand-500 hover:text-brand-500"}`}
                      >
                        {role}
                      </button>
                    );
                  })}
                </div>

                {/* Dates */}
                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-paper-faint uppercase tracking-wider text-[10px] mb-0.5">Inscrit le</dt>
                    <dd className="text-paper-muted tabular">{dateCourte(compte.createdAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-paper-faint uppercase tracking-wider text-[10px] mb-0.5">Connexion</dt>
                    <dd className="text-paper-muted tabular">{dateCourte(compte.lastLoginAt)}</dd>
                  </div>
                </dl>

                {/* État, en pied de carte */}
                <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-ink-500">
                  <span className="text-paper-faint text-[10px] uppercase tracking-wider">État du compte</span>
                  <button
                    type="button"
                    disabled={verrouille || cestMoi}
                    onClick={() => basculerActivation(compte)}
                    title={
                      cestMoi
                        ? "Vous ne pouvez pas désactiver votre propre compte"
                        : compte.isActive ? "Désactiver ce compte" : "Réactiver ce compte"
                    }
                    className={`px-3 py-1 rounded-full border text-xs font-medium
                      transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                      ${compte.isActive
                        ? "border-sage-400/40 bg-sage-400/12 text-sage-400"
                        : "border-clay-500/40 bg-clay-500/12 text-clay-400"}`}
                  >
                    {compte.isActive ? "Actif" : "Désactivé"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {donnees && donnees.totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 mt-6 card-border rounded-2xl px-4 py-3">
          <p className="text-paper-faint text-xs">
            Page {donnees.page} sur {donnees.totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg border border-ink-500 text-sm text-paper-muted
                hover:text-paper hover:border-brand-500 disabled:opacity-40
                disabled:cursor-not-allowed transition-colors duration-200"
            >
              Précédent
            </button>
            <button
              type="button"
              disabled={page >= donnees.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-ink-500 text-sm text-paper-muted
                hover:text-paper hover:border-brand-500 disabled:opacity-40
                disabled:cursor-not-allowed transition-colors duration-200"
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Création / modification */}
      {formulaire && (
        <UserFormDialog
          compte={formulaire === "nouveau" ? null : formulaire}
          onClose={() => setFormulaire(null)}
          onSaved={(compte) => {
            if (formulaire === "nouveau") {
              annoncer(`Compte ${compte.email} créé.`);
              void charger();
              void chargerStats();
            } else {
              remplacer(compte);
              annoncer("Compte mis à jour.");
            }
          }}
        />
      )}

      {/* Réinitialisation du mot de passe */}
      {aReinitialiser && (
        <ResetPasswordDialog
          compte={aReinitialiser}
          onClose={() => setAReinitialiser(null)}
          onDone={() => annoncer(`Mot de passe de ${aReinitialiser.email} réinitialisé.`)}
        />
      )}

      {/* Confirmation de suppression */}
      {aSupprimer && (
        <Modal
          title="Supprimer ce compte ?"
          onClose={() => setASupprimer(null)}
          footer={
            <>
              <button
                type="button"
                onClick={() => setASupprimer(null)}
                className="px-4 py-2.5 rounded-lg border border-ink-500 text-sm text-paper-muted
                  hover:text-paper hover:border-brand-500 transition-colors duration-200"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={supprimer}
                disabled={enCours === aSupprimer.id}
                className="px-4 py-2.5 rounded-lg bg-clay-500 text-white text-sm font-medium shadow-card
                  hover:bg-clay-600 disabled:opacity-60 transition-all duration-300"
              >
                {enCours === aSupprimer.id ? "Suppression…" : "Supprimer définitivement"}
              </button>
            </>
          }
        >
          <p className="text-paper">
            Le compte <strong className="font-semibold">{aSupprimer.fullName}</strong> (
            {aSupprimer.email}) sera supprimé, ainsi que ses sessions.
          </p>
          <p className="text-paper-muted text-sm mt-3">
            L'opération est irréversible. Pour bloquer l'accès sans perdre
            l'historique, préférez la désactivation.
          </p>
        </Modal>
      )}
    </div>
  );
};

/** Attribution d'un nouveau mot de passe par un administrateur. */
const ResetPasswordDialog = ({
  compte,
  onClose,
  onDone,
}: {
  compte: AuthUser;
  onClose: () => void;
  onDone: () => void;
}) => {
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const soumettre = async (e: FormEvent) => {
    e.preventDefault();
    setErreur(null);
    setEnvoi(true);

    try {
      await api.put(`/admin/users/${compte.id}/password`, { newPassword: motDePasse });
      onDone();
      onClose();
    } catch (err) {
      setErreur(err instanceof ApiError ? err.message : "Réinitialisation impossible.");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <Modal
      title="Réinitialiser le mot de passe"
      description={compte.email}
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
            form="formulaire-mdp"
            disabled={envoi}
            className="px-4 py-2.5 rounded-lg bg-clay-500 text-white text-sm font-medium shadow-card
              hover:bg-clay-600 disabled:opacity-60 transition-all duration-300"
          >
            {envoi ? "Enregistrement…" : "Réinitialiser"}
          </button>
        </>
      }
    >
      <form id="formulaire-mdp" onSubmit={soumettre} noValidate>
        <label htmlFor="nouveau-mdp">Nouveau mot de passe</label>
        <input
          id="nouveau-mdp"
          type="text"
          required
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
          placeholder="8 caractères minimum, lettres et chiffres"
        />
        <p className="text-paper-faint text-xs mt-2 leading-relaxed">
          Affiché en clair pour que vous puissiez le transmettre. Toutes les
          sessions ouvertes de ce compte seront fermées, et un éventuel
          verrouillage levé.
        </p>

        {erreur && (
          <p role="alert" className="mt-4 text-sm text-clay-400 bg-clay-500/10 border border-clay-500/30 rounded-lg px-4 py-3">
            {erreur}
          </p>
        )}
      </form>
    </Modal>
  );
};

export default AdminUsers;
