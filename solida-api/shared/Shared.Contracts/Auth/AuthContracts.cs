namespace Shared.Contracts.Auth;

/// <summary>
/// Contrats d'échange du service Auth.
///
/// Dans shared/ et non dans Auth.Application : l'API Gateway et les
/// autres microservices doivent pouvoir désérialiser ces formes sans
/// prendre une dépendance sur les entités internes du service Auth.
/// </summary>
public sealed record RegisterRequest(
    string Email,
    string Password,
    string FullName,
    string PhoneNumber,
    string PreferredLanguage = "fr");

public sealed record LoginRequest(string Email, string Password);

public sealed record RefreshRequest(string RefreshToken);

public sealed record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTimeOffset ExpiresAt,
    UserDto User);

public sealed record UserDto(
    Guid Id,
    string Email,
    string FullName,
    string PhoneNumber,
    string PreferredLanguage,
    bool IsActive,
    DateTimeOffset CreatedAt,
    DateTimeOffset? LastLoginAt,
    IReadOnlyList<string> Roles);

/// <summary>Page de résultats — évite de rapatrier toute la table côté admin.</summary>
public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int TotalCount)
{
    public int TotalPages => PageSize == 0 ? 0 : (int)Math.Ceiling(TotalCount / (double)PageSize);
}

public sealed record UpdateRolesRequest(IReadOnlyList<string> Roles);

public sealed record SetActiveRequest(bool IsActive);

/// <summary>
/// Création d'un compte par un administrateur.
///
/// Distinct de <see cref="RegisterRequest"/> : celui-ci porte les rôles,
/// que l'inscription publique n'a pas le droit de choisir.
/// </summary>
public sealed record CreateUserRequest(
    string Email,
    string Password,
    string FullName,
    string PhoneNumber,
    string PreferredLanguage,
    IReadOnlyList<string> Roles);

/// <summary>Modification de l'état civil d'un compte. Les rôles et
/// l'activation ont leurs propres routes.</summary>
public sealed record UpdateUserRequest(
    string Email,
    string FullName,
    string PhoneNumber,
    string PreferredLanguage);

/// <summary>Réinitialisation par un administrateur, sans connaître l'ancien.</summary>
public sealed record ResetPasswordRequest(string NewPassword);

/// <summary>Changement par l'intéressé, qui doit prouver l'ancien.</summary>
public sealed record ChangePasswordRequest(string CurrentPassword, string NewPassword);

public sealed record UpdateProfileRequest(
    string FullName,
    string PhoneNumber,
    string PreferredLanguage);

/// <summary>Session ouverte, vue depuis le profil.</summary>
public sealed record SessionDto(
    Guid Id,
    DateTimeOffset CreatedAt,
    DateTimeOffset ExpiresAt,
    string? CreatedByIp,
    bool IsCurrent);

/// <summary>Compteurs du tableau de bord admin, périmètre Auth uniquement.</summary>
public sealed record AuthStatsDto(
    int TotalUsers,
    int ActiveUsers,
    int LockedUsers,
    int NewUsersLast30Days,
    IReadOnlyDictionary<string, int> UsersByRole);
