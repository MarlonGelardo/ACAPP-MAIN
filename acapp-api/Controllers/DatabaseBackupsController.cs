using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/admin/database/backups")]
[Authorize(Roles = "Admin")]
public sealed class DatabaseBackupsController : ControllerBase
{
    private readonly IConfiguration _configuration;

    public DatabaseBackupsController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [HttpGet]
    public IActionResult List()
    {
        try
        {
            var directory = GetBackupDirectory();
            Directory.CreateDirectory(directory);
            var backups = Directory.EnumerateFiles(directory, "*.bak", SearchOption.TopDirectoryOnly)
                .Select(path => new FileInfo(path))
                .OrderByDescending(file => file.CreationTimeUtc)
                .Select(file => new
                {
                    name = file.Name,
                    sizeBytes = file.Length,
                    createdAt = file.CreationTimeUtc,
                    type = "Manual",
                });
            return Ok(backups);
        }
        catch (UnauthorizedAccessException)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new
            {
                message = "The backup folder is not accessible. Configure DatabaseBackups:Directory and grant the API and SQL Server service accounts access.",
            });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create(CancellationToken cancellationToken)
    {
        var connectionString = _configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new { message = "Database connection is not configured." });

        var database = new SqlConnectionStringBuilder(connectionString).InitialCatalog;
        if (string.IsNullOrWhiteSpace(database))
            return BadRequest(new { message = "The database name is missing from the connection string." });

        string directory;
        try
        {
            directory = GetBackupDirectory();
            Directory.CreateDirectory(directory);
        }
        catch (UnauthorizedAccessException)
        {
            return BackupDirectoryUnavailable();
        }
        var fileName = $"ACAPP_{DateTime.UtcNow:yyyyMMdd_HHmmss}_{Guid.NewGuid():N}.bak";
        var path = Path.Combine(directory, fileName);
        var sql = $"BACKUP DATABASE {QuoteIdentifier(database)} TO DISK = N'{EscapeLiteral(path)}' WITH COPY_ONLY, INIT, CHECKSUM;";

        try
        {
            await using var connection = new SqlConnection(connectionString);
            await connection.OpenAsync(cancellationToken);
            await using var command = new SqlCommand(sql, connection) { CommandTimeout = 0 };
            await command.ExecuteNonQueryAsync(cancellationToken);
            var file = new FileInfo(path);
            return Ok(new { name = file.Name, sizeBytes = file.Length, createdAt = file.CreationTimeUtc, type = "Manual" });
        }
        catch (Exception exception)
        {
            if (System.IO.File.Exists(path)) System.IO.File.Delete(path);
            return StatusCode(StatusCodes.Status500InternalServerError, new { message = $"Backup creation failed: {exception.Message}" });
        }
    }

    [HttpGet("{fileName}")]
    public async Task<IActionResult> Download(string fileName, CancellationToken cancellationToken)
    {
        if (!IsValidBackupName(fileName)) return BadRequest(new { message = "Invalid backup file name." });
        var path = Path.Combine(GetBackupDirectory(), fileName);
        if (!System.IO.File.Exists(path)) return NotFound(new { message = "Backup file not found." });
        return PhysicalFile(path, "application/octet-stream", fileName, enableRangeProcessing: true);
    }

    [HttpDelete("{fileName}")]
    public async Task<IActionResult> Delete(string fileName, CancellationToken cancellationToken)
    {
        if (!IsValidBackupName(fileName)) return BadRequest(new { message = "Invalid backup file name." });
        var path = Path.Combine(GetBackupDirectory(), fileName);
        if (!System.IO.File.Exists(path)) return NotFound(new { message = "Backup file not found." });
        System.IO.File.Delete(path);
        return NoContent();
    }

    [HttpPost("{fileName}/restore")]
    public async Task<IActionResult> Restore(string fileName, CancellationToken cancellationToken)
    {
        if (!IsValidBackupName(fileName)) return BadRequest(new { message = "Invalid backup file name." });
        var backupPath = Path.Combine(GetBackupDirectory(), fileName);
        if (!System.IO.File.Exists(backupPath)) return NotFound(new { message = "Backup file not found." });

        var connectionString = _configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new { message = "Database connection is not configured." });

        var builder = new SqlConnectionStringBuilder(connectionString);
        var database = builder.InitialCatalog;
        if (string.IsNullOrWhiteSpace(database))
            return BadRequest(new { message = "The database name is missing from the connection string." });
        var databaseIdentifier = QuoteIdentifier(database);
        var escapedPath = EscapeLiteral(backupPath);

        try
        {
            builder.InitialCatalog = "master";
            await using var connection = new SqlConnection(builder.ConnectionString);
            await connection.OpenAsync(cancellationToken);

            await using (var verify = new SqlCommand($"RESTORE VERIFYONLY FROM DISK = N'{escapedPath}' WITH CHECKSUM;", connection) { CommandTimeout = 0 })
                await verify.ExecuteNonQueryAsync(cancellationToken);

            await using (var singleUser = new SqlCommand($"ALTER DATABASE {databaseIdentifier} SET SINGLE_USER WITH ROLLBACK IMMEDIATE;", connection) { CommandTimeout = 0 })
                await singleUser.ExecuteNonQueryAsync(cancellationToken);

            try
            {
                await using var restore = new SqlCommand($"RESTORE DATABASE {databaseIdentifier} FROM DISK = N'{escapedPath}' WITH REPLACE, CHECKSUM;", connection)
                {
                    CommandTimeout = 0,
                };
                await restore.ExecuteNonQueryAsync(cancellationToken);
            }
            finally
            {
                await using var multiUser = new SqlCommand($"ALTER DATABASE {databaseIdentifier} SET MULTI_USER;", connection) { CommandTimeout = 0 };
                await multiUser.ExecuteNonQueryAsync(CancellationToken.None);
            }
            return Ok(new { message = $"Database restored from {fileName}." });
        }
        catch (Exception exception)
        {
            return StatusCode(StatusCodes.Status500InternalServerError, new { message = $"Restore failed: {exception.Message}" });
        }
    }

    private string GetBackupDirectory()
    {
        var configured = _configuration["DatabaseBackups:Directory"];
        if (!string.IsNullOrWhiteSpace(configured)) return Path.GetFullPath(configured);
        return Path.Combine(AppContext.BaseDirectory, "DatabaseBackups");
    }

    private ObjectResult BackupDirectoryUnavailable() => StatusCode(StatusCodes.Status503ServiceUnavailable, new
    {
        message = "The backup folder is not accessible. Configure DatabaseBackups:Directory and grant the API and SQL Server service accounts access.",
    });

    private static bool IsValidBackupName(string fileName) =>
        !string.IsNullOrWhiteSpace(fileName)
        && string.Equals(Path.GetFileName(fileName), fileName, StringComparison.Ordinal)
        && fileName.EndsWith(".bak", StringComparison.OrdinalIgnoreCase);

    private static string QuoteIdentifier(string identifier) => $"[{identifier.Replace("]", "]]", StringComparison.Ordinal)}]";
    private static string EscapeLiteral(string value) => value.Replace("'", "''", StringComparison.Ordinal);
}
