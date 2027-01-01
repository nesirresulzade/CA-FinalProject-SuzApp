using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Suz.Api.Auth;
using Suz.Domain.Flights;
using Suz.Domain.Sales;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Controllers.Admin;

[ApiController, StaffSession, Authorize(AuthenticationSchemes = "Staff")]
[Route("api/v1/admin")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class OperationsController(SuzDbContext db, TimeProvider clock) : ControllerBase
{
    private static readonly TimeSpan Baku = TimeSpan.FromHours(4);

    [HttpGet("flights"), Authorize(Roles = "Admin,Operations,Support")]
    public async Task<IActionResult> Flights(DateOnly? date, long? flightId, CancellationToken ct, bool archived = false)
    {
        var now = clock.GetUtcNow();
        var day = date ?? DateOnly.FromDateTime(now.ToOffset(Baku).Date);
        if (day.Year is < 2000 or > 2100) return BadRequest();
        var start = new DateTimeOffset(day.ToDateTime(TimeOnly.MinValue), Baku);
        var flights = await db.Flights.AsNoTracking().Where(f => f.Archived == archived).Include(f => f.Origin).Include(f => f.Destination)
            .Where(f => flightId.HasValue ? f.Id == flightId : f.Departure >= start && f.Departure < start.AddDays(1))
            .OrderBy(f => f.Departure).ToListAsync(ct);
        var ids = flights.Select(f => f.Id).ToArray();
        var counts = await db.OccupiedAt(now).Where(t => ids.Contains(t.FlightId))
            .GroupBy(t => t.FlightId).Select(g => new { Id = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Id, x => x.Count, ct);
        return Ok(flights.Select(f => new {
            id = f.Id.ToString(), f.Code, f.Version, f.Airline, f.Arrival, f.Terminal, f.Tax, f.Direct, f.Economy, f.Business, from = f.Origin.Code, to = f.Destination.Code,
            origin = f.Origin.City, destination = f.Destination.City, f.Aircraft, f.Departure,
            time = f.Departure.ToString("HH:mm"), f.Gate, sold = counts.GetValueOrDefault(f.Id),
            status = now >= f.Departure ? "Uçub" : f.Delayed ? "Gecikir" : now >= f.Boarding ? "Minik gedir" : "Plan üzrə"
        }));
    }

    [HttpGet("flights/{id:long}/seats"), Authorize(Roles = "Admin,Operations,Support")]
    public async Task<ActionResult<CabinSnapshot>> Seats(long id, CancellationToken ct)
    {
        if (!await db.Flights.AnyAsync(f => f.Id == id && !f.Archived, ct)) return NotFound();
        var now = clock.GetUtcNow();
        var occupied = await db.OccupiedAt(now).AsNoTracking()
            .Where(t => t.FlightId == id)
            .Select(t => new { t.Seat, t.Issued, t.Id, t.Name, t.Fare, t.BasePrice, t.Supplement, t.SeatFee, t.Tax })
            .ToDictionaryAsync(t => t.Seat, ct);

        var seats = Suz144Layout.Seats.Select(place =>
        {
            if (!occupied.TryGetValue(place.Code, out var t))
                return new CabinSeat(place.Code, "available", null);
            if (t.Issued == null)
                return new CabinSeat(place.Code, "held", null);
            return new CabinSeat(place.Code, "sold", new SoldTicket(
                t.Name, Ticket.FormatReference(t.Id), t.Fare, t.BasePrice, t.Supplement, t.SeatFee, t.Tax));
        }).ToArray();
        return new CabinSnapshot(id, now, seats);
    }

    [HttpGet("overview"), Authorize(Roles = "Admin,Operations,Support")]
    public async Task<IActionResult> Overview(CancellationToken ct)
    {
        var today = clock.GetUtcNow().ToOffset(Baku).Date;
        var first = new DateTimeOffset(today.AddDays(-6), Baku);
        var issued = await db.Tickets.Where(t => t.Issued >= first).Select(t => t.Issued!.Value).ToListAsync(ct);
        return Ok(Enumerable.Range(0, 7).Select(i => new {
            day = first.AddDays(i).ToString("dd.MM"),
            count = issued.Count(d => d.ToOffset(Baku).Date == first.AddDays(i).Date)
        }));
    }

    [HttpGet("reports/revenue"), Authorize(Roles = "Admin,Analyst")]
    public async Task<IActionResult> Revenue(CancellationToken ct)
    {
        var rows = await db.Tickets.Where(t => t.Issued != null && t.Cancelled == null)
            .GroupBy(t => t.Flight.Destination.City)
            .Select(g => new { Name = g.Key, Count = g.Count(), Amount = g.Sum(t => t.BasePrice + t.Supplement + t.SeatFee + t.Tax) })
            .OrderByDescending(x => x.Count).ToArrayAsync(ct);
        var sold = rows.Sum(r => r.Count);
        var total = rows.Sum(r => r.Amount);
        return Ok(new { rows, sold, total, avg = sold == 0 ? 0 : Math.Round(total / sold, 2) });
    }

    [HttpPost("flights/{id:long}/status"), Authorize(Roles = "Admin,Operations")]
    public async Task<IActionResult> UpdateStatus(long id, FlightStatus changes, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(changes.Gate) || changes.Gate.Length > 16) return BadRequest();
        var flight = await db.Flights.SingleOrDefaultAsync(f => f.Id == id && !f.Archived, ct);
        if (flight == null) return NotFound();
        if (flight.Departure <= clock.GetUtcNow()) return Conflict();
        var previous = flight.Gate;
        flight.Gate = changes.Gate.Trim().ToUpperInvariant();
        flight.Delayed = changes.Delayed;
        db.Activity.Add(new AuditEntry {
            Actor = User.Identity!.Name!, Action = "Reys yeniləndi",
            Detail = $"{flight.Code} · {previous} → {flight.Gate} · {(flight.Delayed ? "Gecikir" : "Plan üzrə")}"
        });
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { return Conflict(); }
        return NoContent();
    }

}

public record FlightStatus(string Gate, bool Delayed);

public record CabinSnapshot(long FlightId, DateTimeOffset AsOf, IReadOnlyList<CabinSeat> Seats);
public record CabinSeat(string Code, string Status, SoldTicket? Ticket);
public record SoldTicket(string Name, string Ref, string Fare, decimal Price, decimal Supplement, decimal SeatFee, decimal Tax);
