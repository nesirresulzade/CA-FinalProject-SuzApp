using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Suz.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SimplifyUserIdentity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Abort if a database contains an independent login name or a saved phone number.
            migrationBuilder.Sql("""
                IF EXISTS (
                    SELECT 1 FROM [auth].[AspNetUsers] WITH (TABLOCKX, HOLDLOCK)
                    WHERE CONVERT(varbinary(max), [UserName]) <> CONVERT(varbinary(max), [Email])
                       OR CONVERT(varbinary(max), [NormalizedUserName]) <> CONVERT(varbinary(max), [NormalizedEmail])
                       OR [PhoneNumber] IS NOT NULL OR [PhoneNumberConfirmed] = 1
                )
                    THROW 51001, 'Preserve distinct user names or phone numbers before simplifying accounts.', 1;
                """);

            migrationBuilder.DropIndex(
                name: "UserNameIndex",
                schema: "auth",
                table: "AspNetUsers");

            migrationBuilder.DropColumn(
                name: "NormalizedUserName",
                schema: "auth",
                table: "AspNetUsers");

            migrationBuilder.DropColumn(
                name: "PhoneNumber",
                schema: "auth",
                table: "AspNetUsers");

            migrationBuilder.DropColumn(
                name: "PhoneNumberConfirmed",
                schema: "auth",
                table: "AspNetUsers");

            migrationBuilder.DropColumn(
                name: "UserName",
                schema: "auth",
                table: "AspNetUsers");

            migrationBuilder.DropColumn(
                name: "Version",
                schema: "auth",
                table: "AspNetUsers");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "NormalizedUserName",
                schema: "auth",
                table: "AspNetUsers",
                type: "nvarchar(256)",
                maxLength: 256,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PhoneNumber",
                schema: "auth",
                table: "AspNetUsers",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "PhoneNumberConfirmed",
                schema: "auth",
                table: "AspNetUsers",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "UserName",
                schema: "auth",
                table: "AspNetUsers",
                type: "nvarchar(256)",
                maxLength: 256,
                nullable: true);

            migrationBuilder.AddColumn<byte[]>(
                name: "Version",
                schema: "auth",
                table: "AspNetUsers",
                type: "rowversion",
                rowVersion: true,
                nullable: false);

            migrationBuilder.Sql("""
                UPDATE [auth].[AspNetUsers]
                SET [UserName] = [Email], [NormalizedUserName] = [NormalizedEmail];
                """);

            migrationBuilder.CreateIndex(
                name: "UserNameIndex",
                schema: "auth",
                table: "AspNetUsers",
                column: "NormalizedUserName",
                unique: true,
                filter: "[NormalizedUserName] IS NOT NULL");
        }
    }
}
