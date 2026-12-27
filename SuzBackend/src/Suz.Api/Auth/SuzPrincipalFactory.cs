using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Suz.Infrastructure.Identity;

namespace Suz.Api.Auth;

// Süz grants permissions through staff roles. Passenger sessions need no permission queries.
internal sealed class SuzPrincipalFactory(UserManager<SuzUser> users, IOptions<IdentityOptions> options)
    : IUserClaimsPrincipalFactory<SuzUser>
{
    public async Task<ClaimsPrincipal> CreateAsync(SuzUser user)
    {
        var types = options.Value.ClaimsIdentity;
        var identity = new ClaimsIdentity(IdentityConstants.ApplicationScheme, types.UserNameClaimType, types.RoleClaimType);
        identity.AddClaim(new Claim(types.UserIdClaimType, user.Id.ToString()));
        identity.AddClaim(new Claim(types.UserNameClaimType, user.Email!));
        identity.AddClaim(new Claim(types.SecurityStampClaimType, await users.GetSecurityStampAsync(user)));

        if (user.AccountKind == AccountKind.Staff)
        {
            foreach (var role in await users.GetRolesAsync(user))
                identity.AddClaim(new Claim(types.RoleClaimType, role));
        }

        return new ClaimsPrincipal(identity);
    }
}
