namespace Auth.Domain.Entities;

/// <summary>
/// Jeton de rafraîchissement, à rotation.
///
/// Le jeton d'accès (JWT) est volontairement court : s'il fuite, la
/// fenêtre d'exploitation est réduite. Le rafraîchissement est long mais
/// stocké en base, donc révocable — ce qu'un JWT ne permet pas.
///
/// Chaque usage consomme le jeton et en émet un nouveau
/// (<see cref="ReplacedByToken"/>). Voir un jeton déjà consommé revenir
/// signale un vol : on peut alors couper toute la chaîne.
/// </summary>
public class RefreshToken
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public Guid UserId { get; private set; }
    public User User { get; private set; } = null!;

    public string Token { get; private set; } = string.Empty;
    public DateTimeOffset ExpiresAt { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? RevokedAt { get; private set; }
    public string? ReplacedByToken { get; private set; }

    /// <summary>Trace d'origine, utile pour lister les sessions actives.</summary>
    public string? CreatedByIp { get; private set; }

    private RefreshToken() { }

    public RefreshToken(Guid userId, string token, DateTimeOffset expiresAt, string? createdByIp)
    {
        UserId = userId;
        Token = token;
        ExpiresAt = expiresAt;
        CreatedByIp = createdByIp;
    }

    public bool IsExpired => DateTimeOffset.UtcNow >= ExpiresAt;
    public bool IsRevoked => RevokedAt is not null;
    public bool IsActive => !IsRevoked && !IsExpired;

    public void Revoke(string? replacedByToken = null)
    {
        RevokedAt = DateTimeOffset.UtcNow;
        ReplacedByToken = replacedByToken;
    }
}
