using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;
using Suz.Api.Controllers.Mobile;

namespace Suz.Api.Documentation;

internal static class SuzOpenApi
{
    private const string Bearer = "Bearer";

    public static void Configure(OpenApiOptions options)
    {
        options.AddDocumentTransformer((document, _, _) =>
        {
            document.Info.Title = "Süz API";
            document.Info.Description =
                "Hava limanlarını axtarmaq üçün giriş tələb olunmur. Profilə baxmaq üçün " +
                "**login** cavabındakı `accessToken` dəyərini **Authorize** pəncərəsinə daxil et.";
            document.Components ??= new OpenApiComponents();
            document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
            document.Components.SecuritySchemes[Bearer] = new OpenApiSecurityScheme
            {
                Type = SecuritySchemeType.Http,
                Scheme = "bearer",
                Description = "Yalnız accessToken dəyərini yapışdır. Bearer sözü avtomatik əlavə olunur."
            };
            return Task.CompletedTask;
        });

        options.AddOperationTransformer((operation, context, _) =>
        {
            var metadata = context.Description.ActionDescriptor.EndpointMetadata;
            if (metadata.OfType<IAuthorizeData>().Any() && !metadata.OfType<IAllowAnonymous>().Any())
            {
                operation.Security =
                [
                    new OpenApiSecurityRequirement
                    {
                        [new OpenApiSecuritySchemeReference(Bearer, context.Document)] = []
                    }
                ];
            }
            return Task.CompletedTask;
        });

        options.AddSchemaTransformer((schema, context, _) =>
        {
            var type = context.JsonTypeInfo.Type;
            if (type == typeof(RegisterRequest) || type == typeof(LoginRequest))
            {
                var example = new JsonObject
                {
                    ["email"] = "aylin@example.invalid",
                    ["password"] = "Sinaq!2026"
                };
                if (type == typeof(RegisterRequest))
                    example["displayName"] = "Aylin Əliyeva";
                schema.Examples = [example];
            }
            return Task.CompletedTask;
        });
    }
}
