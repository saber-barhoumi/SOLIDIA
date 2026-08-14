using Auth.Application.Interfaces;
using Auth.Domain.Entities;
using Shared.Common;
using Shared.Common.Results;
using Shared.Contracts.Auth;

namespace Auth.Application.Services;

/// <summary>
/// Inscription, connexion, rotation et révocation de jetons.
///
/// Ne connaît ni HTTP, ni Entity Framework : uniquement les interfaces
/// déclarées dans Application. C'est ce qui rend ces règles testables
/// sans base de données et réutilisables hors d'une API REST.
/// </summary>
public class AuthService
{
    private readonly IUserRepository _users;
    private readonly IRoleRepository _roles;
    private readonly IRefreshTokenRepository _refreshTokens;
    private readonly IPasswordHasher _hasher;
    private readonly IJwtTokenService _jwt;
    private readonly IUnitOfWork _uow;
    private readonly AuthOptions _options;

    public AuthService(
        IUserRepository users,
        IRoleRepository roles,
        IRefreshTokenRepository refreshTokens,
        IPasswordHasher hasher,
        IJwtTokenService jwt,
        IUnitOfWork uow,
        AuthOptions options)
    {
        _users = users;
        _roles = roles;
        _refreshTokens = refreshTokens;
        _hasher = hasher;
        _jwt = jwt;
        _uow = uow;
        _options = options;
    }

    public async Task<Result<AuthResponse>> RegisterAsync(
        RegisterRequest request, string? ip, CancellationToken ct = default)
    {
        var validation = ValidateRegistration(request);
        if (validation is not null) return Result.Failure<AuthResponse>(validation);

        var email = request.Email.Trim().ToLowerInvariant();

        if (await _users.EmailExistsAsync(email, ct))
        {
            return Result.Failure<AuthResponse>(
                Error.Conflict("email_deja_utilise", "Un compte existe déjà avec cette adresse."));
        }

        var user = User.Create(
            email,
            _hasher.Hash(request.Password),
            request.FullName,
            request.PhoneNumber,
            request.PreferredLanguage);

        // L'inscription publique ne délivre que le rôle Client. Les rôles
        // du back office s'attribuent depuis l'administration : sans cela,
        // il suffirait de forger la requête pour devenir Admin.
        var clientRole = await _roles.GetByNameAsync(Roles.Client, ct);
        if (clientRole is null)
        {
            return Result.Failure<AuthResponse>(
                Error.NotFound("role_manquant", "Le rôle Client est absent de la base."));
        }

        user.AssignRole(clientRole);

        await _users.AddAsync(user, ct);
        await _uow.SaveChangesAsync(ct);

        return Result.Success(await IssueTokensAsync(user, new[] { Roles.Client }, ip, ct));
    }

    public async Task<Result<AuthResponse>> LoginAsync(
        LoginRequest request, string? ip, CancellationToken ct = default)
    {
        // Message identique quelle que soit la cause : distinguer
        // « compte inconnu » de « mot de passe faux » permettrait
        // d'énumérer les adresses inscrites.
        var invalide = Error.Unauthorized(
            "identifiants_invalides", "Adresse e-mail ou mot de passe incorrect.");

        var email = request.Email?.Trim().ToLowerInvariant() ?? string.Empty;
        var user = await _users.GetByEmailAsync(email, ct);

        if (user is null) return Result.Failure<AuthResponse>(invalide);

        if (user.IsLockedOut)
        {
            return Result.Failure<AuthResponse>(Error.Forbidden(
                "compte_verrouille",
                $"Trop de tentatives. Réessayez après {user.LockedUntil:HH\\hmm}."));
        }

        if (!user.IsActive)
        {
            return Result.Failure<AuthResponse>(Error.Forbidden(
                "compte_desactive", "Ce compte a été désactivé. Contactez votre conseiller."));
        }

        if (!_hasher.Verify(user.PasswordHash, request.Password ?? string.Empty))
        {
            user.RegisterFailedLogin(_options.MaxFailedLogins, TimeSpan.FromMinutes(_options.LockoutMinutes));
            _users.Update(user);
            await _uow.SaveChangesAsync(ct);
            return Result.Failure<AuthResponse>(invalide);
        }

        user.RegisterSuccessfulLogin();
        _users.Update(user);

        var roles = user.Roles.Select(r => r.Role.Name).ToList();
        var response = await IssueTokensAsync(user, roles, ip, ct);
        await _uow.SaveChangesAsync(ct);

        return Result.Success(response);
    }

    public async Task<Result<AuthResponse>> RefreshAsync(
        string refreshToken, string? ip, CancellationToken ct = default)
    {
        var stored = await _refreshTokens.GetByTokenAsync(refreshToken, ct);

        if (stored is null)
        {
            return Result.Failure<AuthResponse>(
                Error.Unauthorized("jeton_inconnu", "Session invalide. Reconnectez-vous."));
        }

        // Un jeton déjà consommé qui revient signale un vol : on coupe
        // toute la chaîne de sessions du compte plutôt que ce seul jeton.
        if (!stored.IsActive)
        {
            foreach (var actif in await _refreshTokens.GetActiveByUserAsync(stored.UserId, ct))
            {
                actif.Revoke();
                _refreshTokens.Update(actif);
            }

            await _uow.SaveChangesAsync(ct);

            return Result.Failure<AuthResponse>(Error.Unauthorized(
                "jeton_reutilise", "Session expirée pour raison de sécurité. Reconnectez-vous."));
        }

        var user = await _users.GetByIdAsync(stored.UserId, ct);
        if (user is null || !user.IsActive)
        {
            return Result.Failure<AuthResponse>(
                Error.Unauthorized("compte_indisponible", "Ce compte n'est plus accessible."));
        }

        var roles = user.Roles.Select(r => r.Role.Name).ToList();
        var response = await IssueTokensAsync(user, roles, ip, ct);

        stored.Revoke(response.RefreshToken);
        _refreshTokens.Update(stored);
        await _uow.SaveChangesAsync(ct);

        return Result.Success(response);
    }

    public async Task<Result> LogoutAsync(string refreshToken, CancellationToken ct = default)
    {
        var stored = await _refreshTokens.GetByTokenAsync(refreshToken, ct);

        // Déconnecter un jeton déjà mort n'est pas une erreur : le client
        // veut seulement que la session n'existe plus.
        if (stored is not null && stored.IsActive)
        {
            stored.Revoke();
            _refreshTokens.Update(stored);
            await _uow.SaveChangesAsync(ct);
        }

        return Result.Success();
    }

    public async Task<Result<UserDto>> GetCurrentAsync(Guid userId, CancellationToken ct = default)
    {
        var user = await _users.GetByIdAsync(userId, ct);

        return user is null
            ? Result.Failure<UserDto>(Error.NotFound("compte_introuvable", "Compte introuvable."))
            : Result.Success(ToDto(user));
    }

    private async Task<AuthResponse> IssueTokensAsync(
        User user, IEnumerable<string> roles, string? ip, CancellationToken ct)
    {
        var roleList = roles.ToList();
        var (accessToken, expiresAt) = _jwt.CreateAccessToken(user, roleList);
        var refreshValue = _jwt.CreateRefreshToken();

        await _refreshTokens.AddAsync(
            new RefreshToken(
                user.Id,
                refreshValue,
                DateTimeOffset.UtcNow.AddDays(_options.RefreshTokenDays),
                ip),
            ct);

        return new AuthResponse(accessToken, refreshValue, expiresAt, ToDto(user, roleList));
    }

    internal static UserDto ToDto(User user, IReadOnlyList<string>? roles = null) => new(
        user.Id,
        user.Email,
        user.FullName,
        user.PhoneNumber,
        user.PreferredLanguage,
        user.IsActive,
        user.CreatedAt,
        user.LastLoginAt,
        roles ?? user.Roles.Select(r => r.Role.Name).ToList());

    private static Error? ValidateRegistration(RegisterRequest r) =>
        UserValidation.First(
            UserValidation.Identity(r.Email, r.FullName, r.PhoneNumber, r.PreferredLanguage),
            UserValidation.Password(r.Password));

    // ---------------------------------------------------------------
    // Libre-service : l'utilisateur agit sur son propre compte
    // ---------------------------------------------------------------

    public async Task<Result<UserDto>> UpdateProfileAsync(
        Guid userId, UpdateProfileRequest request, CancellationToken ct = default)
    {
        var probleme = UserValidation.First(
            UserValidation.FullName(request.FullName),
            UserValidation.PhoneNumber(request.PhoneNumber),
            UserValidation.Language(request.PreferredLanguage));

        if (probleme is not null) return Result.Failure<UserDto>(probleme);

        var user = await _users.GetByIdAsync(userId, ct);
        if (user is null)
            return Result.Failure<UserDto>(Error.NotFound("compte_introuvable", "Compte introuvable."));

        // L'e-mail n'est volontairement pas modifiable ici : il sert
        // d'identifiant de connexion, son changement passe par
        // l'administration.
        user.UpdateProfile(request.FullName, request.PhoneNumber, request.PreferredLanguage);
        _users.Update(user);
        await _uow.SaveChangesAsync(ct);

        return Result.Success(ToDto(user));
    }

    public async Task<Result> ChangePasswordAsync(
        Guid userId, ChangePasswordRequest request, CancellationToken ct = default)
    {
        var probleme = UserValidation.Password(request.NewPassword);
        if (probleme is not null) return Result.Failure(probleme);

        var user = await _users.GetByIdAsync(userId, ct);
        if (user is null)
            return Result.Failure(Error.NotFound("compte_introuvable", "Compte introuvable."));

        if (!_hasher.Verify(user.PasswordHash, request.CurrentPassword ?? string.Empty))
            return Result.Failure(Error.Unauthorized(
                "mot_de_passe_actuel_incorrect", "Le mot de passe actuel est incorrect."));

        if (request.CurrentPassword == request.NewPassword)
            return Result.Failure(Error.Validation(
                "mot_de_passe_identique", "Le nouveau mot de passe doit être différent de l'ancien."));

        user.ChangePassword(_hasher.Hash(request.NewPassword));
        _users.Update(user);

        // Toutes les autres sessions tombent : si le changement fait
        // suite à une compromission, laisser les sessions ouvertes
        // n'aurait servi à rien.
        foreach (var session in await _refreshTokens.GetActiveByUserAsync(userId, ct))
        {
            session.Revoke();
            _refreshTokens.Update(session);
        }

        await _uow.SaveChangesAsync(ct);
        return Result.Success();
    }

    public async Task<Result<IReadOnlyList<SessionDto>>> GetSessionsAsync(
        Guid userId, string? currentRefreshToken, CancellationToken ct = default)
    {
        var sessions = await _refreshTokens.GetActiveByUserAsync(userId, ct);

        return Result.Success<IReadOnlyList<SessionDto>>(sessions
            .OrderByDescending(s => s.CreatedAt)
            .Select(s => new SessionDto(
                s.Id, s.CreatedAt, s.ExpiresAt, s.CreatedByIp,
                IsCurrent: currentRefreshToken is not null && s.Token == currentRefreshToken))
            .ToList());
    }

    public async Task<Result> RevokeSessionAsync(
        Guid userId, Guid sessionId, CancellationToken ct = default)
    {
        var session = await _refreshTokens.GetByIdAsync(sessionId, ct);

        // Le contrôle d'appartenance est indispensable : sans lui,
        // n'importe quel utilisateur authentifié pourrait fermer la
        // session d'un autre en devinant un identifiant.
        if (session is null || session.UserId != userId)
            return Result.Failure(Error.NotFound("session_introuvable", "Session introuvable."));

        if (session.IsActive)
        {
            session.Revoke();
            _refreshTokens.Update(session);
            await _uow.SaveChangesAsync(ct);
        }

        return Result.Success();
    }
}
