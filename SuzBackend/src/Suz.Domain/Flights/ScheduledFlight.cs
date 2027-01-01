namespace Suz.Domain.Flights;

public sealed class ScheduledFlight
{
    public long Id { get; set; }
    public required string Code { get; init; }
    public required string Airline { get; init; }
    public required string Aircraft { get; init; }
    public required string Terminal { get; init; }
    public required string Gate { get; set; }
    public long OriginId { get; init; }
    public long DestinationId { get; init; }
    public Airport Origin { get; set; } = null!;
    public Airport Destination { get; set; } = null!;
    public DateTimeOffset Departure { get; init; }
    public DateTimeOffset Arrival { get; init; }
    public bool Direct { get; init; }
    public decimal Economy { get; init; }
    public decimal Business { get; init; }
    public decimal Tax { get; init; }
    public bool Delayed { get; set; }
    public DateTimeOffset Boarding => Departure.AddMinutes(-40);
    public decimal BasePrice(Cabin cabin) => cabin == Cabin.Business ? Business : Economy;
}
