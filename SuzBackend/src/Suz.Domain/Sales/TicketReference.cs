using System.Security.Cryptography;

namespace Suz.Domain.Sales;

public static class TicketReference
{
    public const int Length = 13;
    private const string Alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    public static string Create()
    {
        var code = RandomNumberGenerator.GetString(Alphabet, 8);
        return $"SUZ-{code[..4]}-{code[4..]}";
    }
}
