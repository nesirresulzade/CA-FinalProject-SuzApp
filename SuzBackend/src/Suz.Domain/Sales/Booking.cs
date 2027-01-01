using Suz.Domain.Flights;

namespace Suz.Domain.Sales;

public enum BookingState { Held, Paid, Released }
public sealed class Booking
{
    public Guid Id { get; init; }
    public Guid UserId { get; init; }
    public required string RequestHash { get; init; }
    public DateTimeOffset Expires { get; init; }
    public BookingState State { get; set; }
    public List<Ticket> Tickets { get; } = [];
    public decimal Total => Tickets.Sum(t => t.Total);
}

public sealed class Ticket
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public Guid BookingId { get; init; }
    public Booking Booking { get; set; } = null!;
    public long FlightId { get; init; }
    public ScheduledFlight Flight { get; set; } = null!;
    public int Sequence { get; init; }
    public required string Seat { get; init; }
    public required string Name { get; init; }
    public required string PassengerProtected { get; init; }
    public required string Fare { get; init; }
    public decimal BasePrice { get; init; }
    public decimal Supplement { get; init; }
    public decimal SeatFee { get; init; }
    public decimal Tax { get; init; }
    public decimal Total => BasePrice + Supplement + SeatFee + Tax;
    public bool Refundable { get; init; }
    public bool Occupied { get; set; } = true;
    public DateTimeOffset? Issued { get; set; }
    public DateTimeOffset? Cancelled { get; set; }
    public string Reference => FormatReference(Id);
    public static string FormatReference(Guid id) => "SZ-" + id.ToString("N").ToUpperInvariant();
}

public sealed class Payment
{
    public long Id { get; init; }
    public Guid BookingId { get; init; }
    public Guid? RefundTicketId { get; init; }
    public DateTimeOffset Time { get; init; }
    public decimal Amount { get; init; }
}

public sealed class AuditEntry
{
    public long Id { get; init; }
    public DateTimeOffset Time { get; init; } = DateTimeOffset.UtcNow;
    public required string Actor { get; init; }
    public required string Action { get; init; }
    public required string Detail { get; init; }
}
