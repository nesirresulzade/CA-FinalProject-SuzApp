using System.ComponentModel.DataAnnotations;
using Suz.Domain.Flights;
using Suz.Domain.Pricing;

namespace Suz.Application.Flights;

public record PassengerInput([Required, MaxLength(80)] string Name, [Required, MaxLength(80)] string Surname,
    [Required] string Dob, [Required, MaxLength(30)] string Gender, [Required, MaxLength(40)] string Doc,
    [Required, EmailAddress, MaxLength(256)] string Email, [Required, Phone, MaxLength(32)] string Phone);

public record FlightLeg(long FlightId, [Required] string Fare, [Required, MinLength(1), MaxLength(4)] string[] Seats);
public record Purchase(Guid Id, [Required] string Cabin, [Required, MinLength(1), MaxLength(4)] PassengerInput[] People,
    [Required, MinLength(1), MaxLength(2)] FlightLeg[] Legs, decimal Total)
{
    public bool Valid(DateTimeOffset now)
    {
        return Id != Guid.Empty && Cabin is "Business" or "Economy" &&
            People.All(p => p != null && DateOnly.TryParseExact(p.Dob, "dd.MM.yyyy", out var date)
                && date.Year >= 1900 && date <= DateOnly.FromDateTime(now.Date) && p.Phone.Count(char.IsDigit) >= 7) &&
            Legs.All(l => l != null && l.Seats.Length == People.Length && l.Seats.Distinct().Count() == People.Length);
    }

    public static PriceLine? Quote(ScheduledFlight flight, string seat, string cabin, string fare)
    {
        var rule = new[] { FareRule.Light, FareRule.Standard, FareRule.Flex }.FirstOrDefault(r => r.Code == fare);
        var place = Suz144Layout.Seats.FirstOrDefault(s => s.Code == seat && s.Cabin.ToString() == cabin);
        return place == null ? null : rule?.Calculate(flight.BasePrice(place.Cabin), flight.Tax, place.Cabin, place);
    }
}
