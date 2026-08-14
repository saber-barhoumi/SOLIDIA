using Auth.Domain.Entities;

namespace Auth.Application.Interfaces;

/// <summary>
/// Contrats que la couche Infrastructure devra satisfaire.
///
/// Ils sont déclarés ici, dans Application, et non dans Infrastructure :
/// c'est ce qui inverse la dépendance et permet de tester les cas
/// d'usage sans base de données.
/// </summary>
public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<User?> GetByEmailAsync(string email, CancellationToken ct = default);
    Task<bool> EmailExistsAsync(string email, CancellationToken ct = default);

    /// <summary>Unicité de l'e-mail lors d'une modification, en excluant
    /// le compte lui-même.</summary>
    Task<bool> EmailTakenByOtherAsync(string email, Guid userId, CancellationToken ct = default);

    Task AddAsync(User user, CancellationToken ct = default);
    void Update(User user);
    void Remove(User user);

    /// <summary>Sert à refuser la suppression ou la rétrogradation du
    /// dernier administrateur.</summary>
    Task<int> CountAdminsAsync(CancellationToken ct = default);

    Task<(IReadOnlyList<User> Items, int Total)> SearchAsync(
        string? search,
        string? role,
        bool? isActive,
        int page,
        int pageSize,
        CancellationToken ct = default);

    Task<int> CountAsync(CancellationToken ct = default);
    Task<int> CountActiveAsync(CancellationToken ct = default);
    Task<int> CountLockedAsync(CancellationToken ct = default);
    Task<int> CountCreatedSinceAsync(DateTimeOffset since, CancellationToken ct = default);
    Task<IReadOnlyDictionary<string, int>> CountByRoleAsync(CancellationToken ct = default);
}

public interface IRoleRepository
{
    Task<Role?> GetByNameAsync(string name, CancellationToken ct = default);
    Task<IReadOnlyList<Role>> GetByNamesAsync(IEnumerable<string> names, CancellationToken ct = default);
    Task<IReadOnlyList<Role>> GetAllAsync(CancellationToken ct = default);
}

public interface IRefreshTokenRepository
{
    Task<RefreshToken?> GetByTokenAsync(string token, CancellationToken ct = default);
    Task<RefreshToken?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task AddAsync(RefreshToken token, CancellationToken ct = default);
    Task<IReadOnlyList<RefreshToken>> GetActiveByUserAsync(Guid userId, CancellationToken ct = default);
    void Update(RefreshToken token);
}

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string hash, string password);
}

public interface IJwtTokenService
{
    (string Token, DateTimeOffset ExpiresAt) CreateAccessToken(User user, IEnumerable<string> roles);
    string CreateRefreshToken();
}
