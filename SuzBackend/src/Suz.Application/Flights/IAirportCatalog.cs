namespace Suz.Application.Flights;

public sealed record AirportDto(string Code, string City, string Name, string TimeZoneId);

public interface IAirportCatalog
{
    Task<IReadOnlyList<AirportDto>> SearchAsync(
        string query, int limit, CancellationToken cancellationToken);
}
