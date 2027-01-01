using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Suz.Domain.Flights;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Controllers.Mobile;

[ApiController, Authorize, Route("api/v1/mobile/flights")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class FlightSearchController(SuzDbContext db, TimeProvider clock) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Search(string from, DateOnly date, CancellationToken ct,
        string? to = null, int days = 1, int adults = 1, string cabin = "Economy", bool directOnly = true)
    {
        if (days is < 1 or > 62 || adults is < 1 or > 4 || date.Year is < 2000 or > 2100 ||
            cabin is not ("Economy" or "Business") || from == to) return BadRequest();
        var origin = await db.Airports.SingleOrDefaultAsync(a => a.Code == from && a.Active, ct);
        if (origin == null) return BadRequest();
        var zone = TimeZoneInfo.FindSystemTimeZoneById(origin.TimeZoneId);
        DateTimeOffset Midnight(DateOnly d) => TimeZoneInfo.ConvertTimeToUtc(d.ToDateTime(TimeOnly.MinValue), zone);
        var start = Midnight(date);
        var end = Midnight(date.AddDays(days));
        var now = clock.GetUtcNow();
        var cutoff = now.AddMinutes(40);
        var klass = Enum.Parse<Cabin>(cabin);
        var codes = Suz144Layout.Seats.Where(s => s.Cabin == klass).Select(s => s.Code).ToArray();
        var occupied = db.OccupiedAt(now);
        var flights = await db.Flights.AsNoTracking().Include(f => f.Destination)
            .Where(f => !f.Archived && f.OriginId == origin.Id && f.Destination.Active && (to == null || f.Destination.Code == to)
                && f.Departure >= start && f.Departure < end && f.Departure > cutoff && (!directOnly || f.Direct))
            .Where(f => occupied.Count(t => t.FlightId == f.Id && codes.Contains(t.Seat)) <= codes.Length - adults)
            .OrderBy(f => f.Departure).ToListAsync(ct);
        return Ok(flights.Select(f => new {
            f.Id, f.Version, f.Code, f.Airline, f.Delayed, f.Direct, f.Gate, f.Aircraft, f.Terminal, f.Tax, from = origin.Code, to = f.Destination.Code,
            f.Departure, f.Arrival, date = f.Departure.ToString("yyyy-MM-dd"),
            start = f.Departure.ToString("HH:mm"), end = f.Arrival.ToString("HH:mm"),
            duration = (int)(f.Arrival - f.Departure).TotalMinutes, price = f.BasePrice(klass)
        }));
    }

    [HttpGet("{id:long}/seats")]
    public async Task<IActionResult> Seats(long id, CancellationToken ct)
    {
        var now = clock.GetUtcNow();
        if (!await db.Flights.AnyAsync(f => !f.Archived && f.Id == id && f.Departure > now.AddMinutes(40), ct)) return NotFound();
        return Ok(await db.OccupiedAt(now).Where(t => t.FlightId == id).Select(t => t.Seat).ToArrayAsync(ct));
    }
}
