using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Suz.Infrastructure.Identity;

namespace Suz.Api.Auth;

internal sealed class PassengerSessionMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context, SignInManager<SuzUser> signIn)
    {
        // An unexpired token must stop working immediately after logout or deactivation.
        if (context.GetEndpoint()?.Metadata.GetMetadata<IAllowAnonymous>() is not null)
        {
            await next(context);
            return;
        }

        var bearer = await context.AuthenticateAsync(IdentityConstants.BearerScheme);
        if (bearer.Succeeded)
        {
            var user = await signIn.ValidateSecurityStampAsync(bearer.Principal);
            if (user is not { IsActive: true, AccountKind: AccountKind.Passenger })
            {
                await context.ChallengeAsync(IdentityConstants.BearerScheme);
                return;
            }
        }

        await next(context);
    }
}
