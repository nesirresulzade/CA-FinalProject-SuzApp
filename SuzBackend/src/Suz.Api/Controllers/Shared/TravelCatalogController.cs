using Microsoft.AspNetCore.Mvc;
using Suz.Domain.Flights;
using Suz.Domain.Pricing;

namespace Suz.Api.Controllers.Shared;

[ApiController]
[Tags("Kabin və tariflər")]
[Route("api/v1")]
public sealed class TravelCatalogController : ControllerBase
{
    // Flight inventory changes independently of the physical layout.
    [HttpGet("layouts/" + Suz144Layout.Code)]
    public CabinPlan Layout() => new(Suz144Layout.Code, Suz144Layout.Version,
        Suz144Layout.Seats.Select(s => new SeatInfo(s.Code, s.RowNo, s.Letter,
            s.Cabin.ToString(), s.Position.ToString(), s.ExtraLegroom)).ToArray());

    [HttpGet("fares")]
    public FareCatalog Fares() => new("AZN", [FareRule.Light, FareRule.Standard, FareRule.Flex]);
}

public sealed record CabinPlan(string Code, int Version, IReadOnlyList<SeatInfo> Seats);
public sealed record SeatInfo(string Code, int RowNo, char Letter, string Cabin, string Position, bool ExtraLegroom);
public sealed record FareCatalog(string Currency, IReadOnlyList<FareRule> Fares);
