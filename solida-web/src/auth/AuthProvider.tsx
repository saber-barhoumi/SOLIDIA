import { useCallback, useEffect, useMemo, useState } from "react";
import { api, tokenStore } from "@/lib/apiClient";
import { AuthContext, type AuthContextValue } from "./AuthContext";
import type {
  AuthResponse,
  AuthUser,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  RoleName,
  UpdateProfilePayload,
} from "@/types/auth";

/**
 * Session courante de l'utilisateur.
 *
 * Les rôles ne sont jamais lus depuis le jeton côté client : ils sont
 * relus via /auth/me. Un JWT est lisible et modifiable dans le
 * navigateur — s'en servir pour décider de l'accès reviendrait à
 * laisser l'utilisateur s'attribuer ses propres droits. Ici les gardes
 * de route ne font que masquer l'interface ; c'est le backend qui
 * autorise réellement, via ses politiques.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Rétablissement de la session au chargement, si un jeton subsiste.
  useEffect(() => {
    let annule = false;

    (async () => {
      if (!tokenStore.access && !tokenStore.refresh) {
        setLoading(false);
        return;
      }

      try {
        const profil = await api.get<AuthUser>("/auth/me");
        if (!annule) setUser(profil);
      } catch {
        tokenStore.clear();
        if (!annule) setUser(null);
      } finally {
        if (!annule) setLoading(false);
      }
    })();

    return () => {
      annule = true;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const reponse = await api.post<AuthResponse>("/auth/login", payload);
    tokenStore.save(reponse.accessToken, reponse.refreshToken);
    setUser(reponse.user);
    return reponse.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const reponse = await api.post<AuthResponse>("/auth/register", payload);
    tokenStore.save(reponse.accessToken, reponse.refreshToken);
    setUser(reponse.user);
    return reponse.user;
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStore.refresh;

    // La session locale est vidée quoi qu'il arrive : si le serveur est
    // injoignable, l'utilisateur doit tout de même être déconnecté ici.
    try {
      if (refreshToken) await api.post("/auth/logout", { refreshToken });
    } catch {
      /* révocation serveur impossible — sans conséquence côté client */
    } finally {
      tokenStore.clear();
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(async (payload: UpdateProfilePayload) => {
    const maj = await api.put<AuthUser>("/auth/me", payload);
    setUser(maj);
    return maj;
  }, []);

  const changePassword = useCallback(async (payload: ChangePasswordPayload) => {
    await api.put("/auth/me/password", payload);

    // Le serveur révoque toutes les autres sessions ; celle-ci reste
    // valide, mais son jeton de rafraîchissement ne l'est plus. On le
    // retire pour que la prochaine expiration du jeton d'accès mène à
    // une reconnexion propre plutôt qu'à un 401 inexpliqué.
    tokenStore.clearRefresh();
  }, []);

  const hasRole = useCallback(
    (...roles: RoleName[]) => !!user && roles.some((r) => user.roles.includes(r)),
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout, updateProfile, changePassword, hasRole }),
    [user, loading, login, register, logout, updateProfile, changePassword, hasRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
