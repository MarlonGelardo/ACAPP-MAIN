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
[Route("api/grades")]
[Authorize]
public class GradesController : ControllerBase
{
    private readonly AppDbContext _db;

    public GradesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("faculty")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetFacultyGrades()
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var grades = await FacultyGradesQuery(facultyId.Value)
            .OrderByDescending(grade => grade.UpdatedAt)
            .ToListAsync();

        return Ok(grades);
    }

    [HttpGet("student")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentGrades()
    {
        var studentId = await GetCurrentUserIdAsync("Student");
        if (studentId == null) return Forbid();

        var grades = await _db.GradeRecords
            .Where(grade =>
                grade.StudentId == studentId.Value
                && grade.IsPublished
                && grade.Subject.Status == "Approved"
                && grade.Subject.Enrollments.Any(enrollment => enrollment.StudentId == studentId.Value))
            .OrderBy(grade => grade.Semester)
            .ThenBy(grade => grade.Subject.Code)
            .ThenBy(grade => grade.AssessmentName)
            .Select(grade => new GradeRecordDto
            {
                Id = grade.Id,
                SubjectId = grade.SubjectId,
                StudentId = grade.StudentId,
                StudentFirstName = grade.Student.FirstName,
                StudentLastName = grade.Student.LastName,
                SubjectCode = grade.Subject.Code,
                SubjectName = grade.Subject.Name,
                Section = grade.Subject.Section,
                AssessmentName = grade.AssessmentName,
                Semester = grade.Semester,
                Score = grade.Score,
                MaxScore = grade.MaxScore,
                IsPublished = grade.IsPublished,
                UpdatedAt = grade.UpdatedAt,
            })
            .ToListAsync();

        return Ok(grades);
    }

    [HttpPost("assessment")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> SaveAssessmentGrades([FromBody] SaveAssessmentGradesRequest request)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var subject = await _db.Subjects.SingleOrDefaultAsync(item =>
            item.Id == request.SubjectId
            && item.FacultyId == facultyId.Value
            && item.Status == "Approved");
        if (subject == null)
            return BadRequest(new { message = "Select one of your approved subjects." });

        var assessmentName = request.AssessmentName.Trim();
        if (string.IsNullOrWhiteSpace(assessmentName))
            return BadRequest(new { message = "Assessment name is required." });
        if (request.MaxScore <= 0)
            return BadRequest(new { message = "Maximum score must be greater than zero." });
        if (request.Grades.Count == 0)
            return BadRequest(new { message = "Enter at least one student grade." });
        if (request.Grades.Select(grade => grade.StudentId).Distinct().Count() != request.Grades.Count)
            return BadRequest(new { message = "A student can only be listed once per assessment." });
        if (request.Grades.Any(grade => grade.Score.HasValue && grade.Score.Value > request.MaxScore))
            return BadRequest(new { message = "A score cannot exceed the maximum score." });
        if (request.IsPublished && request.Grades.All(grade => !grade.Score.HasValue))
            return BadRequest(new { message = "Enter at least one grade before publishing." });

        var studentIds = request.Grades.Select(grade => grade.StudentId).ToArray();
        var enrolledStudentIds = await _db.SubjectEnrollments
            .Where(enrollment => enrollment.SubjectId == subject.Id && studentIds.Contains(enrollment.StudentId))
            .Select(enrollment => enrollment.StudentId)
            .ToListAsync();
        if (enrolledStudentIds.Count != studentIds.Length)
            return BadRequest(new { message = "Grades can only be entered for students enrolled in this subject." });

        var existingGrades = await _db.GradeRecords
            .Where(grade =>
                grade.SubjectId == subject.Id
                && grade.Semester == request.Semester
                && grade.AssessmentName == assessmentName)
            .ToListAsync();
        var existingByStudent = existingGrades.ToDictionary(grade => grade.StudentId);
        var now = DateTime.UtcNow;

        foreach (var gradeInput in request.Grades)
        {
            if (!gradeInput.Score.HasValue)
            {
                if (existingByStudent.TryGetValue(gradeInput.StudentId, out var existing))
                    _db.GradeRecords.Remove(existing);
                continue;
            }

            if (existingByStudent.TryGetValue(gradeInput.StudentId, out var current))
            {
                current.Score = gradeInput.Score.Value;
                current.MaxScore = request.MaxScore;
                current.IsPublished = request.IsPublished;
                current.UpdatedAt = now;
            }
            else
            {
                _db.GradeRecords.Add(new GradeRecord
                {
                    SubjectId = subject.Id,
                    StudentId = gradeInput.StudentId,
                    AssessmentName = assessmentName,
                    Semester = request.Semester,
                    Score = gradeInput.Score.Value,
                    MaxScore = request.MaxScore,
                    IsPublished = request.IsPublished,
                    UpdatedAt = now,
                });
            }
        }

        await _db.SaveChangesAsync();

        var savedGrades = await FacultyGradesQuery(facultyId.Value)
            .Where(grade =>
                grade.SubjectId == subject.Id
                && grade.Semester == request.Semester
                && grade.AssessmentName == assessmentName)
            .OrderBy(grade => grade.StudentLastName)
            .ThenBy(grade => grade.StudentFirstName)
            .ToListAsync();

        return Ok(savedGrades);
    }

    private IQueryable<GradeRecordDto> FacultyGradesQuery(int facultyId) =>
        _db.GradeRecords
            .Where(grade => grade.Subject.FacultyId == facultyId)
            .Select(grade => new GradeRecordDto
            {
                Id = grade.Id,
                SubjectId = grade.SubjectId,
                StudentId = grade.StudentId,
                StudentFirstName = grade.Student.FirstName,
                StudentLastName = grade.Student.LastName,
                SubjectCode = grade.Subject.Code,
                SubjectName = grade.Subject.Name,
                Section = grade.Subject.Section,
                AssessmentName = grade.AssessmentName,
                Semester = grade.Semester,
                Score = grade.Score,
                MaxScore = grade.MaxScore,
                IsPublished = grade.IsPublished,
                UpdatedAt = grade.UpdatedAt,
            });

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
