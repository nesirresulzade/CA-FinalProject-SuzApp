using Microsoft.AspNetCore.Identity;

namespace Suz.Infrastructure.Identity;

public enum AccountKind { Passenger, Staff }

public sealed class SuzUser : IdentityUser<Guid>
{
    public required string DisplayName { get; set; }
    public AccountKind AccountKind { get; init; } = AccountKind.Passenger;
    public bool IsActive { get; set; } = true;
    public DateTime? LastLoginUtc { get; set; }
    public byte[] Version { get; private set; } = [];
}
