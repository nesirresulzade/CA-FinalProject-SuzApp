using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Suz.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class TicketReference : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Reference",
                schema: "sale",
                table: "Tickets",
                type: "varchar(13)",
                unicode: false,
                maxLength: 13,
                nullable: true);

            // Existing tickets keep their original primary and foreign keys.
            migrationBuilder.Sql("""
                DECLARE @alphabet varchar(32) = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
                DECLARE @code varchar(13), @random binary(8), @i int;
                WHILE EXISTS (SELECT 1 FROM [sale].[Tickets] WHERE [Reference] IS NULL)
                BEGIN
                    SET @random = CRYPT_GEN_RANDOM(8);
                    SET @code = 'SUZ-';
                    SET @i = 1;
                    WHILE @i <= 8
                    BEGIN
                        IF @i = 5 SET @code += '-';
                        SET @code += SUBSTRING(@alphabet, 1 + (CONVERT(int, SUBSTRING(@random, @i, 1)) % 32), 1);
                        SET @i += 1;
                    END;
                    IF NOT EXISTS (SELECT 1 FROM [sale].[Tickets] WHERE [Reference] = @code)
                        UPDATE TOP (1) [sale].[Tickets] SET [Reference] = @code WHERE [Reference] IS NULL;
                END;
                """);

            migrationBuilder.AlterColumn<string>(
                name: "Reference",
                schema: "sale",
                table: "Tickets",
                type: "varchar(13)",
                unicode: false,
                maxLength: 13,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(13)",
                oldUnicode: false,
                oldMaxLength: 13,
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Tickets_Reference",
                schema: "sale",
                table: "Tickets",
                column: "Reference",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Tickets_Reference",
                schema: "sale",
                table: "Tickets");

            migrationBuilder.DropColumn(
                name: "Reference",
                schema: "sale",
                table: "Tickets");
        }
    }
}
