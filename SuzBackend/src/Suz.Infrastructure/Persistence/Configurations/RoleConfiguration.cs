using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Suz.Infrastructure.Identity;

namespace Suz.Infrastructure.Persistence.Configurations;

internal sealed class RoleConfiguration :
    IEntityTypeConfiguration<IdentityRole<Guid>>,
    IEntityTypeConfiguration<IdentityUserRole<Guid>>
{
    public void Configure(EntityTypeBuilder<IdentityRole<Guid>> role)
    {
        role.ToTable("AspNetRoles", "auth");
        role.Property(r => r.Name).HasMaxLength(256);
        role.Property(r => r.NormalizedName).HasMaxLength(256);
        role.HasIndex(r => r.NormalizedName).HasDatabaseName("RoleNameIndex").IsUnique();
        role.Property(r => r.ConcurrencyStamp).IsConcurrencyToken();
    }

    public void Configure(EntityTypeBuilder<IdentityUserRole<Guid>> membership)
    {
        membership.ToTable("AspNetUserRoles", "auth");
        membership.HasKey(m => new { m.UserId, m.RoleId });
        membership.HasOne<SuzUser>().WithMany().HasForeignKey(m => m.UserId);
        membership.HasOne<IdentityRole<Guid>>().WithMany().HasForeignKey(m => m.RoleId);
    }
}
