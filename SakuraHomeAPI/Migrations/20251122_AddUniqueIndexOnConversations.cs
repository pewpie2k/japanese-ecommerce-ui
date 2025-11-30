using Microsoft.EntityFrameworkCore.Migrations;

namespace SakuraHomeAPI.Migrations
{
    public partial class AddUniqueIndexOnConversations : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Ensure CustomerId is not null when creating uniq constraint if you expect customers to always be present.
            migrationBuilder.CreateIndex(
                name: "IX_Conversations_CustomerId_Unique",
                table: "Conversations",
                column: "CustomerId",
                unique: true,
                filter: "[CustomerId] IS NOT NULL");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Conversations_CustomerId_Unique",
                table: "Conversations");
        }
    }
}
