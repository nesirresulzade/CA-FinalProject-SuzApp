# Süz • Backend üçün texniki layihə

**Versiya 2.0**  ·  ASP.NET Core Web API  ·  EF Core  ·  SQL Server

[PDF sənədi](Suz-Backend.pdf)  ·  [API kataloqu](API.csv)  ·  [Sınaq sorğuları](Suz-demo.http)

## Mündəricat

[01 · Nə qururuq?](#s1)  

[02 · Mobil tətbiq](#s2)  

[03 · Admin paneli](#s3)  

[04 · Keçid riskləri](#s4)  

[05 · Bir API və modul sərhədləri](#s5)  

[06 · Həllin qovluqları və C# üsulları](#s6)  

[07 · Modulların əməkdaşlığı](#s7)  

[08 · Reys axtarışı və vaxt](#s8)  

[09 · Tarif, sinif və hesab](#s9)  

[10 · 2D xəritə və 3D kabin](#s10)  

[11 · Alışın vəziyyətləri](#s11)  

[12 · Eyni yerə paralel iki sorğu](#s12)  

[13 · Ödəniş və təkrar sorğular](#s13)  

[14 · Minik talonu və Flex ləğvi](#s14)  

[15 · Məlumat modeli](#s15)  

[16 · Kataloq və inventar](#s16)  

[17 · Sifariş və bilet lüğəti](#s17)  

[18 · Hesablar, jurnal və indekslər](#s18)  

[19 · Sessiya və şəxsi məlumatlar](#s19)  

[20 · İcazələr və əməliyyat nəzarəti](#s20)  

[21 · Reyslər, gəlir və tələbat](#s21)  

[22 · Ümumi qaydalar](#s22)  

[23 · Hesab və uçuş axtarışı](#s23)  

[24 · Rezervasiya və bilet yolları](#s24)  

[25 · Admin yolları](#s25)  

[26 · Bir alışın nümunə sorğuları](#s26)  

[27 · Mobil və veb keçid planı](#s27)  

[28 · Tarif qaydasının C# nümunəsi](#s28)  

[29 · Sınaq matrisi](#s29)  

[30 · İstismar və buraxılış](#s30)  

[31 · Backend yol xəritəsi](#s31)  

[32 · Texniki əsaslar](#s32)  

<a id="s1"></a>

## 01 · Nə qururuq?

Süz-də sərnişin telefonda 12A yerini aldıqda həmin yer admin panelində də satılmış görünməlidir. Biletin qiyməti, kabin planı, gəlir hesabatı və geri ödəniş eyni satış qeydinə əsaslanacaq. Bu sənəd həmin axını ilk işlək versiyaya bölür.

### Razılaşdırılmış qərarlar

| Mövzu | İlk versiyanın sərhədi |
|---|---|
| Texnologiya | C#, ASP.NET Core Web API, EF Core və Microsoft SQL Server. Bir proses, bir verilənlər bazası, modul əsaslı Clean Architecture. |
| Uçuşlar | Süz öz reys cədvəlini və yer inventarını saxlayır. Xarici aviaşirkət sisteminə sorğu yoxdur. |
| Ödəniş | Serverdə simulyasiya olunur. Real pul, kart və bank inteqrasiyası yoxdur. |
| Talon | Uğurlu alışdan dərhal sonra açılır. Ayrıca check-in mərhələsi tələb olunmur. |
| Ləğv | Alınmış Flex biletini ləğv etmək və məbləği simulyasiya ilə qaytarmaq mümkündür. |

### İlk versiya üçün təsdiqlənmiş qaydalar

Bir sifarişə 1–4 sərnişin daxil edilə bilər. Ödənişlər və geri qaytarmalar yalnız AZN ilə aparılır. Hər istiqamət üçün bir reys və ayrıca tarif seçilir. Server təsdiqlədiyi yerləri 10 dəqiqə saxlayır. Satış daha tez bağlanarsa, rezervasiya həmin anda bitir. Hər sərnişin və reys cütü ayrıca bilet alır.

Minik başlamazdan əvvəl Flex bileti ləğv edildikdə həmin biletin tam məbləği qaytarılır. İlk versiya vahid, modullara bölünmüş API kimi işləyir. Redis, RabbitMQ və mikroservislər istifadə edilmir.

> Birinci demo üçün uğur meyarı • İki hesab eyni reysin 12A yerini seçir. Yalnız biri alır. Admin satışı görür. Flex ləğvindən sonra yer yenidən satışa açılır və hesabat dəyişir.

<a id="s2"></a>

## 02 · Mobil tətbiq

7af0c42 • Suz/src. Yeni ekranlar əsas branch-dədir. TypeScript yoxlaması keçir. Bu siyahı kodun vəziyyətini göstərir.

### İşləyən hissələr

| Ekran | Hazırkı davranış | Növbəti iş |
|---|---|---|
| Auth | Qeydiyyat, giriş, şifrə tələbləri və çıxış. Demo giriş yoxdur. | Mövcud sorğuları /mobile/auth altında saxla. |
| Profil | Hesab məlumatı API-dən gəlir. Aktiv və keçmiş uçuşlara keçid var. | Profil üçün /mobile/me istifadə et. |
| Uçuşlar | Birbaşa uçuşlar ilkin seçimdir. Təqvimdə uzaq tarix seçmək olur. | mockAirports və mockFlights yerinə SQL axtarışı və seçilən ayın qiymətləri. |
| Kabin | 2D seçim və 3D baxış eyni oturacaq kodundan istifadə edir. | SUZ-144 planını paylaş. Yer vəziyyətini ayrıca reysdən oxu. |
| Biletlər | PDF bilet ekranından açılır. Ödəniş sınaqdır, biletlər lokaldır. | Alışdan sonra serverin təsdiqlədiyi talonu göstər. |

> Keçid qaydası • Giriş işlək qalır. Qalan mock mənbələri backend axınları sınaqdan keçəndən sonra dəyişdirilir.

<a id="s3"></a>

## 03 · Admin paneli

SuzAdmin/src/features və src/api hər funksiyanı ayrıca saxlayır.

| Bölmə | Mənbə | Qəbul meyarı |
|---|---|---|
| Giriş və çıxış | /admin/login və /admin/logout. Staff tokeni. | Çıxışdan sonra köhnə token qəbul edilmir. |
| Sərnişinlər | /admin/passengers real SQL məlumatı, q və page. | Qeydiyyatdan sonra sərnişin tapılır. Əməkdaşlar siyahıya düşmür. |
| İcmal və gəlir | mockSales və mockRevenue. | Gəlir satışdan geri ödəniş çıxılmaqla hesablanır. Tələbat istiqamətlər üzrə göstərilir. |
| Reyslər | mockFlights və mockTickets. | Adminin yaratdığı reys uyğun tarixdə mobil axtarışda tapılır. |
| Komanda və tarixçə | mockTeam və mockActivity. | Rol və status dəyişiklikləri müəllif və vaxtla yazılır. |

### Müqavilə

Ortaq kataloq /api/v1 altında qalır. Sərnişin əməliyyatları /api/v1/mobile, əməkdaş əməliyyatları /api/v1/admin ilə başlayır. Eyni resurs üçün fərqli icazəli cavablar ayrıca yoxlanır.

> Sınaq • Sərnişin tokeni ilə admin məlumatları açıla bilməz. Admin tokeni sərnişin alışına icazə vermir.

<a id="s4"></a>

## 04 · Keçid riskləri

| Prioritet | Risk | Sınaq |
|---|---|---|
| P0 | Mobil giriş yolu dəyişir. | Backend və mobil müştərini birlikdə burax. Qeydiyyatın Location başlığı yeni profil yolunu göstərir. |
| P0 | Yerli biletlər və qiymət etibarlı satış qeydi deyil. | İkinci hesab ilk hesabın talonuna baxa bilmir. Server qiyməti özü hesablayır. |
| P0 | İki alıcı eyni yeri seçir. | Eyni reysdə bir alış uğurlu olur. Digəri 409 alır. |
| P1 | Sərnişin siyahısında şəxsi məlumat var. | Admin sessiyasını və rolunu hər sorğuda yoxla. |
| P1 | Vaxt zonaları tarix sərhədini dəyişir. | Bakıdan uçan reys Bakı vaxtına görə seçilir. |
| P1 | Kabin görünüşü köhnələ bilər. | 3D-dən qayıdanda bron nəticəsini yoxla. Tutulmuş yeri yenidən seçdirmə. |

### Buraxılış

Hər modul ayrıca branch və commit ilə hazırlanır. Migration əvvəlcə sınaq bazasında yoxlanır. İnteqrasiya mərhələsində müştərilər real məlumatlara keçir.

<a id="s5"></a>

## 05 · Bir API və modul sərhədləri

Bir yerin saxlanması, satılması və biletin yaranması eyni SQL tranzaksiyasında ardıcıl idarə oluna bilir. Bir deploy vahidi ilə başlamaq təqdimatı, səhv axtarışını və inteqrasiya testlərini sadələşdirir.

```mermaid
flowchart TD
    M[Expo / Süz] --> H[Suz.Api]
    W[React / SuzAdmin] --> H
    H --> A[Suz.Application]
    A --> D[Suz.Domain]
    I[Suz.Infrastructure] -. implements .-> A
    I --> S[(SQL Server)]
    H -. DI .-> I
```

### Layihələrin məsuliyyəti

| Layihə | Daxilində olanlar | İstinadlar |
|---|---|---|
| Suz.Domain | Money, SeatCode, Flight, Booking, Ticket, tarif qaydaları, status keçidləri. | Digər layihəyə istinad etmir. |
| Suz.Application | İstifadə ssenariləri, sorğular, DTO, icazə tələbi, vaxt və saxlama interfeysləri. | Domain |
| Suz.Infrastructure | EF Core, Identity, SQL əmrləri, migration, demo ödəniş adapteri, fon işi. | Application və Domain |
| Suz.Api | Controllers, HTTP müqaviləsi, ProblemDetails, auth, DI, OpenAPI, health. | Application və qeydiyyat üçün Infrastructure |

> Asılılıq qaydası • Controller giriş modelini qəbul edir, bir ssenarini çağırır və HTTP cavabını qaytarır. Domain daxilində DbContext, HttpContext və ekran mətnləri olmur.

<a id="s6"></a>

## 06 · Həllin qovluqları və C# üsulları

```
SuzBackend/
  Suz.slnx   global.json   Directory.Packages.props
  src/
    Suz.Domain/          Flights/ Inventory/ Sales/ Shared/
    Suz.Application/     Accounts/ Flights/ Booking/ Reporting/
                         Booking/HoldSeats/{Command,Handler,Result}.cs
                         Abstractions/{IInventory,IUnitOfWork}.cs
    Suz.Infrastructure/  Persistence/{Configurations,Migrations,Seed}/
                         Identity/ Payments/ Jobs/ Queries/
    Suz.Api/             Controllers/{Mobile,Admin}/ Auth/ Errors/
                         Program.cs  appsettings.json
  tests/
    Suz.Domain.Tests/    Suz.IntegrationTests/   Suz.Api.Tests/
```

### Texniki seçimlər

| Mövzu | Tövsiyə və səbəb |
|---|---|
| Versiya | .NET 10 LTS və eyni əsas versiyada EF Core SQL Server. Yoxlanılan kompüterdə 10.0.403 SDK var. global.json ilə komanda üçün uyğun 10.0.x SDK seç və təhlükəsizlik yeniləmələrini izlə. [1][4] |
| Yazma | Hər ssenariyə bir handler. Scoped DbContext və konkret əməliyyatlar, məsələn IInventory.TryHoldAsync. Commit sərhədini ssenari təyin edir. |
| Oxuma | Query xidmətləri DTO-ya Select edir. AsNoTracking, async, CancellationToken, məhdudlaşmış səhifə və indekslər. Eyni DbContext üzərində paralel sorğu başlatma. |
| Sadə CQRS | Sorğu və əmrləri eyni layihədə ayır. İlk versiyada mikroservis, Redis və RabbitMQ istifadə edilmir. Ayrı oxu bazasına və ümumi CRUD repository-yə ehtiyac yoxdur. |
| Əsas paketlər | Microsoft.EntityFrameworkCore.SqlServer, Design, Microsoft.AspNetCore.Identity.EntityFrameworkCore, Microsoft.AspNetCore.OpenApi. Testlərdə xUnit və Mvc.Testing. |

> Konfiqurasiya • SQL Server versiyası təsdiqlənməyib. İlk hazırlıqda instansiya, compatibility level, collation və migration istifadəçisinin icazələrini yoxla.

<a id="s7"></a>

## 07 · Modulların əməkdaşlığı

| Modul | Sahib olduğu qərar | Əsas istifadə ssenariləri |
|---|---|---|
| Accounts | İstifadəçi, profil, əməkdaş girişi və rol | Register, Login, GetMe, ChangeMemberAccess |
| FlightCatalog | Hava limanı, reys, cədvəl, təyyarə planı | SearchFlights, GetCalendar, PublishFlight |
| Inventory | Reys üzrə fiziki yer və müvəqqəti rezerv | GetSeatMap, TryHold, Sell, Release |
| Pricing | Baza qiyməti, tarif və yer əlavəsi, vergi | ListOffers, PriceSelection, FreezePrice |
| Booking | Sərnişinlər, istiqamətlər, seçimlər və vaxt limiti | CreateHold, SavePassengers, GetBooking |
| Payments | Simulyasiya nəticəsi, ödəniş və geri qaytarma | PayBooking, RefundTicket |
| Ticketing | Bilet identifikatoru, qüvvədə olma, minik talonu | IssueTickets, GetPass, CancelFlex |
| Operations | Admin reys görünüşü, icmal, hesabat və audit | UpdateFlight, ReadRevenue, ReadAudit |
| Notifications | Tətbiqdaxili bildiriş və oxunma vəziyyəti | NotifyChange, ListMine, MarkRead |

### Bir ssenaridə sərhədlər

PayBookingHandler sifarişi, istifadəçini və vaxtı yoxlayır. Demo adapteri dərhal nəticə qaytarır. Uğur zamanı Inventory yeri satır, Ticketing biletləri yaradır, Payments pul hadisəsini yazır. Hamısı bir DbContext və bir tranzaksiyanı paylaşır.

Biletin PDF görünüşünü mobil tətbiq hazırlayır. Hesabat modulu ayrıca oxu proyeksiyası alır. Heç biri satış cədvəllərinə yazmır. İstifadəçi və audit haqqında məlumat server sessiyasından alınır.

> Sinif dizaynı • Qiymət və Flex icazəsi kimi deterministik qaydaları sadə C# metodlarına çıxar. Saata bağlı qaydalarda TimeProvider istifadə et ki, testdə vaxtı gözləmədən dəyişmək mümkün olsun.

<a id="s8"></a>

## 08 · Reys axtarışı və vaxt

Reys nömrəsi təkrarlana bilər. J2 075 kodu sərnişin üçün etikettir. Bilet, qiymət və inventar həmişə konkret uçuş tarixini təmsil edən flightId ilə bağlanır. Marşrut OriginId və DestinationId cütüdür.

### Axtarış alqoritmi

| Addım | İcra qaydası |
|---|---|
| 1 · Parametrlər | GYD, IST, TBS, ESB kataloqundan fərqli iki aktiv kod seç. cabin üçün Economy və ya Business, adults üçün 1–4 qəbul et. |
| 2 · Təqvim | date çıxış hava limanının yerli günüdür. Həmin günün və növbəti günün gecə yarısını ayrıca UTC-yə çevir. DepartureUtc üçün başlanğıc daxil, son xaric filtr et. |
| 3 · Uyğunluq | Yalnız dərc edilmiş, satış vaxtı açıq və sinif üzrə kifayət qədər yeri olan reysləri götür. Vaxtı keçmiş hold yerlərini mövcud say. |
| 4 · Qiymət | Hər reys üzrə mümkün ən ucuz tarif və qrup üçün yetərli ən ucuz yerləri hesabla. Vergini daxil et. Təqvimdə qrup cəmini göstər və etiketlə. |
| 5 · Sıralama | cheapest üçün total, fastest üçün UTC müddəti. Eyni nəticədə departureUtc, sonra id. directOnly yalnız dayanacaq sayı sıfır olanları seçir. |
| 6 · Dönüş | Ayrıca əks marşrut axtar. Eyni gündə belə dönüşün uçuş anı gedişin enişindən sonra olmalıdır. Hold zamanı təkrar yoxla. |

### Vaxt nümunəsi

Bakıdan 09:20 (+04:00) çıxan və İstanbula 11:25 (+03:00) çatan reys UTC ilə 05:20–08:25 aralığındadır. Müddət 185 dəqiqədir. Minik 40 dəqiqə əvvəldirsə yerli vaxt 08:40 olur. Gecəyarısından keçəndə tarix də dəyişir.

> Dayanacaqlı reys • İlk versiyada bir təyyarə və bir yer saxlanan texniki dayanacaq nəzərdə tutulur. Transfer tələb edən nəticəni kataloqa daxil etmə. Hər dayanacaq üçün məntəqə və ardıcıllıq saxla.

<a id="s9"></a>

## 09 · Tarif, sinif və hesab

Mobil model.ts və admin Flight.tsx içindəki cari qiymət qaydaları server üçün başlanğıc nümunəsidir. Uçuş sinfi, tarif paketi və yerin tipi ayrı anlayışlardır. Məbləğlər AZN ilə bir nəfərin bir istiqamətinə aiddir.

| Tarif | Əlavə | Adi ekonom | 10-cu sıra | Biznes yeri | Ləğv |
|---|---|---|---|---|---|
| Light | 0 | 12 | 24 | 45 | Xeyr |
| Standard | 36 | 0 | 24 | 45 | Xeyr |
| Flex | 96 | 0 | 0 | 0 | Bəli |

Light üçün 10 kq əl yükü, Standard üçün 23 kq baqaj, Flex üçün baqaj və sərbəst yer seçimi göstərilir. Flex baqajının dəqiq çəkisini tarif qeydində təyin et. Flex başqa sinfə pulsuz keçid vermir.

### Hesablama nümunələri

| Variant | Baza + tarif + yer + vergi | Yekun |
|---|---|---|
| J2 075, 12A, Light | 189 + 0 + 12 + 24 | 225 AZN |
| J2 075, 12A, Standard | 189 + 36 + 0 + 24 | 249 AZN |
| J2 075, 10A, Standard | 189 + 36 + 24 + 24 | 273 AZN |
| J2 075, 1A, Flex | 189 + 96 + 0 + 24 | 309 AZN |
| 2 nəfər, adi yerlər, iki reys | 2 × (249 gediş + 225 dönüş) | 948 AZN |

### Qiymətin qüvvədə qalması

Hər istiqamət üçün seçilən offerId konkret reys, sinif, tarif və dəyişməz qayda versiyasına aiddir. Demo üçün siniflərin baza qiyməti eyni ola bilər. Vergi 24 AZN tətbiqdəki sınaq rəqəmidir. Pul üçün C# decimal və SQL decimal(12,2), valyuta üçün AZN istifadə et.

> Qiymət dəyişərsə • Köhnə təkliflə hold yaratma, 409 OFFER_CHANGED qaytar. İstifadəçi yeni yekunu görüb təsdiq edir. Uğurlu hold zamanı bütün komponentlər dondurulur. Sonrakı tarif dəyişikliyi həmin sifarişə təsir etmir.

<a id="s10"></a>

## 10 · 2D xəritə və 3D kabin

Kameranın hərəkətini, qanadları və səmanı Suz/src/cabin daxilində saxlamaq lazımdır. API yalnız fiziki planın identifikatorunu və uçuşa aid dəyişən vəziyyəti verir. Səhnə barmağın hərəkətində şəbəkəyə müraciət etmir.

### SUZ-144 planı • versiya 1

| Xüsusiyyət | Qayda |
|---|---|
| Sıra və hərflər | 1–24, A B C və D E F. 144 yer. 1–2 biznes, 3–24 ekonom. 10-cu sıra əlavə ayaq yeridir. |
| Mövqe | A və F pəncərə, C və D koridor, B və E orta. Sıralamanı rowNo, letter ilə et. |
| Göstərilən vəziyyət | available, heldByMe, held, sold, blocked. Digər şəxsin adı və hold identifikatoru sərnişin cavabına daxil edilmir. |
| Seçim | İstənilən uyğun kamera mövqeyinə baxmaq olar. Tutulmuş, bloklanmış və yanlış sinifdəki yer üçün təsdiq deaktivdir. |
| Keş | Həndəsə üçün layoutCode + version + seatCode. Məşğulluq üçün flightId və cari sessiya. Eyni planlı iki reysin satışı qarışmır. |

```json
{
  "flightId": 101, "layout": {"code":"SUZ-144","version":1},
  "serverTimeUtc":"2027-01-08T08:00:00Z",
  "seats":[{"code":"12A","cabin":"Economy","position":"Window",
    "extraLegroom":false,"state":"available","fee":0}]
}
```

### Sinxronizasiya

Xəritə açıldıqda, tətbiq ön plana qayıtdıqda və 409-dan sonra inventarı yenilə. Ekran aktivdirsə 15 saniyəlik yeniləmə ilə başla. Səhnəni yenidən yaratmadan yalnız dəyişən seçimləri və düymələri dəyiş.

> Ehtiyat davranış • Yeni plan telefonda dəstəklənmirsə 2D göstər. Ana səhifədəki exploreCabin sərbəst tanıtımdır. Satışa keçmək üçün reys, tarix və tarif seçilməlidir.

<a id="s11"></a>

## 11 · Alışın vəziyyətləri

Booking bir hesabın sifarişidir. BookingLeg istiqaməti, BookingPassenger səfər iştirakçısını, Allocation isə konkret sərnişinin həmin reysdəki yerini və alış qiymətini göstərir. Seçim cədvəli 1–8 sətirdir.

```mermaid
stateDiagram-v2
    [*] --> Held
    Held --> Ready
    Held --> Expired
    Held --> Released
    Ready --> Expired
    Ready --> Released
    Ready --> Ready : Declined
    Ready --> Confirmed : Captured
    Confirmed --> PartiallyRefunded
    PartiallyRefunded --> Refunded
    Confirmed --> Refunded
```

| Vəziyyət | Giriş şərti | Çıxış |
|---|---|---|
| Held | Bütün yerlər birlikdə saxlanıb. Sərnişin slotları yaradılıb. | Məlumat tamamlananda Ready. Vaxt bitərsə Expired və ya istifadəçi buraxarsa Released. |
| Ready | Hər slotda tələb olunan sahələr var. Qiymət və vaxt qüvvədədir. | Uğur Confirmed. İmtina Ready saxlayır. Müddət uzadılmır. |
| Confirmed | Bir uğurlu satış və sətir sayı qədər bilet var. | Bəzi biletlər qaytarıldıqda PartiallyRefunded. Hamısı qaytarıldıqda Refunded. |
| PartiallyRefunded | Azı bir qüvvədə olan və bir qaytarılan bilet var. | Digər uyğun Flex biletləri ayrıca qaytarıla bilər. |
| Expired / Released / Refunded | Aktiv saxlanma və yeni ödəniş mümkün deyil. | Yeni alış yeni bookingId tələb edir. |

### İstiqamət və sərnişin uyğunluğu

İki nəfər üçün gedişdə 12A, 12B, dönüşdə 12A, 14C mümkündür. Hər reysdə slot 1 və 2 yalnız bir dəfə verilir. Dönüşdə 12A-nın təkrarı etibarlıdır. Eyni reysdə iki sərnişinə verilməsi rədd edilir.

> Geri düyməsi • Tarif, reys və ya yer dəyişirsə köhnə hold-u burax, yenisini yarat. Sadəcə sərnişin məlumatını düzəltmək üçün vaxtı sıfırlama. Ekrana qayıdışda serverdən vəziyyəti oxu.

<a id="s12"></a>

## 12 · Eyni yerə paralel iki sorğu

Yerin boş olduğunu oxumaq alışı təmin etmir. Satışın təminatı SQL Server-də şərtli yazma, təsirlənən sətir sayının yoxlanması və bütün qrupun eyni tranzaksiyada saxlanmasıdır. [2](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)[3](https://learn.microsoft.com/en-us/ef/core/saving/transactions)[10](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/create-filtered-indexes?view=sql-server-ver17)

### CreateHold əməliyyatı

1. İstifadəçini, sorğunun təkrar açarını, slotları və istiqamətləri yoxla. Qısa tranzaksiya başlat. Reysləri id sırası ilə oxu və satış vəziyyətinin əməliyyat bitənədək dəyişməməsini təmin et.

2. Aktiv təklifləri yoxla, Booking və slotları yarat. Yerləri FlightId və SeatCode üzrə sabit ardıcıllıqla götür. Hər yer üçün parametrləşdirilmiş əmri icra et.

```sql
UPDATE inv.FlightSeats
SET State = 'Held', HoldBookingId = @bookingId,
    HoldUntilUtc = @until
WHERE FlightId = @flightId AND SeatCode = @seat
  AND Cabin = @cabin
  AND (State = 'Available'
       OR (State = 'Held' AND HoldUntilUtc <= @now));
```

3. Hər əmrin nəticəsi 1 olmalıdır. Biri belə 0 olarsa bütün tranzaksiyanı geri al. 409 SEAT_UNAVAILABLE ilə reysi və uyğunsuz yer kodunu qaytar. Başqa hesab haqqında məlumat göstərmə.

4. Bütün qiymət sətirlərini və təkrar üçün bookingId-ni yaz. Commit et. Müştəriyə serverTimeUtc, expiresAtUtc və yekunu göndər. Vaxt həddi on dəqiqə və satışın son anından ən erkənidir.

### Müddətin bitməsi

BackgroundService hər 30 saniyədə bitmiş sifarişləri kiçik qruplarla işləyir. Yalnız State = Held, HoldBookingId = köhnə id və HoldUntilUtc <= indi olan sətirləri açır. İş geciksə belə yeni hold şərti vaxtı keçmiş yeri götürür.

> Paralel icra • Vaxtı serverdə götür. Kilid gözlədikdən sonra bitmə anını yenidən yoxla. SQL deadlock zamanı bütün tranzaksiyanı eyni açarla məhdud sayda təkrarla. Bir yerin səhvini bütün qrup üçün geri al.

<a id="s13"></a>

## 13 · Ödəniş və təkrar sorğular

Ödəniş bir sifarişi tam bağlayır. Sərnişin tətbiqi yekun məbləğ, kart nömrəsi, bitmə tarixi və CVV göndərmir. Nümayiş ekranı uğur və imtina ssenarisini seçir. Server yalnız demo mühitində həmin ssenariləri qəbul edir.

### PayBookingHandler ardıcıllığı

| Mərhələ | Eyni tranzaksiyada görülən iş |
|---|---|
| 01 · Təkrar | UserId, əməliyyat, Idempotency-Key üzrə unikal qeyd yarat. Mövcud açar və eyni məzmun üçün əvvəlki nəticəni ver. Fərqli məzmun 409 KEY_REUSED. |
| 02 · Yoxlama | Sifarişi yazma kilidi ilə oxu. Sahib, Ready, artıq uğurlu ödənişin olmaması, sərnişin tamlığı, reyslər və son vaxtı yoxla. Total sətirlərdən alınır. |
| 03 · İmtina | Declined cəhdi yaz, booking Ready qalır, bilet yaranmır. Nəticəni commit et və 422 PAYMENT_DECLINED qaytar. Yeni cəhd yeni açar alır. |
| 04 · Uğur | Hər yeri yalnız uyğun HoldBookingId, Held və vaxt qüvvədədirsə Sold et. Hold sahələrini boşalt. Sətir sayı gözləniləndən azdırsa rollback. |
| 05 · Tamamlama | Captured ödənişi, hər Allocation üçün bilet, bildiriş, audit və nəticə istinadını yaz. Booking Confirmed olur. Commit-dən sonra cavab ver. |

### Şəbəkə kəsildikdə

Müştəri əməliyyat başlamazdan əvvəl açar yaradır və cavab alınanadək saxlayır. Timeout zamanı GET booking ilə vəziyyəti yoxlayır, sonra eyni açarla təkrar edə bilər. Server uğurlu nəticəni cari status yoxlamasından əvvəl, sahiblik təsdiqindən sonra tanıyır.

> İkiqat müdafiə • Təkrar açarını ən azı 24 saat saxla. Açar dəyişsə və ya təmizlənsə belə bir booking üçün tək Captured, bir Allocation üçün tək Ticket və bir Ticket üçün tək Refund məhdudiyyəti qalır. Real provayder əlavə edilərsə bu lokal tranzaksiya planı yenidən layihələndirilməlidir.

<a id="s14"></a>

## 14 · Minik talonu və Flex ləğvi

### Talonun verilməsi

GET tickets/{id}/pass yalnız bilet sahibinə açılır. Server bilet nömrəsi, sərnişin adı, yer, marşrut, yerli tarix, minik vaxtı, terminal, aktual qapı və qrPayload qaytarır. Qapı təyin edilməyibsə null göstərilir. Sabit B12 əlavə edilmir.

QR üçün ASP.NET Core Data Protection ilə məqsədi ayrılmış, vaxtı məhdud qorunan dəyər təklif olunur. Daxildə bilet id-si, PassVersion və son vaxt var. Şəxsi məlumat, ödəniş və sessiya tokeni daxil edilmir. Yoxlamada həmişə cari Ticket vəziyyəti də oxunur.

Yüklənən PDF cihazda həmin cavabdan yaradılır. Köhnə PDF faylını uzaqdan silmək mümkün deyil. Demo yoxlama xidməti ləğv olunmuş kodu tanımamalıdır. Fiziki minik, sərhəd yoxlaması və real hava limanı inteqrasiyası əhatəyə daxil deyil.

### Bir bilet üzrə qaytarma

| Yoxlama | Qərar |
|---|---|
| Sahib və status | Bilet həmin hesaba məxsus, Issued və alışda refundable olmalıdır. Light və Standard üçün 409 FARE_NOT_REFUNDABLE qaytar. |
| Vaxt | Server vaxtı BoardingUtc-dən əvvəl olmalıdır. Həmin an çatdıqda və ya minik daha tez başladıqda 409 CANCELLATION_CLOSED qaytar. |
| Məbləğ | Alışın həmin sətirindəki baza, tarif, yer və vergi tam qaytarılır. Cari tarif cədvəli istifadə edilmir. |
| Tranzaksiya | Booking və Ticket-i qorunan ardıcıllıqla kilidlə. Refund yaz, bileti Refunded et, PassVersion artır, yeri aç, sifariş statusunu yenilə və bildiriş yarat. |
| Təkrar | Eyni açar əvvəlki cavabı qaytarır. Başqa açarla təkrar ləğv 409 ALREADY_REFUNDED verir. Artıq yeni sahibə satılan yer açılmır. |

> Nümunə • Flex 309 + Light 225 = 534 AZN. Birinci bilet minikdən əvvəl ləğv ediləndə 309 AZN geri qaytarılır, ikinci bilet aktiv qalır. Xalis daxilolma 225 AZN olur.

<a id="s15"></a>

## 15 · Məlumat modeli

```mermaid
erDiagram
    Users ||--o{ Bookings : owns
    Users ||--o{ Travelers : saves
    Users ||--o{ Notifications : receives
    Airlines ||--o{ Flights : operates
    Airports ||--o{ Flights : origin
    Airports ||--o{ Flights : destination
    Layouts ||--|{ LayoutSeats : defines
    Layouts ||--o{ Flights : configures
    Flights ||--o{ FlightStops : stops
    Flights ||--|{ FlightSeats : contains
    LayoutSeats ||--o{ FlightSeats : instantiates
    Flights ||--o{ Offers : lists
    FareRules ||--o{ Offers : prices
    Offers ||--o{ BookingLegs : selected
    Bookings ||--|{ BookingLegs : includes
    Bookings ||--|{ BookingPassengers : carries
    BookingLegs ||--|{ Allocations : requires
    BookingPassengers ||--|{ Allocations : assigned
    FlightSeats ||--o{ Allocations : history
    Bookings ||--o{ Payments : attempts
    Payments ||--o{ Tickets : funds
    Allocations ||--o| Tickets : issues
    Tickets ||--o| Refunds : returns
```

### Əlaqələri oxuma qaydası

Bir hesab çox sifariş verə bilir. Hər sifarişdə bir və ya iki istiqamət və 1–4 sərnişin var. Allocation iki tərəfi konkret reysin yeri ilə birləşdirir. Ticket yalnız uğurlu ödənişdən sonra yaranır.

LayoutSeats təyyarənin sabit quruluşudur. FlightSeats həmin quruluşun konkret uçuş üçün vəziyyətidir. Eyni 12A kodu müxtəlif uçuşlarda fərqli sərnişinlərə aid ola bilər.

### Ümumi qaydalar

Əsas açarlar üçün bigint identity, hesab üçün IdentityUser<Guid>, API-də hesab üçün UUID istifadə et. Bigint dəyərlər TypeScript-in təhlükəsiz tam ədəd həddini keçəcəksə müqavilədə rəqəm mətninə keç. Kod nümunələrində kiçik ədədlər göstərilir.

Zamanlar datetime2(3) və UTC, tarixlər date, Unicode mətnlər nvarchar, pul decimal(12,2), kodlar varchar, paralel düzəlişlər rowversion ilə saxlanır. Mətn statuslarına CHECK qoy. Dəyişən obyektlərdə CreatedUtc və UpdatedUtc saxla.

> Silmə • Bilet, pul və audit tarixçəsi üçün cascade delete bağlanır. Kataloq passivləşdirilir. Sərnişin məlumatlarının silinməsi və anonimləşdirilməsi maliyyə sətirlərindən ayrıca idarə olunur.

<a id="s16"></a>

## 16 · Kataloq və inventar

Lüğətdə Id əsas açardır. Id ilə bitən əlaqə sahələri müvafiq cədvələ FK-dır. Sual işarəsi boş ola bilən sahəni göstərir. Mürəkkəb açarlar ayrıca yazılıb.

| Cədvəl | Əsas sahələr | Məhdudiyyət |
|---|---|---|
| cat.Airports | Id, Code char(3), City, Name, TimeZoneId, Active | Code unikal. GYD üçün Asia/Baku. Yerli gün filtri üçün tətbiqdə zona xəritəsini yoxla. |
| cat.Airlines | Id, Code, Name, LogoKey | Code unikal. LogoKey lokal aktivə bağlanır. |
| cat.Layouts | Id, Code, Version, AircraftModel, Capacity | Code + Version unikal. Satışdan sonra quruluş dəyişmir. |
| cat.LayoutSeats | LayoutId, SeatCode, RowNo, Letter, Cabin, Position, ExtraLegroom | PK (LayoutId, SeatCode). Eyni sıra və hərf təkrarlanmır. |
| ops.Flights | Id, AirlineId, Number, OriginId, DestinationId, LayoutId, DepartureUtc, ArrivalUtc, BoardingUtc, Gate?, Terminal?, State, Version | Origin və destination fərqli. Boarding < Departure < Arrival. AirlineId + Number + DepartureUtc unikal. |
| ops.FlightStops | FlightId, Sequence, AirportId, ArrivalUtc, DepartureUtc | PK (FlightId, Sequence). Sıralı və uçuş vaxtı daxilində. |
| cat.FareRules | Id, Code, Version, AddOn, NormalFee, ExtraFee, BusinessFee, BagKg?, HandKg?, Refundable | Code + Version unikal. Dərc edilən versiya dəyişməzdir. |
| ops.Offers | Id, FlightId, Cabin, FareRuleId, Base, Tax, Currency, Active, ValidUntilUtc? | Yeni qiymət yeni Id alır. Yalnız aktiv və qüvvədə olan təklif satılır. |
| inv.FlightSeats | FlightId, LayoutId, SeatCode, Cabin, State, HoldBookingId?, HoldUntilUtc?, Version | PK (FlightId, SeatCode). Reys və plan üzrə birləşmiş FK-lar. Held üçün hər iki hold sahəsi dolu, digərlərində boş. |

> Dərc • Reys yaradılarkən LayoutSeats-dən bütün yerləri kopyala. Say tutuma bərabər deyilsə dərc etmə. Təklifin sinfi və yerin sinfi üst-üstə düşməlidir.

<a id="s17"></a>

## 17 · Sifariş və bilet lüğəti

| Cədvəl | Əsas sahələr | Yoxlama |
|---|---|---|
| sale.Bookings | Id, Reference, UserId, State, Adults, ExpiresUtc, Currency, Total, Version | Reference unikal. Adults 1–4. Total bütün Allocation sətirlərinin cəmidir. |
| sale.BookingLegs | Id, BookingId, Ordinal, FlightId, OfferId, FareCode, Cabin, Refundable | Unikal (BookingId, Ordinal) və (BookingId, FlightId). Təklif həmin reysə aiddir. |
| sale.BookingPassengers | Id, BookingId, Slot, GivenName?, FamilyName?, BirthDate?, Gender?, DocLast4?, Email?, Phone? | Unikal (BookingId, Slot). Held zamanı slot boş ola bilər. Ready üçün yoxlama məcburidir. |
| sale.Allocations | Id, BookingId, LegId, PassengerId, FlightId, SeatCode, Base, FareFee, SeatFee, Tax, Total | Unikal (LegId, PassengerId) və (LegId, SeatCode). Total hesablanan sütun ola bilər. Mənfi komponent qəbul etmə. |
| pay.Payments | Id, BookingId, AttemptRef, Outcome, Amount, Currency, AttemptedUtc, CapturedUtc? | AttemptRef unikal. Declined və Captured. Hər sifarişdə maksimum bir uğurlu əməliyyat. |
| sale.Tickets | Id, Reference, AllocationId, PaymentId, FlightId, SeatCode, State, PassVersion, IssuedUtc, RefundedUtc? | Reference və AllocationId ayrı-ayrılıqda unikal. State yalnız Issued və Refunded. Keçmiş uçuş oxu zamanı müəyyən edilir. |
| pay.Refunds | Id, TicketId, PaymentId, Amount, Currency, ReasonCode, RefundedUtc | TicketId unikal. Yalnız uğurlu simulyasiya yazılır. Məbləğ müvafiq Allocation.Total qədərdir. |

### Əlaqə bütövlüyü

Allocation içindəki sərnişin və istiqamətin eyni sifarişə aid olmasını (BookingId, PassengerId) və (BookingId, LegId, FlightId) üzrə mürəkkəb FK-larla qoru. İstinad edilən sütunlara uyğun unikal açar əlavə et. Ticket-dəki reys və yer də Allocation ilə uyğun olmalıdır.

> Tarixçə • Köhnə bileti göstərərkən cari tariflə hesab aparma. Eyni yer sonradan başqa sərnişinə satıldıqda keçmiş biletin adı və məbləği dəyişməməlidir.

<a id="s18"></a>

## 18 · Hesablar, jurnal və indekslər

| Cədvəl | Əsas sahələr və indekslər |
|---|---|
| auth.AspNetUsers və Identity | Guid Id, DisplayName, AccountKind, IsActive, LastLoginUtc?, SecurityStamp, Version. NormalizedEmail unikal. Identity Roles və UserRoles əlaqələri. |
| auth.Travelers | Id, UserId, GivenName, FamilyName, BirthDate?, Gender?, Phone?, Email?. Yalnız istifadəçinin saxladığı profillər. IX (UserId, Id). |
| app.Notifications | Id, UserId, Kind, TicketId?, FlightId?, CreatedUtc, ReadUtc?. IX (UserId, CreatedUtc DESC, Id DESC). Hadisə açarı ilə dublikatı önlə. |
| app.Idempotency | UserId, Operation, RequestKey, RequestHash, ResourceId, HttpStatus, CreatedUtc, ExpiresUtc. İlk üç sütun unikal. Məxfi cavabı saxlamadan nəticə istinadını qeyd et. |
| ops.AuditEvents | Id, ActorId?, RoleAtTime, Action, EntityType, EntityId, Result, ChangedFields, TraceId, OccurredUtc. IX (ActorId, OccurredUtc DESC, Id DESC). Yalnız əlavə etmə. |

```sql
CREATE UNIQUE INDEX UX_Ticket_IssuedSeat
ON sale.Tickets(FlightId, SeatCode) WHERE State = 'Issued';
CREATE UNIQUE INDEX UX_Payment_Captured
ON pay.Payments(BookingId) WHERE Outcome = 'Captured';
CREATE INDEX IX_Flights_Route
ON ops.Flights(OriginId, DestinationId, DepartureUtc)
INCLUDE (ArrivalUtc, State, LayoutId);
CREATE INDEX IX_Seat_Expiry
ON inv.FlightSeats(HoldUntilUtc, HoldBookingId) WHERE State = 'Held';
```

### Digər sorğular

Bookings(UserId, CreatedUtc), BookingLegs(FlightId), Payments(CapturedUtc), Refunds(RefundedUtc) və Tickets(IssuedUtc) indekslərini real sorğu planında ölç. Geniş Include zənciri əvəzinə lazım olan sütunları proyeksiya et.

> Paralel redaktə • Version sahəsini EF Core IsRowVersion() ilə xəritələ. Admin PATCH sorğusunda If-Match göndərir. Köhnə versiya 412 ilə rədd edilir, son məlumat yenidən oxunur. [2](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)[10](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/create-filtered-indexes?view=sql-server-ver17)

<a id="s19"></a>

## 19 · Sessiya və şəxsi məlumatlar

### Giriş strategiyası

Identity mobil və admin üçün ayrı Bearer sxemləri işlədir. Tokenləri müştəridə açmağa ehtiyac yoxdur.

| Səth | İcra tələbi |
|---|---|
| Mobil | Access token yalnız yaddaşda, refresh token Expo SecureStore-da. İlkin müddət 15 dəqiqə və 7 gün. Eyni vaxtda bir refresh et, alınmasa sessiyanı bağla. [12] |
| Admin | Staff tokeninin müddəti 30 dəqiqədir. Çıxış security stamp dəyərini yeniləyir. |
| Səlahiyyət | Hər qorunan sorğuda hesabın aktivliyini və stamp uyğunluğunu yoxla. Logout bütün cihazlar üzrə stamp-i yeniləyir. Rol və status dəyişəndə köhnə girişlər bitir. Refresh də eyni qaydanı yoxlayır. |
| Giriş | Hesab açmaq və ya mövcud hesaba daxil olmaq tələb olunur. |

### Qorunacaq məlumatlar

Parol, token, QR, tam sənəd, doğum tarixi və telefon loqa düşməməlidir. Yalnız sınaq şəxsiyyət məlumatları ilə işlə. Tətbiq API-yə sənədin yalnız son dörd simvolunu göndərir. Profili saxlamaq ayrıca seçimdir. Lazımsız sərnişin məlumatını müddət bitdikdən sonra təmizlə.

Hesab sahibini tokendən götür. İstifadəçi sorğularını UserId ilə məhdudlaşdır. Başqa hesaba aid resurs 404, rol çatışmazlığı 403 qaytarır. CORS üçün yalnız icazəli origin-lər, HTTPS və girişdə sorğu limiti tətbiq et. [8](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)[11](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit?view=aspnetcore-10.0)

> Minik talonu • QR üçün qoruma açarlarını deploy-lar arasında saxla və çıxışı məhdudlaşdır. Talon cavabına Cache-Control no-store ver. [13](https://learn.microsoft.com/en-us/aspnet/core/security/data-protection/consumer-apis/limited-lifetime-payloads?view=aspnetcore-10.0)

<a id="s20"></a>

## 20 · İcazələr və əməliyyat nəzarəti

| Funksiya | Administrator | Əməliyyat meneceri | Analitik | Dəstək operatoru |
|---|---|---|---|---|
| Öz sessiyası | Bəli | Bəli | Bəli | Bəli |
| İcmal və reyslər | Tam | Tam | Yalnız icmal | Reys siyahısı |
| Kabin vəziyyəti | Bəli | Bəli | Yox | Bəli |
| Reys yaratma, qapı və vaxt | Bəli | Bəli | Yox | Yox |
| Bilet detalı | Maskalı | Yalnız yer | Yox | Maskalı |
| Gəlir və tələbat | Bəli | Yox | Aqreqat | Yox |
| Komanda, rol və audit | Bəli | Yox | Yox | Yox |
| Sərnişin əvəzinə refund | Yox | Yox | Yox | Yox |

### İcra qaydaları

Policy adlarını vahid sinifdə saxla. Məsələn Flights.Write, Revenue.Read, Tickets.Support, Team.Manage və Audit.Read. Menyunu sessiyanın permissions siyahısı ilə qur. Endpoint eyni siyasəti müstəqil yoxlayır. İcmalda analitikə sərnişin və bilet istinadları vermə.

Komanda yeniləməsi əvvəlcə rolu, aktivliyi və son aktiv administrator sayını eyni serializable tranzaksiyada yoxlayır. Son administratorun deaktiv edilməsini və rolunun alınmasını 409 LAST_ADMIN ilə rədd et. Öz hesabını deaktiv etməyə icazə vermə.

### Audit hadisəsi

MemberRoleChanged, FlightGateChanged, PaymentCaptured, TicketRefunded və giriş nəticələrini zaman, icraçı, hədəf, nəticə və traceId ilə saxla. Məsələn, qapı A2-dən A4-ə dəyişəndə yalnız həmin sahənin əvvəlki və yeni dəyəri yazılır. Uğurlu biznes dəyişikliyi və onun auditi birlikdə commit olunur.

> Əhatə • İlk əməkdaşlar seed ilə yaradılır. Hazırkı komanda səhifəsi üçün axtarış, detallar, rol və aktivlik yetərlidir. E-poçt dəvəti və əməkdaşın özünəxidmət bərpası sonrakı mərhələyə qala bilər.

<a id="s21"></a>

## 21 · Reyslər, gəlir və tələbat

### Əməliyyat günü

İcmal üçün baza hava limanı GYD, saat qurşağı Asia/Baku seçilir. Gedişləri yerli çıxış, gəlişləri yerli eniş vaxtına görə say. Növbəti reysi server vaxtına nisbətən sırala. Plan üzrə, Gecikir və Minik gedir etiketlərini Scheduled, Delayed, Boarding kodlarına bağla. Departed və Arrived tarixçəni tamamlayır.

Qapı və ya vaxt dəyişdikdə BoardingUtc də yenidən təsdiqlənir. Biletlərin qiyməti dəyişmir. Aktiv sərnişinlərə bildiriş yazılır. Satış bağlandıqda yeni hold qəbul edilmir və ödəniş zamanı status yenidən yoxlanır. Satılmış reysin marşrut və plan dəyişikliyi ilk versiyada qadağandır.

| Göstərici | Hesab qaydası |
|---|---|
| Doluluq | Reyslər üzrə qüvvədə olan biletlərin cəmi / bütün yerlər × 100. Hold ayrıca sayılır. Tutum 0-dırsa faiz null. |
| Satış qrafiki | Son 7 yerli gündə IssuedUtc üzrə verilmiş bilet sayı. Sonradan ləğv ilkin satış faktını silmir. Boş günlər 0-dır. |
| Daxilolma | CapturedUtc aralığında Captured məbləği. RefundedUtc aralığındakı qaytarmaları ayrıca çıx. Xalis məbləğ mənfi ola bilər. |
| Orta qiymət | Dövrün satış məbləği / həmin dövrdə verilən bilet sayı. Satış yoxdursa null. Bu göstəriciyə köhnə satışın qaytarılmasını qatma. |
| Tələbat | Seçilən dövrdə verilmiş, hesabatın son anına qədər qaytarılmamış biletləri təyinat üzrə say. Pay üçün cəmi, sütun uzunluğu üçün maksimumu əsas götür. |
| Şəhər gəliri | Hər satış üçün Allocation.Total və hər refund üçün mənfi Amount sətirlərini UNION ALL ilə birləşdir. Booking.Total-ı hər biletə təkrar toplama. |

> Yoxlama • Demo dəstində 548 / 720 = 76,1%. İstanbul 221, Ankara 126, Bakı 110, Tbilisi 91. İstanbulun payı 40,3%-dir. 548 × 180 = 98 640 AZN köhnə maketin fərziyyəsidir. Maliyyə testi faktiki ödəniş sətirlərinə əsaslanır.

<a id="s22"></a>

## 22 · Ümumi qaydalar

Baza /api/v1, HTTPS və JSON, sahələr camelCase, enum dəyərləri sabit ingilis kodlarıdır. Azərbaycan dilinə çevirməni müştəri edir. POST yaradılan resurs üçün 201 və Location, uğurlu oxuma üçün 200, gövdəsiz dəyişiklik üçün 204 qaytarır.

### Siyahılar və sorğu başlıqları

Tarix YYYY-MM-DD, dəqiq an UTC Z sonluğu ilə göndərilir. Hesabatda from daxil, to xaricdir. İnterval üçün başlanğıc hədd 90 gündür. page 1-dən başlayır, pageSize və limit standart 20, maksimum 100-dür. Bilet və audit üçün cursor vaxt və unikal id-yə əsaslanır.

Sərnişin sorğularında Authorization Bearer, təkrarlana bilən yazmalarda Idempotency-Key, versiyalı dəyişikliklərdə If-Match tələb olunur. ETag SQL rowversion-dan alınır. Sorğu üçün traceId yaradılır. Xəta gövdəsi application/problem+json formatındadır. [7](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/overview?view=aspnetcore-10.0)[9](https://www.rfc-editor.org/rfc/rfc9457.html)

```json
{
  "type":"urn:suz:problem:seat-unavailable","status":409,
  "title":"Seçilən yer artıq boş deyil",
  "code":"SEAT_UNAVAILABLE","traceId":"demo-42",
  "conflicts":[{"flightId":101,"seat":"12A"}]
}
```

| Status | Müştərinin reaksiyası |
|---|---|
| 400 / 422 | Format və sahə səhvini müvafiq girişdə göstər. PAYMENT_DECLINED üçün vaxt daxilində yeni cəhdə icazə ver. |
| 401 / 403 / 404 | Bir dəfə sessiyanı yenilə, sonra girişə keç. İcazə rəddini və tapılmayan resursu ayrı göstər. |
| 409 / 410 | Yer və ya tarif dəyişibsə yenilə. HOLD_EXPIRED üçün 410 qaytar və yeni seçim istə. |
| 412 / 428 | Köhnə If-Match və ya çatışmayan şərt. Məlumatı yenidən oxu və düzəlişi təkrar təsdiqlət. |
| 429 / 5xx | Retry-After-a hörmət et. Ödəniş statusunu yoxlamadan yeni açarla təkrar göndərmə. Daxili xəta mətnini istifadəçiyə çıxarma. |

<a id="s23"></a>

## 23 · Hesab və uçuş axtarışı

| Metod və yol | Giriş | Parametrlər | Cavab |
|---|---|---|---|
| POST /mobile/auth/register | Açıq | displayName, email, password | 201 · sərnişin hesabı. Rol verilmir. |
| POST /mobile/auth/login | Açıq | email, password | 200 · accessToken, refreshToken, expiresIn |
| POST /mobile/auth/refresh | Refresh | refreshToken | 200 · yeni token cütü |
| POST /mobile/auth/logout | S | Boş gövdə | 204 · bütün sessiyalar bitir |
| GET /mobile/me | S | Cari hesab | 200 · ad, e-poçt və dil |
| GET /mobile/me/travelers | S | Cari hesab | 200 · yadda saxlanmış profillər |
| POST /mobile/me/travelers | S | Ad, soyad və əlaqə | 201 · profil id-si |
| DELETE /mobile/me/travelers/{id} | S | Profil id-si | 204 · mövcud bilet dəyişmir |
| GET /mobile/me/notifications | S | cursor, limit | 200 · items, nextCursor |
| PUT /mobile/me/notifications/{id}/read | S | Bildiriş id-si | 204 · oxundu |
| GET /airports | Açıq | q, limit | 200 · kod, şəhər, ad, zona |
| GET /mobile/destinations | Açıq | from, date, cabin | 200 · istiqamət və ilkin qiymət |
| GET /mobile/flights | Açıq | from, to, date, adults, cabin, sort, directOnly | 200 · reyslər, qrup minimumu |
| GET /mobile/flights/calendar | Açıq | from, to, date, cabin, adults, directOnly | 200 · seçilən ay üzrə minimum və ya null |
| GET /mobile/flights/{id} | Açıq | Reys id-si | 200 · vaxtlar, dayanacaq, terminal, model və təkliflər |
| GET /layouts/SUZ-144 | Açıq | Parametr yoxdur | 200 · plan və 144 yer |
| GET /fares | Açıq | Parametr yoxdur | 200 · 3 tarif və haqlar |

> İşarələr • S giriş etmiş sərnişindir.  Sərnişin qeydiyyatı əməkdaş hesabı yarada bilməz. Bütün yolların əvvəlində /api/v1 var.

<a id="s24"></a>

## 24 · Rezervasiya və bilet yolları

| Metod və yol | Giriş | Parametrlər | Cavab |
|---|---|---|---|
| GET /mobile/flights/{id}/seats | S | offerId | 200 · plan, yerlər və əlavələr |
| POST /mobile/bookings | S + K | adults (1–4), legs, yerlər | 201 · Held, expiresAtUtc (maks. 10 dəq.), lines, total (AZN), Location |
| GET /mobile/bookings/{id} | S | Sifariş id-si | 200 · vəziyyət, vaxt, yekun, bilet istinadları |
| PUT /mobile/bookings/{id}/passengers | S | Bütün slotların məlumatı | 200 · Ready və qiymət xülasəsi |
| DELETE /mobile/bookings/{id}/hold | S | Ödənilməmiş sifariş | 204 · bütün saxlanmış yerlər buraxılır |
| POST /mobile/bookings/{id}/payments | S + K | scenario | 201 · paymentId, bookingId, tickets |
| GET /mobile/tickets | S | scope, cursor, limit | 200 · active, past, refunded üzrə səhifə |
| GET /mobile/tickets/{id} | S | Bilet id-si | 200 · qiymət, status, canCancel, cutoffUtc |
| GET /mobile/tickets/{id}/pass | S | Qüvvədə olan bilet | 200 · talon sahələri, qrPayload |
| POST /mobile/tickets/{id}/cancellations | S + K | reasonCode, yalnız minikdən əvvəl Flex | 201 · refundId, amount (tam, AZN), ticketState, bookingState |

### Sorğu sahələrinin qaydaları

Sərnişin slotu 1-dən başlayır. passenger siyahısında ad və soyad boş olmamalı, Azərbaycan hərfləri, boşluq, apostrof və defis qəbul olunmalıdır. Tarix ekranda DD.MM.YYYY, API-də YYYY-MM-DD olur. Təklif olunan böyük sərnişin həddi ilk uçuş günü 18 yaşdır.

Telefonu beynəlxalq formata gətir, e-poçtu yoxla. gender dəyərini UI etiketindən müqavilə koduna çevir. Hər sərnişinin docLast4 dəyəri dörd hərf və ya rəqəm olmalıdır. Bütün tələb olunan sahələr gəlmədən Ready vəziyyətinə keçmə.

> K • Bu əməliyyatlarda Idempotency-Key məcburidir. Sifarişin buraxılması ilə ödənilmiş biletin ləğvi ayrı əməliyyatlardır. Geri ödənişi yalnız cancellations yolu yaradır.

<a id="s25"></a>

## 25 · Admin yolları

| Metod və yol | Giriş | Parametrlər | Cavab |
|---|---|---|---|
| POST /admin/login | Açıq | email, password | 200 · Staff tokeni |
| POST /admin/logout | A | Staff tokeni | 204 · çıxış |
| GET /admin/me | A | Staff tokeni | 200 · profil və rol |
| GET /admin/passengers | A | q, page | 200 · total, items |
| GET /admin/overview | A M N | date, airport | 200 · göstəricilər, qrafik, növbəti reys |
| GET /admin/flights | A M D | date, q, state, page, pageSize | 200 · filtrli siyahı, totalCount |
| GET /admin/flights/{id} | A M D | Reys id-si | 200 · reys və doluluq, ETag |
| GET /admin/flights/{id}/seats | A M D | Reys id-si | 200 · inventar, icazəyə görə bilet istinadı |
| POST /admin/flights | A M | Cədvəl, plan, tariflər | 201 · reys və yaradılan inventar |
| PATCH /admin/flights/{id} | A M | If-Match, gate, state, vaxtlar | 200 · cari reys, ETag |
| GET /admin/tickets/{id} | A D | Bilet id-si | 200 · maskalı sərnişin və qiymət |
| GET /admin/reports/revenue | A N | from, to, zone | 200 · satış, qaytarma, xalis, orta və bölgü |
| GET /admin/reports/demand | A N | from, to, zone | 200 · şəhər, say, pay |
| GET /admin/members | A | q, role, active, page | 200 · heyət siyahısı |
| GET /admin/members/{id} | A | Əməkdaş id-si | 200 · status, rol, ETag |
| PATCH /admin/members/{id} | A | If-Match, role, active | 200 · dəyişiklik və yeni ETag |
| GET /admin/audit | A | actorId, action, from, to, cursor | 200 · hadisələr, nextCursor |

> A administrator, M əməliyyat meneceri, N analitik, D dəstək operatorudur. Sadalanan rollardan biri kifayətdir.  Heyət bütün aktiv əməkdaşları bildirir.

<a id="s26"></a>

## 26 · Bir alışın nümunə sorğuları

Ssenari sintetikdir. Sərnişin Flex seçir və 12A alır. Token və Idempotency-Key başlıqları ayrıca Suz-demo.http faylında verilir. Id-lər işləyən serverdə əvvəlki cavabdan alınmalıdır.

```http
GET /api/v1/mobile/flights?from=GYD&to=IST&date=2027-01-15&adults=1&cabin=Economy
GET /api/v1/mobile/flights/101
GET /api/v1/mobile/flights/101/seats?offerId=703
POST /api/v1/mobile/bookings
{"adults":1,"legs":[{"flightId":101,"offerId":703,
  "seats":[{"slot":1,"code":"12A"}]}]}
```

### 201 · Rezervasiyanın cavabı

```json
{"id":501,"state":"Held","currency":"AZN","total":309,
 "serverTimeUtc":"2027-01-08T08:00:00Z",
 "expiresAtUtc":"2027-01-08T08:10:00Z",
 "lines":[{"slot":1,"flightId":101,"seat":"12A","fare":"Flex",
  "base":189,"fareFee":96,"seatFee":0,"tax":24,"total":309}]}
```

### Sərnişin, alış, talon və qaytarma

```http
PUT /api/v1/mobile/bookings/501/passengers
{"passengers":[{"slot":1,"givenName":"Aylin","familyName":"Əliyeva",
 "birthDate":"1998-06-14","gender":"Female","docLast4":"0000",
 "email":"aylin@example.com","phone":"+994500000000"}]}

POST /api/v1/mobile/bookings/501/payments
{"scenario":"approve"}

HTTP/1.1 201 Created
{"paymentId":601,"bookingId":501,"tickets":[{"id":801,"ref":"SZ-8306"}]}

GET /api/v1/mobile/tickets/801/pass
POST /api/v1/mobile/tickets/801/cancellations
{"reasonCode":"PlansChanged"}
```

> Qaytarma cavabı • 201, refundId, amount 309, currency AZN, ticketState Refunded və bookingState Refunded. Köhnə talonun yenidən alınması 409 PASS_INACTIVE qaytarmalıdır.

<a id="s27"></a>

## 27 · Mobil və veb keçid planı

### Mövcud kodu mərhələli dəyişmək

| Yer | Əməliyyat | Tamamlanma meyarı |
|---|---|---|
| Suz/src/api | client, auth, flights, bookings və tickets xidmətləri yarat. Token yeniləməsini və ProblemDetails çevirməsini mərkəzləşdir. | Eyni vaxtdakı 401 cavabları bir refresh yaradır. Logout bütün şəxsi keşi silir. |
| booking/useJourney.ts | UI addımını və formu lokal saxla. legs massivində flightId, offerId və slotları tut. Hold-dan sonra bookingId saxla. | Tətbiq bağlı qayıdanda GET booking ilə vaxt və status bərpa olunur. |
| model.ts və cabin | busy düsturunu, fareFee və seatFee ilə yekun hesablamanı çıxar. seatById lokal kamera koordinatları üçün qalır. | 2D və 3D eyni yeri göstərir. İnventar yenilənəndə kamera sıfırlanmır. |
| Checkout və Account | Demo kart formasını simulyasiya seçimi ilə əvəz et. API-dən qiymət, keçmiş, ləğv edilmiş bilet, talon və bildiriş götür. | İki fərqli hesabda məlumatlar qarışmır. Flex təsdiqindən sonra pass bağlanır. |
| SuzAdmin/src/api | Sərnişin sorğusunu saxla. Komanda və hesabatları API-yə keçir. | Deaktiv hesab rədd edilir. |
| pages və data | Overview, Flight və Team məlumatlarını serverdən al. Filtirləri query parametrinə çevir. Mock faylları yalnız testdə saxla. | Satışdan sonra reys, bilet və maliyyə sətirləri uyğun gəlir. |

### Şəbəkə və yenilənmə

EXPO_PUBLIC_API_URL və VITE_API_URL açıq ünvanlardır. Fiziki telefonda localhost telefonun özüdür. Etibarlı HTTPS ünvanı ilə eyni şəbəkədən sına. Veb admin üçün reverse proxy ilə /api yolunu eyni origin-ə bağla.

> Keçid • İki müştəridə də yüklənir, boşdur, xəta və təkrar sına vəziyyətlərini hazırla. Şəbəkə səhvini uğurlu lokal alışa çevirmə. Açıq ekranları mutasiyadan sonra yenilə və OpenAPI müqaviləsindən TypeScript tipləri yarat. [7](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/overview?view=aspnetcore-10.0)

<a id="s28"></a>

## 28 · Tarif qaydasının C# nümunəsi

Bu nümunədə qiymət xidməti hesablamanı ayrıca saf C# funksiyasına verir. Seçilən yerin sinfi və reysi əvvəlcədən yoxlanmalıdır. Rule yalnız serverdə saxlanan, versiyası müəyyən edilmiş tarif məlumatından qurulur.

```csharp
public enum Cabin { Economy, Business }

public sealed record Rule(
    decimal AddOn, decimal NormalFee,
    decimal ExtraFee, decimal BusinessFee);

public sealed record PriceLine(
    decimal Base, decimal Fare, decimal Seat, decimal Tax)
{
    public decimal Total => Base + Fare + Seat + Tax;

    public static PriceLine Calculate(
        decimal basePrice, decimal tax, Rule rule,
        Cabin cabin, bool extraLegroom)
    {
        var seat = cabin switch
        {
            Cabin.Business => rule.BusinessFee,
            Cabin.Economy when extraLegroom => rule.ExtraFee,
            Cabin.Economy => rule.NormalFee,
            _ => throw new ArgumentOutOfRangeException(nameof(cabin))
        };
        return new(basePrice, rule.AddOn, seat, tax);
    }
}
```

### xUnit üçün birinci yoxlama

```csharp
[Fact]
public void Standard_Window_Uses_Regular_Fee()
{
    var standard = new Rule(36m, 0m, 24m, 45m);
    var line = PriceLine.Calculate(
        189m, 24m, standard, Cabin.Economy, false);
    Assert.Equal(249m, line.Total);
}
```

> Növbəti test • Eyni funksiyanı hər istiqamətin öz qaydası ilə çağır. Standard və Light qiymətlərini iki sərnişin üçün topladıqda 948 AZN alınmalıdır. Funksiyaya UI-dən hazır məbləğ ötürülmür.

<a id="s29"></a>

## 29 · Sınaq matrisi

Qaydaları C# unit testləri ilə yoxla. SQL məhdudiyyətləri və yarış ssenariləri üçün ayrılmış SQL Server test bazası işlət. Ayrı bağlantılar və DbContext-lər ilə eyni anda sorğu göndər. HTTP qatını WebApplicationFactory üzərindən işə sal. [14](https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy)

| ID | Sınaq | Gözlənilən nəticə |
|---|---|---|
| T01 | Light, Standard, Flex, biznes, 10-cu sıra | Yerlərin tarif cədvəli tam örtülür. 12A Standard 249 AZN. |
| T02 | İki nəfər, iki reys, fərqli tariflər | 948 AZN, dörd Allocation və dörd bilet. Eyni 12A ayrı reyslərdə keçərlidir. |
| T03 | 20 paralel hesab eyni 12A üçün hold edir | Bir 201 və 19 münaqişə. Baza bir aktiv sahibi göstərir. |
| T04 | Dördüncü yer artıq tutulub | İlk üç yer də açıq qalır. Natamam sifariş və qiymət sətri yoxdur. |
| T05 | Saat limiti bərabərdir, yeni hesab alır, köhnə təmizləmə işləyir | Köhnə ödəniş 410, yeni sahibin yeri açılmır. |
| T06 | Uğurdan sonra şəbəkə kəsilir. Eyni açar təkrarlanır. | Eyni paymentId və biletlər. Bir Captured. Dəyişdirilən sorğu 409 alır. |
| T07 | İmtina və sonra uğur | İmtinada bilet yoxdur. Vaxt bitməyibsə yeni açarla bir satış mümkündür. |
| T08 | İki paralel Flex ləğvi | Bir refund, bir yer azad olur. Eyni qrupun digər bileti qüvvədədir. |
| T09 | Light ləğvi, minik başladığı anda və sonra Flex ləğvi, köhnə QR | Heç biri qəbul edilmir. Yeni pul hadisəsi yaranmır. |
| T10 | Başqa istifadəçinin id-si, analitikin PATCH-i, token yoxluğu | Müvafiq 404, 403 və rədd cavabı. Məlumat dəyişmir. |
| T11 | İki administrator köhnə versiya ilə düzəliş edir | İkinci dəyişiklik 412. Son aktiv administrator qorunur. |
| T12 | Gecəyarısı, saat fərqi, boş gün, ertəsi gün refund | 185 dəqiqəlik reys düzgün görünür. Satış və refund fərqli günlərə düşür. |

<a id="s30"></a>

## 30 · İstismar və buraxılış

### Hazırlıq ardıcıllığı

1. SuzBackend qovluğunu Suz və SuzAdmin ilə eyni səviyyədə yarat. SDK-nı seç, həll və dörd layihəni yarat. Test layihələrinin production koduna olan istinadlarını yoxla.

2. SQL Server-də ayrı SuzDev və SuzTest bazaları ayır. Development üçün ConnectionStrings__Suz dəyərini mühitdən və ya user-secrets vasitəsilə ver. İstehsal sirlərini ayrıca idarə et. [16](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0)

3. Infrastructure daxilində bir SuzDbContext və modul konfiqurasiyalarını yarat. Migration yarat, SQL skriptini nəzərdən keçir, test bazasında sıfırdan və əvvəlki versiyadan tətbiq et. [15](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying)

```sh
# SuzBackend qovluğunda, layihələr yaradıldıqdan sonra
dotnet restore
dotnet build
dotnet ef migrations add Initial -p src/Suz.Infrastructure -s src/Suz.Api
dotnet ef database update -p src/Suz.Infrastructure -s src/Suz.Api
dotnet test
dotnet run --project src/Suz.Api
```

### Əməliyyat qeydləri

| Mövzu | İlkin plan |
|---|---|
| Seed | Seed yenidən işlədiləndə eyni məlumatı təkrarlamır. 4 hava limanı, SUZ-144, 3 tarif, 4 rol, sintetik hesablar. Bu gün +7 və +14 reysləri. Tarixi müqayisə dəstini ayır. |
| CI | Restore, build, unit, SQL inteqrasiya, HTTP testləri və müqavilə yoxlaması. OpenAPI-ni development-də göstər, buraxılışda idarəli saxla. |
| İzləmə | /health/live proses, /health/ready SQL bağlantısı. TraceId, gecikmə, 409, vaxtı bitən hold, uğursuz ödəniş, refund və fon işinin son icrası. |
| Performans | Təklif olunan ilkin hədəf 20 paralel istifadəçi ilə p95 axtarış 500 ms, xəritə 300 ms, demo alış 1 s. Bunlar ölçülmüş nəticələr deyil. |
| Bərpa | Buraxılışdan əvvəl backup və bərpa testi. Skriptə ayrıca migration səlahiyyəti ver. Problem çıxarsa əvvəlki uyğun API build-inə qayıt, satış məlumatını avtomatik silmə. |

<a id="s31"></a>

## 31 · Backend yol xəritəsi

7af0c42 üzrə başlanğıc vəziyyət. Hər sətirdə növbəti mərhələyə keçmək üçün tələb olunan nəticə göstərilir.

| Mərhələ | İş | Qəbul meyarı |
|---|---|---|
| 01 · Hazır | Identity, giriş, qeydiyyat, profil, admin girişi, sərnişin axtarışı, hava limanları. | Giriş istifadəçi tərəfindən sınaqdan keçirilib. |
| 02 · İlk dəyişiklik | Mobil prefiks və müştəri yolları. Ortaq kabin və tarif kataloqu. Admin profili. | Swagger düzgün yolları göstərir. 144 unikal yer və 3 tarif var. |
| 03 · Reyslər | SQL reysləri, admin yaratma, mobil filtr, aylıq qiymət və detal. | İki həftə sonrakı reysi tapmaq olur. T01–T02 keçir. |
| 04 · Rezervasiya | İnventar, 10 dəqiqəlik bron, sərnişinlər, paralel sorğular. | T03–T05 keçir. |
| 05 · Satış | Simulyasiya, bilet, QR, Flex geri ödənişi, bildirişlər. | T06–T09 keçir. |
| 06 · İdarəetmə | Rollar, əməkdaş, audit, gəlir, istiqamətlər üzrə tələbat. | T10–T12 keçir. |
| 07 · İnteqrasiya | Backend hazır olduqda mobil və admin mock mənbələrini ayrı branch-lərdə dəyiş. | Təmiz bazada axtarışdan geri ödənişə qədər birgə sınaq keçir. |

> Git • Əvvəl asılı branch-i birləşdir. Hər dəyişiklikdən sonra build və uyğun API sınaqlarını təkrarla.

<a id="s32"></a>

## 32 · Texniki əsaslar

Kod üzrə nəticələr Süz repozitoriyasının 7af0c42 versiyasına aiddir. Aşağıdakı keçidlər platforma xüsusiyyətlərini və tətbiq üsullarını yoxlamaq üçündür. Məbləğlər, müddətlər, icazə bölgüsü və Süz API yolları layihənin öz qərarlarıdır.

1. [.NET buraxılışları və dəstək müddətləri](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core)
2. [EF Core • Paralel redaktə və rowversion](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)
3. [EF Core • Tranzaksiya sərhədləri](https://learn.microsoft.com/en-us/ef/core/saving/transactions)
4. [EF Core • SQL Server provayderi](https://learn.microsoft.com/en-us/ef/core/providers/sql-server/)
5. [ASP.NET Core Identity • Cookie və Bearer](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/identity-api-authorization?view=aspnetcore-10.0)
6. [ASP.NET Core • CSRF müdafiəsi](https://learn.microsoft.com/en-us/aspnet/core/security/anti-request-forgery?view=aspnetcore-10.0)
7. [ASP.NET Core • OpenAPI sənədinin yaradılması](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/overview?view=aspnetcore-10.0)
8. [OWASP • API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
9. [IETF • RFC 9457 və Problem Details](https://www.rfc-editor.org/rfc/rfc9457.html)
10. [SQL Server • Filtrli indekslər](https://learn.microsoft.com/en-us/sql/relational-databases/indexes/create-filtered-indexes?view=sql-server-ver17)
11. [ASP.NET Core • Sorğu sürətinin məhdudlaşdırılması](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit?view=aspnetcore-10.0)
12. [Expo • SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/)
13. [ASP.NET Core • Vaxtı məhdud olan Data Protection dəyərləri](https://learn.microsoft.com/en-us/aspnet/core/security/data-protection/consumer-apis/limited-lifetime-payloads?view=aspnetcore-10.0)
14. [EF Core • Verilənlər bazası test strategiyası](https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy)
15. [EF Core • Migration tətbiqi](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying)
16. [ASP.NET Core • İnkişaf mühitində sirlərin saxlanması](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0)

### Sənəd dəsti

README.md dəyişdirilə bilən tam mətn və Mermaid diaqramlarıdır. API.csv metod, yol, icazə, giriş və cavaba görə süzülə bilər. Suz-demo.http gələcək API-yə qarşı yerinə yetiriləcək nümunə sorğulardır.

> Hazırlıq vəziyyəti • Sənəd texniki planı və qəbul meyarlarını təsvir edir. Göstərilən endpoint-lər, migration-lar, performans hədəfləri və test nəticələri işlək backend kimi təqdim edilmir.
