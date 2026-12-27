using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Suz.Application.Flights;

namespace Suz.Api.Controllers.Mobile;

[ApiController]
[Route("api/v1/airports")]
public sealed class AirportsController(IAirportCatalog catalog) : ControllerBase
{
    [HttpGet]
    public Task<IReadOnlyList<AirportDto>> Search(
        CancellationToken cancellationToken,
        [FromQuery] string? q = null,
        [FromQuery, Range(1, 100)] int limit = 20)
    {
        return catalog.SearchAsync(q?.Trim() ?? string.Empty, limit, cancellationToken);
    }
}
