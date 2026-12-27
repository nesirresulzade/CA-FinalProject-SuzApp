using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Suz.Domain.Flights;

namespace Suz.Infrastructure.Persistence.Configurations;

internal sealed class AirportConfiguration : IEntityTypeConfiguration<Airport>
{
    public void Configure(EntityTypeBuilder<Airport> builder)
    {
        builder.ToTable("Airports", "cat");
        builder.HasKey(airport => airport.Id);
        builder.Property(airport => airport.Code).HasColumnType("char(3)").IsRequired();
        builder.HasIndex(airport => airport.Code).IsUnique();
        builder.Property(airport => airport.City).HasMaxLength(100).IsRequired();
        builder.Property(airport => airport.Name).HasMaxLength(200).IsRequired();
        builder.Property(airport => airport.TimeZoneId).HasMaxLength(100).IsRequired();

        builder.HasData(
            new Airport { Id = 1, Code = "GYD", City = "Bakı", Name = "Heydər Əliyev", TimeZoneId = "Asia/Baku" },
            new Airport { Id = 2, Code = "IST", City = "İstanbul", Name = "İstanbul Hava Limanı", TimeZoneId = "Europe/Istanbul" },
            new Airport { Id = 3, Code = "TBS", City = "Tbilisi", Name = "Tbilisi Hava Limanı", TimeZoneId = "Asia/Tbilisi" },
            new Airport { Id = 4, Code = "ESB", City = "Ankara", Name = "Esenboğa Hava Limanı", TimeZoneId = "Europe/Istanbul" });
    }
}
