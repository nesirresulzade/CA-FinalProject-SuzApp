using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Suz.Domain.Flights;
using Suz.Infrastructure.Identity;

namespace Suz.Infrastructure.Persistence;

public sealed class SuzDbContext(DbContextOptions<SuzDbContext> options)
    : IdentityDbContext<SuzUser, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<Airport> Airports => Set<Airport>();

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        if (optionsBuilder.IsConfigured)
            return;

        string connectionString = @"Server=localhost\SQLEXPRESS;Database=SuzFlightsDev;Trusted_Connection=True;TrustServerCertificate=True;";
        optionsBuilder.UseSqlServer(connectionString);
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.HasDefaultSchema("auth");
        builder.ApplyConfigurationsFromAssembly(typeof(SuzDbContext).Assembly);
    }
}
