# Süz backend

Mobil tətbiq və admin paneli üçün ASP.NET Core Web API. Həlli Visual Studio-da `Suz.slnx` faylından açmaq olar.

## Lokal işə salma

`SuzBackend` qovluğunda .NET 10 SDK ilə aşağıdakı əmrləri icra et.

```powershell
dotnet build Suz.slnx
dotnet run --project src/Suz.Api --launch-profile http
```

Sorğuları [Suz.Api.http](src/Suz.Api/Suz.Api.http) faylından göndərmək olar. HTTPS profili lokal sertifikatla `https://localhost:7001` ünvanını da açır.

| Sorğu | Nəticə |
|---|---|
| `GET http://localhost:5001/health/live` | API işləyirsə `Healthy` qaytarır. SQL bağlantısını yoxlamır. |
| `GET http://localhost:5001/api/v1/airports?q=istanbul&limit=1` | Koda, şəhərə və ya hava limanının adına görə axtarır. Standart limit 20, qəbul edilən aralıq 1–100-dür. |

## Hazırkı mərhələ

Hava limanları hələlik yaddaşdakı GYD, IST, TBS və ESB kataloqundan gəlir. `Suz.Domain` daxilində SUZ-144 kabin planı və bir sərnişinin bir istiqamət üzrə Light, Standard və Flex qiymət hesabı var. Yer mövcudluğu və rezervasiya ayrıca reys üzrə idarə olunacaq.

SQL Server, Identity və OpenAPI inteqrasiyası növbəti mərhələdədir. İnkişaf bazası üçün `SuzFlightsDev`, ayrıca test bazası üçün `SuzFlightsTest` adları nəzərdə tutulub. Bağlantı məlumatlarını Git-ə əlavə etmə.
