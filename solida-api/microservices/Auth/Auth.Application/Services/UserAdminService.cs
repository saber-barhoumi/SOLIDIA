using Auth.Application.Interfaces;
using Auth.Domain.Entities;
using Shared.Common;
using Shared.Common.Results;
using Shared.Contracts.Auth;

namespace Auth.Application.Services;

/// <summary>
/// Module « Utilisateurs &amp; rôles » du back office.
///
/// Ne couvre que ce que le service Auth possède réellement : comptes,
/// rôles et sessions. Les clients, contrats et sinistres appartiennent
/// à d'autres microservices et ne se lisent pas d'ici.
/// </summary>
public class UserAdminService
{
    private readonly IUserRepository _users;
    private readonly IRoleRepository _roles;
    private readonly IRefreshTokenRepository _refreshTokens;
    private readonly IPasswordHasher _hasher;
    private readonly IUnitOfWork _uow;

    public UserAdminService(
        IUserRepository users,
        IRoleRepository roles,
        IRefreshTokenRepository refreshTokens,
        IPasswordHasher hasher,
        IUnitOfWork uow)
    {
        _users = users;
        _roles = roles;
        _refreshTokens = refreshTokens;
        _hasher = hasher;
        _uow = uow;
    }

    public async Task<Result<UserDto>> GetByIdAsync(Guid id, CancellationToken ct = default)
    {
        var user = await _users.GetByIdAsync(id, ct);

        return user is null
            ? Result.Failure<UserDto>(Error.NotFound("compte_introuvable", "Compte introuvable."))
            : Result.Success(AuthService.ToDto(user));
    }

    public async Task<Result<UserDto>> CreateAsync(
        CreateUserRequest request, CancellationToken ct = default)
    {
        var probleme = UserValidation.First(
            UserValidation.Identity(request.Email, request.FullName, request.PhoneNumber, request.PreferredLanguage),
            UserValidation.Password(request.Password));

        if (probleme is not null) return Result.Failure<UserDto>(probleme);

        var rolesInvalides = ValiderRoles(request.Roles);
        if (rolesInvalides is not null) return Result.Failure<UserDto>(rolesInvalides);

        var email = request.Email.Trim().ToLowerInvariant();
        if (await _users.EmailExistsAsync(email, ct))
            return Result.Failure<UserDto>(
                Error.Conflict("email_deja_utilise", "Un compte existe déjà avec cette adresse."));

        var user = User.Create(
            email,
            _hasher.Hash(request.Password),
            request.FullName,
            request.PhoneNumber,
            request.PreferredLanguage);

        foreach (var role in await _roles.GetByNamesAsync(request.Roles, ct))
            user.AssignRole(role);

        await _users.AddAsync(user, ct);
        await _uow.SaveChangesAsync(ct);

        return Result.Success(AuthService.ToDto(user, request.Roles));
    }

    public async Task<Result<UserDto>> UpdateAsync(
        Guid userId, UpdateUserRequest request, CancellationToken ct = default)
    {
        var probleme = UserValidation.Identity(
            request.Email, request.FullName, request.PhoneNumber, request.PreferredLanguage);

        if (probleme is not null) return Result.Failure<UserDto>(probleme);

        var user = await _users.GetByIdAsync(userId, ct);
        if (user is null)
            return Result.Failure<UserDto>(Error.NotFound("compte_introuvable", "Compte introuvable."));

        var email = request.Email.Trim().ToLowerInvariant();
        if (await _users.EmailTakenByOtherAsync(email, userId, ct))
            return Result.Failure<UserDto>(
                Error.Conflict("email_deja_utilise", "Cette adresse est déjà attribuée à un autre compte."));

        user.ChangeEmail(email);
        user.UpdateProfile(request.FullName, request.PhoneNumber, request.PreferredLanguage);
        _users.Update(user);
        await _uow.SaveChangesAsync(ct);

        return Result.Success(AuthService.ToDto(user));
    }

    public async Task<Result> DeleteAsync(
        Guid userId, Guid actingAdminId, CancellationToken ct = default)
    {
        if (userId == actingAdminId)
            return Result.Failure(Error.Forbidden(
                "auto_suppression", "Vous ne pouvez pas supprimer votre propre compte."));

        var user = await _users.GetByIdAsync(userId, ct);
        if (user is null)
            return Result.Failure(Error.NotFound("compte_introuvable", "Compte introuvable."));

        // Supprimer le dernier administrateur fermerait définitivement
        // le back office : plus personne ne pourrait en réattribuer le rôle.
        var estAdmin = user.Roles.Any(r => r.Role.Name == Roles.Admin);
        if (estAdmin && await _users.CountAdminsAsync(ct) <= 1)
            return Result.Failure(Error.Forbidden(
                "dernier_admin",
                "Ce compte est le dernier administrateur. Attribuez le rôle Admin à un autre compte avant de le supprimer."));

        _users.Remove(user);
        await _uow.SaveChangesAsync(ct);

        return Result.Success();
    }

    /// <summary>
    /// Réinitialisation par un administrateur, sans connaître l'ancien
    /// mot de passe. Toutes les sessions du compte sont coupées.
    /// </summary>
    public async Task<Result> ResetPasswordAsync(
        Guid userId, string nouveauMotDePasse, CancellationToken ct = default)
    {
        var probleme = UserValidation.Password(nouveauMotDePasse);
        if (probleme is not null) return Result.Failure(probleme);

        var user = await _users.GetByIdAsync(userId, ct);
        if (user is null)
            return Result.Failure(Error.NotFound("compte_introuvable", "Compte introuvable."));

        user.ChangePassword(_hasher.Hash(nouveauMotDePasse));

        // Un verrouillage en cours n'a plus lieu d'être : le mot de
        // passe qui avait échoué n'existe plus.
        user.ClearLockout();
        _users.Update(user);

        foreach (var session in await _refreshTokens.GetActiveByUserAsync(userId, ct))
        {
            session.Revoke();
            _refreshTokens.Update(session);
        }

        await _uow.SaveChangesAsync(ct);
        return Result.Success();
    }

    private static Error? ValiderRoles(IReadOnlyList<string> roles)
    {
        if (roles.Count == 0)
            return Error.Validation("roles_vides", "Un compte doit porter au moins un rôle.");

        var inconnus = roles.Where(r => !Roles.IsKnown(r)).ToList();

        return inconnus.Count > 0
            ? Error.Validation("role_inconnu", $"Rôle inconnu : {string.Join(", ", inconnus)}.")
            : null;
    }

    public async Task<Result<PagedResult<UserDto>>> SearchAsync(
        string? search, string? role, bool? isActive, int page, int pageSize,
        CancellationToken ct = default)
    {
        // Bornes dures : une page non plafonnée laisse un appelant
        // demander la table entière en une requête.
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        if (!string.IsNullOrWhiteSpace(role) && !Roles.IsKnown(role))
            return Result.Failure<PagedResult<UserDto>>(
                Error.Validation("role_inconnu", $"Rôle inconnu : {role}."));

        var (items, total) = await _users.SearchAsync(search, role, isActive, page, pageSize, ct);

        return Result.Success(new PagedResult<UserDto>(
            items.Select(u => AuthService.ToDto(u)).ToList(), page, pageSize, total));
    }

    public async Task<Result<UserDto>> UpdateRolesAsync(
        Guid userId, IReadOnlyList<string> roleNames, Guid actingAdminId,
        CancellationToken ct = default)
    {
        var user = await _users.GetByIdAsync(userId, ct);
        if (user is null)
            return Result.Failure<UserDto>(Error.NotFound("compte_introuvable", "Compte introuvable."));

        var inconnus = roleNames.Where(r => !Roles.IsKnown(r)).ToList();
        if (inconnus.Count > 0)
            return Result.Failure<UserDto>(
                Error.Validation("role_inconnu", $"Rôle inconnu : {string.Join(", ", inconnus)}."));

        if (roleNames.Count == 0)
            return Result.Failure<UserDto>(
                Error.Validation("roles_vides", "Un compte doit conserver au moins un rôle."));

        // Un administrateur ne peut pas se retirer son propre rôle Admin :
        // le dernier à le faire fermerait le back office à tout le monde.
        if (userId == actingAdminId && !roleNames.Contains(Roles.Admin))
            return Result.Failure<UserDto>(Error.Forbidden(
                "auto_retrait_admin",
                "Vous ne pouvez pas retirer votre propre rôle Admin. Demandez-le à un autre administrateur."));

        var roles = await _roles.GetByNamesAsync(roleNames, ct);
        user.ReplaceRoles(roles);
        _users.Update(user);
        await _uow.SaveChangesAsync(ct);

        return Result.Success(AuthService.ToDto(user, roleNames));
    }

    public async Task<Result<UserDto>> SetActiveAsync(
        Guid userId, bool isActive, Guid actingAdminId, CancellationToken ct = default)
    {
        if (userId == actingAdminId && !isActive)
            return Result.Failure<UserDto>(Error.Forbidden(
                "auto_desactivation", "Vous ne pouvez pas désactiver votre propre compte."));

        var user = await _users.GetByIdAsync(userId, ct);
        if (user is null)
            return Result.Failure<UserDto>(Error.NotFound("compte_introuvable", "Compte introuvable."));

        user.SetActive(isActive);
        _users.Update(user);

        // Désactiver sans révoquer laisserait la session en cours
        // fonctionner jusqu'à péremption du jeton d'accès.
        if (!isActive)
        {
            foreach (var jeton in await _refreshTokens.GetActiveByUserAsync(userId, ct))
            {
                jeton.Revoke();
                _refreshTokens.Update(jeton);
            }
        }

        await _uow.SaveChangesAsync(ct);
        return Result.Success(AuthService.ToDto(user));
    }

    public async Task<Result<AuthStatsDto>> GetStatsAsync(CancellationToken ct = default)
    {
        var depuis = DateTimeOffset.UtcNow.AddDays(-30);

        return Result.Success(new AuthStatsDto(
            await _users.CountAsync(ct),
            await _users.CountActiveAsync(ct),
            await _users.CountLockedAsync(ct),
            await _users.CountCreatedSinceAsync(depuis, ct),
            await _users.CountByRoleAsync(ct)));
    }

    public async Task<Result<IReadOnlyList<string>>> GetRolesAsync(CancellationToken ct = default)
    {
        var roles = await _roles.GetAllAsync(ct);
        return Result.Success<IReadOnlyList<string>>(roles.Select(r => r.Name).ToList());
    }
}
