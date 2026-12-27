namespace Suz.Domain.Flights;

public enum Cabin { Economy, Business }
public enum SeatPosition { Window, Middle, Aisle }

public sealed record LayoutSeat(
    int RowNo, char Letter, Cabin Cabin, SeatPosition Position, bool ExtraLegroom)
{
    public string Code => $"{RowNo}{Letter}";
}

public static class Suz144Layout
{
    public const string Code = "SUZ-144";
    public const int Version = 1;

    // Only the geometry is shared. Availability belongs to an individual flight.
    public static IReadOnlyList<LayoutSeat> Seats { get; } = Array.AsReadOnly(CreateSeats().ToArray());

    private static IEnumerable<LayoutSeat> CreateSeats()
    {
        for (var row = 1; row <= 24; row++)
        {
            var cabin = row <= 2 ? Cabin.Business : Cabin.Economy;
            foreach (var letter in "ABCDEF")
            {
                var position = letter switch
                {
                    'A' or 'F' => SeatPosition.Window,
                    'C' or 'D' => SeatPosition.Aisle,
                    _ => SeatPosition.Middle
                };

                yield return new LayoutSeat(row, letter, cabin, position, ExtraLegroom: row == 10);
            }
        }
    }
}
