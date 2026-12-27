using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Suz.Infrastructure.Identity;

namespace Suz.Infrastructure.Persistence.Configurations;

internal sealed class SuzUserConfiguration : IEntityTypeConfiguration<SuzUser>
{
    public void Configure(EntityTypeBuilder<SuzUser> builder)
    {
        builder.Property(user => user.DisplayName).HasMaxLength(150).IsRequired();
        builder.Property(user => user.AccountKind).HasConversion<string>().HasMaxLength(20).IsUnicode(false);
        builder.Property(user => user.LastLoginUtc).HasPrecision(3);
        builder.Property(user => user.Version).IsRowVersion();
        builder.Property(user => user.Email).IsRequired();
        builder.Property(user => user.NormalizedEmail).IsRequired();
        builder.HasIndex(user => user.NormalizedEmail).IsUnique();
    }
}
