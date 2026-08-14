using Auth.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Auth.Infrastructure.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> b)
    {
        b.ToTable("users");
        b.HasKey(u => u.Id);

        b.Property(u => u.Email).HasMaxLength(256).IsRequired();
        // Unicité en base et non seulement dans le code : deux
        // inscriptions simultanées passeraient la vérification
        // applicative avant que l'une des deux n'ait été écrite.
        b.HasIndex(u => u.Email).IsUnique();

        b.Property(u => u.PasswordHash).HasMaxLength(512).IsRequired();
        b.Property(u => u.FullName).HasMaxLength(200).IsRequired();
        b.Property(u => u.PhoneNumber).HasMaxLength(32).IsRequired();
        b.Property(u => u.PreferredLanguage).HasMaxLength(5).IsRequired();
        b.Property(u => u.IsActive).IsRequired();
        b.Property(u => u.CreatedAt).IsRequired();

        b.HasIndex(u => u.CreatedAt);
        b.HasIndex(u => u.IsActive);

        b.Metadata
            .FindNavigation(nameof(User.Roles))!
            .SetPropertyAccessMode(PropertyAccessMode.Field);
    }
}

public class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public void Configure(EntityTypeBuilder<Role> b)
    {
        b.ToTable("roles");
        b.HasKey(r => r.Id);

        b.Property(r => r.Name).HasMaxLength(32).IsRequired();
        b.HasIndex(r => r.Name).IsUnique();
        b.Property(r => r.Description).HasMaxLength(256);
    }
}

public class UserRoleConfiguration : IEntityTypeConfiguration<UserRole>
{
    public void Configure(EntityTypeBuilder<UserRole> b)
    {
        b.ToTable("user_roles");
        b.HasKey(ur => new { ur.UserId, ur.RoleId });

        b.HasOne(ur => ur.User)
            .WithMany(u => u.Roles)
            .HasForeignKey(ur => ur.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasOne(ur => ur.Role)
            .WithMany(r => r.Users)
            .HasForeignKey(ur => ur.RoleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
{
    public void Configure(EntityTypeBuilder<RefreshToken> b)
    {
        b.ToTable("refresh_tokens");
        b.HasKey(t => t.Id);

        b.Property(t => t.Token).HasMaxLength(512).IsRequired();
        b.HasIndex(t => t.Token).IsUnique();

        b.Property(t => t.CreatedByIp).HasMaxLength(64);
        b.Property(t => t.ReplacedByToken).HasMaxLength(512);

        // La révocation en masse interroge par (UserId, RevokedAt).
        b.HasIndex(t => new { t.UserId, t.RevokedAt });

        b.HasOne(t => t.User)
            .WithMany()
            .HasForeignKey(t => t.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
