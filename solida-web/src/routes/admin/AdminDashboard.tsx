import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "@/lib/apiClient";
import { adminModules } from "@/data/adminModules";
import { useAuth } from "@/auth/AuthContext";
import StatCard from "@/components/ui/StatCard";
import DonutChart from "@/components/ui/DonutChart";
import type { AuthStats } from "@/types/auth";

const ROLE_LIBELLES: Record<string, string> = {
  Client: "Assurés",
  Agent: "Gestionnaires",
  Expert: "Experts",
  Admin: "Administrateurs",
};

const ROLE_COULEURS: Record<string, string> = {
  Client: "bg-brand-500",
  Agent: "bg-sage-400",
  Expert: "bg-amber-400",
  Admin: "bg-clay-500",
};

/** Mêmes couleurs que ROLE_COULEURS, en jetons CSS : le donut est un
 *  SVG et ne peut pas consommer directement les classes Tailwind. */
const ROLE_COULEURS_SVG: Record<string, string> = {
  Client: "var(--color-brand-500)",
  Agent: "var(--color-sage-400)",
  Expert: "var(--color-amber-400)",
  Admin: "var(--color-clay-500)",
};

/**
 * Jauge horizontale pour un taux (0–100).
 *
 * Réservée à des proportions réellement calculées à partir des
 * statistiques chargées — jamais une valeur inventée pour « faire
 * analytique ». C'est ce qui distingue un tableau de bord crédible
 * d'un habillage vide.
 */
const Jauge = ({
  libelle,
  valeur,
  total,
  ton,
}: {
  libelle: string;
  valeur: number;
  total: number;
  ton: "succes" | "alerte";
}) => {
  const part = total > 0 ? Math.round((valeur / total) * 100) : 0;
  const couleur = ton === "succes" ? "bg-sage-400" : "bg-clay-500";
  const texte = ton === "succes" ? "text-sage-400" : "text-clay-400";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <span className="text-paper text-sm font-medium">{libelle}</span>
        <span className={`font-display text-2xl font-bold tabular ${texte}`}>{part}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-ink-600 overflow-hidden">
        <div
          className={`h-full rounded-full ${couleur} transition-[width] duration-700 ease-out`}
          style={{ width: `${part}%` }}
        />
      </div>
      <p className="text-paper-faint text-xs mt-1.5 tabular">
        {valeur} sur {total} compte{total > 1 ? "s" : ""}
      </p>
    </div>
  );
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<AuthStats | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    let annule = false;

    api
      .get<AuthStats>("/admin/users/stats")
      .then((s) => !annule && setStats(s))
      .catch((e) =>
        !annule &&
        setErreur(e instanceof ApiError ? e.message : "Statistiques indisponibles."),
      )
      .finally(() => !annule && setChargement(false));

    return () => {
      annule = true;
    };
  }, []);

  const aVenir = adminModules.filter((m) => m.status === "a-venir");
  const branches = adminModules.filter((m) => m.status === "actif").length;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Bandeau d'accueil — même langage visuel que l'espace client :
          fond sombre volontaire pour porter du texte blanc lisible,
          seule surface non neutre de l'écran. */}
      <section className="relative rounded-3xl overflow-hidden border border-ink-500 shadow-card mb-8">
        <img
          src="/illustrations/admin-hero.svg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="relative z-10 p-7 md:p-10 lg:p-12">
          <p className="text-brand-200 text-xs uppercase tracking-[0.16em] font-semibold mb-3">
            Back office SOLIDA
          </p>

          <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-3">
            Bonjour, {user?.fullName.split(" ")[0]}
          </h1>

          <p className="text-brand-100 md:text-lg max-w-xl">
            {branches} module{branches > 1 ? "s" : ""} opérationnel
            {branches > 1 ? "s" : ""} sur {adminModules.length} prévus au cahier
            des charges.
          </p>

          <dl className="grid grid-cols-3 gap-6 mt-8 pt-6 border-t border-white/20 max-w-lg">
            {[
              ["Comptes", stats ? String(stats.totalUsers) : "—"],
              ["Actifs", stats ? String(stats.activeUsers) : "—"],
              ["Modules branchés", `${branches}/${adminModules.length}`],
            ].map(([libelle, valeur]) => (
              <div key={libelle}>
                <dt className="text-brand-200 text-[11px] uppercase tracking-wider">{libelle}</dt>
                <dd className="font-display text-2xl md:text-3xl font-bold text-white tabular mt-0.5">
                  {valeur}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {erreur && (
        <p
          role="alert"
          className="mb-8 text-sm text-clay-400 bg-clay-500/10 border border-clay-500/30 rounded-lg px-4 py-3"
        >
          {erreur} — vérifiez que le service Auth est démarré sur le port 5000.
        </p>
      )}

      {/* Compteurs réels */}
      <section aria-label="Indicateurs des comptes" className="mb-10">
        <h2 className="text-paper font-semibold mb-4">Comptes</h2>

        {chargement ? (
          <div className="grid-4-cols">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="card-border rounded-2xl p-6 animate-pulse">
                <div className="h-3 w-24 bg-ink-600 rounded mb-3" />
                <div className="h-9 w-16 bg-ink-600 rounded mb-2" />
                <div className="h-3 w-32 bg-ink-600 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid-4-cols">
            <StatCard
              libelle="Comptes"
              valeur={stats?.totalUsers ?? 0}
              precision="Tous rôles confondus"
              icon="/icons/garanties/vol-incendie.svg"
              ton="info"
            />
            <StatCard
              libelle="Actifs"
              valeur={stats?.activeUsers ?? 0}
              precision="Peuvent se connecter"
              icon="/icons/garanties/assistance.svg"
              ton="succes"
            />
            <StatCard
              libelle="Verrouillés"
              valeur={stats?.lockedUsers ?? 0}
              precision="Trop de tentatives échouées"
              icon="/icons/garanties/bris-de-glace.svg"
              ton={(stats?.lockedUsers ?? 0) > 0 ? "alerte" : "neutre"}
            />
            <StatCard
              libelle="Nouveaux"
              valeur={stats?.newUsersLast30Days ?? 0}
              precision="Inscrits sur 30 jours"
              icon="/icons/souscrire.svg"
              ton="attention"
            />
          </div>
        )}
      </section>

      {/* Analytique — répartition par rôle et santé des comptes */}
      {stats && (
        <section aria-label="Analyses des comptes" className="mb-10">
          <h2 className="text-paper font-semibold mb-4">Analyse des comptes</h2>

          <div className="grid lg:grid-cols-[auto_1fr] gap-6">
            {/* Répartition par rôle, en anneau */}
            <div className="card-border rounded-2xl p-6 md:p-7 flex flex-col sm:flex-row lg:flex-col items-center gap-6">
              <DonutChart
                data={Object.keys(ROLE_LIBELLES).map((role) => ({
                  label: role,
                  value: stats.usersByRole[role] ?? 0,
                  color: ROLE_COULEURS_SVG[role],
                }))}
                centerValue={stats.totalUsers}
                centerLabel="comptes"
              />

              <ul className="flex flex-col gap-2.5 w-full sm:w-auto lg:w-full">
                {Object.entries(ROLE_LIBELLES).map(([role, libelle]) => {
                  const n = stats.usersByRole[role] ?? 0;
                  const part = stats.totalUsers > 0 ? Math.round((n / stats.totalUsers) * 100) : 0;

                  return (
                    <li key={role} className="flex items-center gap-2.5 text-sm">
                      <span
                        aria-hidden="true"
                        className={`size-2.5 rounded-full flex-none ${ROLE_COULEURS[role]}`}
                      />
                      <span className="text-paper-muted flex-1 min-w-0 truncate">{libelle}</span>
                      <span className="text-paper font-medium tabular">{n}</span>
                      <span className="text-paper-faint text-xs tabular w-10 text-right">{part}%</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Santé des comptes */}
            <div className="card-border rounded-2xl p-6 md:p-7 flex flex-col justify-center gap-7">
              <Jauge
                libelle="Taux d'activation"
                valeur={stats.activeUsers}
                total={stats.totalUsers}
                ton="succes"
              />
              <Jauge
                libelle="Comptes verrouillés"
                valeur={stats.lockedUsers}
                total={stats.totalUsers}
                ton="alerte"
              />
            </div>
          </div>
        </section>
      )}

      {/* Ce qui reste à brancher — dit explicitement plutôt que simulé */}
      <section aria-label="Modules à venir">
        <h2 className="text-paper font-semibold mb-2">Modules en attente de leur microservice</h2>
        <p className="text-paper-muted text-sm mb-4 max-w-2xl">
          Ces écrans font partie du cahier des charges mais leur service backend
          n'est pas encore développé. Aucun chiffre n'est affiché pour eux :
          mieux vaut une case vide qu'un indicateur inventé.
        </p>

        <div className="grid-3-cols">
          {aVenir.map((module) => (
            <Link
              key={module.id}
              to={module.path}
              className="card-border card-lift rounded-2xl p-5 flex flex-col gap-2"
            >
              <div className="flex items-center gap-3">
                <span className="size-10 flex-none rounded-xl bg-ink-600 flex items-center justify-center">
                  <img src={module.icon} alt="" aria-hidden="true" className="size-5 opacity-70" />
                </span>
                <span className="text-paper font-medium">{module.label}</span>
              </div>
              <p className="text-paper-faint text-sm leading-snug">{module.description}</p>
              <span className="text-brand-500 text-xs mt-auto pt-2 font-medium">
                Service {module.service}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
