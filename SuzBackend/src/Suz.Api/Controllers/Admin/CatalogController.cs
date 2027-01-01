using System.Data;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Suz.Api.Auth;
using Suz.Domain.Flights;
using Suz.Domain.Pricing;
using Suz.Domain.Sales;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Controllers.Admin;

[ApiController, StaffSession, Authorize(AuthenticationSchemes = "Staff", Roles = "Admin,Operations")]
[Route("api/v1/admin")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class CatalogController(SuzDbContext db, TimeProvider clock) : ControllerBase
{
    [HttpGet("airports")]
    public async Task<IActionResult> Airports(CancellationToken ct) =>
        Ok(await db.Airports.AsNoTracking().OrderBy(a => a.City).ThenBy(a => a.Code).ToListAsync(ct));

    [HttpPost("airports")]
    public async Task<IActionResult> SaveAirport(AirportInput input, CancellationToken ct)
    {
        var code = input.Code.Trim().ToUpperInvariant();
        if (!Regex.IsMatch(code, "^[A-Z]{3}$") || string.IsNullOrWhiteSpace(input.City) || input.City.Length > 100 ||
            string.IsNullOrWhiteSpace(input.Name) || input.Name.Length > 200 || input.TimeZoneId.Length > 100 ||
            !TimeZoneInfo.TryFindSystemTimeZoneById(input.TimeZoneId, out _))
            return BadRequest("Üç hərfli IATA kodu, şəhər, hava limanı və vaxt qurşağını yoxlayın.");

        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable, ct);
        var row = await db.Airports.SingleOrDefaultAsync(a => a.Code == code, ct);
        if (row == null)
        {
            if (input.Version != null) return NotFound();
            row = new Airport { Code = code, Name = input.Name.Trim(), City = input.City.Trim(), TimeZoneId = input.TimeZoneId };
            db.Airports.Add(row);
        }
        else
        {
            if (input.Version == null) return Conflict("Bu IATA kodu artıq mövcuddur.");
            if (!row.Version.SequenceEqual(input.Version)) return Conflict("Məlumat dəyişib. Siyahını yeniləyin.");
            if ((!input.Active || row.TimeZoneId != input.TimeZoneId) &&
                await db.Flights.AnyAsync(f => !f.Archived && f.Departure > clock.GetUtcNow() &&
                    (f.OriginId == row.Id || f.DestinationId == row.Id), ct))
                return Conflict("Əvvəlcə bu hava limanının gələcək reyslərini yoxlayın.");
            row.Name = input.Name.Trim();
            row.City = input.City.Trim();
            row.TimeZoneId = input.TimeZoneId;
        }
        row.Active = input.Active;
        await LogAndSave(input.Active ? "Hava limanı saxlanıldı" : "Hava limanı arxivləndi", code, ct);
        await tx.CommitAsync(ct);
        return NoContent();
    }

    [HttpPost("fares"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> SaveFare(FareRule input, CancellationToken ct)
    {
        if (!Regex.IsMatch(input.Code, @"^\p{L}[\p{L}\p{N} -]{0,31}$") || input.Code != input.Code.Trim() ||
            string.IsNullOrWhiteSpace(input.Description) || input.Description.Length > 180 ||
            new[] { input.AddOn, input.NormalFee, input.ExtraFee, input.BusinessFee }.Any(v => v < 0 || v > 100000 || decimal.Round(v, 2) != v))
            return BadRequest("Tarif adı, təsvir və məbləğləri yoxlayın.");
        var row = await db.Fares.SingleOrDefaultAsync(r => r.Code == input.Code, ct);
        if (row == null)
        {
            if (input.Version != 0) return NotFound();
            db.Fares.Add(input with { Version = 1 });
        }
        else
        {
            if (row.Code != input.Code || row.Version != input.Version) return Conflict("Tarif mövcuddur və ya dəyişib. Siyahını yeniləyin.");
            if (row.Code == "Light" && input.AddOn != 0) return BadRequest("Light baza tarifidir. Baza qiymətini reysdə dəyişin.");
            db.Entry(row).CurrentValues.SetValues(input with { Version = row.Version + 1 });
        }
        try { await LogAndSave("Tarif saxlanıldı", $"{input.Code} · {input.AddOn} AZN", ct); }
        catch (DbUpdateConcurrencyException) { return Conflict(); }
        catch (DbUpdateException e) when (e.InnerException is SqlException { Number: 2601 or 2627 }) { return Conflict(); }
        return NoContent();
    }

    [HttpDelete("fares/{code}"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteFare(string code, int version, CancellationToken ct)
    {
        var row = await db.Fares.SingleOrDefaultAsync(r => r.Code == code, ct);
        if (row == null) return NotFound();
        if (row.Code == "Light" || row.Version != version) return Conflict("Baza tarifi və ya dəyişmiş tarif silinə bilməz.");
        db.Fares.Remove(row);
        try { await LogAndSave("Tarif silindi", row.Code, ct); }
        catch (DbUpdateConcurrencyException) { return Conflict(); }
        return NoContent();
    }

    private async Task LogAndSave(string action, string detail, CancellationToken ct)
    {
        db.Activity.Add(new AuditEntry { Actor = User.Identity!.Name!, Action = action, Detail = detail });
        await db.SaveChangesAsync(ct);
    }
}

public record AirportInput(string Code, string Name, string City, string TimeZoneId, bool Active, byte[]? Version);
