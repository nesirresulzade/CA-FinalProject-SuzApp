using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Suz.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SalesCatalog : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "Refundable",
                schema: "sale",
                table: "Tickets",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "Archived",
                schema: "ops",
                table: "Flights",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<byte[]>(
                name: "Version",
                schema: "ops",
                table: "Flights",
                type: "rowversion",
                rowVersion: true,
                nullable: false);

            migrationBuilder.AddColumn<byte[]>(
                name: "Version",
                schema: "cat",
                table: "Airports",
                type: "rowversion",
                rowVersion: true,
                nullable: false);

            migrationBuilder.Sql("UPDATE [sale].[Tickets] SET [Refundable] = 1 WHERE [Fare] = N'Flex'");

            migrationBuilder.CreateTable(
                name: "Fares",
                schema: "cat",
                columns: table => new
                {
                    Code = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    Version = table.Column<int>(type: "int", nullable: false),
                    AddOn = table.Column<decimal>(type: "decimal(12,2)", precision: 12, scale: 2, nullable: false),
                    NormalFee = table.Column<decimal>(type: "decimal(12,2)", precision: 12, scale: 2, nullable: false),
                    ExtraFee = table.Column<decimal>(type: "decimal(12,2)", precision: 12, scale: 2, nullable: false),
                    BusinessFee = table.Column<decimal>(type: "decimal(12,2)", precision: 12, scale: 2, nullable: false),
                    Refundable = table.Column<bool>(type: "bit", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(180)", maxLength: 180, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Fares", x => x.Code);
                });

            migrationBuilder.InsertData(
                schema: "cat",
                table: "Fares",
                columns: new[] { "Code", "AddOn", "BusinessFee", "Description", "ExtraFee", "NormalFee", "Refundable", "Version" },
                values: new object[,]
                {
                    { "Flex", 96m, 0m, "Baqaj və oturacaq · Biletin qaytarılması", 0m, 0m, true, 1 },
                    { "Light", 0m, 45m, "10 kq əl yükü · Ödənişli oturacaq", 24m, 12m, false, 1 },
                    { "Standard", 36m, 45m, "23 kq baqaj · Standart oturacaq", 24m, 0m, false, 1 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Fares",
                schema: "cat");

            migrationBuilder.DropColumn(
                name: "Refundable",
                schema: "sale",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "Archived",
                schema: "ops",
                table: "Flights");

            migrationBuilder.DropColumn(
                name: "Version",
                schema: "ops",
                table: "Flights");

            migrationBuilder.DropColumn(
                name: "Version",
                schema: "cat",
                table: "Airports");
        }
    }
}
