using Suz.Domain.Sales;

namespace Suz.Infrastructure.Persistence;

public static class Inventory
{
    public static IQueryable<Ticket> OccupiedAt(this SuzDbContext db, DateTimeOffset now) =>
        db.Tickets.Where(t => t.Occupied && (t.Issued != null ||
            (t.Booking.State == BookingState.Held && t.Booking.Expires > now)));
}
