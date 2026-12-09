using acapp_api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261209150000_AddProfileImages")]
public partial class AddProfileImages : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<byte[]>(
            name: "ProfileImage",
            table: "Users",
            type: "varbinary(max)",
            nullable: true);
        migrationBuilder.AddColumn<string>(
            name: "ProfileImageContentType",
            table: "Users",
            type: "nvarchar(100)",
            maxLength: 100,
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "ProfileImage", table: "Users");
        migrationBuilder.DropColumn(name: "ProfileImageContentType", table: "Users");
    }
}
