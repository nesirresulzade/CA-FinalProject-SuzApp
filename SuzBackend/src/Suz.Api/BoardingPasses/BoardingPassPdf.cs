using System.Globalization;
using System.Text.Json;
using PdfSharp.Drawing;
using PdfSharp.Fonts;
using PdfSharp.Pdf;
using QRCoder;
using Suz.Domain.Sales;

namespace Suz.Api.BoardingPasses;

internal static class BoardingPassPdf
{
    static BoardingPassPdf() => GlobalFontSettings.FontResolver = new PassFontResolver();

    public static byte[] Create(Ticket ticket)
    {
        var flight = ticket.Flight;
        var from = flight.Origin.Code;
        var to = flight.Destination.Code;
        var date = flight.Departure.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        var payload = JsonSerializer.Serialize(new
        {
            ticketId = ticket.Id, @ref = ticket.Reference, flight = flight.Code,
            from, to, date, seat = ticket.Seat
        });

        using var document = new PdfDocument();
        document.Info.Title = $"Süz · {flight.Code} · {date}";
        var page = document.AddPage();
        page.Width = XUnit.FromPoint(400);
        page.Height = XUnit.FromPoint(670);
        using (var g = XGraphics.FromPdfPage(page))
        {
            var navy = new XSolidBrush(XColor.FromArgb(10, 34, 73));
            var mint = new XSolidBrush(XColor.FromArgb(130, 240, 212));
            var muted = new XSolidBrush(XColor.FromArgb(75, 96, 125));
            var blue = new XSolidBrush(XColor.FromArgb(22, 78, 198));
            var rule = new XPen(XColor.FromArgb(196, 210, 231), 1);
            void Text(string text, double x, double y, double width, double size, XBrush color, bool bold = false)
            {
                var font = new XFont("Suz", size, bold ? XFontStyleEx.Bold : XFontStyleEx.Regular);
                var measured = g.MeasureString(text, font).Width;
                if (measured > width)
                    font = new XFont("Suz", size * width / measured, font.Style);
                g.DrawString(text, font, color, x, y);
            }

            g.DrawRectangle(navy, 0, 0, 400, 158);
            Text("süz", 24, 37, 100, 26, XBrushes.White, true);
            Text("MİNİK TALONU", 280, 34, 104, 12, mint, true);
            Text(from, 24, 105, 125, 47, XBrushes.White, true);
            Text(to, 250, 105, 126, 47, XBrushes.White, true);
            var arrow = new XPen(mint.Color, 2);
            g.DrawLine(arrow, 167, 89, 230, 89);
            g.DrawLines(arrow, [new(222, 82), new(230, 89), new(222, 96)]);
            Text(flight.Origin.City, 26, 134, 155, 14, XBrushes.White);
            Text(flight.Destination.City, 252, 134, 124, 14, XBrushes.White);

            Text("SƏRNİŞİN", 24, 188, 350, 10, muted, true);
            Text(ticket.Name, 24, 216, 352, 21, navy, true);
            g.DrawLine(rule, 24, 235, 376, 235);
            void Field(string label, string value, int x, int y, int width, bool accent = false)
            {
                Text(label, x, y, width, 10, muted, true);
                Text(value, x, y + 26, width, 18, accent ? blue : navy, true);
            }
            Field("REYS", flight.Code, 24, 262, 110);
            Field("TARİX", flight.Departure.ToString("dd.MM.yyyy", CultureInfo.InvariantCulture), 150, 262, 112);
            Field("UÇUŞ", flight.Departure.ToString("HH:mm", CultureInfo.InvariantCulture), 286, 262, 90);
            Field("MİNİK", flight.Boarding.ToString("HH:mm", CultureInfo.InvariantCulture), 24, 323, 110);
            Field("QAPI", flight.Gate, 150, 323, 112);
            Field("OTURACAQ", ticket.Seat, 286, 323, 90, true);
            rule.DashStyle = XDashStyle.Dash;
            g.DrawLine(rule, 0, 375, 400, 375);

            using var qr = QRCodeGenerator.GenerateQrCode(payload, QRCodeGenerator.ECCLevel.M);
            var modules = qr.ModuleMatrix;
            var step = 198.0 / modules.Count;
            for (var row = 0; row < modules.Count; row++)
                for (var col = 0; col < modules.Count; col++)
                    if (modules[row][col])
                        g.DrawRectangle(navy, 101 + col * step, 390 + row * step, step + 0.05, step + 0.05);
            g.DrawString(ticket.Reference, new XFont("Suz", 10), navy,
                new XRect(0, 593, 400, 20), XStringFormats.Center);
            g.DrawRectangle(navy, 0, 627, 400, 43);
            g.DrawString("SİMULYASİYA  ·  Real uçuş üçün keçərli deyil", new XFont("Suz", 11),
                XBrushes.White, new XRect(0, 627, 400, 43), XStringFormats.Center);
        }
        using var stream = new MemoryStream();
        document.Save(stream, false);
        return stream.ToArray();
    }
}
