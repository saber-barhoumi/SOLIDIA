using System.Text.RegularExpressions;
using Shared.Common.Results;

namespace Auth.Application.Services;

/// <summary>
/// Règles de validation d'un compte, en un seul endroit.
///
/// Inscription publique et création par l'administration partagent
/// exactement les mêmes contraintes : les dupliquer aurait garanti
/// qu'elles divergent à la première évolution.
/// </summary>
public static class UserValidation
{
    private static readonly Regex EmailPattern =
        new(@"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$", RegexOptions.Compiled);

    private static readonly string[] LanguesAdmises = { "fr", "ar", "en" };

    public static Error? Email(string? valeur) =>
        string.IsNullOrWhiteSpace(valeur) || !EmailPattern.IsMatch(valeur)
            ? Error.Validation("email_invalide", "Adresse e-mail invalide.")
            : null;

    public static Error? Password(string? valeur)
    {
        if (string.IsNullOrWhiteSpace(valeur) || valeur.Length < 8)
            return Error.Validation("mot_de_passe_court", "Le mot de passe doit faire au moins 8 caractères.");

        if (!valeur.Any(char.IsLetter) || !valeur.Any(char.IsDigit))
            return Error.Validation("mot_de_passe_faible", "Le mot de passe doit mêler lettres et chiffres.");

        return null;
    }

    public static Error? FullName(string? valeur) =>
        string.IsNullOrWhiteSpace(valeur) || valeur.Trim().Length < 3
            ? Error.Validation("nom_invalide", "Indiquez le nom complet.")
            : null;

    public static Error? PhoneNumber(string? valeur) =>
        string.IsNullOrWhiteSpace(valeur) || valeur.Count(char.IsDigit) < 8
            ? Error.Validation("telephone_invalide", "Numéro de téléphone invalide.")
            : null;

    public static Error? Language(string? valeur) =>
        !LanguesAdmises.Contains(valeur)
            ? Error.Validation("langue_invalide", "Langue non prise en charge.")
            : null;

    /// <summary>Première erreur rencontrée, ou null si tout passe.</summary>
    public static Error? First(params Error?[] controles) =>
        controles.FirstOrDefault(e => e is not null);

    public static Error? Identity(string? email, string? fullName, string? phone, string? langue) =>
        First(Email(email), FullName(fullName), PhoneNumber(phone), Language(langue));
}
