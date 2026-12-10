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
[Route("api/assignments")]
[Authorize]
public class CourseAssignmentsController : ControllerBase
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

    public CourseAssignmentsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("faculty")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetFacultyAssignments()
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var assignments = await AssignmentsQuery()
            .Where(assignment =>
                assignment.CreatedByFacultyId == facultyId.Value
                && assignment.Subject.Status == "Approved")
            .OrderBy(assignment => assignment.DueAt)
            .Select(FacultyDto())
            .ToListAsync();
        return Ok(assignments);
    }

    [HttpGet("student")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentAssignments()
    {
        var studentId = await GetCurrentUserIdAsync("Student");
        if (studentId == null) return Forbid();

        var assignments = await AssignmentsQuery()
            .Where(assignment =>
                assignment.Subject.Status == "Approved"
                && assignment.Subject.Enrollments.Any(enrollment => enrollment.StudentId == studentId.Value))
            .OrderBy(assignment => assignment.DueAt)
            .Select(StudentDto(studentId.Value))
            .ToListAsync();
        return Ok(assignments);
    }

    [HttpPost]
    [Authorize(Roles = "Faculty")]
    [RequestSizeLimit(10_616_832)]
    [RequestFormLimits(MultipartBodyLengthLimit = 10_616_832)]
    public async Task<IActionResult> Create([FromForm] CreateCourseAssignmentRequest request)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var subject = await _db.Classes.SingleOrDefaultAsync(item =>
            item.Id == request.SubjectId && item.FacultyId == facultyId.Value && item.Status == "Approved");
        if (subject == null)
            return BadRequest(new { message = "Select one of your approved subjects." });

        var title = request.Title.Trim();
        var instructions = request.Instructions.Trim();
        if (string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(instructions) || request.DueAt == default)
            return BadRequest(new { message = "Title, instructions, and due date are required." });
        if (request.DueAt <= DateTimeOffset.UtcNow)
            return BadRequest(new { message = "The due date and time must be in the future." });

        var assignment = new CourseAssignment
        {
            SubjectId = subject.Id,
            CreatedByFacultyId = facultyId.Value,
            Title = title,
            Instructions = instructions,
            Semester = request.Semester,
            MaxScore = request.MaxScore,
            DueAt = request.DueAt.ToUniversalTime(),
            OriginalDueAt = request.DueAt.ToUniversalTime(),
            CreatedAt = DateTimeOffset.UtcNow,
        };

        if (request.Attachment is { Length: > 0 } attachment)
        {
            var validationError = ValidateFile(attachment, out var contentType);
            if (validationError != null) return BadRequest(new { message = validationError });

            await using var memoryStream = new MemoryStream();
            await attachment.CopyToAsync(memoryStream);
            assignment.AttachmentFileName = GetSafeFileName(attachment.FileName);
            assignment.AttachmentContentType = contentType;
            assignment.AttachmentFileSize = attachment.Length;
            assignment.AttachmentContent = memoryStream.ToArray();
        }

        _db.CourseAssignments.Add(assignment);
        await _db.SaveChangesAsync();

        var created = await AssignmentsQuery()
            .Where(item => item.Id == assignment.Id)
            .Select(FacultyDto())
            .SingleAsync();
        return Ok(created);
    }

    [HttpPut("{assignmentId:int}/due-date")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> UpdateDueDate(
        int assignmentId,
        [FromBody] UpdateCourseAssignmentDueDateRequest request)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();
        if (request.DueAt == default)
            return BadRequest(new { message = "Choose a valid due date and time." });
        if (request.DueAt <= DateTimeOffset.UtcNow)
            return BadRequest(new { message = "The due date and time must be in the future." });

        var assignment = await _db.CourseAssignments.SingleOrDefaultAsync(item =>
            item.Id == assignmentId && item.CreatedByFacultyId == facultyId.Value);
        if (assignment == null) return NotFound(new { message = "Assignment not found." });

        assignment.DueAt = request.DueAt.ToUniversalTime();
        await _db.SaveChangesAsync();

        var updated = await AssignmentsQuery()
            .Where(item => item.Id == assignment.Id)
            .Select(FacultyDto())
            .SingleAsync();
        return Ok(updated);
    }

    [HttpDelete("{assignmentId:int}")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> Delete(int assignmentId)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var assignment = await _db.CourseAssignments.SingleOrDefaultAsync(item =>
            item.Id == assignmentId && item.CreatedByFacultyId == facultyId.Value);
        if (assignment == null) return NotFound(new { message = "Assignment not found." });

        _db.CourseAssignments.Remove(assignment);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("{assignmentId:int}/attachment")]
    public async Task<IActionResult> DownloadAttachment(int assignmentId)
    {
        var assignment = await _db.CourseAssignments
            .Include(item => item.Subject)
            .SingleOrDefaultAsync(item => item.Id == assignmentId);
        if (assignment?.AttachmentContent == null || assignment.AttachmentFileName == null || assignment.AttachmentContentType == null)
            return NotFound(new { message = "Assignment attachment not found." });

        if (!await CanAccessAssignmentAsync(assignment))
            return Forbid();

        return File(assignment.AttachmentContent, assignment.AttachmentContentType, assignment.AttachmentFileName);
    }

    [HttpPost("{assignmentId:int}/submission")]
    [Authorize(Roles = "Student")]
    [RequestSizeLimit(10_616_832)]
    [RequestFormLimits(MultipartBodyLengthLimit = 10_616_832)]
    public async Task<IActionResult> Submit(int assignmentId, [FromForm] SubmitCourseAssignmentRequest request)
    {
        var studentId = await GetCurrentUserIdAsync("Student");
        if (studentId == null) return Forbid();
        if (request.File == null || request.File.Length == 0)
            return BadRequest(new { message = "Choose a file to submit." });

        var assignment = await _db.CourseAssignments
            .Include(item => item.Subject)
            .SingleOrDefaultAsync(item => item.Id == assignmentId);
        if (assignment == null) return NotFound(new { message = "Assignment not found." });
        if (assignment.Subject.Status != "Approved"
            || !await _db.SubjectEnrollments.AnyAsync(enrollment =>
                enrollment.SubjectId == assignment.SubjectId && enrollment.StudentId == studentId.Value))
            return Forbid();

        var validationError = ValidateFile(request.File, out var contentType);
        if (validationError != null) return BadRequest(new { message = validationError });

        await using var memoryStream = new MemoryStream();
        await request.File.CopyToAsync(memoryStream);
        var submission = await _db.CourseAssignmentSubmissions.SingleOrDefaultAsync(item =>
            item.AssignmentId == assignmentId && item.StudentId == studentId.Value);
        if (submission == null)
        {
            submission = new CourseAssignmentSubmission
            {
                AssignmentId = assignmentId,
                StudentId = studentId.Value,
            };
            _db.CourseAssignmentSubmissions.Add(submission);
        }

        submission.FileName = GetSafeFileName(request.File.FileName);
        submission.ContentType = contentType;
        submission.FileSize = request.File.Length;
        submission.FileContent = memoryStream.ToArray();
        submission.UploadedAt = DateTimeOffset.UtcNow;
        submission.Score = null;
        submission.IsScorePublished = false;
        await _db.SaveChangesAsync();

        return Ok(new
        {
            submission.FileName,
            submission.FileSize,
            submission.UploadedAt,
            IsLate = submission.UploadedAt >= assignment.OriginalDueAt,
        });
    }

    [HttpGet("{assignmentId:int}/submissions")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetSubmissions(int assignmentId)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var assignment = await _db.CourseAssignments.AsNoTracking()
            .SingleOrDefaultAsync(item => item.Id == assignmentId && item.CreatedByFacultyId == facultyId.Value);
        if (assignment == null) return NotFound(new { message = "Assignment not found." });

        var submissions = await _db.CourseAssignmentSubmissions.AsNoTracking()
            .Where(submission => submission.AssignmentId == assignmentId)
            .OrderBy(submission => submission.Student.LastName)
            .ThenBy(submission => submission.Student.FirstName)
            .Select(submission => new CourseAssignmentSubmissionDto
            {
                StudentId = submission.StudentId,
                StudentName = submission.Student.FirstName + " " + submission.Student.LastName,
                StudentUsername = submission.Student.Username,
                FileName = submission.FileName,
                FileSize = submission.FileSize,
                UploadedAt = submission.UploadedAt,
                IsLate = submission.UploadedAt >= assignment.OriginalDueAt,
                Score = submission.Score,
                IsScorePublished = submission.IsScorePublished,
            })
            .ToListAsync();
        return Ok(submissions);
    }

    [HttpPut("{assignmentId:int}/submissions/{studentId:int}/score")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> SaveSubmissionScore(int assignmentId, int studentId, [FromBody] SaveCourseAssignmentScoreRequest request)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var assignment = await _db.CourseAssignments.SingleOrDefaultAsync(item =>
            item.Id == assignmentId && item.CreatedByFacultyId == facultyId.Value);
        if (assignment == null) return NotFound(new { message = "Assignment not found." });
        if (request.Score > assignment.MaxScore)
            return BadRequest(new { message = "A score cannot exceed the assignment maximum score." });

        var submission = await _db.CourseAssignmentSubmissions.SingleOrDefaultAsync(item =>
            item.AssignmentId == assignmentId && item.StudentId == studentId);
        if (submission == null) return NotFound(new { message = "Student submission not found." });

        submission.Score = request.Score;
        submission.IsScorePublished = false;
        await _db.SaveChangesAsync();

        return Ok(new CourseAssignmentSubmissionDto
        {
            StudentId = submission.StudentId,
            StudentName = await _db.Users.Where(user => user.Id == submission.StudentId)
                .Select(user => user.FirstName + " " + user.LastName).SingleAsync(),
            StudentUsername = await _db.Users.Where(user => user.Id == submission.StudentId)
                .Select(user => user.Username).SingleAsync(),
            FileName = submission.FileName,
            FileSize = submission.FileSize,
            UploadedAt = submission.UploadedAt,
            IsLate = submission.UploadedAt >= assignment.OriginalDueAt,
            Score = submission.Score,
            IsScorePublished = submission.IsScorePublished,
        });
    }

    [HttpPut("{assignmentId:int}/submissions/{studentId:int}/publish-score")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> PublishSubmissionScore(int assignmentId, int studentId)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var assignment = await _db.CourseAssignments.SingleOrDefaultAsync(item =>
            item.Id == assignmentId && item.CreatedByFacultyId == facultyId.Value);
        if (assignment == null) return NotFound(new { message = "Assignment not found." });

        var submission = await _db.CourseAssignmentSubmissions.SingleOrDefaultAsync(item =>
            item.AssignmentId == assignmentId && item.StudentId == studentId);
        if (submission == null) return NotFound(new { message = "Student submission not found." });
        if (!submission.Score.HasValue)
            return BadRequest(new { message = "Save a score before publishing it." });

        submission.IsScorePublished = true;
        await _db.SaveChangesAsync();

        var student = await _db.Users
            .Where(user => user.Id == submission.StudentId)
            .Select(user => new { user.FirstName, user.LastName, user.Username })
            .SingleAsync();
        return Ok(new CourseAssignmentSubmissionDto
        {
            StudentId = submission.StudentId,
            StudentName = student.FirstName + " " + student.LastName,
            StudentUsername = student.Username,
            FileName = submission.FileName,
            FileSize = submission.FileSize,
            UploadedAt = submission.UploadedAt,
            IsLate = submission.UploadedAt >= assignment.OriginalDueAt,
            Score = submission.Score,
            IsScorePublished = submission.IsScorePublished,
        });
    }

    [HttpGet("{assignmentId:int}/submissions/{studentId:int}/download")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> DownloadSubmission(int assignmentId, int studentId)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var submission = await _db.CourseAssignmentSubmissions
            .Include(item => item.Assignment)
            .ThenInclude(item => item.Subject)
            .SingleOrDefaultAsync(item =>
                item.AssignmentId == assignmentId
                && item.StudentId == studentId
                && item.Assignment.CreatedByFacultyId == facultyId.Value);
        if (submission == null) return NotFound(new { message = "Submission not found." });

        return File(submission.FileContent, submission.ContentType, submission.FileName);
    }

    [HttpGet("{assignmentId:int}/my-submission")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> DownloadMySubmission(int assignmentId)
    {
        var studentId = await GetCurrentUserIdAsync("Student");
        if (studentId == null) return Forbid();

        var submission = await _db.CourseAssignmentSubmissions
            .Include(item => item.Assignment)
            .ThenInclude(item => item.Subject)
            .SingleOrDefaultAsync(item =>
                item.AssignmentId == assignmentId
                && item.StudentId == studentId.Value
                && item.Assignment.Subject.Status == "Approved"
                && item.Assignment.Subject.Enrollments.Any(enrollment => enrollment.StudentId == studentId.Value));
        if (submission == null) return NotFound(new { message = "Your submission was not found." });

        return File(submission.FileContent, submission.ContentType, submission.FileName);
    }

    private IQueryable<CourseAssignment> AssignmentsQuery() => _db.CourseAssignments.AsNoTracking();

    private static System.Linq.Expressions.Expression<Func<CourseAssignment, CourseAssignmentDto>> FacultyDto() =>
        assignment => new CourseAssignmentDto
        {
            Id = assignment.Id,
            SubjectId = assignment.SubjectId,
            SubjectCode = assignment.Subject.Code,
            SubjectName = assignment.Subject.Name,
            Section = assignment.Subject.Section,
            FacultyName = assignment.CreatedByFaculty.FirstName + " " + assignment.CreatedByFaculty.LastName,
            Title = assignment.Title,
            Instructions = assignment.Instructions,
            Semester = assignment.Semester,
            MaxScore = assignment.MaxScore,
            DueAt = assignment.DueAt,
            CreatedAt = assignment.CreatedAt,
            HasAttachment = assignment.AttachmentContent != null,
            AttachmentFileName = assignment.AttachmentFileName,
            SubmissionCount = assignment.Submissions.Count,
            LatestSubmissionAt = assignment.Submissions
                .Select(submission => (DateTimeOffset?)submission.UploadedAt)
                .Max(),
            LatestSubmissionStudentName = assignment.Submissions
                .OrderByDescending(submission => submission.UploadedAt)
                .Select(submission => submission.Student.FirstName + " " + submission.Student.LastName)
                .FirstOrDefault(),
        };

    private static System.Linq.Expressions.Expression<Func<CourseAssignment, CourseAssignmentDto>> StudentDto(int studentId) =>
        assignment => new CourseAssignmentDto
        {
            Id = assignment.Id,
            SubjectId = assignment.SubjectId,
            SubjectCode = assignment.Subject.Code,
            SubjectName = assignment.Subject.Name,
            Section = assignment.Subject.Section,
            FacultyName = assignment.CreatedByFaculty.FirstName + " " + assignment.CreatedByFaculty.LastName,
            Title = assignment.Title,
            Instructions = assignment.Instructions,
            Semester = assignment.Semester,
            MaxScore = assignment.MaxScore,
            DueAt = assignment.DueAt,
            CreatedAt = assignment.CreatedAt,
            HasAttachment = assignment.AttachmentContent != null,
            AttachmentFileName = assignment.AttachmentFileName,
            IsSubmitted = assignment.Submissions.Any(submission => submission.StudentId == studentId),
            SubmissionFileName = assignment.Submissions
                .Where(submission => submission.StudentId == studentId)
                .Select(submission => submission.FileName)
                .FirstOrDefault(),
            SubmissionUploadedAt = assignment.Submissions
                .Where(submission => submission.StudentId == studentId)
                .Select(submission => (DateTimeOffset?)submission.UploadedAt)
                .FirstOrDefault(),
            Score = assignment.Submissions
                .Where(submission => submission.StudentId == studentId)
                .Select(submission => submission.IsScorePublished ? submission.Score : null)
                .FirstOrDefault(),
            IsLate = assignment.Submissions.Any(submission =>
                submission.StudentId == studentId && submission.UploadedAt >= assignment.OriginalDueAt),
        };

    private async Task<bool> CanAccessAssignmentAsync(CourseAssignment assignment)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId.HasValue)
            return assignment.CreatedByFacultyId == facultyId.Value;

        var studentId = await GetCurrentUserIdAsync("Student");
        return studentId.HasValue
            && assignment.Subject.Status == "Approved"
            && await _db.SubjectEnrollments.AnyAsync(enrollment =>
                enrollment.SubjectId == assignment.SubjectId && enrollment.StudentId == studentId.Value);
    }

    private async Task<int?> GetCurrentUserIdAsync(string expectedRole)
    {
        var idValue = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!int.TryParse(idValue, out var userId)) return null;

        return await _db.Users
            .Where(user => user.Id == userId && user.Role == expectedRole && user.IsActive)
            .Select(user => (int?)user.Id)
            .SingleOrDefaultAsync();
    }

    private static string? ValidateFile(IFormFile file, out string contentType)
    {
        contentType = string.Empty;
        if (file.Length == 0) return "Choose a non-empty file.";
        if (file.Length > MaxFileSize) return "Files must be 10 MB or smaller.";

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!SupportedFileTypes.TryGetValue(extension, out var detectedContentType))
            return "Upload a PDF, Word document, or PowerPoint presentation.";
        contentType = detectedContentType;
        return null;
    }

    private static string GetSafeFileName(string fileName) =>
        Path.GetFileName(fileName.Replace('\\', '/'));
}
