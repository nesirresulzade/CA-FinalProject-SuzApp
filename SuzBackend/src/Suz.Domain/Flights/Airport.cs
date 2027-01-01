namespace Suz.Domain.Flights;

public sealed class Airport
{
    public byte[] Version { get; private set; } = [];
    public long Id { get; set; }
    public required string Code { get; set; }
    public required string City { get; set; }
    public required string Name { get; set; }
    public required string TimeZoneId { get; set; }
    public bool Active { get; set; } = true;
}
