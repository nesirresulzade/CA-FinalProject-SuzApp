# Süz backend

Mobil tətbiq və admin paneli üçün ASP.NET Core Web API. Həlli Visual Studio-da `Suz.slnx` faylından açmaq olar.

## İlk migration

`SuzDbContext` lokal `localhost\SQLEXPRESS` instansiyasında `SuzFlightsDev` bazasına Windows hesabı ilə qoşulur. `TrustServerCertificate=True` yalnız lokal inkişaf üçündür. API işə düşəndə bazanı avtomatik yaratmır və migration tətbiq etmir.

İlk migration faylları hələ yaradılmayıbsa, Visual Studio-da **Package Manager Console** pəncərəsində bu əmri bir dəfə işlət.

```powershell
Add-Migration InitialCreate -Project Suz.Infrastructure -StartupProject Suz.Api -Context SuzDbContext -OutputDir Persistence/Migrations
```

Yaranan migration-da `auth` sxemində Identity cədvəllərini, `cat.Airports` cədvəlini və dörd hava limanının ilkin qeydlərini yoxla. Sonra lokal bazanı yenilə.

```powershell
Update-Database -Project Suz.Infrastructure -StartupProject Suz.Api -Context SuzDbContext
```

### Package Manager Console xəta verərsə

Windows-da `SuzBackend` qovluğunda PowerShell aç. `ef.cmd` mövcud NuGet paketindəki EF Core Tools alətini işlədir. Əvvəlcə migration siyahısına bazaya qoşulmadan bax.

```powershell
.\ef.cmd migrations list --no-connect
```

Siyahı boşdursa, ilk migration-u yarat.

```powershell
.\ef.cmd migrations add InitialCreate -o Persistence/Migrations
```

Faylları yoxladıqdan sonra bazanı yenilə. Eyni migration-u hər iki üsulla yaratmağa ehtiyac yoxdur.

```powershell
.\ef.cmd database update
```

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
| `GET http://localhost:5001/health/ready` | SQL bazasına qoşulmaq mümkündürsə 200, əks halda 503 qaytarır. |
| `GET http://localhost:5001/openapi/v1.json` | Development mühitində OpenAPI sənədini qaytarır. |
| `GET http://localhost:5001/api/v1/airports?q=istanbul&limit=1` | Koda, şəhərə və ya hava limanının adına görə axtarır. Standart limit 20, qəbul edilən aralıq 1–100-dür. |

## Hazırkı mərhələ

Hava limanlarının axtarışı `cat.Airports` cədvəlindən aktiv qeydləri oxuyur. İlk migration tətbiq ediləndən sonra GYD, IST, TBS və ESB kodları görünməlidir. Identity istifadəçi və rol modeli hazırdır. Qeydiyyat və giriş endpoint-ləri hələ əlavə edilməyib.

`Suz.Domain` daxilində SUZ-144 kabin planı və bir sərnişinin bir istiqamət üzrə Light, Standard və Flex qiymət hesabı var. Yer mövcudluğu və rezervasiya ayrıca reys üzrə idarə olunacaq.
