using Microsoft.EntityFrameworkCore;
using Suz.Domain.Flights;
using Suz.Domain.Sales;
using Suz.Domain.Pricing;
using Suz.Infrastructure.Identity;

namespace Suz.Infrastructure.Persistence;

internal static class OperationsModel
{
    public static void ConfigureOperations(this ModelBuilder model)
    {
        model.Entity<Airport>().Property(x => x.Version).IsRowVersion();
        var fare = model.Entity<FareRule>();
        fare.ToTable("Fares", "cat");
        fare.HasKey(x => x.Code);
        fare.Property(x => x.Code).HasMaxLength(32);
        fare.Property(x => x.Description).HasMaxLength(180);
        fare.Property(x => x.Version).IsConcurrencyToken();
        fare.HasData(FareRule.Light, FareRule.Standard, FareRule.Flex);
        var f = model.Entity<ScheduledFlight>();
        f.Property(x => x.Version).IsRowVersion();
        f.ToTable("Flights", "ops", t => t.HasCheckConstraint("CK_Flight", "[Departure] < [Arrival] AND [OriginId] <> [DestinationId] AND [Economy]>0 AND [Business]>0 AND [Tax]>=0"));
        f.Property(x => x.Code).HasMaxLength(16);
        f.HasIndex(x => new { x.Code, x.Departure }).IsUnique();
        f.HasIndex(x => new { x.OriginId, x.DestinationId, x.Departure });
        f.HasOne(x => x.Origin).WithMany().HasForeignKey(x => x.OriginId).OnDelete(DeleteBehavior.Restrict);
        f.HasOne(x => x.Destination).WithMany().HasForeignKey(x => x.DestinationId).OnDelete(DeleteBehavior.Restrict);

        var b = model.Entity<Booking>();
        b.ToTable("Bookings", "sale");
        b.Property(x => x.Id).ValueGeneratedNever();
        b.Property(x => x.State).HasConversion<string>().HasMaxLength(16).IsConcurrencyToken();
        b.HasOne<SuzUser>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Restrict);

        var t = model.Entity<Ticket>();
        t.ToTable("Tickets", "sale");
        t.Property(x => x.Reference).HasMaxLength(TicketReference.Length).IsUnicode(false).IsRequired();
        t.HasIndex(x => x.Reference).IsUnique();
        t.Property(x => x.Seat).HasMaxLength(4);
        t.Property(x => x.Occupied).IsConcurrencyToken();
        t.HasIndex(x => new { x.FlightId, x.Seat }).IsUnique().HasFilter("[Occupied] = 1");
        t.HasIndex(x => new { x.BookingId, x.Sequence }).IsUnique();
        t.HasOne(x => x.Flight).WithMany().HasForeignKey(x => x.FlightId).OnDelete(DeleteBehavior.Restrict);

        var p = model.Entity<Payment>();
        p.ToTable("Payments", "sale");
        p.HasOne<Booking>().WithMany().HasForeignKey(x => x.BookingId).OnDelete(DeleteBehavior.Restrict);
        p.HasOne<Ticket>().WithMany().HasForeignKey(x => x.RefundTicketId).OnDelete(DeleteBehavior.Restrict);
        p.HasIndex(x => x.BookingId).IsUnique().HasFilter("[RefundTicketId] IS NULL");
        p.HasIndex(x => x.RefundTicketId).IsUnique().HasFilter("[RefundTicketId] IS NOT NULL");
        model.Entity<AuditEntry>().ToTable("Activity", "ops");
    }
}
