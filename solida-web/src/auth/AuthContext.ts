import { createContext, useContext } from "react";
import type {
  AuthUser,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  RoleName,
  UpdateProfilePayload,
} from "@/types/auth";

export interface AuthContextValue {
  user: AuthUser | null;
  /** Vrai tant que la session initiale n'a pas été résolue. */
  loading: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<AuthUser>;
  changePassword: (payload: ChangePasswordPayload) => Promise<void>;
  hasRole: (...roles: RoleName[]) => boolean;
}

/**
 * Page d'atterrissage après connexion, selon le rôle.
 *
 * Seul Admin ouvre le back office : y envoyer un Agent ou un Expert le
 * mènerait droit à « Accès refusé ». Tous les autres rôles vont à
 * l'espace personnel — sans cela, un utilisateur qui vient d'ouvrir une
 * session retombe sur la page commerciale, ce qui donne l'impression
 * que la connexion a échoué.
 */
export function landingFor(user: AuthUser): string {
  return user.roles.includes("Admin") ? "/admin" : "/espace-client";
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur de <AuthProvider>.");
  }
  return context;
}
