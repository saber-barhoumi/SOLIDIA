using Auth.Application.Interfaces;
using Auth.Application.Services;
using Auth.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Shared.Common;

namespace Auth.Infrastructure.Data;

/// <summary>
/// Amorçage : les quatre rôles, puis un premier administrateur.
///
/// Sans ce compte initial, le back office serait inaccessible — aucune
/// inscription publique ne délivre le rôle Admin.
/// </summary>
public class AuthDbSeeder
{
    private readonly AuthDbContext _db;
    private readonly IPasswordHasher _hasher;
    private readonly AuthOptions _options;
    private readonly ILogger<AuthDbSeeder> _log;

    public AuthDbSeeder(
        AuthDbContext db,
        IPasswordHasher hasher,
        AuthOptions options,
        ILogger<AuthDbSeeder> log)
    {
        _db = db;
        _hasher = hasher;
        _options = options;
        _log = log;
    }

    private static readonly (string Name, string Description)[] RolesParDefaut =
    {
        (Roles.Client, "Assuré : souscription, sinistres et documents personnels."),
        (Roles.Agent, "Gestionnaire : contrats, paiements et suivi des dossiers."),
        (Roles.Expert, "Expert : validation des évaluations de dégâts."),
        (Roles.Admin, "Administrateur : accès complet au back office."),
    };

    public async Task SeedAsync(CancellationToken ct = default)
    {
        await _db.Database.MigrateAsync(ct);

        var existants = await _db.Roles.Select(r => r.Name).ToListAsync(ct);
        var manquants = RolesParDefaut.Where(r => !existants.Contains(r.Name)).ToList();

        if (manquants.Count > 0)
        {
            _db.Roles.AddRange(manquants.Select(r => new Role(r.Name, r.Description)));
            await _db.SaveChangesAsync(ct);
            _log.LogInformation("Rôles créés : {Roles}", string.Join(", ", manquants.Select(r => r.Name)));
        }

        if (await _db.Users.AnyAsync(ct)) return;

        if (string.IsNullOrWhiteSpace(_options.SeedAdminPassword))
        {
            // Refus explicite plutôt qu'un mot de passe par défaut : un
            // compte administrateur aux identifiants connus est la
            // première chose que cherche un scanner automatisé.
            _log.LogWarning(
                "Aucun administrateur créé : renseignez Auth:SeedAdminPassword " +
                "(ou la variable AUTH__SEEDADMINPASSWORD) pour amorcer le back office.");
            return;
        }

        var role = await _db.Roles.FirstAsync(r => r.Name == Roles.Admin, ct);

        var admin = User.Create(
            _options.SeedAdminEmail,
            _hasher.Hash(_options.SeedAdminPassword),
            _options.SeedAdminFullName,
            "+21600000000");

        admin.AssignRole(role);

        _db.Users.Add(admin);
        await _db.SaveChangesAsync(ct);

        _log.LogInformation("Administrateur initial créé : {Email}", _options.SeedAdminEmail);
    }
}
