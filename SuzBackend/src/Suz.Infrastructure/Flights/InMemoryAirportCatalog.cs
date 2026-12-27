using System.Globalization;
using Suz.Application.Flights;

namespace Suz.Infrastructure.Flights;

public sealed class InMemoryAirportCatalog : IAirportCatalog
{
    private static readonly AirportDto[] Airports =
    [
        new("GYD", "Bakı", "Heydər Əliyev", "Asia/Baku"),
        new("IST", "İstanbul", "İstanbul Hava Limanı", "Europe/Istanbul"),
        new("TBS", "Tbilisi", "Tbilisi Hava Limanı", "Asia/Tbilisi"),
        new("ESB", "Ankara", "Esenboğa Hava Limanı", "Europe/Istanbul")
    ];

    private static readonly CompareInfo Azerbaijani = CultureInfo.GetCultureInfo("az-Latn-AZ").CompareInfo;

    public Task<IReadOnlyList<AirportDto>> SearchAsync(
        string query, int limit, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var matches = Airports
            .Where(airport => query.Length == 0
                || airport.Code.Contains(query, StringComparison.OrdinalIgnoreCase)
                || Azerbaijani.IndexOf(airport.City, query, CompareOptions.IgnoreCase) >= 0
                || Azerbaijani.IndexOf(airport.Name, query, CompareOptions.IgnoreCase) >= 0)
            .Take(limit)
            .ToArray();

        return Task.FromResult<IReadOnlyList<AirportDto>>(matches);
    }
}
