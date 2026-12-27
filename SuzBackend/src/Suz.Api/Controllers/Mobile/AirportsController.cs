using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Suz.Application.Flights;

namespace Suz.Api.Controllers.Mobile;

[ApiController]
[Tags("Hava limanları")]
[Route("api/v1/airports")]
public sealed class AirportsController(IAirportCatalog catalog) : ControllerBase
{
    [HttpGet]
    [EndpointSummary("Hava limanlarını koda, şəhərə və ya ada görə axtar")]
    [EndpointDescription("Bütün hava limanları üçün q sahəsini boş saxla. Bakı üçün GYD yaz. Limit 1–100 aralığındadır.")]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<IReadOnlyList<AirportDto>>(StatusCodes.Status200OK)]
    public Task<IReadOnlyList<AirportDto>> Search(
        CancellationToken cancellationToken,
        [FromQuery] string? q = null,
        [FromQuery, Range(1, 100)] int limit = 20)
    {
        return catalog.SearchAsync(q?.Trim() ?? string.Empty, limit, cancellationToken);
    }
}
