using System.Diagnostics;
using Microsoft.AspNetCore.Identity;
using Suz.Api.Health;
using Suz.Application.Flights;
using Suz.Infrastructure.Flights;
using Suz.Infrastructure.Identity;
using Suz.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddDbContext<SuzDbContext>();
builder.Services.AddIdentityCore<SuzUser>(options => options.User.RequireUniqueEmail = true)
    .AddRoles<IdentityRole<Guid>>()
    .AddEntityFrameworkStores<SuzDbContext>();
builder.Services.AddScoped<IAirportCatalog, AirportCatalog>();
builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = context =>
    {
        var problem = context.ProblemDetails;
        problem.Extensions["traceId"] = Activity.Current?.Id ?? context.HttpContext.TraceIdentifier;
        problem.Extensions.TryAdd("code", problem.Status switch
        {
            400 => "INVALID_REQUEST",
            404 => "NOT_FOUND",
            405 => "METHOD_NOT_ALLOWED",
            _ => "HTTP_ERROR"
        });
    };
});
builder.Services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("sql");

var app = builder.Build();

if (app.Environment.IsDevelopment())
    app.MapOpenApi();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.MapHealthChecks("/health/live", new() { Predicate = _ => false });
app.MapHealthChecks("/health/ready");
app.MapControllers();

app.Run();
