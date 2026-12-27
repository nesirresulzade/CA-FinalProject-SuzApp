using Microsoft.Extensions.Diagnostics.HealthChecks;
using Suz.Infrastructure.Persistence;

namespace Suz.Api.Health;

internal sealed class DatabaseHealthCheck(SuzDbContext db) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context, CancellationToken cancellationToken = default)
    {
        return await db.Database.CanConnectAsync(cancellationToken)
            ? HealthCheckResult.Healthy()
            : HealthCheckResult.Unhealthy();
    }
}
