namespace Suz.Domain.Flights;

public sealed class ScheduledFlight
{
    public byte[] Version { get; private set; } = [];
    public long Id { get; set; }
    public required string Code { get; set; }
    public required string Airline { get; set; }
    public required string Aircraft { get; set; }
    public required string Terminal { get; set; }
    public required string Gate { get; set; }
    public long OriginId { get; set; }
    public long DestinationId { get; set; }
    public Airport Origin { get; set; } = null!;
    public Airport Destination { get; set; } = null!;
    public DateTimeOffset Departure { get; set; }
    public DateTimeOffset Arrival { get; set; }
    public bool Direct { get; set; }
    public decimal Economy { get; set; }
    public decimal Business { get; set; }
    public decimal Tax { get; set; }
    public bool Archived { get; set; }
    public bool Delayed { get; set; }
    public DateTimeOffset Boarding => Departure.AddMinutes(-40);
    public decimal BasePrice(Cabin cabin) => cabin == Cabin.Business ? Business : Economy;
}
