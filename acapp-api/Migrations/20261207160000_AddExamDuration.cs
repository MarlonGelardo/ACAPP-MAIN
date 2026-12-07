using acapp_api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261207160000_AddExamDuration")]
public partial class AddExamDuration : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "DurationMinutes",
            table: "ExamSchedules",
            type: "int",
            nullable: false,
            defaultValue: 120);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "DurationMinutes",
            table: "ExamSchedules");
    }
}