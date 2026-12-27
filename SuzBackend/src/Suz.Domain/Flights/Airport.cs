namespace Suz.Domain.Flights;

public sealed class Airport
{
    public long Id { get; init; }
    public required string Code { get; init; }
    public required string City { get; init; }
    public required string Name { get; init; }
    public required string TimeZoneId { get; init; }
    public bool Active { get; set; } = true;
}
