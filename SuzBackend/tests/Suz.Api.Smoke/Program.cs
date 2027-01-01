using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Suz.Api;
using Suz.Infrastructure.Identity;
using Suz.Infrastructure.Persistence;

var database = "SuzSmoke_" + Guid.NewGuid().ToString("N");
var connection = $@"Server=localhost\SQLEXPRESS;Database={database};Trusted_Connection=True;TrustServerCertificate=True;";
var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    ApplicationName = typeof(ApiHost).Assembly.GetName().Name,
    EnvironmentName = "Development",
    Args = []
});
builder.Logging.ClearProviders();
builder.WebHost.UseUrls("http://127.0.0.1:0");
builder.Services.AddDbContext<SuzDbContext>(options => options.UseSqlServer(connection));
await using var app = ApiHost.Build(builder);
await using var scope = app.Services.CreateAsyncScope();
var db = scope.ServiceProvider.GetRequiredService<SuzDbContext>();
var sql = db.Database.GetDbConnection();
if (sql.Database != database || sql.DataSource != @"localhost\SQLEXPRESS" || await db.Database.CanConnectAsync())
    throw new InvalidOperationException("Expected a new, isolated test database.");

var password = Guid.NewGuid().ToString("N") + "Az!5";
var staff = new SuzUser { Id = Guid.NewGuid(), DisplayName = "Test", Email = "admin@example.invalid", AccountKind = AccountKind.Staff };
var passenger = new { email = "passenger@example.invalid", password, displayName = "Test Passenger" };
try
{
    await db.Database.MigrateAsync();
    var users = scope.ServiceProvider.GetRequiredService<UserManager<SuzUser>>();
    var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();
    Check((await roles.CreateAsync(new IdentityRole<Guid>("Admin") { Id = Guid.NewGuid() })).Succeeded, "role");
    Check((await users.CreateAsync(staff, password)).Succeeded, "staff");
    Check((await users.AddToRoleAsync(staff, "Admin")).Succeeded, "membership");
    await app.StartAsync();
    using var client = new HttpClient { BaseAddress = new Uri(app.Urls.Single() + "/api/v1/") };

    async Task<JsonElement> Send(string path, object? body = null, string? token = null, HttpStatusCode expected = HttpStatusCode.OK)
    {
        using var request = new HttpRequestMessage(body is null ? HttpMethod.Get : HttpMethod.Post, path);
        if (body is not null) request.Content = JsonContent.Create(body);
        if (token is not null) request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        using var response = await client.SendAsync(request);
        Check(response.StatusCode == expected, $"{path} expected {expected}, got {response.StatusCode}");
        return expected is HttpStatusCode.OK or HttpStatusCode.Created
            ? await response.Content.ReadFromJsonAsync<JsonElement>() : default;
    }

    var layout = (await Send("layouts/SUZ-144")).GetProperty("seats").EnumerateArray().ToArray();
    Check(layout.Length == 144 && layout.Select(x => x.GetProperty("code").GetString()).Distinct().Count() == 144, "layout");
    Check((await Send("fares")).GetProperty("fares").GetArrayLength() == 3, "fares");
    Check((await Send("airports?q=GYD")).GetArrayLength() == 1, "airports");
    await Send("mobile/auth/register", passenger, expected: HttpStatusCode.Created);
    var login = await Send("mobile/auth/login", new { passenger.email, password });
    var access = login.GetProperty("accessToken").GetString();
    var refresh = new { refreshToken = login.GetProperty("refreshToken").GetString() };
    Check((await Send("mobile/me", token: access)).GetProperty("email").GetString() == passenger.email, "passenger");
    await Send("mobile/auth/refresh", refresh);
    await Send("admin/me", token: access, expected: HttpStatusCode.Unauthorized);
    var admin = (await Send("admin/login", new { staff.Email, password })).GetProperty("accessToken").GetString();
    Check((await Send("admin/me", token: admin)).GetProperty("role").GetString() == "Admin", "admin");
    await Send("mobile/me", token: admin, expected: HttpStatusCode.Unauthorized);
    Check((await Send("admin/passengers", token: admin)).GetProperty("total").GetInt32() == 1, "passengers");
    await Send("admin/logout", new {}, admin, HttpStatusCode.NoContent);
    await Send("admin/me", token: admin, expected: HttpStatusCode.Unauthorized);
    await Send("mobile/auth/logout", new {}, access, HttpStatusCode.NoContent);
    await Send("mobile/me", token: access, expected: HttpStatusCode.Unauthorized);
    await Send("mobile/auth/refresh", refresh, expected: HttpStatusCode.Unauthorized);
    Console.WriteLine("PASS: catalog, mobile and staff sessions, role isolation and revocation");
}
finally
{
    await app.StopAsync();
    if (sql.Database == database && sql.DataSource == @"localhost\SQLEXPRESS")
        await db.Database.EnsureDeletedAsync();
}

static void Check(bool ok, string name)
{
    if (!ok) throw new InvalidOperationException(name);
}
