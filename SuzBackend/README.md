# Süz backend

Mobil tətbiq və admin paneli üçün ASP.NET Core Web API. Həlli Visual Studio-da `Suz.slnx` faylından açmaq olar.

## Verilənlər bazasının qurulması

`SuzDbContext` lokal `localhost\SQLEXPRESS` instansiyasında `SuzFlightsDev` bazasına Windows hesabı ilə qoşulur. `TrustServerCertificate=True` yalnız lokal inkişaf üçündür. API işə düşəndə bazanı avtomatik yaratmır və migration tətbiq etmir.

Visual Studio-da **Package Manager Console** pəncərəsindən repodakı migration-ları tətbiq et. EF Core yalnız bazada tətbiq edilməmiş dəyişiklikləri icra edir.

```powershell
Update-Database -Project Suz.Infrastructure -StartupProject Suz.Api -Context SuzDbContext
```

### Package Manager Console xəta verərsə

Windows-da `SuzBackend` qovluğunda PowerShell aç. `ef.cmd` mövcud NuGet paketindəki EF Core Tools alətini işlədir. Əvvəlcə migration siyahısına bazaya qoşulmadan bax.

```powershell
.\ef.cmd migrations list --no-connect
```

Lokal bazanı son migration-a qədər yenilə.

```powershell
.\ef.cmd database update
```

## Verilənlər modeli

| Cədvəl | Təyinatı |
|---|---|
| `auth.AspNetUsers` | Hesab, giriş məlumatları, aktivlik, sessiya və bloklama vəziyyəti |
| `auth.AspNetRoles` | Əməkdaş rolları və onların unikal adları |
| `auth.AspNetUserRoles` | Əməkdaşa təyin edilmiş rollar. İstifadəçi və rol birlikdə əsas açarı təşkil edir. |
| `cat.Airports` | Hava limanının unikal kodu, şəhəri, adı, saat qurşağı və aktivliyi |
| `dbo.__EFMigrationsHistory` | EF Core-un tətbiq etdiyi migration-ların tarixçəsi |

Identity parolu, hesabın bloklanmasını və sessiyanın etibarlılığını idarə edir. `SuzPrincipalFactory` sessiya məlumatlarını hesabdan qurur və yalnız əməkdaş üçün rolları sorğulayır. İcazələr rollara əsaslanır.

`KeepRoleBasedIdentity` yalnız boş olduqda dörd köməkçi cədvəli çıxarır. Hazırkı model xarici provayderlə girişi, ayrıca saxlanan istifadəçi və rol claim-lərini və SQL-də saxlanan provayder tokenlərini dəstəkləmir. Bu imkanları əlavə edərkən uyğun cədvəl və Identity konfiqurasiyasını da əlavə et.

## Lokal işə salma

`SuzBackend` qovluğunda .NET 10 SDK ilə aşağıdakı əmrləri icra et.

```powershell
dotnet build Suz.slnx
dotnet run --project src/Suz.Api --launch-profile http
```

Sorğuları [Suz.Api.http](src/Suz.Api/Suz.Api.http) faylından göndərmək olar. HTTPS profili lokal sertifikatla `https://localhost:7001` ünvanını da açır.

## Swagger UI ilə sınaq

Visual Studio-da `Suz.Api` layihəsini başlanğıc layihəsi seç və **Ctrl+F5** bas. Development mühitində Swagger UI avtomatik açılır. Terminaldan başladıqda [HTTP](http://localhost:5001/swagger/) və ya [HTTPS](https://localhost:7001/swagger/) keçidini seç.

1. `GET /api/v1/airports` daxilində **Try it out** seç, `q` sahəsinə `GYD` yaz və **Execute** bas. Cavabda Bakı görünməlidir.
2. Sınaq hesabı üçün `POST /api/v1/mobile/auth/register` sorğusunda unikal e-poçt ünvanı istifadə et. Bu əməliyyat lokal bazaya hesab yazır.
3. `POST /api/v1/mobile/auth/login` sorğusuna eyni məlumatları daxil et. Cavabdakı `accessToken` dəyərini **Authorize** pəncərəsinə dırnaqsız və `Bearer` prefiksi olmadan yapışdır.
4. `GET /api/v1/mobile/me` ilə profili aç. `POST /api/v1/mobile/auth/logout` sorğusundan sonra həmin tokenlə profil sorğusu 401 qaytarmalıdır.

## Xidmətin yoxlanması

| Sorğu | Nəticə |
|---|---|
| `GET http://localhost:5001/health/live` | API işləyirsə `Healthy` qaytarır. SQL bağlantısını yoxlamır. |
| `GET http://localhost:5001/health/ready` | SQL bazasına qoşulmaq mümkündürsə 200, əks halda 503 qaytarır. |
| `GET http://localhost:5001/openapi/v1.json` | Development mühitində OpenAPI sənədini qaytarır. |
| `GET http://localhost:5001/api/v1/airports?q=istanbul&limit=1` | Koda, şəhərə və ya hava limanının adına görə axtarır. Standart limit 20, qəbul edilən aralıq 1–100-dür. |

## Sərnişin hesabı

Sorğu gövdəsi JSON formatındadır. Qorunan sorğular üçün `Authorization: Bearer <accessToken>` başlığını göndər. Giriş, qeydiyyat və token yeniləmə zamanı bu başlığa ehtiyac yoxdur.

| Sorğu | Giriş | Uğurlu cavab |
|---|---|---|
| `POST /api/v1/mobile/auth/register` | `displayName`, `email`, `password` | 201 və rol verilməmiş sərnişinin profili |
| `POST /api/v1/mobile/auth/login` | `email`, `password` | 200 və token cütü |
| `GET /api/v1/mobile/me` | Access token | 200 və cari hesabın profili |
| `POST /api/v1/mobile/auth/refresh` | `refreshToken` | 200 və yeni token cütü |
| `POST /api/v1/mobile/auth/logout` | Access token | 204 və hesabın bütün sessiyalarının ləğvi |

Access token 15 dəqiqə, refresh token 7 gün qüvvədədir. Çıxışdan sonra əvvəlki tokenlərlə profil və yeniləmə sorğuları 401 qaytarır. Dil hələlik `az` kimi qaytarılır.

Qeydiyyat üçün ASP.NET Core Identity istifadə olunur. Ən azı 8 simvol, böyük və kiçik hərf, rəqəm və xüsusi simvol tələb olunur. Təkrar e-poçt 409 qaytarır. Bir IP ünvanından giriş və qeydiyyat üçün birlikdə dəqiqədə 15 sorğu qəbul olunur.

### E-poçt və hesabın saxlanması

`Email` istifadəçinin daxil etdiyi ünvanı saxlayır. `NormalizedEmail` üzrə unikal indeks eyni ünvanın fərqli hərf registri ilə təkrar qeydiyyatını bloklayır. Identity istifadəçi adı ilə axtarış etdikdə `SuzUserStore` həmin indeksi istifadə edir. `UserName` və `NormalizedUserName` üçün ayrıca SQL sütunu yoxdur.

`ConcurrencyStamp` eyni hesabın paralel redaktəsini yoxlayır. `SecurityStamp` dəyişdikdə köhnə sessiyalar qüvvədən düşür.

`SimplifyUserIdentity` ayrıca istifadəçi adı və ya telefon məlumatı saxlayan köhnə bazada məlumat itkisinə yol verməmək üçün dayanır. Geri qaytarıldıqda istifadəçi adlarını e-poçt sütunlarından bərpa edir.

## Hazırkı mərhələ

Hava limanlarının axtarışı `cat.Airports` cədvəlindən aktiv qeydləri oxuyur. İlk migration tətbiq ediləndən sonra GYD, IST, TBS və ESB kodları görünməlidir.

`Suz.Domain` daxilində SUZ-144 kabin planı və bir sərnişinin bir istiqamət üzrə Light, Standard və Flex qiymət hesabı var. Yer mövcudluğu və rezervasiya ayrıca reys üzrə idarə olunacaq.

## API inteqrasiya sınağı

SuzBackend qovluğunda `dotnet run --project tests/Suz.Api.Smoke` əmri SQL Express-də yalnız sınaq üçün unikal baza yaradır, migration-ları tətbiq edir və sonda həmin bazanı silir. Windows hesabına baza yaratmaq icazəsi lazımdır. API ayrıca boş portda başladılır. Sınaq mobil və admin sessiyalarını, rolların ayrılmasını, çıxışdan sonra tokenləri və ortaq kataloqu yoxlayır.

Ortaq kataloq üçün `GET /api/v1/layouts/SUZ-144` və `GET /api/v1/fares` istifadə olunur. Kabin planında konkret reysin boş yerləri göstərilmir. `GET /api/v1/admin/me` aktiv adminin profilini qaytarır.
