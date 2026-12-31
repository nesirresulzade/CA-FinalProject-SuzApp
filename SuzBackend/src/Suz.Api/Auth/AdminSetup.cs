using Microsoft.AspNetCore.Identity;
using Suz.Infrastructure.Identity;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Auth;

// Explicit local provisioning only. Never promote an existing passenger account.
internal static class AdminSetup
{
    public static async Task CreateAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<SuzUser>>();
        var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();
        var db = scope.ServiceProvider.GetRequiredService<SuzDbContext>();
        Console.Write("Admin e-poçtu: ");
        var email = Console.ReadLine()?.Trim();
        if (string.IsNullOrEmpty(email) || email.Length > 256 || await users.FindByEmailAsync(email) is not null)
            throw new InvalidOperationException("Yeni e-poçt ünvanı seçin.");

        Console.Write("Şifrə (8+ simvol, A–Z, a–z, 0–9, xüsusi işarə): ");
        var password = new System.Text.StringBuilder();
        while (true)
        {
            var key = Console.ReadKey(intercept: true);
            if (key.Key == ConsoleKey.Enter) break;
            if (key.Key == ConsoleKey.Backspace && password.Length > 0) password.Length--;
            else if (!char.IsControl(key.KeyChar)) password.Append(key.KeyChar);
        }
        Console.WriteLine();
        if (password.Length > 256) throw new InvalidOperationException("Şifrə çox uzundur.");
        await using var transaction = await db.Database.BeginTransactionAsync();
        if (!await roles.RoleExistsAsync("Admin"))
            Check(await roles.CreateAsync(new IdentityRole<Guid>("Admin") { Id = Guid.NewGuid() }));
        var admin = new SuzUser
        {
            Id = Guid.NewGuid(), AccountKind = AccountKind.Staff,
            Email = email, DisplayName = "Admin"
        };
        Check(await users.CreateAsync(admin, password.ToString()));
        Check(await users.AddToRoleAsync(admin, "Admin"));
        await transaction.CommitAsync();
        Console.WriteLine("Admin hesabı yaradıldı.");
    }

    private static void Check(IdentityResult result)
    {
        if (!result.Succeeded)
            throw new InvalidOperationException(string.Join(", ", result.Errors.Select(error => error.Code)));
    }
}
