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
    public async Task<IActionResult> Flights(DateOnly? date, long? flightId, CancellationToken ct)
    {
        var now = clock.GetUtcNow();
        var day = date ?? DateOnly.FromDateTime(now.ToOffset(Baku).Date);
        if (day.Year is < 2000 or > 2100) return BadRequest();
        var start = new DateTimeOffset(day.ToDateTime(TimeOnly.MinValue), Baku);
        var flights = await db.Flights.AsNoTracking().Include(f => f.Origin).Include(f => f.Destination)
            .Where(f => flightId.HasValue ? f.Id == flightId : f.Departure >= start && f.Departure < start.AddDays(1))
            .OrderBy(f => f.Departure).ToListAsync(ct);
        var ids = flights.Select(f => f.Id).ToArray();
        var counts = await db.OccupiedAt(now).Where(t => ids.Contains(t.FlightId))
            .GroupBy(t => t.FlightId).Select(g => new { Id = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Id, x => x.Count, ct);
        return Ok(flights.Select(f => new {
            id = f.Id.ToString(), f.Code, from = f.Origin.Code, to = f.Destination.Code,
            origin = f.Origin.City, destination = f.Destination.City, f.Aircraft, f.Departure,
            time = f.Departure.ToString("HH:mm"), f.Gate, sold = counts.GetValueOrDefault(f.Id),
            status = now >= f.Departure ? "Uçub" : f.Delayed ? "Gecikir" : now >= f.Boarding ? "Minik gedir" : "Plan üzrə"
        }));
    }

    [HttpGet("flights/{id:long}/seats"), Authorize(Roles = "Admin,Operations,Support")]
    public async Task<IActionResult> Seats(long id, CancellationToken ct)
    {
        if (!await db.Flights.AnyAsync(f => f.Id == id, ct)) return NotFound();
        var rows = await db.OccupiedAt(clock.GetUtcNow()).AsNoTracking().Where(t => t.FlightId == id).ToListAsync(ct);
        return Ok(rows.Select(t => new {
            t.Seat, held = t.Issued == null, name = t.Issued == null ? "Müvəqqəti bron" : t.Name,
            @ref = t.Issued == null ? "" : t.Reference, t.Fare, price = t.BasePrice, t.Supplement, t.SeatFee, t.Tax
        }));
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
        var flight = await db.Flights.SingleOrDefaultAsync(f => f.Id == id, ct);
        if (flight == null) return NotFound();
        if (flight.Departure <= clock.GetUtcNow()) return Conflict();
        var previous = flight.Gate;
        flight.Gate = changes.Gate.Trim().ToUpperInvariant();
        flight.Delayed = changes.Delayed;
        db.Activity.Add(new AuditEntry {
            Actor = User.Identity!.Name!, Action = "Reys yeniləndi",
            Detail = $"{flight.Code} · {previous} → {flight.Gate} · {(flight.Delayed ? "Gecikir" : "Plan üzrə")}"
        });
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPost("flights"), Authorize(Roles = "Admin,Operations")]
    public async Task<IActionResult> Create(NewFlight input, CancellationToken ct)
    {
        var values = new[] { input.From, input.To, input.Code, input.Airline, input.Aircraft, input.Gate, input.Terminal };
        if (values.Any(x => string.IsNullOrWhiteSpace(x) || x.Length > 100) || input.Code.Length > 16 ||
            input.Departure <= clock.GetUtcNow().AddMinutes(40) || input.Arrival <= input.Departure ||
            input.Arrival - input.Departure > TimeSpan.FromDays(2) ||
            new[] { input.Economy, input.Business }.Any(v => v is <= 0 or > 100000 || Math.Round(v,2) != v)) return BadRequest();
        var origin = await db.Airports.SingleOrDefaultAsync(a => a.Code == input.From && a.Active, ct);
        var destination = await db.Airports.SingleOrDefaultAsync(a => a.Code == input.To && a.Active, ct);
        if (origin == null || destination == null || origin.Id == destination.Id) return BadRequest();
        var flight = new ScheduledFlight {
            Code = input.Code.Trim().ToUpperInvariant(), Airline = input.Airline, Aircraft = input.Aircraft,
            Gate = input.Gate, Terminal = input.Terminal, OriginId = origin.Id, DestinationId = destination.Id,
            Departure = TimeZoneInfo.ConvertTime(input.Departure, TimeZoneInfo.FindSystemTimeZoneById(origin.TimeZoneId)),
            Arrival = TimeZoneInfo.ConvertTime(input.Arrival, TimeZoneInfo.FindSystemTimeZoneById(destination.TimeZoneId)),
            Direct = input.Direct, Economy = input.Economy, Business = input.Business, Tax = 24
        };
        db.Flights.Add(flight);
        db.Activity.Add(new AuditEntry { Actor = User.Identity!.Name!, Action = "Reys yaradıldı", Detail = flight.Code });
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException e) when (e.InnerException is Microsoft.Data.SqlClient.SqlException { Number: 2601 or 2627 }) { return Conflict(); }
        return Ok(new { flight.Id });
    }
}

public record NewFlight(string Code, string From, string To, string Airline, string Aircraft, string Gate, string Terminal,
    DateTimeOffset Departure, DateTimeOffset Arrival, bool Direct, decimal Economy, decimal Business);

public record FlightStatus(string Gate, bool Delayed);
