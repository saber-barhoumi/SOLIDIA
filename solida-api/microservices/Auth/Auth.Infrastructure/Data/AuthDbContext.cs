using Auth.Application.Interfaces;
using Auth.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Auth.Infrastructure.Data;

/// <summary>
/// Contexte du service Auth.
///
/// Isolé dans le schéma PostgreSQL « auth ». Chaque microservice
/// possède le sien : en développement ils partagent l'instance, en
/// production ils peuvent être séparés sans changer une ligne de code.
/// </summary>
public class AuthDbContext : DbContext, IUnitOfWork
{
    public const string Schema = "auth";

    public AuthDbContext(DbContextOptions<AuthDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.HasDefaultSchema(Schema);
        builder.ApplyConfigurationsFromAssembly(typeof(AuthDbContext).Assembly);
        base.OnModelCreating(builder);
    }
}
