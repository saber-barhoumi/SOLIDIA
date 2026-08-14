using Auth.Application.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace Auth.Infrastructure.Security;

/// <summary>
/// Hachage des mots de passe.
///
/// Délègue à l'implémentation d'ASP.NET Identity (PBKDF2-HMAC-SHA256,
/// 100 000 itérations, sel par mot de passe, format versionné) plutôt
/// que d'en réécrire une. Le format versionné permettra de renforcer
/// les paramètres plus tard sans invalider les mots de passe existants.
///
/// Le type générique d'Identity n'est utilisé que pour satisfaire sa
/// signature : aucune des entités Identity n'est chargée ici.
/// </summary>
public class PasswordHasher : IPasswordHasher
{
    private sealed class Sujet { }

    private readonly PasswordHasher<Sujet> _inner = new();
    private static readonly Sujet Instance = new();

    public string Hash(string password) => _inner.HashPassword(Instance, password);

    public bool Verify(string hash, string password)
    {
        if (string.IsNullOrEmpty(hash) || string.IsNullOrEmpty(password)) return false;

        var resultat = _inner.VerifyHashedPassword(Instance, hash, password);

        // SuccessRehashNeeded signale un hachage produit avec des
        // paramètres plus faibles : il reste valide, mais mériterait
        // d'être recalculé à la prochaine connexion réussie.
        return resultat is PasswordVerificationResult.Success
            or PasswordVerificationResult.SuccessRehashNeeded;
    }
}
