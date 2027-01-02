using Suz.Api.BoardingPasses;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Suz.Domain.Sales;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Controllers.Mobile;

[ApiController, Authorize, Route("api/v1/mobile/tickets")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class TicketsController(SuzDbContext db, TimeProvider clock) : ControllerBase
{
    private Guid Owner => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private IQueryable<Ticket> Mine => db.Tickets.Where(t => t.Booking.UserId == Owner && t.Issued != null);

    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var rows = await Mine.AsNoTracking().Include(t => t.Flight).ThenInclude(f => f.Origin)
            .Include(t => t.Flight).ThenInclude(f => f.Destination)
            .OrderByDescending(t => t.Issued).ThenBy(t => t.Sequence).ToListAsync(ct);
        var now = clock.GetUtcNow();
        return Ok(rows.Select(t => new {
            t.Id, t.BookingId, @ref = t.Reference, t.Name, t.Seat, t.Fare, t.Total, t.Issued, t.Cancelled,
            from = t.Flight.Origin.Code, to = t.Flight.Destination.Code, t.Flight.Gate, t.Flight.Delayed, t.Flight.Direct,
            flight = t.Flight.Code, time = t.Flight.Departure.ToString("HH:mm"), date = t.Flight.Departure.ToString("yyyy-MM-dd"),
            t.Flight.Departure, t.Flight.Boarding, refundable = t.Refundable && t.Flight.Boarding > now && t.Cancelled == null
        }));
    }

    [HttpGet("{id:guid}/pass")]
    [EndpointSummary("Aktiv biletin minik talonunu PDF olaraq yüklə")]
    [ProducesResponseType(typeof(FileContentResult), StatusCodes.Status200OK, "application/pdf")]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Pass(Guid id, CancellationToken ct)
    {
        var ticket = await Mine.AsNoTracking()
            .Include(t => t.Flight).ThenInclude(f => f.Origin)
            .Include(t => t.Flight).ThenInclude(f => f.Destination)
            .SingleOrDefaultAsync(t => t.Id == id, ct);
        if (ticket == null) return NotFound();
        if (ticket.Cancelled != null || !ticket.Occupied || ticket.Flight.Archived ||
            ticket.Flight.Departure <= clock.GetUtcNow()) return Conflict();

        return File(BoardingPassPdf.Create(ticket), "application/pdf", $"Suz-{ticket.Id:N}.pdf");
    }

    [HttpPost("{id:guid}/cancellations")]
    public async Task<IActionResult> Cancel(Guid id, CancellationToken ct)
    {
        var ticket = await Mine.Include(t => t.Flight).SingleOrDefaultAsync(t => t.Id == id, ct);
        if (ticket == null) return NotFound();
        if (ticket.Cancelled != null) return NoContent();
        var now = clock.GetUtcNow();
        if (!ticket.Refundable || ticket.Flight.Boarding <= now) return Conflict();
        ticket.Cancelled = now;
        ticket.Occupied = false;
        db.Payments.Add(new Payment { BookingId = ticket.BookingId, RefundTicketId = id, Time = now, Amount = -ticket.Total });
        db.Activity.Add(new AuditEntry { Actor = "Sərnişin", Action = "Geri ödəniş", Detail = $"{ticket.Reference} · {ticket.Total} AZN" });
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException e) when (e is DbUpdateConcurrencyException || e.InnerException is Microsoft.Data.SqlClient.SqlException { Number: 2601 or 2627 }) {
            return await Mine.AnyAsync(t => t.Id == id && t.Cancelled != null, ct) ? NoContent() : Conflict();
        }
        return NoContent();
    }
}
