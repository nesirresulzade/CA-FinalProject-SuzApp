using Microsoft.EntityFrameworkCore;
using Suz.Domain.Flights;
using Suz.Domain.Sales;
using Suz.Infrastructure.Identity;

namespace Suz.Infrastructure.Persistence;

public sealed class SuzDbContext(DbContextOptions<SuzDbContext> options) : DbContext(options)
{
    public DbSet<SuzUser> Users => Set<SuzUser>();
    public DbSet<Airport> Airports => Set<Airport>();

    public DbSet<Suz.Domain.Pricing.FareRule> Fares => Set<Suz.Domain.Pricing.FareRule>();
    public DbSet<ScheduledFlight> Flights => Set<ScheduledFlight>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<Ticket> Tickets => Set<Ticket>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<AuditEntry> Activity => Set<AuditEntry>();

    protected override void ConfigureConventions(ModelConfigurationBuilder builder) =>
        builder.Properties<decimal>().HavePrecision(12, 2);

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        if (optionsBuilder.IsConfigured)
            return;

        string connectionString = @"Server=localhost\SQLEXPRESS;Database=SuzFlightsDev;Trusted_Connection=True;TrustServerCertificate=True;";
        optionsBuilder.UseSqlServer(connectionString);
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.ConfigureOperations();
        builder.ApplyConfigurationsFromAssembly(typeof(SuzDbContext).Assembly);
    }
}
