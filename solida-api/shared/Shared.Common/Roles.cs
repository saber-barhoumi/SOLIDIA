namespace Shared.Common;

/// <summary>
/// Les quatre rôles du cahier des charges. Placés dans Shared.Common
/// parce que chaque microservice devra les reconnaître pour appliquer
/// ses propres autorisations, sans dépendre du service Auth.
/// </summary>
public static class Roles
{
    public const string Client = "Client";
    public const string Agent = "Agent";
    public const string Expert = "Expert";
    public const string Admin = "Admin";

    public static readonly IReadOnlyList<string> All = new[] { Client, Agent, Expert, Admin };

    /// <summary>Rôles autorisés à ouvrir le back office.</summary>
    public static readonly IReadOnlyList<string> BackOffice = new[] { Agent, Expert, Admin };

    public static bool IsKnown(string role) => All.Contains(role, StringComparer.Ordinal);
}

/// <summary>Noms des politiques d'autorisation déclarées dans Program.cs.</summary>
public static class Policies
{
    public const string AdminOnly = "AdminOnly";
    public const string BackOffice = "BackOffice";
}
