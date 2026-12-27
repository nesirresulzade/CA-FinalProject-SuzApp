using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Identity;
using Suz.Infrastructure.Identity;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Auth;

internal static class PassengerAuthentication
{
    public const string CredentialsPolicy = "passenger-credentials";

    public static void AddPassengerAuthentication(this IServiceCollection services)
    {
        services.AddSingleton(TimeProvider.System);

        // Identity already checks the unique login name, which is the email.
        services.AddIdentityCore<SuzUser>()
            .AddRoles<IdentityRole<Guid>>()
            .AddUserStore<SuzUserStore>()
            .AddEntityFrameworkStores<SuzDbContext>()
            .AddSignInManager();

        services.AddAuthentication(IdentityConstants.BearerScheme)
            .AddBearerToken(IdentityConstants.BearerScheme, options =>
            {
                options.BearerTokenExpiration = TimeSpan.FromMinutes(15);
                options.RefreshTokenExpiration = TimeSpan.FromDays(7);
            });
        services.AddAuthorization();
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.AddPolicy(CredentialsPolicy, context =>
                RateLimitPartition.GetFixedWindowLimiter(
                    context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                    _ => new FixedWindowRateLimiterOptions
                    {
                        Window = TimeSpan.FromMinutes(1),
                        PermitLimit = 15
                    }));
        });
    }
}
