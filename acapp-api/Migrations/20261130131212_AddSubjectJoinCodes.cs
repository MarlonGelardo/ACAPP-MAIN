using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations
{
    /// <inheritdoc />
    public partial class AddSubjectJoinCodes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "JoinCode",
                table: "Subjects",
                type: "nvarchar(8)",
                maxLength: 8,
                nullable: true);

            migrationBuilder.Sql(
                """
                DECLARE @subjectId int;
                DECLARE subjectCursor CURSOR LOCAL FAST_FORWARD FOR
                    SELECT [Id] FROM [Subjects] WHERE [JoinCode] IS NULL;

                OPEN subjectCursor;
                FETCH NEXT FROM subjectCursor INTO @subjectId;

                WHILE @@FETCH_STATUS = 0
                BEGIN
                    DECLARE @joinCode nvarchar(8);
                    WHILE 1 = 1
                    BEGIN
                        SET @joinCode = UPPER(SUBSTRING(REPLACE(CONVERT(varchar(36), NEWID()), '-', ''), 1, 8));
                        IF NOT EXISTS (SELECT 1 FROM [Subjects] WHERE [JoinCode] = @joinCode)
                        BEGIN
                            UPDATE [Subjects] SET [JoinCode] = @joinCode WHERE [Id] = @subjectId;
                            BREAK;
                        END
                    END

                    FETCH NEXT FROM subjectCursor INTO @subjectId;
                END

                CLOSE subjectCursor;
                DEALLOCATE subjectCursor;
                """);

            migrationBuilder.AlterColumn<string>(
                name: "JoinCode",
                table: "Subjects",
                type: "nvarchar(8)",
                maxLength: 8,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(8)",
                oldMaxLength: 8,
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Subjects_JoinCode",
                table: "Subjects",
                column: "JoinCode",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Subjects_JoinCode",
                table: "Subjects");

            migrationBuilder.DropColumn(
                name: "JoinCode",
                table: "Subjects");
        }
    }
}
