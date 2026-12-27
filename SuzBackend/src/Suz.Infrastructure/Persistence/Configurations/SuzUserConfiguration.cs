using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Suz.Infrastructure.Identity;

namespace Suz.Infrastructure.Persistence.Configurations;

internal sealed class SuzUserConfiguration : IEntityTypeConfiguration<SuzUser>
{
    public void Configure(EntityTypeBuilder<SuzUser> builder)
    {
        builder.ToTable("AspNetUsers", "auth");
        builder.Property(user => user.DisplayName).HasMaxLength(150).IsRequired();
        builder.Property(user => user.AccountKind).HasConversion<string>().HasMaxLength(20).IsUnicode(false);
        builder.Property(user => user.LastLoginUtc).HasPrecision(3);
        builder.Ignore(user => user.UserName);
        builder.Ignore(user => user.NormalizedUserName);
        builder.Ignore(user => user.PhoneNumber);
        builder.Ignore(user => user.PhoneNumberConfirmed);
        builder.Property(user => user.Email).HasMaxLength(256).IsRequired();
        builder.Property(user => user.NormalizedEmail).HasMaxLength(256).IsRequired();
        builder.HasIndex(user => user.NormalizedEmail).HasDatabaseName("EmailIndex").IsUnique();
        builder.Property(user => user.ConcurrencyStamp).IsConcurrencyToken();
    }
}
