using System.Security.Claims;
using acapp_api.Data;
using acapp_api.Models;
using dotnet8_acapp_api.DTOs.Incoming;
using dotnet8_acapp_api.DTOs.Outcoming;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace acapp_api.Controllers;

[ApiController]
[Route("api/materials")]
[Authorize]
public class LearningMaterialsController : ControllerBase
{
    private const long MaxFileSize = 10 * 1024 * 1024;
    private static readonly IReadOnlyDictionary<string, string> SupportedFileTypes = new Dictionary<string, string>
    {
        [".pdf"] = "application/pdf",
        [".doc"] = "application/msword",
        [".docx"] = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        [".ppt"] = "application/vnd.ms-powerpoint",
        [".pptx"] = "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    };

    private readonly AppDbContext _db;

    public LearningMaterialsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("faculty")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetFacultyMaterials()
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var materials = await MaterialsQuery()
            .Where(material => material.Subject.FacultyId == facultyId.Value)
            .OrderByDescending(material => material.UploadedAt)
            .Select(ToDto())
            .ToListAsync();

        return Ok(materials);
    }

    [HttpGet("student")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentMaterials()
    {
        var studentId = await GetCurrentUserIdAsync("Student");
        if (studentId == null) return Forbid();

        var materials = await MaterialsQuery()
            .Where(material =>
                material.Subject.Status == "Approved"
                && material.Subject.Enrollments.Any(enrollment => enrollment.StudentId == studentId.Value))
            .OrderByDescending(material => material.UploadedAt)
            .Select(ToDto())
            .ToListAsync();

        return Ok(materials);
    }

    [HttpPost]
    [Authorize(Roles = "Faculty")]
    [RequestSizeLimit(10_616_832)]
    [RequestFormLimits(MultipartBodyLengthLimit = 10_616_832)]
    public async Task<IActionResult> Upload([FromForm] UploadLearningMaterialRequest request)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();
        if (request.File == null || request.File.Length == 0)
            return BadRequest(new { message = "Choose a file to upload." });
        if (request.File.Length > MaxFileSize)
            return BadRequest(new { message = "Files must be 10 MB or smaller." });

        var extension = Path.GetExtension(request.File.FileName).ToLowerInvariant();
        if (!SupportedFileTypes.TryGetValue(extension, out var contentType))
            return BadRequest(new { message = "Upload a PDF, Word document, or PowerPoint presentation." });

        var subject = await _db.Subjects.SingleOrDefaultAsync(item =>
            item.Id == request.SubjectId
            && item.FacultyId == facultyId.Value
            && item.Status == "Approved");
        if (subject == null)
            return BadRequest(new { message = "Select one of your approved subjects." });

        var title = request.Title.Trim();
        if (string.IsNullOrWhiteSpace(title))
            return BadRequest(new { message = "Enter a title for this material." });

        await using var memoryStream = new MemoryStream();
        await request.File.CopyToAsync(memoryStream);
        var material = new LearningMaterial
        {
            SubjectId = subject.Id,
            UploadedByFacultyId = facultyId.Value,
            Title = title,
            Kind = request.Kind.Equals("Module", StringComparison.OrdinalIgnoreCase) ? "Module" : "Document",
            FileName = Path.GetFileName(request.File.FileName.Replace('\\', '/')),
            ContentType = contentType,
            FileSize = request.File.Length,
            FileContent = memoryStream.ToArray(),
            UploadedAt = DateTime.UtcNow,
        };

        _db.LearningMaterials.Add(material);
        await _db.SaveChangesAsync();

        var savedMaterial = await MaterialsQuery()
            .Where(item => item.Id == material.Id)
            .Select(ToDto())
            .SingleAsync();
        return Ok(savedMaterial);
    }

    [HttpGet("{materialId:int}/download")]
    public async Task<IActionResult> Download(int materialId)
    {
        var material = await _db.LearningMaterials
            .Include(item => item.Subject)
            .SingleOrDefaultAsync(item => item.Id == materialId);
        if (material == null) return NotFound(new { message = "Learning material not found." });

        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId.HasValue)
        {
            if (material.Subject.FacultyId != facultyId.Value) return Forbid();
        }
        else
        {
            var studentId = await GetCurrentUserIdAsync("Student");
            if (!studentId.HasValue) return Forbid();
            var canAccess = material.Subject.Status == "Approved"
                && await _db.SubjectEnrollments.AnyAsync(enrollment =>
                    enrollment.SubjectId == material.SubjectId && enrollment.StudentId == studentId.Value);
            if (!canAccess) return Forbid();
        }

        return File(material.FileContent, material.ContentType, material.FileName);
    }

    [HttpDelete("{materialId:int}")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> Delete(int materialId)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var material = await _db.LearningMaterials.SingleOrDefaultAsync(item =>
            item.Id == materialId && item.UploadedByFacultyId == facultyId.Value);
        if (material == null) return NotFound(new { message = "Learning material not found." });

        _db.LearningMaterials.Remove(material);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private IQueryable<LearningMaterial> MaterialsQuery() =>
        _db.LearningMaterials.AsNoTracking();

    private static System.Linq.Expressions.Expression<Func<LearningMaterial, LearningMaterialDto>> ToDto() =>
        material => new LearningMaterialDto
        {
            Id = material.Id,
            SubjectId = material.SubjectId,
            SubjectCode = material.Subject.Code,
            SubjectName = material.Subject.Name,
            Section = material.Subject.Section,
            Title = material.Title,
            Kind = material.Kind,
            FileName = material.FileName,
            ContentType = material.ContentType,
            FileSize = material.FileSize,
            FacultyName = material.UploadedByFaculty.FirstName + " " + material.UploadedByFaculty.LastName,
            UploadedAt = material.UploadedAt,
        };

    private async Task<int?> GetCurrentUserIdAsync(string expectedRole)
    {
        var idValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idValue, out var userId)) return null;

        return await _db.Users
            .Where(user => user.Id == userId && user.Role == expectedRole && user.IsActive)
            .Select(user => (int?)user.Id)
            .SingleOrDefaultAsync();
    }
}
