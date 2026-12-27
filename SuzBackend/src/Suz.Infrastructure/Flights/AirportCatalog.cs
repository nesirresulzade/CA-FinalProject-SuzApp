using Microsoft.EntityFrameworkCore;
using Suz.Application.Flights;
using Suz.Infrastructure.Persistence;

namespace Suz.Infrastructure.Flights;

public sealed class AirportCatalog(SuzDbContext db) : IAirportCatalog
{
    private const string Azerbaijani = "Azeri_Latin_100_CI_AS";

    public async Task<IReadOnlyList<AirportDto>> SearchAsync(
        string query, int limit, CancellationToken cancellationToken)
    {
        var airports = db.Airports.Where(airport => airport.Active);
        if (query.Length > 0)
        {
            airports = airports.Where(airport =>
                airport.Code.Contains(query) ||
                EF.Functions.Collate(airport.City, Azerbaijani).Contains(query) ||
                EF.Functions.Collate(airport.Name, Azerbaijani).Contains(query));
        }

        return await airports
            .OrderBy(airport => airport.Id)
            .Take(limit)
            .Select(airport => new AirportDto(airport.Code, airport.City, airport.Name, airport.TimeZoneId))
            .ToArrayAsync(cancellationToken);
    }
}
