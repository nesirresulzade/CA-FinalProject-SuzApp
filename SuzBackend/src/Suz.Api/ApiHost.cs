using System.Diagnostics;
using Suz.Api.Auth;
using Suz.Api.Documentation;
using Suz.Api.Health;
using Suz.Application.Flights;
using Suz.Infrastructure.Flights;
using Suz.Infrastructure.Persistence;

namespace Suz.Api;

public static class ApiHost
{
    public static WebApplication Build(WebApplicationBuilder builder)
    {
        builder.Services.AddControllers();
        var origins = builder.Configuration.GetSection("ClientOrigins").Get<string[]>()
            ?? (builder.Environment.IsDevelopment()
                ? ["http://localhost:5173", "http://localhost:8081", "http://localhost:4173",
                   "http://127.0.0.1:5173", "http://127.0.0.1:8081", "http://127.0.0.1:4173"]
                : Array.Empty<string>());
        builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
            policy.WithOrigins(origins).AllowAnyHeader().WithMethods("GET", "POST", "PUT", "DELETE")));
        builder.Services.AddOpenApi(SuzOpenApi.Configure);
        builder.Services.AddDbContext<SuzDbContext>();
        builder.Services.AddPassengerAuthentication();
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
                    401 => "UNAUTHORIZED",
                    403 => "FORBIDDEN",
                    404 => "NOT_FOUND",
                    405 => "METHOD_NOT_ALLOWED",
                    409 => "CONFLICT",
                    429 => "TOO_MANY_REQUESTS",
                    _ => "HTTP_ERROR"
                });
            };
        });
        builder.Services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("sql");

        var app = builder.Build();
        if (app.Environment.IsDevelopment())
        {
            app.MapOpenApi();
            app.UseSwaggerUI(options =>
            {
                options.DocumentTitle = "Süz API | Swagger UI";
                options.SwaggerEndpoint("/openapi/v1.json", "Süz API v1");
                options.DisplayRequestDuration();
                options.EnableDeepLinking();
                options.DefaultModelsExpandDepth(-1);
            });
            app.MapGet("/", () => Results.Redirect("/swagger/")).ExcludeFromDescription();
        }
        else
        {
            app.UseHttpsRedirection();
        }

        app.UseExceptionHandler();
        app.UseStatusCodePages();
        app.UseRouting();
        app.UseCors();
        app.UseRateLimiter();
        app.UseAuthentication();
        app.UseMiddleware<PassengerSessionMiddleware>();
        app.UseAuthorization();
        app.MapHealthChecks("/health/live", new() { Predicate = _ => false });
        app.MapHealthChecks("/health/ready");
        app.MapControllers();
        return app;
    }
}
