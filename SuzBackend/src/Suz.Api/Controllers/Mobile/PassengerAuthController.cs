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
[Tags("Sərnişin hesabı")]
[Route("api/v1/mobile/auth")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class PassengerAuthController(
    UserManager<SuzUser> users,
    SignInManager<SuzUser> signIn,
    IOptionsMonitor<BearerTokenOptions> tokens,
    TimeProvider clock) : ControllerBase
{
    [HttpPost("register")]
    [EndpointSummary("Sərnişin hesabı yarat")]
    [EndpointDescription("Təkrar sınaq üçün yeni e-poçt ünvanı seç. Şifrə ən azı 8 simvoldan, böyük və kiçik hərfdən, rəqəmdən və xüsusi simvoldan ibarət olmalıdır.")]
    [ProducesResponseType<RegisteredPassenger>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    [AllowAnonymous]
    [EnableRateLimiting(PassengerAuthentication.CredentialsPolicy)]
    public async Task<IActionResult> Register(RegisterRequest request)
    {
        if (!System.Text.RegularExpressions.Regex.IsMatch(request.Password, @"[^\p{L}\p{N}\s]"))
        {
            ModelState.AddModelError("password", "Şifrəyə xüsusi işarə əlavə edin, məsələn ! @ # $ %.");
            return ValidationProblem(ModelState);
        }
        var user = new SuzUser
        {
            Id = Guid.NewGuid(),
            DisplayName = request.DisplayName.Trim(),
            Email = request.Email
        };
        var result = await users.CreateAsync(user, request.Password);
        if (result.Succeeded)
            return Created("/api/v1/mobile/me", new RegisteredPassenger(user.Id, user.DisplayName, user.Email!));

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
    [EndpointSummary("Hesaba daxil ol və tokenləri al")]
    [EndpointDescription("Qeydiyyatda istifadə etdiyin e-poçtu və şifrəni daxil et. accessToken 15 dəqiqə, refreshToken 7 gün qüvvədədir.")]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    [AllowAnonymous]
    [EnableRateLimiting(PassengerAuthentication.CredentialsPolicy)]
    [ProducesResponseType<AccessTokenResponse>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Login(LoginRequest request)
    {
        var user = await users.FindByEmailAsync(request.Email);
        if (user?.CanSignInAsPassenger() != true)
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
    [EndpointSummary("Tokenləri yenilə")]
    [EndpointDescription("Giriş cavabındakı refreshToken dəyərini sorğu gövdəsinə yaz.")]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [AllowAnonymous]
    [ProducesResponseType<AccessTokenResponse>(StatusCodes.Status200OK)]
    public async Task<IActionResult> Refresh(RefreshRequest request)
    {
        var options = tokens.Get(IdentityConstants.BearerScheme);
        var ticket = options.RefreshTokenProtector.Unprotect(request.RefreshToken);
        if (ticket?.Properties.ExpiresUtc is not { } expires || expires <= clock.GetUtcNow())
            return Unauthorized();

        var user = await signIn.ValidateSecurityStampAsync(ticket.Principal);
        if (user?.CanSignInAsPassenger() != true)
            return Unauthorized();

        return await IssueTokens(user);
    }

    [Authorize]
    [HttpPost("logout")]
    [EndpointSummary("Bütün cihazlarda hesabdan çıx")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Logout()
    {
        var user = await users.GetUserAsync(User);
        if (user is null)
            return Unauthorized();

        var result = await users.UpdateSecurityStampAsync(user);
        return result.Succeeded ? NoContent() : Conflict();
    }

    [Authorize]
    [HttpGet("/api/v1/mobile/me")]
    [EndpointSummary("Daxil olmuş sərnişinin profilinə bax")]
    [ProducesResponseType<PassengerProfile>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Me()
    {
        var user = await users.GetUserAsync(User);
        if (user is null)
            return Unauthorized();

        return Ok(new PassengerProfile(user.Id, user.DisplayName, user.Email!, "az"));
    }

    private async Task<IActionResult> IssueTokens(SuzUser user) =>
        SignIn(await signIn.CreateUserPrincipalAsync(user), IdentityConstants.BearerScheme);
}

public sealed record RegisteredPassenger(Guid Id, string DisplayName, string Email);
public sealed record PassengerProfile(Guid Id, string DisplayName, string Email, string Language);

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
