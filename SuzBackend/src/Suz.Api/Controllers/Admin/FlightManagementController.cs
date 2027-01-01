using System.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Suz.Api.Auth;
using Suz.Domain.Flights;
using Suz.Domain.Sales;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Controllers.Admin;

[ApiController, StaffSession, Authorize(AuthenticationSchemes = "Staff", Roles = "Admin,Operations")]
[Route("api/v1/admin/flights")]
public sealed class FlightManagementController(SuzDbContext db, TimeProvider clock) : ControllerBase
{
    [HttpPost]
    public Task<IActionResult> Create(FlightInput input, CancellationToken ct) => Save(null, input, ct);

    [HttpPut("{id:long}")]
    public Task<IActionResult> Update(long id, FlightInput input, CancellationToken ct) => Save(id, input, ct);

    private async Task<IActionResult> Save(long? id, FlightInput input, CancellationToken ct)
    {
        var now = clock.GetUtcNow();
        var fields = new[] { input.From, input.To, input.Code, input.Airline, input.Aircraft, input.Gate, input.Terminal };
        if (fields.Any(x => string.IsNullOrWhiteSpace(x) || x.Length > 100) || input.Code.Length > 16 || input.Gate.Length > 16 ||
            input.RepeatDays is < 1 or > 90 || (id != null && input.RepeatDays != 1) ||
            input.Departure <= now.AddMinutes(40) || input.Departure.Year > 2100 || input.Arrival <= input.Departure ||
            input.Arrival - input.Departure > TimeSpan.FromDays(2))
            return BadRequest("Uçuşa 40 dəqiqədən çox qalmalı və eniş uçuşdan sonra olmalıdır. Reys məlumatlarını yoxlayın.");
        if (input.Economy <= 0 || input.Business <= 0 ||
            new[] { input.Economy, input.Business, input.Tax }.Any(v => v is < 0 or > 100000 || Math.Round(v, 2) != v))
            return BadRequest("Qiymətlər müsbət, vergi sıfır və ya müsbət olmalıdır. Qəpiyi iki rəqəmlə yazın.");

        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
        var origin = await db.Airports.SingleOrDefaultAsync(a => a.Code == input.From && a.Active, ct);
        var destination = await db.Airports.SingleOrDefaultAsync(a => a.Code == input.To && a.Active, ct);
        if (origin == null || destination == null || origin.Id == destination.Id)
            return BadRequest("İki fərqli aktiv hava limanı seçin.");
        var zone = TimeZoneInfo.FindSystemTimeZoneById(origin.TimeZoneId);
        var arrivalZone = TimeZoneInfo.FindSystemTimeZoneById(destination.TimeZoneId);
        var first = TimeZoneInfo.ConvertTime(input.Departure, zone);
        var duration = input.Arrival - input.Departure;
        var code = input.Code.Trim().ToUpperInvariant();
        var rows = new List<ScheduledFlight>();
        for (var i = 0; i < input.RepeatDays; i++)
        {
            var local = first.DateTime.AddDays(i);
            if (zone.IsInvalidTime(local)) return BadRequest("Yay vaxtına keçidə görə uçuş saatını dəyişin.");
            var departure = i == 0 ? first : new DateTimeOffset(local, zone.GetUtcOffset(local));
            var flight = new ScheduledFlight {
                Code = code, Airline = input.Airline.Trim(), Aircraft = input.Aircraft.Trim(),
                Gate = input.Gate.Trim().ToUpperInvariant(), Terminal = input.Terminal.Trim(),
                OriginId = origin.Id, DestinationId = destination.Id,
                Departure = departure, Arrival = TimeZoneInfo.ConvertTime(departure.Add(duration), arrivalZone),
                Direct = input.Direct, Economy = input.Economy, Business = input.Business, Tax = input.Tax
            };
            if (id == null) db.Flights.Add(flight);
            else
            {
                var old = await db.Flights.SingleOrDefaultAsync(f => f.Id == id && !f.Archived, ct);
                if (old == null) return NotFound();
                if (input.Version == null || !old.Version.SequenceEqual(input.Version)) return Conflict("Reys dəyişib. Yenidən açın.");
                if (old.Boarding <= now) return Conflict("Minik başlayıb. Yalnız qapı və statusu dəyişə bilərsiniz.");
                var itineraryChanged = old.Code != code || old.OriginId != origin.Id || old.DestinationId != destination.Id ||
                    old.Departure != departure || old.Arrival != flight.Arrival || old.Direct != flight.Direct ||
                    old.Airline != flight.Airline || old.Aircraft != flight.Aircraft;
                if (itineraryChanged && await db.Tickets.AnyAsync(t => t.FlightId == id &&
                    (t.Issued != null || t.Booking.State == BookingState.Held && t.Booking.Expires > now), ct))
                    return Conflict("Bron və ya bilet var. Marşrut və vaxtı saxlayın, qiymətləri ayrıca yeniləyə bilərsiniz.");
                old.Code = code;
                old.OriginId = origin.Id;
                old.DestinationId = destination.Id;
                old.Departure = departure;
                old.Arrival = flight.Arrival;
                old.Airline = flight.Airline;
                old.Aircraft = flight.Aircraft;
                old.Direct = flight.Direct;
                old.Terminal = flight.Terminal;
                old.Gate = flight.Gate;
                old.Economy = input.Economy;
                old.Business = input.Business;
                old.Tax = input.Tax;
                flight = old;
            }
            rows.Add(flight);
        }
        db.Activity.Add(new AuditEntry { Actor = User.Identity!.Name!, Action = id == null ? "Reys yaradıldı" : "Reys yeniləndi",
            Detail = $"{code} · {first:dd.MM.yyyy HH:mm} · {rows.Count} reys · {input.Economy} / {input.Business} ₼ · vergi {input.Tax} ₼" });
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { return Conflict("Reys dəyişib. Səhifəni yeniləyin."); }
        catch (DbUpdateException e) when (e.InnerException is SqlException { Number: 2601 or 2627 })
        { return Conflict("Bu nömrə və saatla reys artıq mövcuddur. Heç bir dəyişiklik saxlanmadı."); }
        await tx.CommitAsync(ct);
        return Ok(new { rows[0].Id, count = rows.Count });
    }

    [HttpPost("{id:long}/restore")]
    public async Task<IActionResult> Restore(long id, CancellationToken ct)
    {
        var flight = await db.Flights.Include(f => f.Origin).Include(f => f.Destination)
            .SingleOrDefaultAsync(f => f.Id == id && f.Archived, ct);
        if (flight == null) return NotFound();
        if (!flight.Origin.Active || !flight.Destination.Active || flight.Boarding <= clock.GetUtcNow())
            return Conflict("Hava limanlarını və minik vaxtını yoxlayın.");
        flight.Archived = false;
        db.Activity.Add(new AuditEntry { Actor = User.Identity!.Name!, Action = "Reys bərpa edildi", Detail = flight.Code });
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { return Conflict(); }
        return NoContent();
    }

    [HttpDelete("{id:long}")]
    public async Task<IActionResult> Archive(long id, string version, CancellationToken ct)
    {
        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
        var flight = await db.Flights.SingleOrDefaultAsync(f => f.Id == id && !f.Archived, ct);
        if (flight == null) return NotFound();
        if (Convert.ToBase64String(flight.Version) != version) return Conflict("Reys dəyişib. Siyahını yeniləyin.");
        var now = clock.GetUtcNow();
        if (flight.Departure <= now || await db.OccupiedAt(now).AnyAsync(t => t.FlightId == id, ct))
            return Conflict("Uçmuş, aktiv bronu və ya satılmış bileti olan reys silinmir.");
        flight.Archived = true;
        db.Activity.Add(new AuditEntry { Actor = User.Identity!.Name!, Action = "Reys arxivləndi", Detail = $"{flight.Code} · {flight.Departure:dd.MM.yyyy HH:mm}" });
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return NoContent();
    }
}

public record FlightInput(string Code, string From, string To, string Airline, string Aircraft, string Gate, string Terminal,
    DateTimeOffset Departure, DateTimeOffset Arrival, bool Direct, decimal Economy, decimal Business,
    decimal Tax = 24, int RepeatDays = 1, byte[]? Version = null);
