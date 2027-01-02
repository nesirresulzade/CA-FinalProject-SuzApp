using PdfSharp.Fonts;

namespace Suz.Api.BoardingPasses;

internal sealed class PassFontResolver : IFontResolver
{
    public FontResolverInfo ResolveTypeface(string familyName, bool bold, bool italic) =>
        new(bold ? "Bold" : "Regular");

    public byte[] GetFont(string faceName)
    {
        var bold = faceName == "Bold";
        var path = OperatingSystem.IsWindows()
            ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Fonts), bold ? "arialbd.ttf" : "arial.ttf")
            : Path.Combine("/usr/share/fonts/truetype/dejavu", bold ? "DejaVuSans-Bold.ttf" : "DejaVuSans.ttf");
        return File.ReadAllBytes(path);
    }
}
