using Suz.Api;
using Suz.Api.Auth;

var app = ApiHost.Build(WebApplication.CreateBuilder(args));

if (args.Contains("--create-admin"))
{
    await AdminSetup.CreateAsync(app.Services);
    return;
}

app.Run();
