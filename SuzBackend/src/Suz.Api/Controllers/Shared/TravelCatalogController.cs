using Microsoft.AspNetCore.Mvc;
using Suz.Domain.Flights;
using Suz.Domain.Pricing;
using Microsoft.EntityFrameworkCore;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Controllers.Shared;

[ApiController]
[Tags("Kabin və tariflər")]
[Route("api/v1")]
public sealed class TravelCatalogController(SuzDbContext db) : ControllerBase
{
    // Flight inventory changes independently of the physical layout.
    [HttpGet("layouts/" + Suz144Layout.Code)]
    public CabinPlan Layout() => new(Suz144Layout.Code, Suz144Layout.Version,
        Suz144Layout.Seats.Select(s => new SeatInfo(s.Code, s.RowNo, s.Letter,
            s.Cabin.ToString(), s.Position.ToString(), s.ExtraLegroom)).ToArray());

    [HttpGet("airports/active")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> ActiveAirports(CancellationToken ct) =>
        Ok(await db.Airports.AsNoTracking().Where(a => a.Active).OrderBy(a => a.Id)
            .Select(a => new { a.Code, a.City, a.Name }).ToListAsync(ct));

    [HttpGet("fares")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<FareCatalog> Fares(CancellationToken ct) =>
        new("AZN", await db.Fares.AsNoTracking().OrderBy(r => r.AddOn).ThenBy(r => r.Code).ToListAsync(ct));
}

public sealed record CabinPlan(string Code, int Version, IReadOnlyList<SeatInfo> Seats);
public sealed record SeatInfo(string Code, int RowNo, char Letter, string Cabin, string Position, bool ExtraLegroom);
public sealed record FareCatalog(string Currency, IReadOnlyList<FareRule> Fares);
