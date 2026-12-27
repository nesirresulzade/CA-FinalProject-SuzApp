using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Suz.Infrastructure.Persistence;

namespace Suz.Infrastructure.Identity;

public sealed class SuzUserStore(SuzDbContext db, IdentityErrorDescriber errors)
    : UserStore<SuzUser, IdentityRole<Guid>, SuzDbContext, Guid>(db, errors)
{
    // Identity validates login names through this method, including on account updates.
    public override Task<SuzUser?> FindByNameAsync(string normalizedUserName, CancellationToken cancellationToken = default)
        => FindByEmailAsync(normalizedUserName, cancellationToken);

    public override async Task<IdentityResult> CreateAsync(SuzUser user, CancellationToken cancellationToken = default)
    {
        try
        {
            return await base.CreateAsync(user, cancellationToken);
        }
        catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 })
        {
            // Concurrent registrations can pass the pre-check before the unique index rejects one.
            return IdentityResult.Failed(ErrorDescriber.DuplicateEmail(user.Email!));
        }
    }
}
