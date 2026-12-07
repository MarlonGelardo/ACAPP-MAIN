using acapp_api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261208170000_AddGradePeriodToSubjectGrades")]
public partial class AddGradePeriodToSubjectGrades : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_SubjectGrades_SubjectId_StudentId_Semester",
            table: "SubjectGrades");

        migrationBuilder.AddColumn<string>(
            name: "GradePeriod",
            table: "SubjectGrades",
            type: "nvarchar(10)",
            maxLength: 10,
            nullable: false,
            defaultValue: "Midterm");

        migrationBuilder.CreateIndex(
            name: "IX_SubjectGrades_SubjectId_StudentId_Semester_GradePeriod",
            table: "SubjectGrades",
            columns: new[] { "SubjectId", "StudentId", "Semester", "GradePeriod" },
            unique: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_SubjectGrades_SubjectId_StudentId_Semester_GradePeriod",
            table: "SubjectGrades");

        migrationBuilder.DropColumn(
            name: "GradePeriod",
            table: "SubjectGrades");

        migrationBuilder.CreateIndex(
            name: "IX_SubjectGrades_SubjectId_StudentId_Semester",
            table: "SubjectGrades",
            columns: new[] { "SubjectId", "StudentId", "Semester" },
            unique: true);
    }
}
