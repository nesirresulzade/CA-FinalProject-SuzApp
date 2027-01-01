using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Suz.Api.Auth;
using Suz.Api.Controllers.Mobile;
using Suz.Infrastructure.Identity;

namespace Suz.Api.Controllers;

[ApiController]
[Route("api/v1/admin")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
[Authorize(AuthenticationSchemes = "Staff", Roles = "Admin")]
public sealed class StaffController(UserManager<SuzUser> users, SignInManager<SuzUser> signIn) : ControllerBase
{
    private async Task<bool> IsAdmin(SuzUser? user) =>
        user is { AccountKind: AccountKind.Staff, IsActive: true, TwoFactorEnabled: false }
        && await users.IsInRoleAsync(user, "Admin");

    [AllowAnonymous]
    [EnableRateLimiting(PassengerAuthentication.CredentialsPolicy)]
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await users.FindByEmailAsync(request.Email);
        if (user is null || !await IsAdmin(user) ||
            !(await signIn.CheckPasswordSignInAsync(user, request.Password, true)).Succeeded)
            return Unauthorized();
        return SignIn(await signIn.CreateUserPrincipalAsync(user), "Staff");
    }

    [HttpGet("me")]
    [ProducesResponseType<StaffProfile>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Me()
    {
        var user = await signIn.ValidateSecurityStampAsync(User);
        if (user is null || !await IsAdmin(user)) return Unauthorized();
        return Ok(new StaffProfile(user.Id, user.DisplayName, user.Email!, "Admin"));
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var user = await signIn.ValidateSecurityStampAsync(User);
        if (user is null || !await IsAdmin(user)) return Unauthorized();
        if (!(await users.UpdateSecurityStampAsync(user)).Succeeded) return Conflict();
        return NoContent();
    }

    [HttpGet("passengers")]
    public async Task<IActionResult> Passengers(CancellationToken cancellationToken,
        [FromQuery] string? q = null, [FromQuery] int page = 1)
    {
        if (!await IsAdmin(await signIn.ValidateSecurityStampAsync(User))) return Unauthorized();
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
