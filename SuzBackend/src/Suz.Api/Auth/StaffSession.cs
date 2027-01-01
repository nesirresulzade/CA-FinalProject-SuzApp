using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Suz.Infrastructure.Identity;

namespace Suz.Api.Auth;

public sealed class StaffSessionAttribute : TypeFilterAttribute
{
    public StaffSessionAttribute() : base(typeof(StaffSessionFilter)) { }
}

public sealed class StaffSessionFilter(SignInManager<SuzUser> signIn) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var user = await signIn.ValidateSecurityStampAsync(context.HttpContext.User);
        if (user is not { IsActive: true, AccountKind: AccountKind.Staff })
        {
            context.Result = new UnauthorizedResult();
            return;
        }
        await next();
    }
}
