namespace Auth.Domain.Entities;

/// <summary>
/// Compte d'accès à la plateforme.
///
/// Ne contient que ce qui sert à s'authentifier. L'état civil du client
/// (CIN, adresse, date de naissance) appartient au microservice Clients,
/// qui référence ce compte par son seul <see cref="Id"/> — aucun service
/// ne lit la base d'un autre.
/// </summary>
public class User
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Email { get; private set; } = string.Empty;
    public string PasswordHash { get; private set; } = string.Empty;
    public string FullName { get; private set; } = string.Empty;
    public string PhoneNumber { get; private set; } = string.Empty;

    /// <summary>Langue des e-mails et documents générés (fr, ar, en).</summary>
    public string PreferredLanguage { get; private set; } = "fr";

    public bool IsActive { get; private set; } = true;
    public DateTimeOffset CreatedAt { get; private set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? LastLoginAt { get; private set; }

    /// <summary>
    /// Compteur d'échecs consécutifs. Remis à zéro à la première
    /// connexion réussie ; au-delà du seuil, le compte se verrouille
    /// temporairement (protection contre le bourrage d'identifiants).
    /// </summary>
    public int FailedLoginCount { get; private set; }
    public DateTimeOffset? LockedUntil { get; private set; }

    private readonly List<UserRole> _roles = new();
    public IReadOnlyCollection<UserRole> Roles => _roles.AsReadOnly();

    private User() { }

    public static User Create(
        string email,
        string passwordHash,
        string fullName,
        string phoneNumber,
        string preferredLanguage = "fr")
    {
        return new User
        {
            Email = email.Trim().ToLowerInvariant(),
            PasswordHash = passwordHash,
            FullName = fullName.Trim(),
            PhoneNumber = phoneNumber.Trim(),
            PreferredLanguage = preferredLanguage,
        };
    }

    public bool IsLockedOut => LockedUntil is not null && LockedUntil > DateTimeOffset.UtcNow;

    public void RegisterFailedLogin(int threshold, TimeSpan lockDuration)
    {
        FailedLoginCount++;
        if (FailedLoginCount >= threshold)
        {
            LockedUntil = DateTimeOffset.UtcNow.Add(lockDuration);
            FailedLoginCount = 0;
        }
    }

    public void RegisterSuccessfulLogin()
    {
        FailedLoginCount = 0;
        LockedUntil = null;
        LastLoginAt = DateTimeOffset.UtcNow;
    }

    public void SetActive(bool active) => IsActive = active;

    public void ChangePassword(string newHash) => PasswordHash = newHash;

    public void UpdateProfile(string fullName, string phoneNumber, string preferredLanguage)
    {
        FullName = fullName.Trim();
        PhoneNumber = phoneNumber.Trim();
        PreferredLanguage = preferredLanguage;
    }

    /// <summary>
    /// Réservé à l'administration. L'unicité est garantie par un index
    /// en base : la vérification applicative seule laisserait passer
    /// deux modifications concurrentes.
    /// </summary>
    public void ChangeEmail(string email) => Email = email.Trim().ToLowerInvariant();

    /// <summary>
    /// Lève un verrouillage sans attendre son échéance, quand un
    /// utilisateur appelle après s'être bloqué lui-même.
    /// </summary>
    public void ClearLockout()
    {
        FailedLoginCount = 0;
        LockedUntil = null;
    }

    public void AssignRole(Role role)
    {
        if (_roles.Any(r => r.RoleId == role.Id)) return;
        _roles.Add(new UserRole(Id, role.Id));
    }

    public void RemoveRole(Guid roleId)
    {
        var existing = _roles.FirstOrDefault(r => r.RoleId == roleId);
        if (existing is not null) _roles.Remove(existing);
    }

    public void ReplaceRoles(IEnumerable<Role> roles)
    {
        _roles.Clear();
        foreach (var role in roles) _roles.Add(new UserRole(Id, role.Id));
    }
}
