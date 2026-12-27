using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authentication.BearerToken;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;
using Suz.Api.Auth;
using Suz.Infrastructure.Identity;

namespace Suz.Api.Controllers.Mobile;

[ApiController]
[Route("api/v1/auth")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class PassengerAuthController(
    UserManager<SuzUser> users,
    SignInManager<SuzUser> signIn,
    IOptionsMonitor<BearerTokenOptions> tokens,
    TimeProvider clock) : ControllerBase
{
    [HttpPost("register")]
    [AllowAnonymous]
    [EnableRateLimiting(PassengerAuthentication.CredentialsPolicy)]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        var (user, result) = await users.RegisterPassengerAsync(
            request.DisplayName, request.Email, request.Password);
        if (result.Succeeded)
            return Created("/api/v1/me", new { user.Id, user.DisplayName, user.Email });

        if (result.Errors.Any(error => error.Code is "DuplicateEmail" or "DuplicateUserName"))
            return Problem(statusCode: 409, title: "Bu e-poçt ünvanı ilə hesab artıq mövcuddur.");

        foreach (var error in result.Errors)
        {
            var field = error.Code.StartsWith("Password", StringComparison.Ordinal) ? "password" : "email";
            ModelState.AddModelError(field, error.Description);
        }
        return ValidationProblem(ModelState);
    }

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(PassengerAuthentication.CredentialsPolicy)]
    [ProducesResponseType<AccessTokenResponse>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await users.FindByEmailAsync(request.Email);
        if (user is not { IsActive: true, AccountKind: AccountKind.Passenger, TwoFactorEnabled: false })
            return Unauthorized();

        var result = await signIn.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);
        if (!result.Succeeded)
            return Unauthorized();

        user.LastLoginUtc = clock.GetUtcNow().UtcDateTime;
        if (!(await users.UpdateAsync(user)).Succeeded)
            return Conflict();

        return await IssueTokens(user);
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    [ProducesResponseType<AccessTokenResponse>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Refresh(RefreshRequest request)
    {
        var options = tokens.Get(IdentityConstants.BearerScheme);
        var ticket = options.RefreshTokenProtector.Unprotect(request.RefreshToken);
        if (ticket?.Properties.ExpiresUtc is not { } expires || expires <= clock.GetUtcNow())
            return Unauthorized();

        var user = await signIn.ValidateSecurityStampAsync(ticket.Principal);
        if (user is not { IsActive: true, AccountKind: AccountKind.Passenger })
            return Unauthorized();

        return await IssueTokens(user);
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var user = await users.GetUserAsync(User);
        if (user is null)
            return Unauthorized();

        var result = await users.UpdateSecurityStampAsync(user);
        return result.Succeeded ? NoContent() : Conflict();
    }

    [Authorize]
    [HttpGet("/api/v1/me")]
    public async Task<IActionResult> Me()
    {
        var user = await users.GetUserAsync(User);
        if (user is null)
            return Unauthorized();

        return Ok(new { user.Id, user.DisplayName, user.Email, language = "az" });
    }

    private async Task<IActionResult> IssueTokens(SuzUser user) =>
        SignIn(await signIn.CreateUserPrincipalAsync(user), IdentityConstants.BearerScheme);
}

public class LoginRequest
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; init; }

    [Required, MaxLength(256)]
    public required string Password { get; init; }
}

public sealed class RegisterRequest : LoginRequest
{
    [Required, MaxLength(150)]
    public required string DisplayName { get; init; }
}

public sealed class RefreshRequest
{
    [Required, MaxLength(8192)]
    public required string RefreshToken { get; init; }
}
