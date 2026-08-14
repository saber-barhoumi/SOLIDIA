namespace Auth.Application.Services;

/// <summary>Réglages d'authentification, liés depuis appsettings.</summary>
public class AuthOptions
{
    public const string SectionName = "Auth";

    public string JwtSecret { get; set; } = string.Empty;
    public string Issuer { get; set; } = "solida-auth";
    public string Audience { get; set; } = "solida-api";

    /// <summary>
    /// Volontairement court : un JWT ne peut pas être révoqué, seule sa
    /// péremption limite les dégâts en cas de fuite.
    /// </summary>
    public int AccessTokenMinutes { get; set; } = 15;

    /// <summary>Long, mais stocké en base et donc révocable.</summary>
    public int RefreshTokenDays { get; set; } = 14;

    public int MaxFailedLogins { get; set; } = 5;
    public int LockoutMinutes { get; set; } = 15;

    /// <summary>Compte administrateur créé au démarrage si la table est vide.</summary>
    public string SeedAdminEmail { get; set; } = "admin@solida.tn";
    public string SeedAdminPassword { get; set; } = string.Empty;
    public string SeedAdminFullName { get; set; } = "Administrateur SOLIDA";

    /// <summary>
    /// Comptes de démonstration couvrant les quatre rôles.
    ///
    /// Faux par défaut, et de toute façon ignoré hors développement :
    /// des comptes aux identifiants publiés n'ont rien à faire sur un
    /// environnement accessible.
    /// </summary>
    public bool SeedTestUsers { get; set; }
    public string TestUserPassword { get; set; } = string.Empty;
}
