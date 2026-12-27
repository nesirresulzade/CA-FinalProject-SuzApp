using Microsoft.AspNetCore.Identity;

namespace Suz.Infrastructure.Identity;

public enum AccountKind { Passenger, Staff }

public sealed class SuzUser : IdentityUser<Guid>
{
    public required string DisplayName { get; set; }
    public AccountKind AccountKind { get; init; } = AccountKind.Passenger;
    public bool IsActive { get; set; } = true;
    public DateTime? LastLoginUtc { get; set; }

    // Identity requires a user name. Süz has a single login identifier, the email.
    public override string? UserName
    {
        get => Email;
        set => Email = value;
    }

    public override string? NormalizedUserName
    {
        get => NormalizedEmail;
        set => NormalizedEmail = value;
    }

    public bool CanSignInAsPassenger() =>
        IsActive && AccountKind == AccountKind.Passenger && !TwoFactorEnabled;
}
