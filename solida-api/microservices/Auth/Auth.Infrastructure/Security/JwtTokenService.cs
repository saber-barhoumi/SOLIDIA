using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Auth.Application.Interfaces;
using Auth.Application.Services;
using Auth.Domain.Entities;
using Microsoft.IdentityModel.Tokens;

namespace Auth.Infrastructure.Security;

/// <summary>
/// Émission des jetons.
///
/// Les rôles sont placés dans des revendications <c>role</c>, ce qui
/// permet à l'API Gateway et aux autres microservices d'autoriser une
/// requête sans rappeler le service Auth à chaque appel.
/// </summary>
public class JwtTokenService : IJwtTokenService
{
    private readonly AuthOptions _options;

    public JwtTokenService(AuthOptions options) => _options = options;

    public (string Token, DateTimeOffset ExpiresAt) CreateAccessToken(
        User user, IEnumerable<string> roles)
    {
        var expiresAt = DateTimeOffset.UtcNow.AddMinutes(_options.AccessTokenMinutes);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email),
            // jti : identifiant unique du jeton, indispensable pour
            // tracer ou mettre en liste noire un jeton précis.
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new("name", user.FullName),
            new("lang", user.PreferredLanguage),
        };

        claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

        var cle = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.JwtSecret));
        var identifiants = new SigningCredentials(cle, SecurityAlgorithms.HmacSha256);

        var jeton = new JwtSecurityToken(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: expiresAt.UtcDateTime,
            signingCredentials: identifiants);

        return (new JwtSecurityTokenHandler().WriteToken(jeton), expiresAt);
    }

    /// <summary>
    /// Valeur opaque tirée du générateur cryptographique. Contrairement
    /// au jeton d'accès, elle ne porte aucune information : sa validité
    /// se vérifie uniquement en base.
    /// </summary>
    public string CreateRefreshToken()
    {
        var octets = RandomNumberGenerator.GetBytes(64);
        return Convert.ToBase64String(octets);
    }
}
