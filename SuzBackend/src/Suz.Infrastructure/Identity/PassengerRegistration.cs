using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace Suz.Infrastructure.Identity;

public static class PassengerRegistration
{
    public static async Task<(SuzUser User, IdentityResult Result)> RegisterPassengerAsync(
        this UserManager<SuzUser> users, string displayName, string email, string password)
    {
        var user = new SuzUser
        {
            Id = Guid.NewGuid(),
            Email = email,
            UserName = email,
            DisplayName = displayName.Trim(),
            AccountKind = AccountKind.Passenger
        };

        try
        {
            return (user, await users.CreateAsync(user, password));
        }
        catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2601 or 2627 })
        {
            // Two registrations can pass Identity's uniqueness check before either insert commits.
            return (user, IdentityResult.Failed(users.ErrorDescriber.DuplicateEmail(email)));
        }
    }
}
