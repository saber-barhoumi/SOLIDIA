namespace Auth.Domain.Entities;

/// <summary>Rôle applicatif : Client, Agent, Expert ou Admin.</summary>
public class Role
{
    public Guid Id { get; private set; } = Guid.NewGuid();
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;

    private Role() { }

    public Role(string name, string description)
    {
        Name = name;
        Description = description;
    }

    private readonly List<UserRole> _users = new();
    public IReadOnlyCollection<UserRole> Users => _users.AsReadOnly();
}

/// <summary>Table de liaison entre comptes et rôles.</summary>
public class UserRole
{
    public Guid UserId { get; private set; }
    public User User { get; private set; } = null!;

    public Guid RoleId { get; private set; }
    public Role Role { get; private set; } = null!;

    public DateTimeOffset AssignedAt { get; private set; } = DateTimeOffset.UtcNow;

    private UserRole() { }

    public UserRole(Guid userId, Guid roleId)
    {
        UserId = userId;
        RoleId = roleId;
    }
}
