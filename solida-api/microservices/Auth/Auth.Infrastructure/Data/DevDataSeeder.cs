using Auth.Application.Interfaces;
using Auth.Application.Services;
using Auth.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Shared.Common;

namespace Auth.Infrastructure.Data;

/// <summary>
/// Jeu de comptes de démonstration, couvrant les quatre rôles.
///
/// Ne s'exécute qu'en environnement de développement ET si
/// <c>Auth:SeedTestUsers</c> vaut <c>true</c>. Deux verrous plutôt
/// qu'un : une variable d'environnement mal recopiée en production ne
/// doit pas suffire à créer des comptes aux identifiants publiés.
///
/// Idempotent : relancer l'API ne crée pas de doublons et ne réinitialise
/// pas les mots de passe déjà modifiés.
/// </summary>
public class DevDataSeeder
{
    private readonly AuthDbContext _db;
    private readonly IPasswordHasher _hasher;
    private readonly AuthOptions _options;
    private readonly ILogger<DevDataSeeder> _log;

    public DevDataSeeder(
        AuthDbContext db,
        IPasswordHasher hasher,
        AuthOptions options,
        ILogger<DevDataSeeder> log)
    {
        _db = db;
        _hasher = hasher;
        _options = options;
        _log = log;
    }

    private sealed record CompteDemo(
        string Email,
        string NomComplet,
        string Telephone,
        string Langue,
        string[] Roles,
        bool Actif = true);

    /// <summary>
    /// Noms et immatriculations volontairement tunisiens : les écrans du
    /// back office doivent être relus avec des données réalistes, pas
    /// avec « Test User 1 ».
    /// </summary>
    private static readonly CompteDemo[] Comptes =
    {
        new("agent@solida.tn",   "Sonia Mabrouk",      "+21671000101", "fr", new[] { Roles.Agent }),
        new("expert@solida.tn",  "Karim Trabelsi",     "+21671000102", "fr", new[] { Roles.Expert }),
        new("superviseur@solida.tn", "Leïla Gharbi",   "+21671000103", "fr", new[] { Roles.Agent, Roles.Expert }),

        new("amine.bensalah@exemple.tn", "Amine Ben Salah",  "+21620111222", "fr", new[] { Roles.Client }),
        new("ines.tounsi@exemple.tn",    "Ines Tounsi",      "+21622333444", "fr", new[] { Roles.Client }),
        new("karim.mejri@exemple.tn",    "Karim Mejri",      "+21698555666", "ar", new[] { Roles.Client }),
        new("sarra.hamdi@exemple.tn",    "Sarra Hamdi",      "+21624777888", "en", new[] { Roles.Client }),

        // Compte désactivé : sans lui, l'écran d'administration ne
        // s'éprouve jamais sur le cas « compte suspendu ».
        new("compte.suspendu@exemple.tn", "Mehdi Ayari",     "+21626999000", "fr", new[] { Roles.Client }, Actif: false),
    };

    public async Task SeedAsync(CancellationToken ct = default)
    {
        if (!_options.SeedTestUsers)
        {
            _log.LogDebug("Comptes de démonstration désactivés (Auth:SeedTestUsers = false).");
            return;
        }

        if (string.IsNullOrWhiteSpace(_options.TestUserPassword))
        {
            _log.LogWarning(
                "Comptes de démonstration ignorés : Auth:TestUserPassword n'est pas renseigné.");
            return;
        }

        var roles = await _db.Roles.ToDictionaryAsync(r => r.Name, ct);
        var dejaPresents = await _db.Users
            .Select(u => u.Email)
            .ToListAsync(ct);

        var aCreer = Comptes
            .Where(c => !dejaPresents.Contains(c.Email.ToLowerInvariant()))
            .ToList();

        if (aCreer.Count == 0)
        {
            _log.LogInformation("Comptes de démonstration déjà présents — rien à créer.");
            return;
        }

        // Un seul hachage réutilisé : PBKDF2 à 100 000 itérations coûte
        // ~100 ms, et tous ces comptes partagent le même mot de passe.
        var empreinte = _hasher.Hash(_options.TestUserPassword);

        foreach (var compte in aCreer)
        {
            var utilisateur = User.Create(
                compte.Email,
                empreinte,
                compte.NomComplet,
                compte.Telephone,
                compte.Langue);

            foreach (var nomRole in compte.Roles)
            {
                if (roles.TryGetValue(nomRole, out var role)) utilisateur.AssignRole(role);
            }

            if (!compte.Actif) utilisateur.SetActive(false);

            _db.Users.Add(utilisateur);
        }

        await _db.SaveChangesAsync(ct);

        _log.LogInformation(
            "{Nombre} comptes de démonstration créés. Mot de passe commun : voir Auth:TestUserPassword.",
            aCreer.Count);
    }
}
