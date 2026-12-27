using Microsoft.EntityFrameworkCore;
using Suz.Domain.Flights;
using Suz.Infrastructure.Identity;

namespace Suz.Infrastructure.Persistence;

public sealed class SuzDbContext(DbContextOptions<SuzDbContext> options) : DbContext(options)
{
    public DbSet<SuzUser> Users => Set<SuzUser>();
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
        builder.ApplyConfigurationsFromAssembly(typeof(SuzDbContext).Assembly);
    }
}
