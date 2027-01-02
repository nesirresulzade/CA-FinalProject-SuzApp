using System.Security.Claims;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Suz.Application.Flights;
using Suz.Domain.Sales;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Controllers.Mobile;

[ApiController, Authorize, Route("api/v1/mobile/bookings")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class BookingsController(SuzDbContext db, TimeProvider clock, IDataProtectionProvider provider) : ControllerBase
{
    private Guid Owner => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private IQueryable<Booking> Mine => db.Bookings.Include(b => b.Tickets).Where(b => b.UserId == Owner);

    [HttpGet("request-id")]
    public IActionResult RequestId() => Ok(new { id = Guid.NewGuid() });

    [HttpPost]
    public async Task<IActionResult> Hold(Purchase input, CancellationToken ct)
    {
        var now = clock.GetUtcNow();
        if (!input.Valid(now)) return BadRequest();
        var hash = Convert.ToHexString(SHA256.HashData(JsonSerializer.SerializeToUtf8Bytes(input)));
        var previous = await Mine.SingleOrDefaultAsync(b => b.Id == input.Id, ct);
        if (previous != null) return previous.RequestHash == hash && previous.State == BookingState.Held && previous.Expires > now
            ? Ok(new { previous.Id, previous.Expires, previous.Total }) : Conflict();
        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.RepeatableRead, ct);
        var fares = await db.Fares.AsNoTracking().ToDictionaryAsync(f => f.Code, ct);
        var ids = input.Legs.Select(l => l.FlightId).ToArray();
        var flights = await db.Flights.Where(f => ids.Contains(f.Id) && !f.Archived && f.Origin.Active && f.Destination.Active)
            .ToDictionaryAsync(f => f.Id, ct);
        if (flights.Count != ids.Length || flights.Values.Any(f => f.Boarding <= now)) return Conflict(new { code = "OFFER_CHANGED" });
        var first = flights[ids[0]];
        if (ids.Length == 2 && (flights[ids[1]].OriginId != first.DestinationId || flights[ids[1]].DestinationId != first.OriginId
            || flights[ids[1]].Departure <= first.Arrival)) return BadRequest();

        var protector = provider.CreateProtector("Suz.Passenger.v1");
        var booking = new Booking {
            Id = input.Id, UserId = Owner, RequestHash = hash,
            Expires = first.Boarding < now.AddMinutes(10) ? first.Boarding : now.AddMinutes(10)
        };
        foreach (var leg in input.Legs)
        {
            if (!fares.TryGetValue(leg.Fare, out var rule)) return Conflict(new { code = "OFFER_CHANGED" });
            if (leg.FareVersion != null && leg.FareVersion != rule.Version ||
                leg.FlightVersion != null && leg.FlightVersion != Convert.ToBase64String(flights[leg.FlightId].Version))
                return Conflict(new { code = "OFFER_CHANGED" });
            for (var i = 0; i < leg.Seats.Length; i++)
            {
                var person = input.People[i];
                var price = Purchase.Quote(flights[leg.FlightId], leg.Seats[i], input.Cabin, rule);
                if (price == null) return BadRequest();
                booking.Tickets.Add(new Ticket {
                    Reference = TicketReference.Create(),
                    FlightId = leg.FlightId, Sequence = booking.Tickets.Count, Seat = leg.Seats[i],
                    Name = $"{person.Name.Trim()} {person.Surname.Trim()}",
                    PassengerProtected = protector.Protect(JsonSerializer.Serialize(person)),
                    Fare = leg.Fare, Refundable = rule.Refundable, BasePrice = price.Base, Supplement = price.Fare, SeatFee = price.Seat, Tax = price.Tax
                });
            }
        }
        if (booking.Total != input.Total) return Conflict(new { code = "OFFER_CHANGED" });
        // Retire expired orders before inserting into the filtered unique seat index.
        await db.Bookings.Where(b => b.State == BookingState.Held && b.Expires <= now)
            .ExecuteUpdateAsync(s => s.SetProperty(b => b.State, BookingState.Released), ct);
        await db.Tickets.Where(t => t.Occupied && t.Booking.State == BookingState.Released)
            .ExecuteUpdateAsync(s => s.SetProperty(t => t.Occupied, false), ct);
        db.Bookings.Add(booking);
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException e) when (e.InnerException is SqlException { Number: 2601 or 2627 }) { return Conflict(); }
        await tx.CommitAsync(ct);
        return Ok(new { booking.Id, booking.Expires, booking.Total });
    }

    [HttpPost("{id:guid}/release")]
    public async Task<IActionResult> Release(Guid id, CancellationToken ct)
    {
        var booking = await Mine.SingleOrDefaultAsync(b => b.Id == id, ct);
        if (booking == null) return NotFound();
        if (booking.State == BookingState.Paid) return Conflict();
        booking.State = BookingState.Released;
        foreach (var ticket in booking.Tickets) ticket.Occupied = false;
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { return Conflict(); }
        return NoContent();
    }

    [HttpPost("{id:guid}/payments")]
    public async Task<IActionResult> Pay(Guid id, CancellationToken ct)
    {
        var booking = await Mine.SingleOrDefaultAsync(b => b.Id == id, ct);
        if (booking == null) return NotFound();
        if (booking.State == BookingState.Paid) return NoContent();
        var now = clock.GetUtcNow();
        if (booking.State != BookingState.Held || booking.Expires <= now) return Conflict();
        booking.State = BookingState.Paid;
        foreach (var ticket in booking.Tickets) ticket.Issued = now;
        db.Payments.Add(new Payment { BookingId = id, Time = now, Amount = booking.Total });
        db.Activity.Add(new AuditEntry { Actor = "Sərnişin", Action = "Bilet alındı", Detail = $"{booking.Tickets.Count} bilet · {booking.Total} AZN" });
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException e) when (e is DbUpdateConcurrencyException || e.InnerException is SqlException { Number: 2601 or 2627 }) {
            return await db.Bookings.AsNoTracking().AnyAsync(b => b.Id == id && b.State == BookingState.Paid, ct) ? NoContent() : Conflict();
        }
        return NoContent();
    }
}
