using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BorderGuard.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddSubdivisionHierarchy : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ParentId",
                table: "Subdivisions",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Subdivisions_ParentId",
                table: "Subdivisions",
                column: "ParentId");

            migrationBuilder.AddForeignKey(
                name: "FK_Subdivisions_Subdivisions_ParentId",
                table: "Subdivisions",
                column: "ParentId",
                principalTable: "Subdivisions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Subdivisions_Subdivisions_ParentId",
                table: "Subdivisions");

            migrationBuilder.DropIndex(
                name: "IX_Subdivisions_ParentId",
                table: "Subdivisions");

            migrationBuilder.DropColumn(
                name: "ParentId",
                table: "Subdivisions");
        }
    }
}
