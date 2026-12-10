using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations;

public partial class PreserveOriginalAssignmentDueAt : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateTimeOffset>(
            name: "OriginalDueAt",
            table: "CourseAssignments",
            type: "datetimeoffset",
            nullable: true);

        migrationBuilder.Sql("UPDATE [CourseAssignments] SET [OriginalDueAt] = [DueAt];");

        // Restore the original deadline shown for the existing SAS-WEEK12 assignment before its extension.
        migrationBuilder.Sql(@"
UPDATE assignment
SET [OriginalDueAt] = '2026-12-02T15:59:00+00:00'
FROM [CourseAssignments] AS assignment
INNER JOIN [Classes] AS class ON class.[Id] = assignment.[ClassId]
WHERE assignment.[Id] = 1
  AND assignment.[Title] = N'SAS-WEEK12'
  AND class.[Code] = N'PC315'
  AND class.[Name] = N'Networking 2'
  AND class.[Section] = N'3B JAVA';");

        migrationBuilder.AlterColumn<DateTimeOffset>(
            name: "OriginalDueAt",
            table: "CourseAssignments",
            type: "datetimeoffset",
            nullable: false,
            oldClrType: typeof(DateTimeOffset),
            oldType: "datetimeoffset",
            oldNullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "OriginalDueAt",
            table: "CourseAssignments");
    }
}
