using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.SqlServer.Dac;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/admin/database/backups")]
[Authorize(Roles = "Admin")]
public sealed class DatabaseBackupsController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly IWebHostEnvironment _environment;

    public DatabaseBackupsController(IConfiguration configuration, IWebHostEnvironment environment)
    {
        _configuration = configuration;
        _environment = environment;
    }

    [HttpGet]
    public IActionResult List()
    {
        try
        {
            var directory = GetBackupDirectory();
            Directory.CreateDirectory(directory);
            var backups = Directory.EnumerateFiles(directory, "*.*", SearchOption.TopDirectoryOnly)
                .Where(IsSupportedBackupName)
                .Select(path => new FileInfo(path))
                .OrderByDescending(file => file.CreationTimeUtc)
                .Select(file => new
                {
                    name = file.Name,
                    sizeBytes = file.Length,
                    createdAt = file.CreationTimeUtc,
                    type = file.Extension.Equals(".bacpac", StringComparison.OrdinalIgnoreCase) ? "App Export" : "Manual",
                });
            return Ok(backups);
        }
        catch (Exception exception) when (exception is UnauthorizedAccessException or InvalidOperationException)
        {
            return BackupDirectoryUnavailable();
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
        catch (Exception exception) when (exception is UnauthorizedAccessException or InvalidOperationException)
        {
            return BackupDirectoryUnavailable();
        }
        var fileName = $"ACAPP_{DateTime.UtcNow:yyyyMMdd_HHmmss}_{Guid.NewGuid():N}.bacpac";
        var path = Path.Combine(directory, fileName);

        try
        {
            var dacServices = new DacServices(connectionString);
            await Task.Run(
                () => dacServices.ExportBacpac(path, database, DacSchemaModelStorageType.File, cancellationToken: cancellationToken),
                cancellationToken);
            var file = new FileInfo(path);
            return Ok(new { name = file.Name, sizeBytes = file.Length, createdAt = file.CreationTimeUtc, type = "App Export" });
        }
        catch (Exception exception)
        {
            if (System.IO.File.Exists(path))
                System.IO.File.Delete(path);
            return StatusCode(StatusCodes.Status500InternalServerError, new
            {
                message = $"Database export failed: {exception.Message}",
            });
        }
    }

    [HttpGet("{fileName}")]
    public async Task<IActionResult> Download(string fileName, CancellationToken cancellationToken)
    {
        if (!IsSupportedBackupName(fileName)) return BadRequest(new { message = "Invalid backup file name." });
        string path;
        try { path = Path.Combine(GetBackupDirectory(), fileName); }
        catch (InvalidOperationException) { return BackupDirectoryUnavailable(); }
        if (!System.IO.File.Exists(path)) return NotFound(new { message = "Backup file not found." });
        return PhysicalFile(path, "application/octet-stream", fileName, enableRangeProcessing: true);
    }

    [HttpDelete("{fileName}")]
    public async Task<IActionResult> Delete(string fileName, CancellationToken cancellationToken)
    {
        if (!IsSupportedBackupName(fileName)) return BadRequest(new { message = "Invalid backup file name." });
        string path;
        try { path = Path.Combine(GetBackupDirectory(), fileName); }
        catch (InvalidOperationException) { return BackupDirectoryUnavailable(); }
        if (!System.IO.File.Exists(path)) return NotFound(new { message = "Backup file not found." });
        System.IO.File.Delete(path);
        return NoContent();
    }

    [HttpPost("{fileName}/restore")]
    public async Task<IActionResult> Restore(string fileName, CancellationToken cancellationToken)
    {
        if (!IsBakBackupName(fileName))
            return BadRequest(new { message = "The app creates BACPAC exports. This restore action accepts SQL Server .bak files only." });
        string backupPath;
        try { backupPath = Path.Combine(GetBackupDirectory(), fileName); }
        catch (InvalidOperationException) { return BackupDirectoryUnavailable(); }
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
        var webRoot = string.IsNullOrWhiteSpace(_environment.WebRootPath)
            ? null
            : Path.GetFullPath(_environment.WebRootPath);
        var directory = !string.IsNullOrWhiteSpace(configured)
            ? Path.GetFullPath(configured)
            : Path.Combine(Path.GetFullPath(AppContext.BaseDirectory), "DatabaseBackups");

        if (webRoot is not null && IsSameOrChildPath(directory, webRoot))
        {
            if (!string.IsNullOrWhiteSpace(configured))
                throw new InvalidOperationException("DatabaseBackups:Directory must be outside the public web root.");

            var webRootParent = Directory.GetParent(webRoot)?.FullName;
            if (string.IsNullOrWhiteSpace(webRootParent))
                throw new InvalidOperationException("A private backup directory could not be resolved.");
            directory = Path.Combine(webRootParent, "DatabaseBackups");
        }

        return directory;
    }

    private static bool IsSameOrChildPath(string path, string root)
    {
        var relativePath = Path.GetRelativePath(root, path);
        if (relativePath == ".") return true;
        if (Path.IsPathRooted(relativePath) || relativePath == "..") return false;
        return !relativePath.StartsWith($"..{Path.DirectorySeparatorChar}", StringComparison.Ordinal)
            && !relativePath.StartsWith($"..{Path.AltDirectorySeparatorChar}", StringComparison.Ordinal);
    }

    private ObjectResult BackupDirectoryUnavailable() => StatusCode(StatusCodes.Status503ServiceUnavailable, new
    {
        message = "The private backup folder is not accessible. Configure DatabaseBackups:Directory outside the public web root and grant the API process write access.",
    });

    private static bool IsSupportedBackupName(string fileName) =>
        !string.IsNullOrWhiteSpace(fileName)
        && string.Equals(Path.GetFileName(fileName), fileName, StringComparison.Ordinal)
        && (fileName.EndsWith(".bak", StringComparison.OrdinalIgnoreCase)
            || fileName.EndsWith(".bacpac", StringComparison.OrdinalIgnoreCase));

    private static bool IsBakBackupName(string fileName) =>
        IsSupportedBackupName(fileName)
        && fileName.EndsWith(".bak", StringComparison.OrdinalIgnoreCase);

    private static string QuoteIdentifier(string identifier) =>
        $"[{identifier.Replace("]", "]]", StringComparison.Ordinal)}]";

    private static string EscapeLiteral(string value) =>
        value.Replace("'", "''", StringComparison.Ordinal);

}
