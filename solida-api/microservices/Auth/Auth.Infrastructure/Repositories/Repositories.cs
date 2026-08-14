using Auth.Application.Interfaces;
using Auth.Domain.Entities;
using Auth.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Auth.Infrastructure.Repositories;

public class UserRepository : IUserRepository
{
    private readonly AuthDbContext _db;

    public UserRepository(AuthDbContext db) => _db = db;

    /// <summary>
    /// Les rôles sont systématiquement chargés : ils entrent dans le JWT
    /// et dans chaque DTO. Les laisser en chargement paresseux
    /// provoquerait une requête par utilisateur sur les listes admin.
    /// </summary>
    private IQueryable<User> WithRoles() =>
        _db.Users.Include(u => u.Roles).ThenInclude(ur => ur.Role);

    public Task<User?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        WithRoles().FirstOrDefaultAsync(u => u.Id == id, ct);

    public Task<User?> GetByEmailAsync(string email, CancellationToken ct = default) =>
        WithRoles().FirstOrDefaultAsync(u => u.Email == email, ct);

    public Task<bool> EmailExistsAsync(string email, CancellationToken ct = default) =>
        _db.Users.AnyAsync(u => u.Email == email, ct);

    public Task<bool> EmailTakenByOtherAsync(string email, Guid userId, CancellationToken ct = default) =>
        _db.Users.AnyAsync(u => u.Email == email && u.Id != userId, ct);

    public async Task AddAsync(User user, CancellationToken ct = default) =>
        await _db.Users.AddAsync(user, ct);

    public void Update(User user) => _db.Users.Update(user);

    public void Remove(User user) => _db.Users.Remove(user);

    public Task<int> CountAdminsAsync(CancellationToken ct = default) =>
        _db.UserRoles.CountAsync(ur => ur.Role.Name == "Admin", ct);

    public async Task<(IReadOnlyList<User> Items, int Total)> SearchAsync(
        string? search, string? role, bool? isActive, int page, int pageSize,
        CancellationToken ct = default)
    {
        var query = WithRoles().AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var motif = $"%{search.Trim()}%";
            query = query.Where(u =>
                EF.Functions.ILike(u.Email, motif) ||
                EF.Functions.ILike(u.FullName, motif) ||
                EF.Functions.ILike(u.PhoneNumber, motif));
        }

        if (!string.IsNullOrWhiteSpace(role))
            query = query.Where(u => u.Roles.Any(ur => ur.Role.Name == role));

        if (isActive is not null)
            query = query.Where(u => u.IsActive == isActive);

        var total = await query.CountAsync(ct);

        var items = await query
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return (items, total);
    }

    public Task<int> CountAsync(CancellationToken ct = default) =>
        _db.Users.CountAsync(ct);

    public Task<int> CountActiveAsync(CancellationToken ct = default) =>
        _db.Users.CountAsync(u => u.IsActive, ct);

    public Task<int> CountLockedAsync(CancellationToken ct = default) =>
        _db.Users.CountAsync(u => u.LockedUntil != null && u.LockedUntil > DateTimeOffset.UtcNow, ct);

    public Task<int> CountCreatedSinceAsync(DateTimeOffset since, CancellationToken ct = default) =>
        _db.Users.CountAsync(u => u.CreatedAt >= since, ct);

    public async Task<IReadOnlyDictionary<string, int>> CountByRoleAsync(CancellationToken ct = default)
    {
        // Agrégation côté PostgreSQL : compter en mémoire imposerait de
        // rapatrier toutes les liaisons utilisateur-rôle.
        var lignes = await _db.UserRoles
            .GroupBy(ur => ur.Role.Name)
            .Select(g => new { Role = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        return lignes.ToDictionary(l => l.Role, l => l.Count);
    }
}

public class RoleRepository : IRoleRepository
{
    private readonly AuthDbContext _db;

    public RoleRepository(AuthDbContext db) => _db = db;

    public Task<Role?> GetByNameAsync(string name, CancellationToken ct = default) =>
        _db.Roles.FirstOrDefaultAsync(r => r.Name == name, ct);

    public async Task<IReadOnlyList<Role>> GetByNamesAsync(
        IEnumerable<string> names, CancellationToken ct = default)
    {
        var liste = names.ToList();
        return await _db.Roles.Where(r => liste.Contains(r.Name)).ToListAsync(ct);
    }

    public async Task<IReadOnlyList<Role>> GetAllAsync(CancellationToken ct = default) =>
        await _db.Roles.OrderBy(r => r.Name).ToListAsync(ct);
}

public class RefreshTokenRepository : IRefreshTokenRepository
{
    private readonly AuthDbContext _db;

    public RefreshTokenRepository(AuthDbContext db) => _db = db;

    public Task<RefreshToken?> GetByTokenAsync(string token, CancellationToken ct = default) =>
        _db.RefreshTokens.FirstOrDefaultAsync(t => t.Token == token, ct);

    public Task<RefreshToken?> GetByIdAsync(Guid id, CancellationToken ct = default) =>
        _db.RefreshTokens.FirstOrDefaultAsync(t => t.Id == id, ct);

    public async Task AddAsync(RefreshToken token, CancellationToken ct = default) =>
        await _db.RefreshTokens.AddAsync(token, ct);

    public async Task<IReadOnlyList<RefreshToken>> GetActiveByUserAsync(
        Guid userId, CancellationToken ct = default) =>
        await _db.RefreshTokens
            .Where(t => t.UserId == userId
                        && t.RevokedAt == null
                        && t.ExpiresAt > DateTimeOffset.UtcNow)
            .ToListAsync(ct);

    public void Update(RefreshToken token) => _db.RefreshTokens.Update(token);
}
