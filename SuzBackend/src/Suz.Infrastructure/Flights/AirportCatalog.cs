using System.Globalization;
using Microsoft.EntityFrameworkCore;
using Suz.Application.Flights;
using Suz.Infrastructure.Persistence;

namespace Suz.Infrastructure.Flights;

public sealed class AirportCatalog(SuzDbContext db) : IAirportCatalog
{
    private static readonly CompareInfo Azerbaijani = CultureInfo.GetCultureInfo("az-Latn-AZ").CompareInfo;

    public async Task<IReadOnlyList<AirportDto>> SearchAsync(
        string query, int limit, CancellationToken cancellationToken)
    {
        // Match the small catalog with Azerbaijani casing regardless of SQL Server collation.
        return await db.Airports.AsNoTracking()
            .Where(airport => airport.Active)
            .OrderBy(airport => airport.Id)
            .Select(airport => new AirportDto(airport.Code, airport.City, airport.Name, airport.TimeZoneId))
            .AsAsyncEnumerable()
            .Where(airport => query.Length == 0
                || airport.Code.Contains(query, StringComparison.OrdinalIgnoreCase)
                || Azerbaijani.IndexOf(airport.City, query, CompareOptions.IgnoreCase) >= 0
                || Azerbaijani.IndexOf(airport.Name, query, CompareOptions.IgnoreCase) >= 0)
            .Take(limit)
            .ToArrayAsync(cancellationToken);
    }
}
