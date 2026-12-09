using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore.Infrastructure;
using acapp_api.Data;

#nullable disable

namespace acapp_api.Migrations
{
    [DbContext(typeof(AppDbContext))]
    [Migration("20261209120000_AddStudentAcademicDetails")]
    public partial class AddStudentAcademicDetails : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(name: "StudentStatus", table: "Users", type: "nvarchar(20)", maxLength: 20, nullable: false, defaultValue: "Regular");
            migrationBuilder.AddColumn<int>(name: "YearLevel", table: "Users", type: "int", nullable: true);
            migrationBuilder.AddColumn<string>(name: "Department", table: "Users", type: "nvarchar(100)", maxLength: 100, nullable: false, defaultValue: "");
            migrationBuilder.AddColumn<int>(name: "AcademicDetailsConfirmedYear", table: "Users", type: "int", nullable: true);
            migrationBuilder.AddColumn<int>(name: "YearLevel", table: "Classes", type: "int", nullable: false, defaultValue: 1);
            migrationBuilder.AddColumn<string>(name: "Department", table: "Classes", type: "nvarchar(100)", maxLength: 100, nullable: false, defaultValue: "");
            migrationBuilder.AddColumn<bool>(name: "IsMinor", table: "Classes", type: "bit", nullable: false, defaultValue: false);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "StudentStatus", table: "Users");
            migrationBuilder.DropColumn(name: "YearLevel", table: "Users");
            migrationBuilder.DropColumn(name: "Department", table: "Users");
            migrationBuilder.DropColumn(name: "AcademicDetailsConfirmedYear", table: "Users");
            migrationBuilder.DropColumn(name: "YearLevel", table: "Classes");
            migrationBuilder.DropColumn(name: "Department", table: "Classes");
            migrationBuilder.DropColumn(name: "IsMinor", table: "Classes");
        }
    }
}
