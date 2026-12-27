@echo off
setlocal
pushd "%~dp0" || exit /b 1
set "api=src\Suz.Api"
set "infra=src\Suz.Infrastructure"
set "bin=%CD%\%api%\bin\Debug\net10.0"

dotnet build "%api%\Suz.Api.csproj" --no-restore -c Debug -m:1
if errorlevel 1 goto failed

rem Reuse the EF executable from the project's restored Package Manager Console tools.
set "tools="
for /f "delims=" %%T in ('dotnet msbuild "%api%\Suz.Api.csproj" -getProperty:PkgMicrosoft_EntityFrameworkCore_Tools') do set "tools=%%T"
if not exist "%tools%\tools\net8.0\any\ef.dll" (
    echo EF Core Tools not found. Check the NuGet restore for Suz.Api. 1>&2
    goto failed
)

dotnet exec --depsfile "%bin%\Suz.Api.deps.json" --runtimeconfig "%bin%\Suz.Api.runtimeconfig.json" ^
    "%tools%\tools\net8.0\any\ef.dll" %* ^
    --assembly "%bin%\Suz.Infrastructure.dll" --startup-assembly "%bin%\Suz.Api.dll" ^
    --design-assembly "%bin%\Microsoft.EntityFrameworkCore.Design.dll" ^
    --project "%CD%\%infra%\Suz.Infrastructure.csproj" --startup-project "%CD%\%api%\Suz.Api.csproj" ^
    --project-dir "%CD%\%infra%" --root-namespace Suz.Infrastructure --language C# --nullable ^
    --working-dir "%CD%" --configuration Debug
set "result=%ERRORLEVEL%"
popd
exit /b %result%

:failed
popd
exit /b 1
