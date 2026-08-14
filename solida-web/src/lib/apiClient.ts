import type { ApiErrorBody } from "@/types/auth";

/**
 * Client HTTP du Front Office.
 *
 * Toutes les requêtes passent par `/api`, que Vite proxifie vers
 * l'API Gateway en développement (voir vite.config.ts). Le front n'a
 * donc jamais à connaître l'adresse réelle des microservices.
 */

const ACCESS_KEY = "solida.accessToken";
const REFRESH_KEY = "solida.refreshToken";

export const tokenStore = {
  get access() {
    return localStorage.getItem(ACCESS_KEY);
  },
  get refresh() {
    return localStorage.getItem(REFRESH_KEY);
  },
  save(access: string, refresh: string) {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
  /** Après un changement de mot de passe : le jeton d'accès reste
   *  valide jusqu'à son échéance, mais le rafraîchissement a été
   *  révoqué côté serveur. */
  clearRefresh() {
    localStorage.removeItem(REFRESH_KEY);
  },
};

/**
 * Erreur portant le code stable renvoyé par l'API.
 *
 * Champs déclarés explicitement plutôt qu'en propriétés de paramètre :
 * le projet compile avec `erasableSyntaxOnly`, qui n'accepte que la
 * syntaxe TypeScript effaçable sans transformation.
 */
export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

/**
 * Rafraîchissement en cours, partagé.
 *
 * Sans cela, trois requêtes qui échouent en 401 simultanément
 * déclencheraient trois rotations : la première consommerait le jeton,
 * les deux suivantes le présenteraient déjà utilisé — ce que le backend
 * interprète comme un vol et qui révoque toute la session.
 */
let rafraichissementEnCours: Promise<boolean> | null = null;

async function rafraichirJeton(): Promise<boolean> {
  const refreshToken = tokenStore.refresh;
  if (!refreshToken) return false;

  try {
    const reponse = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!reponse.ok) {
      tokenStore.clear();
      return false;
    }

    const data = await reponse.json();
    tokenStore.save(data.accessToken, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

interface RequeteOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Interne : empêche une boucle de rafraîchissement. */
  _reessai?: boolean;
}

export async function apiRequest<T>(chemin: string, options: RequeteOptions = {}): Promise<T> {
  const { body, _reessai, headers, ...reste } = options;

  const entetes = new Headers(headers);
  if (body !== undefined) entetes.set("Content-Type", "application/json");

  const acces = tokenStore.access;
  if (acces) entetes.set("Authorization", `Bearer ${acces}`);

  const reponse = await fetch(`/api${chemin}`, {
    ...reste,
    headers: entetes,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  // 401 : le jeton d'accès a probablement expiré. On tente une rotation
  // puis on rejoue la requête, une seule fois.
  if (reponse.status === 401 && !_reessai && tokenStore.refresh) {
    rafraichissementEnCours ??= rafraichirJeton().finally(() => {
      rafraichissementEnCours = null;
    });

    if (await rafraichissementEnCours) {
      return apiRequest<T>(chemin, { ...options, _reessai: true });
    }
  }

  if (!reponse.ok) {
    let corps: Partial<ApiErrorBody> = {};
    try {
      corps = await reponse.json();
    } catch {
      /* réponse sans corps JSON exploitable */
    }

    throw new ApiError(
      corps.code ?? "erreur_reseau",
      corps.detail ?? messageParDefaut(reponse.status),
      reponse.status,
    );
  }

  if (reponse.status === 204) return undefined as T;
  return (await reponse.json()) as T;
}

function messageParDefaut(status: number): string {
  if (status === 0) return "Serveur injoignable. Vérifiez que l'API est démarrée.";
  if (status === 401) return "Session expirée. Reconnectez-vous.";
  if (status === 403) return "Vous n'avez pas les droits nécessaires.";
  if (status === 404) return "Ressource introuvable.";
  if (status >= 500) return "Le serveur a rencontré une erreur. Réessayez plus tard.";
  return "La requête n'a pas abouti.";
}

/** En-têtes supplémentaires ponctuels (ex. X-Refresh-Token). */
type Extras = { headers?: HeadersInit };

export const api = {
  get: <T>(chemin: string, extras?: Extras) => apiRequest<T>(chemin, extras),
  post: <T>(chemin: string, body?: unknown, extras?: Extras) =>
    apiRequest<T>(chemin, { method: "POST", body, ...extras }),
  put: <T>(chemin: string, body?: unknown, extras?: Extras) =>
    apiRequest<T>(chemin, { method: "PUT", body, ...extras }),
  delete: <T>(chemin: string, extras?: Extras) =>
    apiRequest<T>(chemin, { method: "DELETE", ...extras }),
};
