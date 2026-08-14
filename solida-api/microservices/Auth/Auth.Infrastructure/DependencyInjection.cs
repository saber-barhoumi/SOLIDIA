using Auth.Application.Interfaces;
using Auth.Application.Services;
using Auth.Infrastructure.Data;
using Auth.Infrastructure.Repositories;
using Auth.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Auth.Infrastructure;

/// <summary>
/// Câblage de l'Infrastructure.
///
/// Regroupé ici pour que Program.cs n'ait pas à connaître EF Core ni le
/// détail des implémentations : la couche API ne voit que les
/// interfaces déclarées dans Application.
/// </summary>
public static class DependencyInjection
{
    public static IServiceCollection AddAuthInfrastructure(
        this IServiceCollection services, IConfiguration configuration)
    {
        var connexion = configuration.GetConnectionString("AuthDatabase")
            ?? throw new InvalidOperationException(
                "Chaîne de connexion « AuthDatabase » absente de la configuration.");

        services.AddDbContext<AuthDbContext>(options =>
            options.UseNpgsql(connexion, npgsql =>
            {
                npgsql.MigrationsHistoryTable("__ef_migrations", AuthDbContext.Schema);
                // Le conteneur PostgreSQL n'est pas toujours prêt quand
                // l'API démarre : quelques tentatives évitent un échec
                // au lancement de la pile Docker.
                npgsql.EnableRetryOnFailure(3, TimeSpan.FromSeconds(5), null);
            }));

        // AuthOptions est exposé en instance nue, et non en IOptions<> :
        // la couche Application n'a ainsi aucune dépendance au système
        // de configuration. La validation ValidateOnStart déclarée dans
        // Program.cs s'applique quand même, puisqu'on résout par IOptions.
        services.AddSingleton(sp => sp.GetRequiredService<IOptions<AuthOptions>>().Value);

        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<AuthDbContext>());
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRoleRepository, RoleRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();

        services.AddSingleton<IPasswordHasher, PasswordHasher>();
        services.AddSingleton<IJwtTokenService, JwtTokenService>();

        services.AddScoped<AuthService>();
        services.AddScoped<UserAdminService>();
        services.AddScoped<AuthDbSeeder>();
        services.AddScoped<DevDataSeeder>();

        return services;
    }
}
