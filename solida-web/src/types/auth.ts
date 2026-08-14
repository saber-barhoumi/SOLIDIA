/** Reflète Shared.Contracts.Auth côté .NET. À garder aligné. */

export type RoleName = "Client" | "Agent" | "Expert" | "Admin";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  preferredLanguage: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  roles: RoleName[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: AuthUser;
}

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  preferredLanguage: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface AuthStats {
  totalUsers: number;
  activeUsers: number;
  lockedUsers: number;
  newUsersLast30Days: number;
  usersByRole: Record<string, number>;
}

/** Forme d'erreur renvoyée par ApiControllerBase. */
export interface ApiErrorBody {
  code: string;
  detail: string;
  status: number;
}

// --- Administration des comptes -----------------------------------

export interface CreateUserPayload {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  preferredLanguage: string;
  roles: RoleName[];
}

export interface UpdateUserPayload {
  email: string;
  fullName: string;
  phoneNumber: string;
  preferredLanguage: string;
}

// --- Libre-service -------------------------------------------------

export interface UpdateProfilePayload {
  fullName: string;
  phoneNumber: string;
  preferredLanguage: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface Session {
  id: string;
  createdAt: string;
  expiresAt: string;
  createdByIp: string | null;
  isCurrent: boolean;
}
