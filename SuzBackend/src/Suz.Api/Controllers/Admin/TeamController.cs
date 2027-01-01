using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Suz.Api.Auth;
using Suz.Domain.Sales;
using Suz.Infrastructure.Identity;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Controllers.Admin;

[ApiController, StaffSession, Authorize(AuthenticationSchemes = "Staff", Roles = "Admin")]
[Route("api/v1/admin")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class TeamController(SuzDbContext db, UserManager<SuzUser> users, RoleManager<IdentityRole<Guid>> roles) : ControllerBase
{
    static readonly Dictionary<string,string> Labels = new() {
        ["Admin"]="Administrator", ["Operations"]="Əməliyyat meneceri",
        ["Analyst"]="Analitik", ["Support"]="Dəstək operatoru"
    };

    private async Task<bool> HasOtherAdmin(Guid id) =>
        (await users.GetUsersInRoleAsync("Admin")).Any(u => u.Id != id && u.IsActive && u.AccountKind == AccountKind.Staff);

    [HttpGet("members")]
    public async Task<IActionResult> Members(CancellationToken ct)
    {
        var rows = await (from u in db.Users
                          join m in db.Set<IdentityUserRole<Guid>>() on u.Id equals m.UserId
                          join r in db.Set<IdentityRole<Guid>>() on m.RoleId equals r.Id
                          where u.AccountKind == AccountKind.Staff
                          select new { u.Id, u.ConcurrencyStamp, u.DisplayName, u.Email, u.LastLoginUtc, u.IsActive, r.Name }).ToListAsync(ct);
        return Ok(rows.Select(x => new { x.Id, version = x.ConcurrencyStamp, name = x.DisplayName, x.Email, active = x.IsActive,
            last = x.LastLoginUtc?.AddHours(4).ToString("dd.MM.yyyy HH:mm") ?? "—", role = Labels.GetValueOrDefault(x.Name!, x.Name) }));
    }

    [HttpPost("members")]
    public async Task<IActionResult> Save(MemberInput input)
    {
        var role = Labels.FirstOrDefault(pair => pair.Value == input.Role).Key;
        if (role == null || input.Id?.ToString() == users.GetUserId(User)) return BadRequest();
        if (string.IsNullOrWhiteSpace(input.Name) || input.Name.Length > 150 ||
            !new System.ComponentModel.DataAnnotations.EmailAddressAttribute().IsValid(input.Email ?? "") ||
            input.Email!.Length > 256 || input.Password?.Length > 256) return BadRequest("Adı və e-poçtu yoxlayın.");
        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        if (await users.FindByEmailAsync(input.Email.Trim()) is { } existing && existing.Id != input.Id)
            return Conflict("Bu e-poçt artıq istifadə olunur.");
        SuzUser user;
        if (input.Id == null)
        {
            if (string.IsNullOrWhiteSpace(input.Password)) return BadRequest("İlkin şifrəni daxil edin.");
            user = new SuzUser { Id = Guid.NewGuid(), AccountKind = AccountKind.Staff, DisplayName = input.Name.Trim(), Email = input.Email.Trim() };
            if (!(await users.CreateAsync(user, input.Password)).Succeeded) return BadRequest();
        }
        else
        {
            var target = await users.FindByIdAsync(input.Id.Value.ToString());
            if (target?.AccountKind != AccountKind.Staff) return NotFound();
            if (target.ConcurrencyStamp != input.Version) return Conflict("Hesab dəyişib. Səhifəni yeniləyin.");
            if ((!input.Active || role != "Admin") && !await HasOtherAdmin(target.Id))
                return Conflict("Ən azı bir aktiv administrator qalmalıdır.");
            user = target;
            user.DisplayName = input.Name.Trim();
            user.Email = input.Email.Trim();
            if (!string.IsNullOrEmpty(input.Password))
            {
                if (!(await users.RemovePasswordAsync(user)).Succeeded ||
                    !(await users.AddPasswordAsync(user, input.Password)).Succeeded)
                    return BadRequest("Şifrə tələblərinə əməl edin.");
            }
            if (!(await users.RemoveFromRolesAsync(user, await users.GetRolesAsync(user))).Succeeded) return Conflict();
        }
        if (!await roles.RoleExistsAsync(role) &&
            !(await roles.CreateAsync(new IdentityRole<Guid>(role) { Id = Guid.NewGuid() })).Succeeded) return Conflict();
        user.IsActive = input.Active;
        if (!(await users.AddToRoleAsync(user, role)).Succeeded || !(await users.UpdateSecurityStampAsync(user)).Succeeded) return Conflict();
        db.Activity.Add(new AuditEntry { Actor = User.Identity!.Name!, Action = input.Id == null ? "Əməkdaş yaradıldı" : "Əməkdaş yeniləndi",
            Detail = $"{user.DisplayName} · {input.Role} · {(input.Active ? "Aktiv" : "Deaktiv")}" });
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return NoContent();
    }

    [HttpDelete("members/{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, string version, CancellationToken ct)
    {
        if (id.ToString() == users.GetUserId(User)) return BadRequest("Öz hesabınızı silə bilməzsiniz.");
        await using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable, ct);
        var user = await users.FindByIdAsync(id.ToString());
        if (user?.AccountKind != AccountKind.Staff) return NotFound();
        if (user.ConcurrencyStamp != version) return Conflict("Hesab dəyişib. Yenidən açın.");
        if (!await HasOtherAdmin(id)) return Conflict("Ən azı bir aktiv administrator qalmalıdır.");
        if (!(await users.DeleteAsync(user)).Succeeded) return Conflict();
        db.Activity.Add(new AuditEntry { Actor = User.Identity!.Name!, Action = "Əməkdaş silindi", Detail = user.DisplayName });
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);
        return NoContent();
    }

    [HttpGet("audit")]
    public async Task<IActionResult> Audit(CancellationToken ct)
    {
        var rows = await db.Activity.AsNoTracking().OrderByDescending(x => x.Id).Take(300).ToListAsync(ct);
        return Ok(rows.Select(x => new { x.Actor, x.Action, x.Detail,
            time = x.Time.ToOffset(TimeSpan.FromHours(4)).ToString("HH:mm"),
            date = x.Time.ToOffset(TimeSpan.FromHours(4)).ToString("dd.MM.yyyy") }));
    }
}

public record MemberInput(Guid? Id, string Role, bool Active, string? Email, string? Name, string? Password, string? Version = null);
