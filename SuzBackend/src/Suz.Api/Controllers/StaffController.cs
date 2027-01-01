using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Suz.Api.Auth;
using Suz.Domain.Sales;
using Suz.Infrastructure.Persistence;
using Suz.Api.Controllers.Mobile;
using Suz.Infrastructure.Identity;

namespace Suz.Api.Controllers;

[ApiController]
[Route("api/v1/admin")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
[Authorize(AuthenticationSchemes = "Staff")]
public sealed class StaffController(UserManager<SuzUser> users, SignInManager<SuzUser> signIn, SuzDbContext db) : ControllerBase
{
    private async Task<bool> IsStaff(SuzUser? user) =>
        user is { AccountKind: AccountKind.Staff, IsActive: true, TwoFactorEnabled: false }
        && (await users.GetRolesAsync(user)).Any(r => r is "Admin" or "Operations" or "Support" or "Analyst");

    [AllowAnonymous]
    [EnableRateLimiting(PassengerAuthentication.CredentialsPolicy)]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await users.FindByEmailAsync(request.Email);
        if (user is null || !await IsStaff(user) ||
            !(await signIn.CheckPasswordSignInAsync(user, request.Password, true)).Succeeded)
            return Unauthorized();
        user.LastLoginUtc = DateTime.UtcNow;
        db.Activity.Add(new AuditEntry { Actor = user.Email!, Action = "Panelə giriş", Detail = user.DisplayName });
        if (!(await users.UpdateAsync(user)).Succeeded) return Conflict();
        return SignIn(await signIn.CreateUserPrincipalAsync(user), "Staff");
    }

    [HttpGet("me")]
    [ProducesResponseType<StaffProfile>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Me()
    {
        var user = await signIn.ValidateSecurityStampAsync(User);
        if (user is null || !await IsStaff(user)) return Unauthorized();
        return Ok(new StaffProfile(user.Id, user.DisplayName, user.Email!, (await users.GetRolesAsync(user)).First()));
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var user = await signIn.ValidateSecurityStampAsync(User);
        if (user is null || !await IsStaff(user)) return Unauthorized();
        db.Activity.Add(new AuditEntry { Actor = user.Email!, Action = "Paneldən çıxış", Detail = user.DisplayName });
        if (!(await users.UpdateSecurityStampAsync(user)).Succeeded) return Conflict();
        return NoContent();
    }

    [HttpGet("passengers"), Authorize(Roles = "Admin,Support")]
    public async Task<IActionResult> Passengers(CancellationToken cancellationToken,
        [FromQuery] string? q = null, [FromQuery] int page = 1)
    {
        if (!await IsStaff(await signIn.ValidateSecurityStampAsync(User))) return Unauthorized();
        if (page is < 1 or > 1000000 || q?.Length > 150) return BadRequest();
        var query = users.Users.AsNoTracking().Where(u => u.AccountKind == AccountKind.Passenger);
        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim();
            query = query.Where(u => u.DisplayName.Contains(term) || u.Email!.Contains(term));
        }
        var total = await query.CountAsync(cancellationToken);
        var items = await query.OrderByDescending(u => u.LastLoginUtc).ThenBy(u => u.Id)
            .Skip((page - 1) * 20).Take(20)
            .Select(u => new { u.Id, u.DisplayName, u.Email, u.IsActive, u.LastLoginUtc })
            .ToListAsync(cancellationToken);
        return Ok(new { total, items });
    }
}
