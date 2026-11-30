using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace acapp_api.Migrations
{
    /// <inheritdoc />
    public partial class NormalizePersonNames : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DECLARE @userId int;
                DECLARE @firstName nvarchar(100);
                DECLARE @lastName nvarchar(100);
                DECLARE userCursor CURSOR LOCAL FAST_FORWARD FOR
                    SELECT [Id], [FirstName], [LastName] FROM [Users];

                OPEN userCursor;
                FETCH NEXT FROM userCursor INTO @userId, @firstName, @lastName;

                WHILE @@FETCH_STATUS = 0
                BEGIN
                    DECLARE @name nvarchar(100);
                    DECLARE @formattedName nvarchar(100);
                    DECLARE @character nvarchar(1);
                    DECLARE @index int;
                    DECLARE @capitalize bit;

                    SET @name = LOWER(LTRIM(RTRIM(@firstName)));
                    SET @formattedName = N'';
                    SET @index = 1;
                    SET @capitalize = 1;
                    WHILE @index <= LEN(@name)
                    BEGIN
                        SET @character = SUBSTRING(@name, @index, 1);
                        IF @capitalize = 1 SET @character = UPPER(@character);
                        SET @formattedName = @formattedName + @character;
                        SET @capitalize = CASE WHEN @character IN (N' ', N'-', NCHAR(39)) THEN 1 ELSE 0 END;
                        SET @index = @index + 1;
                    END
                    SET @firstName = @formattedName;

                    SET @name = LOWER(LTRIM(RTRIM(@lastName)));
                    SET @formattedName = N'';
                    SET @index = 1;
                    SET @capitalize = 1;
                    WHILE @index <= LEN(@name)
                    BEGIN
                        SET @character = SUBSTRING(@name, @index, 1);
                        IF @capitalize = 1 SET @character = UPPER(@character);
                        SET @formattedName = @formattedName + @character;
                        SET @capitalize = CASE WHEN @character IN (N' ', N'-', NCHAR(39)) THEN 1 ELSE 0 END;
                        SET @index = @index + 1;
                    END
                    SET @lastName = @formattedName;

                    UPDATE [Users]
                    SET [FirstName] = @firstName, [LastName] = @lastName
                    WHERE [Id] = @userId;

                    FETCH NEXT FROM userCursor INTO @userId, @firstName, @lastName;
                END

                CLOSE userCursor;
                DEALLOCATE userCursor;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {

        }
    }
}
