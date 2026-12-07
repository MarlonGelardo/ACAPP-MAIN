using acapp_api.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261207120000_AddGradeScores")]
public partial class AddGradeScores : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Semester",
            table: "CourseAssignments",
            type: "nvarchar(10)",
            maxLength: 10,
            nullable: false,
            defaultValue: "1st");

        migrationBuilder.AddColumn<decimal>(
            name: "MaxScore",
            table: "CourseAssignments",
            type: "decimal(9,2)",
            precision: 9,
            scale: 2,
            nullable: false,
            defaultValue: 100m);

        migrationBuilder.AddColumn<decimal>(
            name: "Score",
            table: "CourseAssignmentSubmissions",
            type: "decimal(9,2)",
            precision: 9,
            scale: 2,
            nullable: true);

        migrationBuilder.AddColumn<int>(
            name: "CourseAssignmentId",
            table: "GradeRecords",
            type: "int",
            nullable: true);

        migrationBuilder.AlterColumn<string>(
            name: "AssessmentName",
            table: "GradeRecords",
            type: "nvarchar(150)",
            maxLength: 150,
            nullable: false,
            oldClrType: typeof(string),
            oldType: "nvarchar(120)",
            oldMaxLength: 120);

        migrationBuilder.CreateIndex(
            name: "IX_GradeRecords_CourseAssignmentId",
            table: "GradeRecords",
            column: "CourseAssignmentId");

        migrationBuilder.AddForeignKey(
            name: "FK_GradeRecords_CourseAssignments_CourseAssignmentId",
            table: "GradeRecords",
            column: "CourseAssignmentId",
            principalTable: "CourseAssignments",
            principalColumn: "Id",
            onDelete: ReferentialAction.NoAction);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_GradeRecords_CourseAssignments_CourseAssignmentId",
            table: "GradeRecords");

        migrationBuilder.DropIndex(
            name: "IX_GradeRecords_CourseAssignmentId",
            table: "GradeRecords");

        migrationBuilder.DropColumn(name: "Semester", table: "CourseAssignments");
        migrationBuilder.DropColumn(name: "MaxScore", table: "CourseAssignments");
        migrationBuilder.DropColumn(name: "Score", table: "CourseAssignmentSubmissions");
        migrationBuilder.DropColumn(name: "CourseAssignmentId", table: "GradeRecords");

        migrationBuilder.AlterColumn<string>(
            name: "AssessmentName",
            table: "GradeRecords",
            type: "nvarchar(120)",
            maxLength: 120,
            nullable: false,
            oldClrType: typeof(string),
            oldType: "nvarchar(150)",
            oldMaxLength: 150);
    }
}
