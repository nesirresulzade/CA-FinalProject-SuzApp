using Suz.Domain.Flights;

namespace Suz.Domain.Pricing;

public sealed record FareRule(
    string Code, int Version, decimal AddOn, decimal NormalFee,
    decimal ExtraFee, decimal BusinessFee, bool Refundable, string Description = "")
{
    public static FareRule Light { get; } = new("Light", 1, 0m, 12m, 24m, 45m, false, "10 kq əl yükü · Ödənişli oturacaq");
    public static FareRule Standard { get; } = new("Standard", 1, 36m, 0m, 24m, 45m, false, "23 kq baqaj · Standart oturacaq");
    public static FareRule Flex { get; } = new("Flex", 1, 96m, 0m, 0m, 0m, true, "Baqaj və oturacaq · Biletin qaytarılması");

    public PriceLine Calculate(decimal basePrice, decimal tax, Cabin offerCabin, LayoutSeat seat)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(basePrice);
        ArgumentOutOfRangeException.ThrowIfNegative(tax);
        if (offerCabin != seat.Cabin)
            throw new ArgumentException("Seat must match the offered cabin.", nameof(seat));

        var seatFee = offerCabin switch
        {
            Cabin.Business => BusinessFee,
            Cabin.Economy when seat.ExtraLegroom => ExtraFee,
            Cabin.Economy => NormalFee,
            _ => throw new ArgumentOutOfRangeException(nameof(offerCabin))
        };

        return new PriceLine(basePrice, AddOn, seatFee, tax);
    }
}

public sealed record PriceLine(decimal Base, decimal Fare, decimal Seat, decimal Tax)
{
    public decimal Total => Base + Fare + Seat + Tax;
}
