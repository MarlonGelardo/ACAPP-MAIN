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
                CourseAssignmentId = grade.CourseAssignmentId,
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

        var assignmentGrades = await _db.CourseAssignmentSubmissions
            .Where(submission => submission.StudentId == studentId.Value
                && submission.Score.HasValue
                && submission.IsScorePublished
                && submission.Assignment.Subject.Status == "Approved"
                && submission.Assignment.Subject.Enrollments.Any(enrollment => enrollment.StudentId == studentId.Value))
            .Select(submission => new GradeRecordDto
            {
                Id = -submission.Id,
                SubjectId = submission.Assignment.SubjectId,
                CourseAssignmentId = submission.AssignmentId,
                StudentId = submission.StudentId,
                StudentFirstName = submission.Student.FirstName,
                StudentLastName = submission.Student.LastName,
                SubjectCode = submission.Assignment.Subject.Code,
                SubjectName = submission.Assignment.Subject.Name,
                Section = submission.Assignment.Subject.Section,
                AssessmentName = submission.Assignment.Title,
                Semester = submission.Assignment.Semester,
                Score = submission.Score!.Value,
                MaxScore = submission.Assignment.MaxScore,
                IsPublished = true,
                UpdatedAt = submission.UploadedAt.UtcDateTime,
            })
            .ToListAsync();
        grades.AddRange(assignmentGrades);
        return Ok(grades.OrderBy(grade => grade.Semester).ThenBy(grade => grade.SubjectCode).ThenBy(grade => grade.AssessmentName));
    }

    [HttpGet("student-subject")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> GetStudentSubjectGrades()
    {
        var studentId = await GetCurrentUserIdAsync("Student");
        if (studentId == null) return Forbid();

        var grades = await _db.SubjectGrades
            .Where(grade => grade.StudentId == studentId.Value
                && grade.Subject.Status == "Approved"
                && grade.Subject.Enrollments.Any(enrollment => enrollment.StudentId == studentId.Value))
            .OrderBy(grade => grade.Semester)
            .ThenBy(grade => grade.Subject.Code)
            .ThenBy(grade => grade.GradePeriod)
            .Select(SubjectGradeProjection())
            .ToListAsync();
        return Ok(grades);
    }

    [HttpGet("faculty-subject")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> GetFacultySubjectGrades()
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();

        var grades = await _db.SubjectGrades
            .Where(grade => grade.Subject.FacultyId == facultyId.Value)
            .OrderByDescending(grade => grade.SubmittedAt)
            .Select(SubjectGradeProjection())
            .ToListAsync();
        return Ok(grades);
    }

    [HttpPost("submit-subject")]
    [Authorize(Roles = "Faculty")]
    public async Task<IActionResult> SubmitSubjectGrades([FromBody] SubjectGradeSubmissionRequest request)
    {
        var facultyId = await GetCurrentUserIdAsync("Faculty");
        if (facultyId == null) return Forbid();
        var subject = await GetFacultySubjectAsync(request.SubjectId, facultyId.Value);
        if (subject == null) return BadRequest(new { message = "Select one of your approved subjects." });
        if (!IsValidSemester(request.Semester)) return BadRequest(new { message = "Select a valid semester." });
        if (!IsValidGradePeriod(request.GradePeriod)) return BadRequest(new { message = "Choose Midterm or Finals." });
        if (request.Grades.Count == 0)
            return BadRequest(new { message = "Enter at least one subject grade before submitting." });
        if (request.Grades.Select(grade => grade.StudentId).Distinct().Count() != request.Grades.Count)
            return BadRequest(new { message = "A student can only be listed once per subject grade submission." });
        if (request.Grades.Any(grade => grade.CollegeGrade < 1m || grade.CollegeGrade > 5m))
            return BadRequest(new { message = "College grades must be between 1.0 and 5.0." });

        var studentIds = request.Grades.Select(grade => grade.StudentId).ToArray();
        var enrolledStudentIds = await _db.SubjectEnrollments
            .Where(enrollment => enrollment.SubjectId == subject.Id && studentIds.Contains(enrollment.StudentId))
            .Select(enrollment => enrollment.StudentId)
            .ToListAsync();
        if (enrolledStudentIds.Count != studentIds.Length)
            return BadRequest(new { message = "Grades can only be submitted for students enrolled in this subject." });
        var enrolledCount = await _db.SubjectEnrollments.CountAsync(enrollment => enrollment.SubjectId == subject.Id);
        if (enrolledCount != studentIds.Length)
            return BadRequest(new { message = "Enter a grade for every student in the selected subject before submitting." });

        var existing = await _db.SubjectGrades
            .Where(grade => grade.SubjectId == subject.Id
                && grade.Semester == request.Semester
                && grade.GradePeriod == request.GradePeriod)
            .ToListAsync();
        var existingByStudent = existing.ToDictionary(grade => grade.StudentId);
        var now = DateTime.UtcNow;
        foreach (var item in request.Grades)
        {
            if (existingByStudent.TryGetValue(item.StudentId, out var grade))
            {
                grade.CollegeGrade = item.CollegeGrade;
                grade.SubmittedByFacultyId = facultyId.Value;
                grade.SubmittedAt = now;
            }
            else
            {
                _db.SubjectGrades.Add(new SubjectGrade
                {
                    SubjectId = subject.Id,
                    StudentId = item.StudentId,
                    SubmittedByFacultyId = facultyId.Value,
                    Semester = request.Semester,
                    GradePeriod = request.GradePeriod,
                    CollegeGrade = item.CollegeGrade,
                    SubmittedAt = now,
                });
            }
        }

        await _db.SaveChangesAsync();
        var saved = await _db.SubjectGrades
            .Where(grade => grade.SubjectId == subject.Id
                && grade.Semester == request.Semester
                && grade.GradePeriod == request.GradePeriod)
            .OrderBy(grade => grade.Student.LastName)
            .ThenBy(grade => grade.Student.FirstName)
            .Select(SubjectGradeProjection())
            .ToListAsync();
        return Ok(saved);
    }

    private Task<Subject?> GetFacultySubjectAsync(int subjectId, int facultyId) =>
        _db.Subjects.SingleOrDefaultAsync(item =>
            item.Id == subjectId && item.FacultyId == facultyId && item.Status == "Approved");

    private static bool IsValidSemester(string semester) => semester is "1st" or "2nd";
    private static bool IsValidGradePeriod(string gradePeriod) => gradePeriod is "Midterm" or "Finals";

    private static System.Linq.Expressions.Expression<Func<SubjectGrade, SubjectGradeDto>> SubjectGradeProjection() =>
        grade => new SubjectGradeDto
        {
            Id = grade.Id,
            SubjectId = grade.SubjectId,
            StudentId = grade.StudentId,
            StudentName = grade.Student.FirstName + " " + grade.Student.LastName,
            SubjectCode = grade.Subject.Code,
            SubjectName = grade.Subject.Name,
            Semester = grade.Semester,
            GradePeriod = grade.GradePeriod,
            CollegeGrade = grade.CollegeGrade,
            SubmittedAt = grade.SubmittedAt,
        };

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
                CourseAssignmentId = grade.CourseAssignmentId,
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
