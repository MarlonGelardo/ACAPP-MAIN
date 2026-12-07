using acapp_api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261208150000_AddSubjectGrades")]
public partial class AddSubjectGrades : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "SubjectGrades",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                SubjectId = table.Column<int>(type: "int", nullable: false),
                StudentId = table.Column<int>(type: "int", nullable: false),
                SubmittedByFacultyId = table.Column<int>(type: "int", nullable: false),
                Semester = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                CollegeGrade = table.Column<decimal>(type: "decimal(4,2)", precision: 4, scale: 2, nullable: false),
                SubmittedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_SubjectGrades", x => x.Id);
                table.ForeignKey("FK_SubjectGrades_Subjects_SubjectId", x => x.SubjectId, "Subjects", "Id", onDelete: ReferentialAction.Cascade);
                table.ForeignKey("FK_SubjectGrades_Users_StudentId", x => x.StudentId, "Users", "Id", onDelete: ReferentialAction.Restrict);
                table.ForeignKey("FK_SubjectGrades_Users_SubmittedByFacultyId", x => x.SubmittedByFacultyId, "Users", "Id", onDelete: ReferentialAction.Restrict);
            });

        migrationBuilder.CreateIndex("IX_SubjectGrades_StudentId", "SubjectGrades", "StudentId");
        migrationBuilder.CreateIndex("IX_SubjectGrades_SubmittedByFacultyId", "SubjectGrades", "SubmittedByFacultyId");
        migrationBuilder.CreateIndex("IX_SubjectGrades_SubjectId_StudentId_Semester", "SubjectGrades", new[] { "SubjectId", "StudentId", "Semester" }, unique: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(name: "SubjectGrades");
    }
}
