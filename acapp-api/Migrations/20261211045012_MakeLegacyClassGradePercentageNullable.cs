using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations
{
    /// <inheritdoc />
    public partial class MakeLegacyClassGradePercentageNullable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
IF COL_LENGTH(N'dbo.ClassGrades', N'Percentage') IS NOT NULL
   AND EXISTS (
       SELECT 1
       FROM sys.columns
       WHERE [object_id] = OBJECT_ID(N'dbo.ClassGrades')
         AND [name] = N'Percentage'
         AND [is_nullable] = 0)
BEGIN
    ALTER TABLE [dbo].[ClassGrades] ALTER COLUMN [Percentage] decimal(5, 2) NULL;
END;");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
IF COL_LENGTH(N'dbo.ClassGrades', N'Percentage') IS NOT NULL
   AND EXISTS (
       SELECT 1
       FROM sys.columns
       WHERE [object_id] = OBJECT_ID(N'dbo.ClassGrades')
         AND [name] = N'Percentage'
         AND [is_nullable] = 1)
   AND NOT EXISTS (SELECT 1 FROM [dbo].[ClassGrades] WHERE [Percentage] IS NULL)
BEGIN
    ALTER TABLE [dbo].[ClassGrades] ALTER COLUMN [Percentage] decimal(5, 2) NOT NULL;
END;");
        }
    }
}
